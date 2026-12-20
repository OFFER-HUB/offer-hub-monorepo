"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchX } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DocsSearchBar } from "@/components/docs/DocsSearchBar";
import { Button } from "@/components/ui/Button";
import docsIndex from "@/data/docs-index.json";

interface DocsEntry {
  title: string;
  link: string;
}

const destinations = [
  { href: "/", label: "Home" },
  { href: "/docs", label: "Documentation" },
  { href: "/docs/sdk/quick-start", label: "SDK quick start" },
  { href: "/contact", label: "Contact" },
];

/** Closest docs pages for a missed /docs path, scored by shared slug words. */
export function suggestDocsPages(pathname: string, entries: DocsEntry[]): DocsEntry[] {
  if (!pathname.startsWith("/docs/")) return [];
  const words = pathname
    .replace(/^\/docs\//, "")
    .split(/[^a-z0-9]+/i)
    .filter((word) => word.length > 2)
    .map((word) => word.toLowerCase());
  if (words.length === 0) return [];
  return entries
    .map((entry) => {
      const haystack = `${entry.title} ${entry.link}`.toLowerCase();
      const score = words.filter((word) => haystack.includes(word)).length;
      return { entry, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ entry }) => entry);
}

export default function NotFound() {
  const pathname = usePathname() ?? "";
  const suggestions = useMemo(
    () => suggestDocsPages(pathname, docsIndex as DocsEntry[]),
    [pathname],
  );

  useEffect(() => {
    document.title = "Page not found | OFFER-HUB";
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-bg-base">
      <Navbar />
      <main className="flex flex-grow items-center justify-center px-4 pb-20 pt-36">
        <section className="w-full max-w-2xl rounded-3xl bg-bg-base p-8 text-center shadow-neu-raised md:p-12">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-bg-sunken text-theme-primary shadow-neu-sunken-subtle">
            <SearchX size={36} strokeWidth={1.7} aria-hidden="true" />
          </div>
          <h1 className="mb-3 text-[40px] font-bold leading-tight text-content-primary">
            Page not found
          </h1>
          <p className="mx-auto mb-8 max-w-md text-base leading-relaxed text-content-secondary">
            The page you are looking for does not exist or may have moved.
          </p>

          <div className="mx-auto mb-8 max-w-xl text-left">
            <DocsSearchBar />
          </div>

          {suggestions.length > 0 && (
            <div className="mb-8 text-left">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-content-secondary">
                Closest documentation pages
              </h2>
              <ul className="flex flex-col">
                {suggestions.map((doc) => (
                  <li key={doc.link}>
                    <Link
                      href={doc.link}
                      className="flex min-h-11 items-center text-base font-semibold text-theme-primary"
                    >
                      {doc.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <nav aria-label="Popular destinations" className="flex flex-wrap items-center justify-center gap-3">
            {destinations.map((destination, index) => (
              <Button
                key={destination.href}
                href={destination.href}
                variant={index === 0 ? "primary" : "secondary"}
              >
                {destination.label}
              </Button>
            ))}
          </nav>
        </section>
      </main>
      <Footer />
    </div>
  );
}
