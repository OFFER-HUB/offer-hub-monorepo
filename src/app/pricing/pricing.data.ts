import type { LucideIcon } from "lucide-react";
import { Building2, Code2 } from "lucide-react";

import { GITHUB_REPO_URL } from "@/constants/github";

/**
 * Content for `/pricing`, kept out of the page so the two-tier model, the
 * comparison rows and the FAQ read as data. Copy here must stay traceable to
 * `docs/business/product-overview.md` and `docs/business/glossary.md`; do not
 * add fees, SLAs or metrics that the documentation does not state.
 */

export type PricingTierId = "open-source" | "enterprise-support";

export type PricingCta = {
  label: string;
  href: string;
  /** `primary` is the card's main action, `secondary` the quieter one. */
  variant: "primary" | "secondary";
  external?: boolean;
};

export type PricingTier = {
  id: PricingTierId;
  name: string;
  priceLabel: string;
  /** One line under the price label. Kept short so cards stay aligned. */
  priceNote: string;
  description: string;
  features: string[];
  ctas: PricingCta[];
  icon: LucideIcon;
};

export type ComparisonRow = {
  label: string;
  /** One cell per tier, keyed by tier id so a row can never drift out of order. */
  values: Record<PricingTierId, string>;
};

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
  /** Where the answer comes from, shown to reviewers rather than invented. */
  source: string;
};

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "open-source",
    name: "Open source & self-hosted",
    priceLabel: "Free",
    priceNote: "No licence fee. You run it on your own infrastructure.",
    description:
      "The full OFFER-HUB core, deployed where you already run your stack. Public issues, public roadmap, and community support.",
    features: [
      "Full core: balances, orders, escrow and reconciliation",
      "Self-host on your cloud or on-prem infrastructure",
      "Public issue tracker and public roadmap",
      "Community support through GitHub",
    ],
    ctas: [
      { label: "Start self-hosting", href: "/docs/getting-started", variant: "primary" },
      {
        label: "View on GitHub",
        href: GITHUB_REPO_URL,
        variant: "secondary",
        external: true,
      },
    ],
    icon: Code2,
  },
  {
    id: "enterprise-support",
    name: "Enterprise support",
    priceLabel: "Custom",
    priceNote: "Scoped to your rollout, agreed with our team.",
    description:
      "The same open-source core, with our team alongside your integration, review and escalation needs.",
    features: [
      "Implementation advisory while you integrate",
      "Architecture and integration review",
      "Priority escalation channel",
      "Scope agreed from what your rollout actually needs",
    ],
    ctas: [{ label: "Talk to sales", href: "/contact", variant: "primary" }],
    icon: Building2,
  },
];

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    label: "Core platform",
    values: {
      "open-source": "Full core, self-hosted",
      "enterprise-support": "Full core, self-hosted",
    },
  },
  {
    label: "Updates",
    values: {
      "open-source": "Public releases you deploy on your own cadence",
      "enterprise-support": "Upgrade guidance from our team",
    },
  },
  {
    label: "Support level",
    values: {
      "open-source": "Community support via public GitHub issues",
      "enterprise-support": "Priority escalation channel",
    },
  },
  {
    label: "Architecture review",
    values: {
      "open-source": "Not included",
      "enterprise-support": "Included",
    },
  },
];

export const PRICING_FAQ: FaqItem[] = [
  {
    id: "who-holds-funds",
    question: "Who holds the funds while an order is in escrow?",
    answer:
      "Not OFFER-HUB. Funds are locked in Trustless Work smart contracts on Stellar, and the orchestrator only coordinates the escrow lifecycle around them. Each user works from their own Stellar wallet balance rather than a pooled marketplace account.",
    source: "docs/business/product-overview.md (Non-Custodial Escrow, Per-User Balances)",
  },
  {
    id: "network-fees",
    question: "Are Stellar network fees included?",
    answer:
      "They sit outside the platform. Funding, releasing, refunding or disputing an escrow is a Stellar transaction, and the network fee for those transactions applies on top of running OFFER-HUB itself. We do not quote a figure on this page because it depends on network conditions and on how many transactions your flow makes.",
    source: "docs/business/product-overview.md (Complete Payment Lifecycle), docs/business/glossary.md (Release, Refund)",
  },
  {
    id: "licence",
    question: "Do I need a licence or a key to self-host?",
    answer:
      "No. The core is open source and self-hosting carries no platform licence fee. You follow the getting-started guide, deploy with your own infrastructure, and keep control of runtime, data boundaries and update cadence.",
    source: "docs/business/product-overview.md (Self-Hosted Architecture), docs/business/glossary.md (Non-Custodial)",
  },
  {
    id: "enterprise-scope",
    question: "What does enterprise support actually cover?",
    answer:
      "Implementation advisory, architecture and integration review, and a priority escalation channel, with the scope agreed from your rollout instead of a fixed package. It runs on the same open-source core, so you can start self-hosted and add support later without changing platforms.",
    source: "Issue #1745 target, docs/business/product-overview.md (Solution)",
  },
];
