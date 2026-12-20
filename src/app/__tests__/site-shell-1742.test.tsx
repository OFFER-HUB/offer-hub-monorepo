import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/layout/Navbar", () => ({
  Navbar: () => <nav aria-label="Site" />,
}));
vi.mock("@/components/layout/Footer", () => ({
  Footer: () => <footer aria-label="Site footer" />,
}));
vi.mock("@/components/docs/DocsSearchBar", () => ({
  DocsSearchBar: () => <input aria-label="Search documentation" />,
}));
vi.mock("@/data/docs-index.json", () => ({
  default: [
    { title: "SDK Quick Start", link: "/docs/sdk/quick-start" },
    { title: "Orders", link: "/docs/sdk/orders" },
    { title: "Privacy", link: "/privacy" },
  ],
}));
vi.mock("next/navigation", () => ({
  usePathname: () => "/docs/sdk/quick-strt",
}));

import NotFound, { suggestDocsPages } from "../not-found";
import ContactPage from "../contact/page";

describe("site shell (#1742)", () => {
  it("404 renders shell, plain copy, search, destinations and docs suggestions", () => {
    render(<NotFound />);
    expect(screen.getByLabelText("Site")).toBeTruthy();
    expect(screen.getByLabelText("Site footer")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Page not found" })).toBeTruthy();
    expect(screen.getByLabelText("Search documentation")).toBeTruthy();
    for (const label of ["Home", "Documentation", "SDK quick start", "Contact"]) {
      expect(screen.getByRole("link", { name: label })).toBeTruthy();
    }
    expect(screen.getByRole("link", { name: "SDK Quick Start" })).toBeTruthy();
    expect(document.title).toBe("Page not found | OFFER-HUB");
  });

  it("suggestDocsPages only suggests for /docs misses, capped at 3", () => {
    const entries = [
      { title: "SDK Orders", link: "/docs/sdk/orders" },
      { title: "SDK Wallet", link: "/docs/sdk/wallet" },
      { title: "SDK Users", link: "/docs/sdk/users" },
      { title: "SDK Payouts", link: "/docs/sdk/payouts" },
    ];
    expect(suggestDocsPages("/pricing", entries)).toEqual([]);
    expect(suggestDocsPages("/docs/sdk/order", entries)).toHaveLength(3);
  });

  it("contact renders shell with next steps and community links", () => {
    render(<ContactPage />);
    expect(screen.getByLabelText("Site")).toBeTruthy();
    expect(screen.getByLabelText("Site footer")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "What happens next" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Technical question?" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Discord" })).toBeTruthy();
  });
});
