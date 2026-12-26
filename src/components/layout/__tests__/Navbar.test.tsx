import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { getActiveNavHref, isLinkActive, Navbar } from "../Navbar";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

const pathnameMock = vi.fn(() => "/");
vi.mock("next/navigation", () => ({
  usePathname: () => pathnameMock(),
}));

const NAV_HREFS = [
  "/",
  "/product",
  "/#features",
  "/#how-it-works",
  "/use-cases",
  "/docs",
  "/community",
  "/pricing",
];

/** Every nav href that isLinkActive reports as active. */
function activeHrefs(pathname: string, hash = ""): string[] {
  return NAV_HREFS.filter((href) => isLinkActive(href, pathname, hash));
}

describe("getActiveNavHref / isLinkActive", () => {
  it("marks only Home on / with no hash (anchors are not all active)", () => {
    expect(activeHrefs("/")).toEqual(["/"]);
  });

  it("marks only the matching anchor on /#features and /#how-it-works", () => {
    expect(activeHrefs("/", "#features")).toEqual(["/#features"]);
    expect(activeHrefs("/", "#how-it-works")).toEqual(["/#how-it-works"]);
  });

  it("falls back to Home for a hash that is not a nav anchor", () => {
    expect(activeHrefs("/", "#faq")).toEqual(["/"]);
  });

  it("ignores the hash on other pages", () => {
    expect(activeHrefs("/docs", "#features")).toEqual(["/docs"]);
  });

  it("marks the parent section on nested routes", () => {
    expect(activeHrefs("/docs/getting-started")).toEqual(["/docs"]);
    expect(activeHrefs("/docs/guide/style-guide")).toEqual(["/docs"]);
    expect(activeHrefs("/use-cases/freelance")).toEqual(["/use-cases"]);
    expect(activeHrefs("/pricing")).toEqual(["/pricing"]);
  });

  it("matches whole path segments only", () => {
    expect(activeHrefs("/docsearch")).toEqual([]);
    expect(activeHrefs("/products")).toEqual([]);
  });

  it("marks nothing on routes outside the nav", () => {
    expect(activeHrefs("/privacy")).toEqual([]);
    expect(getActiveNavHref("/terms")).toBeNull();
  });

  it("never marks more than one item, for every route and hash", () => {
    const paths = ["/", "/product", "/docs", "/docs/a/b", "/community", "/pricing", "/use-cases", "/x"];
    const hashes = ["", "#features", "#how-it-works", "#other"];
    for (const p of paths) for (const h of hashes) {
      expect(activeHrefs(p, h).length).toBeLessThanOrEqual(1);
    }
  });

  it("prefers the longest matching path", () => {
    expect(getActiveNavHref("/docs/guide/x", "", ["/", "/docs", "/docs/guide"])).toBe("/docs/guide");
  });
});

describe("<Navbar /> active item", () => {
  beforeEach(() => {
    pathnameMock.mockReturnValue("/");
    window.history.replaceState(null, "", "/");
  });
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  const renderNavbar = () =>
    render(
      <ThemeProvider>
        <Navbar />
      </ThemeProvider>,
    );

  const current = () =>
    Array.from(document.querySelectorAll("[aria-current=page]")).map((el) => el.textContent?.trim());

  it("renders exactly one active item on /", () => {
    renderNavbar();
    expect(current()).toEqual(["Home"]);
  });

  it("keeps one active item per list when the mobile menu is open", () => {
    renderNavbar();
    fireEvent.click(screen.getByRole("button", { name: "Toggle menu" }));
    // the desktop bar and the mobile menu each mark Home, and nothing else
    expect(current()).toEqual(["Home", "Home"]);
  });

  it("moves the active state to Features when it is clicked", () => {
    renderNavbar();
    fireEvent.click(screen.getAllByRole("link", { name: "Features" })[0]);
    expect(current()).toEqual(["Features"]);
  });

  it("reads the hash already in the URL on load", () => {
    window.history.replaceState(null, "", "/#how-it-works");
    renderNavbar();
    expect(current()).toEqual(["How it Works"]);
  });

  it("marks Docs on a nested docs route", () => {
    pathnameMock.mockReturnValue("/docs/getting-started");
    renderNavbar();
    expect(current()).toEqual(["Docs"]);
  });
});
