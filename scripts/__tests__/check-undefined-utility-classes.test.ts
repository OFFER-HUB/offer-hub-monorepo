/**
 * Theme colors are CSS variables, and Tailwind 3 emits no CSS for an opacity
 * modifier on them (`bg-theme-primary/10` is a no-op). The class checker run
 * by `npm run lint:classes` must reject those classes and point to the
 * color-mix form (issue #1734).
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import guard from "../check-undefined-utility-classes.js";

const { readCssVarColors, findOpacityTokenUsages, colorMixClass, COLOR_UTILITIES } = guard;

const ROOT = path.resolve(__dirname, "../..");
const tokenMap: Map<string, string> = readCssVarColors(
  fs.readFileSync(path.join(ROOT, "tailwind.config.ts"), "utf8"),
);

function usages(source: string) {
  return findOpacityTokenUsages(source, tokenMap) as Array<{
    line: number;
    match: string;
    replacement: string;
  }>;
}

describe("readCssVarColors", () => {
  it("maps every CSS-variable color in tailwind.config.ts to its variable", () => {
    expect(tokenMap.get("theme-primary")).toBe("--color-primary");
    expect(tokenMap.get("theme-primary-hover")).toBe("--color-primary-hover");
    expect(tokenMap.get("theme-border")).toBe("--color-border");
    expect(tokenMap.get("bg-sunken")).toBe("--color-bg-sunken");
    expect(tokenMap.get("content-secondary")).toBe("--color-text-secondary");
    expect(tokenMap.get("action")).toBe("--color-action");
  });

  it("ignores colors that are not a bare CSS variable", () => {
    const map = readCssVarColors(`colors: {\n  brand: "#149A9B",\n  "theme-x": "var(--color-x)",\n},`);
    expect([...map.entries()]).toEqual([["theme-x", "--color-x"]]);
  });
});

describe("findOpacityTokenUsages", () => {
  it("flags an opacity-suffixed token class and suggests the color-mix form", () => {
    expect(usages(`<div className="p-4 bg-theme-primary/10" />`)).toEqual([
      {
        line: 1,
        match: "bg-theme-primary/10",
        replacement: "bg-[color-mix(in_srgb,var(--color-primary)_10%,transparent)]",
      },
    ]);
  });

  it.each(COLOR_UTILITIES as string[])("flags the %s utility", (utility) => {
    const found = usages(`"${utility}-theme-border/40"`);
    expect(found).toHaveLength(1);
    expect(found[0].replacement).toBe(
      `${utility}-[color-mix(in_srgb,var(--color-border)_40%,transparent)]`,
    );
  });

  it("covers surface and content tokens, not only theme-*", () => {
    const found = usages(`"bg-bg-elevated/95 text-content-secondary/70 bg-content-muted/25"`);
    expect(found.map((u) => u.replacement)).toEqual([
      "bg-[color-mix(in_srgb,var(--color-bg-elevated)_95%,transparent)]",
      "text-[color-mix(in_srgb,var(--color-text-secondary)_70%,transparent)]",
      "bg-[color-mix(in_srgb,var(--color-text-muted)_25%,transparent)]",
    ]);
  });

  it("matches the longest token name", () => {
    expect(usages(`"bg-theme-primary-hover/20"`)[0].replacement).toBe(
      "bg-[color-mix(in_srgb,var(--color-primary-hover)_20%,transparent)]",
    );
  });

  it("flags classes behind variants, leaving the variant to the caller", () => {
    const found = usages(`"hover:bg-theme-primary/5 dark:md:border-theme-border/20 focus-visible:ring-theme-primary/50"`);
    expect(found.map((u) => u.match)).toEqual([
      "bg-theme-primary/5",
      "border-theme-border/20",
      "ring-theme-primary/50",
    ]);
  });

  it("flags arbitrary opacity values too", () => {
    const found = usages(`"bg-theme-primary/[0.15]"`);
    expect(found).toHaveLength(1);
    expect(found[0].replacement).toContain("<NN>%");
  });

  it("reports the line number of each usage", () => {
    const found = usages(`const a = "ok";\nconst b = "border-theme-error/30";\n`);
    expect(found[0].line).toBe(2);
  });

  it("does not flag the color-mix replacement", () => {
    expect(usages(`"bg-[color-mix(in_srgb,var(--color-primary)_10%,transparent)]"`)).toEqual([]);
  });

  it("does not flag token classes without an opacity modifier", () => {
    expect(usages(`"bg-theme-primary border-theme-border text-content-secondary"`)).toEqual([]);
  });

  it("does not flag Tailwind palette colors, which support opacity modifiers", () => {
    expect(usages(`"bg-black/50 text-white/80 border-gray-200/40"`)).toEqual([]);
  });

  it("does not flag fractions or unrelated utilities", () => {
    expect(usages(`"w-1/2 md:left-1/2 -translate-x-1/2 shadow-neu-raised"`)).toEqual([]);
  });

  it("does not flag a token embedded in a longer identifier", () => {
    expect(usages(`"my-bg-theme-primary/10 bg-theme-primary-dark/10"`)).toEqual([]);
  });
});

describe("colorMixClass", () => {
  it("builds the class used in src/components/ui/status-colors.ts", () => {
    expect(colorMixClass("border", "--color-success", "30")).toBe(
      "border-[color-mix(in_srgb,var(--color-success)_30%,transparent)]",
    );
  });
});

describe("src/", () => {
  it("contains no opacity-suffixed token class", () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.tsx?$/.test(entry.name)) {
          for (const u of usages(fs.readFileSync(full, "utf8"))) {
            offenders.push(`${path.relative(ROOT, full)}:${u.line} ${u.match}`);
          }
        }
      }
    };
    walk(path.join(ROOT, "src"));
    expect(offenders).toEqual([]);
  });
});
