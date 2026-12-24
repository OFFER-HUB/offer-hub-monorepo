"use client";

import { useCallback, useRef, useState } from "react";
import { RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { cn } from "@/lib/cn";

export interface DocDiagramModalProps {
  title: string;
  alt: string;
  isOpen: boolean;
  onClose: () => void;
  restoreFocusRef?: React.RefObject<HTMLElement | null>;
  svg?: string;
  lightSvg?: string;
  darkSvg?: string;
}

const MIN_SCALE = 0.5;
const MAX_SCALE = 3;
const SCALE_STEP = 0.25;
const PAN_STEP = 40;

function clampScale(value: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, Number(value.toFixed(2))));
}

/**
 * Accessible zoom-and-pan modal for DocDiagram.
 * Supports pointer drag, wheel zoom, keyboard shortcuts (+/-/0/Arrows/Escape),
 * focus trapping, and body scroll locking using design-system tokens only.
 */
export function DocDiagramModal({
  title,
  alt,
  isOpen,
  onClose,
  restoreFocusRef,
  svg,
  lightSvg,
  darkSvg,
}: DocDiagramModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ x: number; y: number; originX: number; originY: number } | null>(null);

  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  useBodyScrollLock(isOpen);
  useFocusTrap({
    containerRef: dialogRef,
    isActive: isOpen,
    onEscape: onClose,
    restoreFocusRef,
  });

  const zoomIn = useCallback(() => {
    setScale((prev) => clampScale(prev + SCALE_STEP));
  }, []);

  const zoomOut = useCallback(() => {
    setScale((prev) => clampScale(prev - SCALE_STEP));
  }, []);

  const resetView = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      zoomIn();
    } else if (e.key === "-") {
      e.preventDefault();
      zoomOut();
    } else if (e.key === "0") {
      e.preventDefault();
      resetView();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOffset((prev) => ({ ...prev, y: prev.y + PAN_STEP }));
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setOffset((prev) => ({ ...prev, y: prev.y - PAN_STEP }));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setOffset((prev) => ({ ...prev, x: prev.x + PAN_STEP }));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setOffset((prev) => ({ ...prev, x: prev.x - PAN_STEP }));
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      originX: offset.x,
      originY: offset.y,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffset({
      x: dragStartRef.current.originX + dx,
      y: dragStartRef.current.originY + dy,
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    dragStartRef.current = null;
    setIsDragging(false);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.15 : -0.15;
    setScale((prev) => clampScale(prev + delta));
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-[color-mix(in_srgb,var(--color-bg-base)_90%,transparent)] backdrop-blur-sm p-3 sm:p-6 md:p-8"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onKeyDown={handleKeyDown}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-6xl h-[88vh] rounded-3xl bg-bg-elevated shadow-neu-raised flex flex-col p-4 sm:p-6 md:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 shrink-0">
          <span className="text-xs font-bold uppercase tracking-[0.12em] font-mono text-content-secondary truncate">
            {title}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={zoomOut}
              disabled={scale <= MIN_SCALE}
              aria-label="Zoom out"
              className="rounded-xl bg-bg-base shadow-neu-raised-sm p-2 text-content-secondary hover:text-content-primary hover:shadow-neu-sunken disabled:opacity-40 transition-[color,box-shadow] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-primary"
            >
              <ZoomOut size={16} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={resetView}
              aria-label="Reset zoom and pan"
              className="inline-flex items-center gap-1.5 rounded-xl bg-bg-base shadow-neu-raised-sm px-3 py-2 text-xs font-mono font-semibold text-content-secondary hover:text-content-primary hover:shadow-neu-sunken transition-[color,box-shadow] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-primary"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>{Math.round(scale * 100)}%</span>
            </button>

            <button
              type="button"
              onClick={zoomIn}
              disabled={scale >= MAX_SCALE}
              aria-label="Zoom in"
              className="rounded-xl bg-bg-base shadow-neu-raised-sm p-2 text-content-secondary hover:text-content-primary hover:shadow-neu-sunken disabled:opacity-40 transition-[color,box-shadow] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-primary"
            >
              <ZoomIn size={16} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close diagram modal"
              className="rounded-xl bg-bg-base shadow-neu-raised-sm p-2 text-content-secondary hover:text-content-primary hover:shadow-neu-sunken transition-[color,box-shadow] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-primary"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-label="Zoomable and pannable diagram canvas. Use arrow keys to pan and plus or minus to zoom."
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          className={cn(
            "flex-1 w-full rounded-3xl bg-bg-base shadow-neu-sunken overflow-hidden flex items-center justify-center p-4 sm:p-6 select-none touch-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-primary",
            isDragging ? "cursor-grabbing" : "cursor-grab",
          )}
        >
          <div
            role="img"
            aria-label={alt}
            style={{
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
              transformOrigin: "center center",
            }}
            className="transition-transform duration-75 ease-out max-w-full max-h-full [&>div>svg]:max-w-full [&>div>svg]:h-auto"
          >
            {lightSvg && darkSvg ? (
              <>
                <div
                  aria-hidden="true"
                  className="block dark:hidden [&>svg]:max-w-full [&>svg]:h-auto"
                  dangerouslySetInnerHTML={{ __html: lightSvg }}
                />
                <div
                  aria-hidden="true"
                  className="hidden dark:block [&>svg]:max-w-full [&>svg]:h-auto"
                  dangerouslySetInnerHTML={{ __html: darkSvg }}
                />
              </>
            ) : (
              <div
                aria-hidden="true"
                className="[&>svg]:max-w-full [&>svg]:h-auto"
                dangerouslySetInnerHTML={{ __html: svg ?? "" }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
