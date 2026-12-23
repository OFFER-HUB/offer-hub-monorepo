import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { LoadingBar } from "@/components/ui/LoadingBar";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/shared/PageHeader";
import { Table, TABLE_CELL_CLASS, TABLE_HEAD_CLASS, TABLE_ROW_CLASS } from "@/components/docs/ParamTable";
import { buildPageMetadata } from "@/lib/seo";
import { cn } from "@/lib/cn";
import { COMPARISON_ROWS, PRICING_FAQ, PRICING_TIERS } from "./pricing.data";

export const metadata: Metadata = buildPageMetadata({
  title: "Pricing",
  description:
    "OFFER-HUB pricing: one free open-source tier you self-host, and custom enterprise support. Compare the two and read the FAQ.",
  keywords: [
    "pricing",
    "open source",
    "self-hosting",
    "enterprise support",
    "escrow pricing",
    "OFFER-HUB",
  ],
  path: "/pricing",
  ogImageAlt: "OFFER-HUB Pricing: open source and self-hosted for free, enterprise support on request",
});

export default function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <LoadingBar />
      <Navbar />

      <main className="flex-grow pt-28 pb-20">
        <section aria-labelledby="pricing-title" className="max-w-7xl mx-auto px-6 lg:px-8">
          <PageHeader
            titleId="pricing-title"
            align="center"
            className="mx-auto max-w-3xl"
            eyebrow="Pricing"
            title={
              <>
                Two ways to run OFFER-HUB. <br className="hidden md:block" /> Neither one is a lock-in.
              </>
            }
            lead="The core is open source and free to self-host. Pay for support only when your rollout needs our team alongside it."
          />

          {/* Exactly two cards, so the grid can never strand one alone in a row. */}
          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
            {PRICING_TIERS.map((tier) => {
              const Icon = tier.icon;

              return (
                <article
                  key={tier.id}
                  className="group flex flex-col rounded-3xl bg-bg-elevated p-8 shadow-neu-raised transition-shadow duration-200 ease-out hover:shadow-neu-raised-hover motion-reduce:transition-none sm:p-10"
                  key={tier.name}
                  className="bg-bg-elevated shadow-neu-raised rounded-3xl p-10 hover:shadow-neu-raised-hover transition-shadow duration-300 ease-out flex flex-col group"
                >
                  <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-2xl bg-bg-base shadow-neu-sunken-subtle">
                    <Icon aria-hidden="true" className="h-7 w-7 text-theme-primary" />
                  </div>

                  <h2 className="mt-5 text-h3 text-content-primary">{tier.name}</h2>
                  <p className="mt-2 text-label uppercase text-theme-primary">{tier.priceLabel}</p>
                  <p className="mt-1 text-small text-content-secondary">{tier.priceNote}</p>
                  <p className="mt-4 text-body text-content-secondary">{tier.description}</p>

                  <ul className="mt-6 flex-grow space-y-3">
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3 text-small text-content-primary">
                        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-theme-primary" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    {tier.ctas.map((cta) => (
                      <Button
                        key={cta.label}
                        href={cta.href}
                        variant={cta.variant}
                        target={cta.external ? "_blank" : undefined}
                        rel={cta.external ? "noopener noreferrer" : undefined}
                        trailingIcon={
                          cta.external ? <ArrowUpRight aria-hidden="true" className="h-4 w-4" /> : undefined
                        }
                        className="w-full sm:w-auto"
                      >
                        {cta.label}
                      </Button>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-20">
            <h2 className="text-h2 text-content-primary">What changes between them</h2>
            <p className="mt-3 max-w-2xl text-body text-content-secondary">
              The platform itself is the same in both columns. Enterprise support changes who is on the
              other end when you need a review or an escalation.
            </p>

            <Table label="Open source and self-hosted compared with enterprise support" className="mt-8">
              <thead>
                <tr>
                  <th scope="col" className={TABLE_HEAD_CLASS}>
                    Included
                  </th>
                  {PRICING_TIERS.map((tier) => (
                    <th key={tier.id} scope="col" className={TABLE_HEAD_CLASS}>
                      {tier.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.label} className={TABLE_ROW_CLASS}>
                    <th
                      scope="row"
                      className={cn(TABLE_CELL_CLASS, "font-semibold text-content-primary")}
                    >
                      {row.label}
                    </th>
                    {PRICING_TIERS.map((tier) => (
                      <td key={tier.id} className={TABLE_CELL_CLASS}>
                        {row.values[tier.id]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>

          <div className="mt-20">
            <h2 className="text-h2 text-content-primary">Frequently asked questions</h2>
            <p className="mt-3 max-w-2xl text-body text-content-secondary">
              Answers come from the product documentation. Where a figure depends on the network or on
              your rollout, this page says so instead of quoting one.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {PRICING_FAQ.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col rounded-3xl bg-bg-elevated p-8 shadow-neu-raised"
                >
                  <h3 className="text-h3 text-content-primary">{item.question}</h3>
                  <p className="mt-3 flex-grow text-small leading-relaxed text-content-secondary">
                    {item.answer}
                  </p>
                  <p className="mt-4 text-xs text-content-muted">Source: {item.source}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="mt-20 flex flex-col items-start gap-6 rounded-3xl bg-bg-elevated p-8 shadow-neu-raised sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div>
              <h2 className="text-h3 text-content-primary">Still weighing the two?</h2>
              <p className="mt-2 max-w-xl text-small text-content-secondary">
                Tell us where your rollout is and we will point you at the path that fits it.
              </p>
            </div>
            <Button href="/contact" variant="secondary" className="w-full shrink-0 sm:w-auto">
              Contact the team
            </Button>
          </div>
          <p className="mt-10 text-center text-sm text-content-secondary">
            Need help choosing the right setup? Reach us through our
            {" "}
            <Link href="/contact" className="inline-flex items-center min-h-11 -my-2.5 text-theme-primary font-semibold hover:underline">
              contact channel
            </Link>
            {" "}
            and we can recommend a path based on your business stage.
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
