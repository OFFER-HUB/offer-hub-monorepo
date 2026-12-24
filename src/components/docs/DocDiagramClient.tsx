"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Maximize2 } from "lucide-react";

const DocDiagramModal = dynamic(
  () => import("./DocDiagramModal").then((mod) => mod.DocDiagramModal),
  { ssr: false },
);

export interface DocDiagramClientProps {
  name: string;
  caption?: string;
  alt?: string;
  svg?: string;
  lightSvg?: string;
  darkSvg?: string;
  aspectRatio?: string;
}

/**
 * Interactive client frame for DocDiagram:
 * - Lazy-loads the SVG when scrolled into view via IntersectionObserver while
 *   preserving aspectRatio so there is zero layout shift.
 * - Swaps light/dark SVG variants (or resolves CSS tokens in single SVGs) with
 *   no layout shift.
 * - Opens a lazy-loaded, keyboard-accessible zoom/pan modal on click or button press.
 */
export function DocDiagramClient({
  name,
  caption,
  alt,
  svg,
  lightSvg,
  darkSvg,
  aspectRatio,
}: DocDiagramClientProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isVisible, setIsVisible] = useState(
    () => typeof IntersectionObserver === "undefined",
  );
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  const accessibleLabel = alt ?? caption ?? "Diagram";
  const modalTitle = caption ?? name.replace(/-/g, " ");

  useEffect(() => {
    if (isVisible) return;
    const node = frameRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible]);

  return (
    <figure className="my-10">
      <div
        ref={frameRef}
        className="rounded-3xl overflow-hidden bg-bg-elevated shadow-neu-raised relative z-10"
      >
        <div className="flex items-center justify-between px-6 py-4 rounded-t-3xl bg-bg-sunken shadow-neu-sunken-subtle">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-[color-mix(in_srgb,var(--color-text-muted)_40%,transparent)]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[color-mix(in_srgb,var(--color-text-muted)_25%,transparent)]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[color-mix(in_srgb,var(--color-text-muted)_15%,transparent)]" />
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.12em] font-mono text-content-secondary">
              Diagram
            </span>
          </div>

          <button
            ref={triggerRef}
            type="button"
            onClick={() => setIsZoomOpen(true)}
            aria-label="Zoom and pan diagram"
            className="inline-flex items-center gap-1.5 rounded-xl bg-bg-base shadow-neu-raised-sm px-3 py-1.5 text-xs font-medium text-content-secondary hover:text-content-primary hover:shadow-neu-sunken transition-[color,box-shadow] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-primary"
          >
            <Maximize2 size={14} aria-hidden="true" />
            <span className="hidden sm:inline">Expand</span>
          </button>
        </div>

        <div
          onClick={() => setIsZoomOpen(true)}
          style={aspectRatio ? { aspectRatio } : undefined}
          className="w-full overflow-x-auto overflow-y-hidden p-6 sm:p-8 flex items-center justify-center min-h-[200px] bg-bg-elevated cursor-zoom-in"
        >
          {!isVisible ? (
            <div
              role="img"
              aria-label={accessibleLabel}
              className="w-full h-full min-h-[160px] rounded-2xl bg-bg-sunken shadow-neu-sunken animate-pulse"
            />
          ) : (
            <div
              role="img"
              aria-label={accessibleLabel}
              className="w-full flex items-center justify-center [&>div>svg]:max-w-full [&>div>svg]:h-auto [&>div>svg]:min-w-0"
            >
              {lightSvg && darkSvg ? (
                <>
                  <div
                    aria-hidden="true"
                    className="block dark:hidden"
                    dangerouslySetInnerHTML={{ __html: lightSvg }}
                  />
                  <div
                    aria-hidden="true"
                    className="hidden dark:block"
                    dangerouslySetInnerHTML={{ __html: darkSvg }}
                  />
                </>
              ) : (
                <div
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: svg ?? "" }}
                />
              )}
            </div>
          )}
        </div>
      </div>

      {caption && (
        <figcaption className="mt-3 text-center text-sm font-medium text-content-secondary">
          {caption}
        </figcaption>
      )}

      {isZoomOpen && (
        <DocDiagramModal
          title={modalTitle}
          alt={accessibleLabel}
          isOpen={isZoomOpen}
          onClose={() => setIsZoomOpen(false)}
          restoreFocusRef={triggerRef}
          svg={svg}
          lightSvg={lightSvg}
          darkSvg={darkSvg}
        />
      )}
    </figure>
  );
}
