import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";

import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { axe } from "@/test/axe";
import PricingPage from "../page";
import { COMPARISON_ROWS, PRICING_FAQ, PRICING_TIERS } from "../pricing.data";

/**
 * `/pricing` regressions from issue #1745: three cards that described the same
 * free product twice, a third grid column that could strand the paid tier
 * alone in a row, and no comparison or FAQ for a visitor to decide with.
 *
 * These assertions pin the two-tier model, the shared table surface and the
 * tap-target heights that the acceptance criteria spell out.
 */

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn(), back: vi.fn() }),
  usePathname: () => "/pricing",
  useSearchParams: () => new URLSearchParams(),
}));

function renderPage() {
  return render(
    <ThemeProvider>
      <PricingPage />
    </ThemeProvider>,
  );
}

describe("/pricing", () => {
  it("renders exactly two tiers, each once", () => {
    renderPage();

    const tierHeadings = PRICING_TIERS.map((tier) =>
      screen.getByRole("heading", { level: 2, name: tier.name }),
    );

    expect(tierHeadings).toHaveLength(2);
    expect(tierHeadings[0]).toHaveTextContent("Open source & self-hosted");
    expect(tierHeadings[1]).toHaveTextContent("Enterprise support");
  });

  it("keeps one free tier and one custom tier, with no duplicate free offer", () => {
    const freeTiers = PRICING_TIERS.filter((tier) => /free/i.test(tier.priceLabel));
    const customTiers = PRICING_TIERS.filter((tier) => /custom/i.test(tier.priceLabel));

    expect(PRICING_TIERS).toHaveLength(2);
    expect(freeTiers).toHaveLength(1);
    expect(customTiers).toHaveLength(1);
  });

  it("never asks for a third grid column that could orphan a card", () => {
    const { container } = renderPage();

    const grids = Array.from(container.querySelectorAll(".grid"));
    expect(grids.length).toBeGreaterThan(0);

    for (const grid of grids) {
      expect(grid.className).not.toMatch(/\b(lg|xl|2xl):grid-cols-3\b/);
    }

    // The tier grid itself is one column on mobile, two from `md` up.
    const tierGrid = screen
      .getByRole("heading", { level: 2, name: "Open source & self-hosted" })
      .closest("div.grid");
    expect(tierGrid).not.toBeNull();
    expect(tierGrid).toHaveClass("grid-cols-1", "md:grid-cols-2");
  });

  it("compares the two tiers in a shared, labelled table", () => {
    renderPage();

    const table = screen.getByRole("table");
    expect(table).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /compared with enterprise support/i })).toBeInTheDocument();

    const headerCells = within(table).getAllByRole("columnheader");
    expect(headerCells.map((cell) => cell.textContent)).toEqual([
      "Included",
      "Open source & self-hosted",
      "Enterprise support",
    ]);

    const rowHeaders = within(table).getAllByRole("rowheader");
    expect(rowHeaders.map((cell) => cell.textContent)).toEqual(
      COMPARISON_ROWS.map((row) => row.label),
    );
    expect(COMPARISON_ROWS.map((row) => row.label)).toEqual([
      "Core platform",
      "Updates",
      "Support level",
      "Architecture review",
    ]);
  });

  it("answers the questions #1745 asks for, without inventing fees or SLAs", () => {
    renderPage();

    for (const item of PRICING_FAQ) {
      expect(screen.getByRole("heading", { level: 3, name: item.question })).toBeInTheDocument();
    }

    expect(PRICING_FAQ.length).toBeGreaterThanOrEqual(3);
    expect(PRICING_FAQ.length).toBeLessThanOrEqual(4);

    const answers = PRICING_FAQ.map((item) => item.answer).join(" ");
    // No currency amounts or numeric SLAs: the docs state neither.
    expect(answers).not.toMatch(/[$€£]\s?\d/);
    expect(answers).not.toMatch(/\b\d+\s?(hour|hours|hrs|day|days)\b/i);
  });

  it("points the primary and secondary actions at the documented targets", () => {
    renderPage();

    expect(screen.getByRole("link", { name: "Start self-hosting" })).toHaveAttribute(
      "href",
      "/docs/getting-started",
    );

    const github = screen.getByRole("link", { name: /View on GitHub/i });
    expect(github).toHaveAttribute("href", expect.stringContaining("github.com"));
    expect(github).toHaveAttribute("target", "_blank");
    expect(github).toHaveAttribute("rel", "noopener noreferrer");

    expect(screen.getByRole("link", { name: "Talk to sales" })).toHaveAttribute("href", "/contact");
    expect(screen.getByRole("link", { name: "Contact the team" })).toHaveAttribute("href", "/contact");
  });

  it("gives every action a 44px minimum height at 390px", () => {
    renderPage();

    // Scope to the page body: the shared Footer owns its own link sizing.
    const main = screen.getAllByRole("main")[0];
    const actions = within(main).getAllByRole("link");
    expect(actions.length).toBeGreaterThan(0);

    for (const action of actions) {
      expect(action.className).toMatch(/\bh-(11|12)\b/);
    }
  });

  it("has no axe violations in the page body", async () => {
    renderPage();

    // The shared Footer's heading order is a site-wide, pre-existing issue
    // tracked outside this page, so the scan covers what /pricing owns.
    const main = screen.getAllByRole("main")[0];

    expect(await axe(main)).toHaveNoViolations();
  });
});
