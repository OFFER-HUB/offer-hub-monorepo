#!/usr/bin/env node
/**
 * Fails the build if source files reference an `animate-*` or `shadow-*`
 * Tailwind class that isn't actually defined anywhere (globals.css keyframes,
 * tailwind.config.ts, or an inline `.animate-x { }` / `.shadow-x { }` rule in
 * a component). Catches typos like `animate-fade-in-up` vs `animate-fadeInUp`
 * silently rendering as a no-op (see issue #1500).
 *
 * Also fails on opacity-suffixed theme token classes such as
 * `bg-theme-primary/10` or `border-theme-border/40`. The theme colors are CSS
 * variables, and Tailwind 3 cannot add an alpha channel to a variable, so
 * those classes emit no CSS at all (issue #1734). The working form is a
 * color-mix arbitrary value, the pattern used in
 * src/components/ui/status-colors.ts:
 *   bg-[color-mix(in_srgb,var(--color-primary)_10%,transparent)]
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SRC_DIR = path.join(ROOT, "src");

// Tailwind's built-in utilities that never need a local definition.
const BUILTIN_ANIMATE = new Set(["spin", "ping", "pulse", "bounce", "none"]);
const BUILTIN_SHADOW = new Set(["sm", "md", "lg", "xl", "2xl", "inner", "none"]);
// Default Tailwind color palette base names, valid as `shadow-{color}`.
const BUILTIN_COLOR_NAMES = new Set([
  "inherit", "current", "transparent", "black", "white",
  "slate", "gray", "zinc", "neutral", "stone", "red", "orange", "amber",
  "yellow", "lime", "green", "emerald", "teal", "cyan", "sky", "blue",
  "indigo", "violet", "purple", "fuchsia", "pink", "rose",
]);

// Utilities that take a color and accept a `/NN` opacity modifier.
const COLOR_UTILITIES = [
  "bg", "text", "border", "border-x", "border-y", "border-t", "border-r",
  "border-b", "border-l", "border-s", "border-e", "ring", "ring-offset",
  "from", "to", "via", "divide", "outline", "fill", "stroke", "decoration",
  "placeholder", "caret", "accent", "shadow",
];

/**
 * Maps every color in tailwind.config.ts whose value is a bare CSS variable
 * (`"theme-primary": "var(--color-primary)"`) to that variable. These are the
 * colors an opacity modifier silently breaks.
 */
function readCssVarColors(twConfigSource) {
  const map = new Map();
  const colorsMatch = twConfigSource.match(/colors:\s*{([\s\S]*?)\r?\n\s*},/);
  if (!colorsMatch) return map;
  for (const m of colorsMatch[1].matchAll(
    /["']?([a-zA-Z0-9-]+)["']?\s*:\s*["']var\((--[a-zA-Z0-9-]+)\)["']/g,
  )) {
    map.set(m[1], m[2]);
  }
  return map;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Builds the regex that matches `<utility>-<css-var token>/<opacity>`. */
function buildOpacityTokenPattern(tokenMap) {
  const tokens = [...tokenMap.keys()].sort((a, b) => b.length - a.length).map(escapeRegExp);
  const utilities = [...COLOR_UTILITIES].sort((a, b) => b.length - a.length).map(escapeRegExp);
  return new RegExp(
    `(?<![\\w-])(${utilities.join("|")})-(${tokens.join("|")})\\/(\\d+|\\[[^\\]\\s]+\\])(?![\\w-])`,
    "g",
  );
}

/** The class that emits CSS for `<utility>-<token>/<opacity>`. */
function colorMixClass(utility, cssVar, opacity) {
  const percent = /^\d+$/.test(opacity) ? `${opacity}%` : "<NN>%";
  return `${utility}-[color-mix(in_srgb,var(${cssVar})_${percent},transparent)]`;
}

/**
 * Returns every opacity-suffixed token class in `source`, with its line
 * number and the color-mix class to use instead.
 */
function findOpacityTokenUsages(source, tokenMap) {
  const pattern = buildOpacityTokenPattern(tokenMap);
  const usages = [];
  source.split("\n").forEach((line, idx) => {
    for (const m of line.matchAll(pattern)) {
      const [match, utility, token, opacity] = m;
      usages.push({
        line: idx + 1,
        match,
        replacement: colorMixClass(utility, tokenMap.get(token), opacity),
      });
    }
  });
  return usages;
}

function checkOpacityTokens(tokenMap) {
  const errors = [];
  for (const file of walk(SRC_DIR, [".ts", ".tsx"])) {
    const content = fs.readFileSync(file, "utf8");
    for (const usage of findOpacityTokenUsages(content, tokenMap)) {
      errors.push(
        `${path.relative(ROOT, file)}:${usage.line}: "${usage.match}" emits no CSS; use "${usage.replacement}"`,
      );
    }
  }
  return errors;
}

function walk(dir, exts, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, exts, out);
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

function collectDefined() {
  const animate = new Set(BUILTIN_ANIMATE);
  const shadow = new Set(BUILTIN_SHADOW);

  // tailwind.config.ts: keys under `boxShadow` and `animation`.
  const twConfigPath = path.join(ROOT, "tailwind.config.ts");
  const twConfig = fs.readFileSync(twConfigPath, "utf8");

  const boxShadowMatch = twConfig.match(
    /boxShadow:\s*{([\s\S]*?)\r?\n\s*},/,
  );
  if (boxShadowMatch) {
    for (const m of boxShadowMatch[1].matchAll(/["']?([a-zA-Z0-9-]+)["']?\s*:/g)) {
      shadow.add(m[1]);
    }
  }

  const animationMatch = twConfig.match(
    /\banimation:\s*{([\s\S]*?)\r?\n\s*},/,
  );
  if (animationMatch) {
    for (const m of animationMatch[1].matchAll(/["']?([a-zA-Z0-9-]+)["']?\s*:/g)) {
      animate.add(m[1]);
    }
  }

  // Extended color names, valid as `shadow-{color}`.
  const colorsMatch = twConfig.match(
    /colors:\s*{([\s\S]*?)\r?\n\s*},\r?\n\s*keyframes/,
  );
  if (colorsMatch) {
    for (const m of colorsMatch[1].matchAll(/["']?([a-zA-Z0-9-]+)["']?\s*:/g)) {
      BUILTIN_COLOR_NAMES.add(m[1]);
    }
  }

  // globals.css + any .css files: `@keyframes name` and `.animate-x {` / `.shadow-x {`.
  const cssFiles = walk(SRC_DIR, [".css"]);
  // Component/script files can also define local `.animate-x { }` blocks
  // (e.g. inline <style jsx> in a .tsx file).
  const codeFiles = walk(SRC_DIR, [".ts", ".tsx"]);

  for (const file of [...cssFiles, ...codeFiles]) {
    const content = fs.readFileSync(file, "utf8");
    for (const m of content.matchAll(/@keyframes\s+([a-zA-Z0-9_-]+)/g)) {
      animate.add(m[1]);
    }
    for (const m of content.matchAll(/\.animate-([a-zA-Z0-9_-]+)\s*{/g)) {
      animate.add(m[1]);
    }
    for (const m of content.matchAll(/\.shadow-([a-zA-Z0-9_-]+)\s*{/g)) {
      shadow.add(m[1]);
    }
  }

  return { animate, shadow };
}

function checkUsages(defined) {
  const errors = [];
  const codeFiles = walk(SRC_DIR, [".ts", ".tsx"]);

  for (const file of codeFiles) {
    const content = fs.readFileSync(file, "utf8");
    const lines = content.split("\n");
    lines.forEach((line, idx) => {
      // Negative lookbehind excludes CSS custom properties like `var(--shadow-dark)`.
      for (const m of line.matchAll(/(?<!-)\b(animate|shadow)-([a-zA-Z][a-zA-Z0-9_-]*)/g)) {
        const [, kind, rawName] = m;
        const name = rawName.replace(/\/\d+$/, ""); // strip opacity modifier, e.g. shadow-black/10
        const set = kind === "animate" ? defined.animate : defined.shadow;
        const colorSet = kind === "shadow" ? BUILTIN_COLOR_NAMES : null;
        if (set.has(name)) continue;
        if (colorSet && colorSet.has(name)) continue;
        errors.push(`${path.relative(ROOT, file)}:${idx + 1}: undefined class "${kind}-${rawName}"`);
      }
    });
  }

  return errors;
}

function main() {
  const defined = collectDefined();
  const errors = checkUsages(defined);
  const tokenMap = readCssVarColors(fs.readFileSync(path.join(ROOT, "tailwind.config.ts"), "utf8"));
  const opacityErrors = checkOpacityTokens(tokenMap);

  if (errors.length > 0) {
    console.error(`Found ${errors.length} undefined animate-*/shadow-* class usage(s):\n`);
    errors.forEach((e) => console.error(`  ${e}`));
  } else {
    console.log("No undefined animate-*/shadow-* classes found.");
  }

  if (opacityErrors.length > 0) {
    console.error(
      `\nFound ${opacityErrors.length} opacity-suffixed theme token class(es).\n` +
        "Theme colors are CSS variables, so Tailwind 3 emits no CSS for an opacity modifier on them.\n" +
        "Use a color-mix arbitrary value instead (see src/components/ui/status-colors.ts):\n",
    );
    opacityErrors.forEach((e) => console.error(`  ${e}`));
  } else {
    console.log("No opacity-suffixed theme token classes found.");
  }

  if (errors.length > 0 || opacityErrors.length > 0) process.exit(1);
}

module.exports = {
  COLOR_UTILITIES,
  readCssVarColors,
  buildOpacityTokenPattern,
  colorMixClass,
  findOpacityTokenUsages,
};

if (require.main === module) main();
