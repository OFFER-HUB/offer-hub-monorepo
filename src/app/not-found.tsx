import type { Metadata } from "next";
import { NotFoundClient } from "./not-found-client";

export { suggestDocsPages } from "./not-found-client";

// Title goes through metadata (root layout template adds "| OFFER-HUB"),
// not a client-side document.title effect.
export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you are looking for does not exist or may have moved.",
};

export default function NotFound() {
  return <NotFoundClient />;
}
