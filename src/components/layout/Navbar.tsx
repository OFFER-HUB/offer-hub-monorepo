"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { useScrollProgress } from "@/hooks/useScrollProgress";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";

/** Single primary CTA, shared by the desktop bar and the mobile menu. */
export const NAV_CTA = { href: "/docs/getting-started", label: "Get started" } as const;

const navLinks = [
  { href: "/product", label: "Product" },
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How it Works" },
  { href: "/use-cases", label: "Use Cases" },
  { href: "/docs", label: "Docs" },
  { href: "/community", label: "Community" },
  { href: "/pricing", label: "Pricing" },
];

/** Every href the nav renders, "Home" first. */
const NAV_HREFS = ["/", ...navLinks.map((link) => link.href)];

/**
 * Returns the one nav href that should render as active, or null when the
 * current route is not in the nav (e.g. /privacy). Never more than one.
 *
 *  1. An anchor link (/#features) wins when its page is open and the URL hash
 *     is that anchor. usePathname() never includes the hash, so the caller
 *     passes it separately.
 *  2. Otherwise the longest path link that equals the pathname or is a parent
 *     segment of it (/docs for /docs/getting-started, not /docsx).
 *     "/" only matches the home page itself.
 */
export function getActiveNavHref(
  pathname: string,
  hash = "",
  hrefs: readonly string[] = NAV_HREFS,
): string | null {
  if (hash) {
    const anchor = hrefs.find((href) => {
      const i = href.indexOf("#");
      return i >= 0 && (href.slice(0, i) || "/") === pathname && href.slice(i) === hash;
    });
    if (anchor) return anchor;
  }

  let best: string | null = null;
  for (const href of hrefs) {
    if (href.includes("#")) continue;
    const matches =
      href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
    if (matches && (best === null || href.length > best.length)) best = href;
  }
  return best;
}

/** True when `href` is the single active nav item for this location. */
export function isLinkActive(href: string, pathname: string, hash = ""): boolean {
  return getActiveNavHref(pathname, hash) === href;
}

/** The "#anchor" part of an href, or "" when it has none. */
function hashOf(href: string): string {
  const i = href.indexOf("#");
  return i >= 0 ? href.slice(i) : "";
}

/**
 * Tracks window.location.hash. Next.js changes the hash with pushState, which
 * fires no hashchange event, so nav clicks also report it through setHash.
 */
function useLocationHash(pathname: string): [string, (hash: string) => void] {
  const [hash, setHash] = useState("");
  useEffect(() => {
    const read = () => setHash(window.location.hash);
    read();
    window.addEventListener("hashchange", read);
    window.addEventListener("popstate", read);
    return () => {
      window.removeEventListener("hashchange", read);
      window.removeEventListener("popstate", read);
    };
  }, [pathname]);
  return [hash, setHash];
}

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const [hash, setHash] = useLocationHash(pathname);
  const scrollY = useScrollProgress();
  const isScrolled = scrollY > 12;

  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useFocusTrap({
    containerRef: menuRef,
    isActive: isMenuOpen,
    onEscape: () => setIsMenuOpen(false),
    restoreFocusRef: toggleRef,
  });

  useBodyScrollLock(isMenuOpen);

  return (
    <>
      <header
        className={cn(
          "fixed top-4 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:max-w-6xl xl:max-w-7xl md:w-full z-[500] transition-shadow duration-300 ease-out rounded-full bg-bg-base print:hidden",
          isScrolled
            ? "shadow-neu-raised py-1"
            : "shadow-neu-raised-sm py-2"
        )}
      >
        <nav className="px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* ── Logo ── */}
            <Link
              href="/"
              aria-label="OFFER-HUB home"
              onClick={() => setHash("")}
              className="flex items-center gap-2.5 flex-shrink-0 min-h-11 min-w-11 rounded-xl"
            >
              <Logo height={40} />
            </Link>

            {/* ── Desktop nav links ── */}
            <div className="hidden lg:flex items-center gap-1 xl:gap-2">
              <Link
                href="/"
                aria-current={isLinkActive("/", pathname, hash) ? "page" : undefined}
                onClick={() => setHash("")}
                className={cn(
                  "px-3 py-2 rounded-full text-[13px] xl:text-sm font-medium",
                  "transition-[color,box-shadow] duration-300 ease-out bg-bg-base",
                  isLinkActive("/", pathname, hash)
                    ? "text-content-primary shadow-neu-sunken-subtle"
                    : "text-content-secondary hover:text-content-primary hover:shadow-neu-sunken-subtle"
                )}
              >
                Home
              </Link>
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isLinkActive(link.href, pathname, hash) ? "page" : undefined}
                  onClick={() => setHash(hashOf(link.href))}
                  className={cn(
                    "px-3 py-2 rounded-full text-[13px] xl:text-sm font-medium",
                    "transition-[color,box-shadow] duration-300 ease-out bg-bg-base",
                    isLinkActive(link.href, pathname, hash)
                      ? "text-content-primary shadow-neu-sunken-subtle"
                      : "text-content-secondary hover:text-content-primary hover:shadow-neu-sunken-subtle"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* ── Desktop theme toggle ── */}
            <div className="hidden lg:flex items-center gap-3">
              <ThemeToggle />
              <Button href={NAV_CTA.href} size="sm">
                {NAV_CTA.label}
              </Button>
            </div>

            {/* ── Mobile hamburger ── */}
            <button
              ref={toggleRef}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              className="lg:hidden inline-flex items-center justify-center min-w-11 min-h-11 p-2 rounded-full transition-shadow duration-300 ease-out bg-bg-base text-content-secondary shadow-neu-raised hover:shadow-neu-sunken-subtle"
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>
      </header>

      {/* ── Mobile menu overlay ── */}
      {isMenuOpen && (
        <>
          {/* Backdrop */}
          <div
            aria-hidden="true"
            className="lg:hidden fixed inset-0 z-[499] bg-black/20 dark:bg-black/40 backdrop-blur-sm animate-fadeIn cursor-pointer"
            onClick={() => setIsMenuOpen(false)}
          />

          {/* Menu panel */}
          <div
            id="mobile-menu"
            ref={menuRef}
            className="lg:hidden fixed top-24 left-4 right-4 z-[501] p-6 rounded-3xl bg-bg-base shadow-neu-raised animate-fadeInUp"
          >
            <div className="flex flex-col gap-2">
              <Link
                href="/"
                aria-current={isLinkActive("/", pathname, hash) ? "page" : undefined}
                className={cn(
                  "px-4 py-3.5 rounded-2xl text-sm font-medium transition-colors duration-300 ease-out",
                  isLinkActive("/", pathname, hash)
                    ? "text-content-primary bg-white/50 dark:bg-white/5 shadow-neu-sunken-subtle"
                    : "text-content-secondary hover:text-content-primary hover:bg-white/30 dark:hover:bg-white/5"
                )}
                onClick={() => {
                  setHash("");
                  setIsMenuOpen(false);
                }}
              >
                Home
              </Link>
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-4 py-3.5 rounded-2xl text-sm font-medium transition-colors duration-300 ease-out",
                    isLinkActive(link.href, pathname, hash)
                      ? "text-content-primary bg-white/50 dark:bg-white/5 shadow-neu-sunken-subtle"
                      : "text-content-secondary hover:text-content-primary hover:bg-white/30 dark:hover:bg-white/5"
                  )}
                  aria-current={isLinkActive(link.href, pathname, hash) ? "page" : undefined}
                  onClick={() => {
                    setHash(hashOf(link.href));
                    setIsMenuOpen(false);
                  }}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="mt-6 pt-6 border-t border-theme-border/50 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-content-secondary">Theme</span>
                <ThemeToggle />
              </div>
              <Button href={NAV_CTA.href} className="w-full" onClick={() => setIsMenuOpen(false)}>
                {NAV_CTA.label}
              </Button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
