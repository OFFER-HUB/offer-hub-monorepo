import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { DocDiagram } from "../DocDiagram";

const SAMPLE_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100"><style>.oh-node path { fill: var(--color-bg-elevated); }</style><g class="node oh-node"><title>A</title><path d="M0,0" /></g></svg>';

const LIGHT_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100"><g data-variant="light"><rect width="10" height="10" /></g></svg>';

const DARK_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100"><g data-variant="dark"><rect width="10" height="10" /></g></svg>';

vi.mock("node:fs", () => ({
  default: {
    readFileSync: vi.fn(),
  },
}));

describe("DocDiagram", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(private callback: IntersectionObserverCallback) {}
        observe() {
          this.callback(
            [{ isIntersecting: true } as IntersectionObserverEntry],
            this as unknown as IntersectionObserver,
          );
        }
        unobserve() {}
        disconnect() {}
        takeRecords() {
          return [];
        }
      },
    );
  });

  it("renders single SVG with caption, role=img alt text, and aspect ratio", async () => {
    const fs = (await import("node:fs")).default;
    vi.mocked(fs.readFileSync).mockImplementation((filePath) => {
      if (String(filePath).endsWith("order-state-machine.svg")) {
        return SAMPLE_SVG;
      }
      throw new Error("ENOENT");
    });

    render(
      <DocDiagram
        name="order-state-machine"
        caption="Order state machine"
        alt="Order lifecycle state transitions"
      />,
    );

    expect(screen.getByText("Order state machine")).toBeInTheDocument();
    const img = screen.getByRole("img", { name: "Order lifecycle state transitions" });
    expect(img).toBeInTheDocument();
    expect(img.querySelector("svg")).toBeInTheDocument();
    expect(img.parentElement).toHaveStyle({ aspectRatio: "200 / 100" });
  });

  it("falls back to caption and then 'Diagram' for role=img aria-label", async () => {
    const fs = (await import("node:fs")).default;
    vi.mocked(fs.readFileSync).mockImplementation((filePath) => {
      if (String(filePath).endsWith("order-state-machine.svg")) {
        return SAMPLE_SVG;
      }
      throw new Error("ENOENT");
    });

    const { rerender } = render(
      <DocDiagram name="order-state-machine" caption="Caption fallback" />,
    );
    expect(screen.getByRole("img", { name: "Caption fallback" })).toBeInTheDocument();

    rerender(<DocDiagram name="order-state-machine" />);
    expect(screen.getByRole("img", { name: "Diagram" })).toBeInTheDocument();
  });

  it("renders light and dark SVG variants with theme swap classes when both exist", async () => {
    const fs = (await import("node:fs")).default;
    vi.mocked(fs.readFileSync).mockImplementation((filePath) => {
      const p = String(filePath);
      if (p.endsWith("wallet-flow-light.svg")) return LIGHT_SVG;
      if (p.endsWith("wallet-flow-dark.svg")) return DARK_SVG;
      throw new Error("ENOENT");
    });

    render(<DocDiagram name="wallet-flow" alt="Wallet flow" />);

    const img = screen.getByRole("img", { name: "Wallet flow" });
    const lightEl = img.querySelector('[data-variant="light"]')?.closest("div");
    const darkEl = img.querySelector('[data-variant="dark"]')?.closest("div");

    expect(lightEl).toHaveClass("block", "dark:hidden");
    expect(darkEl).toHaveClass("hidden", "dark:block");
  });

  it("falls back gracefully without colored borders when SVG is missing", async () => {
    const fs = (await import("node:fs")).default;
    vi.mocked(fs.readFileSync).mockImplementation(() => {
      throw new Error("ENOENT");
    });

    const { container } = render(<DocDiagram name="missing-diagram" />);

    expect(screen.getByText("Diagram not found")).toBeInTheDocument();
    expect(screen.getByText(/missing-diagram\.svg/)).toBeInTheDocument();
    expect(container.innerHTML).not.toMatch(/border-l-4|border-theme-|red-\d+|amber-\d+/);
  });

  it("opens zoom/pan modal, supports zoom/pan controls and keyboard navigation, and closes on Escape", async () => {
    const fs = (await import("node:fs")).default;
    vi.mocked(fs.readFileSync).mockImplementation((filePath) => {
      if (String(filePath).endsWith("order-state-machine.svg")) {
        return SAMPLE_SVG;
      }
      throw new Error("ENOENT");
    });

    render(
      <DocDiagram
        name="order-state-machine"
        caption="Order state machine"
        alt="Order lifecycle state transitions"
      />,
    );

    const expandButton = screen.getByRole("button", { name: "Zoom and pan diagram" });
    fireEvent.click(expandButton);

    const dialog = await screen.findByRole("dialog", { name: "Order state machine" });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText("100%")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(screen.getByText("125%")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Zoom out" }));
    expect(screen.getByText("100%")).toBeInTheDocument();

    fireEvent.keyDown(dialog, { key: "+" });
    expect(screen.getByText("125%")).toBeInTheDocument();

    fireEvent.keyDown(dialog, { key: "ArrowRight" });
    fireEvent.keyDown(dialog, { key: "0" });
    expect(screen.getByText("100%")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("defers SVG mounting until IntersectionObserver reports intersection", async () => {
    let triggerIntersect: ((isIntersecting: boolean) => void) | undefined;
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(private callback: IntersectionObserverCallback) {
          triggerIntersect = (isIntersecting: boolean) => {
            this.callback(
              [{ isIntersecting } as IntersectionObserverEntry],
              this as unknown as IntersectionObserver,
            );
          };
        }
        observe() {}
        unobserve() {}
        disconnect() {}
        takeRecords() {
          return [];
        }
      },
    );

    const fs = (await import("node:fs")).default;
    vi.mocked(fs.readFileSync).mockImplementation((filePath) => {
      if (String(filePath).endsWith("order-state-machine.svg")) {
        return SAMPLE_SVG;
      }
      throw new Error("ENOENT");
    });

    render(<DocDiagram name="order-state-machine" alt="Lazy diagram" />);

    const imgBefore = screen.getByRole("img", { name: "Lazy diagram" });
    expect(imgBefore.querySelector("svg")).not.toBeInTheDocument();

    const { act } = await import("@testing-library/react");
    act(() => {
      triggerIntersect?.(true);
    });

    const imgAfter = screen.getByRole("img", { name: "Lazy diagram" });
    expect(imgAfter.querySelector("svg")).toBeInTheDocument();
  });
});
