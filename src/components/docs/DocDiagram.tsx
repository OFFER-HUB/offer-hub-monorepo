import fs from "node:fs";
import path from "node:path";
import { DocDiagramClient } from "./DocDiagramClient";

export type DocDiagramProps = {
  /** Diagram file name without extension, e.g. "order-state-machine" */
  name: string;
  /** Optional visible caption rendered below the neumorphic frame */
  caption?: string;
  /** Accessible alt text for role="img" (defaults to caption, then "Diagram") */
  alt?: string;
};

const DIAGRAMS_DIR = path.join(process.cwd(), "public", "diagrams");

function readSvgIfExists(filePath: string): string | undefined {
  try {
    return fs.readFileSync(filePath, "utf-8");
  } catch {
    return undefined;
  }
}

function extractAspectRatio(svg: string | undefined): string | undefined {
  if (!svg) return undefined;
  const match = svg.match(/viewBox=["']\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*["']/i);
  if (!match) return undefined;
  const width = Number(match[1]);
  const height = Number(match[2]);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return undefined;
  }
  return `${width} / ${height}`;
}

/**
 * Renders an offline-generated diagram from `public/diagrams/` inside a
 * lazy-loaded neumorphic frame with automatic light/dark theme switching,
 * click-to-zoom/pan modal, caption, and `role="img"` alt text.
 *
 * Supports both:
 * - Separate `<name>-light.svg` and `<name>-dark.svg` variants
 * - Single `<name>.svg` files using CSS `var(--token)` styles
 */
export function DocDiagram({ name, caption, alt }: DocDiagramProps) {
  const safeName = path.basename(name);
  const lightSvg = readSvgIfExists(path.join(DIAGRAMS_DIR, `${safeName}-light.svg`));
  const darkSvg = readSvgIfExists(path.join(DIAGRAMS_DIR, `${safeName}-dark.svg`));
  const hasVariants = Boolean(lightSvg && darkSvg);
  const singleSvg = hasVariants
    ? undefined
    : readSvgIfExists(path.join(DIAGRAMS_DIR, `${safeName}.svg`));

  if (!hasVariants && !singleSvg) {
    return (
      <div className="my-10 rounded-3xl overflow-hidden bg-bg-elevated p-6 shadow-neu-raised">
        <p className="text-theme-error text-sm font-semibold">Diagram not found</p>
        <p className="mt-2 text-xs text-content-secondary">
          Expected <code>public/diagrams/{safeName}.svg</code> (or{" "}
          <code>{safeName}-light.svg</code> / <code>{safeName}-dark.svg</code>). Run{" "}
          <code>npm run diagrams</code> to generate it.
        </p>
      </div>
    );
  }

  const aspectRatio = extractAspectRatio(hasVariants ? lightSvg : singleSvg);

  return (
    <DocDiagramClient
      name={safeName}
      caption={caption}
      alt={alt}
      svg={singleSvg}
      lightSvg={lightSvg}
      darkSvg={darkSvg}
      aspectRatio={aspectRatio}
    />
  );
}
