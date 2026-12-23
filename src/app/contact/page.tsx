import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "./ContactForm";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SOCIAL_DISCORD, SOCIAL_TELEGRAM } from "@/constants/social";
import { buildPageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/shared/PageHeader";

// Title was "Contact Sales | OFFER-HUB", which the root layout's "%s | OFFER-HUB"
// template rendered as "Contact Sales | OFFER-HUB | OFFER-HUB".
export const metadata: Metadata = buildPageMetadata({
  title: "Contact Sales",
  description:
    "Contact OFFER-HUB sales for enterprise inquiries — tell us about your company, needs, and we'll reach out to discuss enterprise integrations and support.",
  keywords: [
    "contact",
    "sales",
    "enterprise",
    "support",
    "integrations",
    "OFFER-HUB",
  ],
  path: "/contact",
  ogImageAlt: "Contact OFFER-HUB Sales — enterprise integrations and support",
});

const nextSteps = [
  "We read your message and route it to the right team.",
  "We reply to your work email to arrange a short call.",
  "On the call we map your integration and agree next steps.",
];

const communityLinks = [
  { href: "/docs", label: "Documentation", external: false },
  { href: "/community", label: "Community", external: false },
  { href: SOCIAL_DISCORD, label: "Discord", external: true },
  { href: SOCIAL_TELEGRAM, label: "Telegram", external: true },
];

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <Navbar />
      <main className="flex-grow pt-28 pb-20">
        <section className="max-w-6xl mx-auto px-6 lg:px-8">
          <PageHeader
            align="center"
            className="mb-12"
            eyebrow="Contact"
            title="Contact Sales"
            lead="Share some details about your company and use case — we'll follow up to discuss enterprise integrations, SLAs, and pricing."
          />

          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start">
            <ContactForm />

            <aside className="flex flex-col gap-6">
              <div className="rounded-3xl bg-bg-base p-6 shadow-neu-raised-sm">
                <h2 className="mb-4 text-xl font-bold text-content-primary">What happens next</h2>
                <ol className="flex flex-col gap-4">
                  {nextSteps.map((step, index) => (
                    <li key={step} className="flex gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bg-sunken text-sm font-bold text-theme-primary shadow-neu-sunken-subtle">
                        {index + 1}
                      </span>
                      <span className="text-base leading-relaxed text-content-secondary">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-3xl bg-bg-base p-6 shadow-neu-raised-sm">
                <h2 className="mb-3 text-xl font-bold text-content-primary">Technical question?</h2>
                <p className="mb-4 text-base leading-relaxed text-content-secondary">
                  Ask the community, or check the documentation first — most integration answers live there.
                </p>
                <ul className="flex flex-col">
                  {communityLinks.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
                        className="flex min-h-11 items-center text-base font-semibold text-theme-primary"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-3xl bg-bg-base p-6 shadow-neu-raised-sm">
                <h2 className="mb-3 text-xl font-bold text-content-primary">Contact address</h2>
                <p className="text-base leading-relaxed text-content-secondary">
                  This form is our contact address for sales, general, legal and privacy inquiries — no mailbox is published, so nothing gets lost in an unmonitored inbox.
                </p>
              </div>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
