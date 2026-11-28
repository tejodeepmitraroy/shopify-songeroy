import { gql } from "@shopify/hydrogen";
import { Link, useLoaderData } from "react-router";
import type { Route } from "./+types/pages.$handle";
import { getStorefront } from "~/lib/shopify.server";

const PAGE_QUERY = gql(
  `#graphql
  query ContentPage($handle: String!) {
    page(handle: $handle) {
      id
      title
      handle
      body
      bodySummary
    }
  }`
);

export function meta({ params }: Route.MetaArgs) {
  const title = params.handle
    ? `${params.handle.replace(/-/g, " ").toUpperCase()} — SONGE ROY`
    : "Page — SONGE ROY";
  return [
    { title },
    { name: "description", content: "Songe Roy brand policies and editorial." },
  ];
}

export async function loader({ params, context, request }: Route.LoaderArgs) {
  const { handle } = params;
  if (!handle) {
    throw new Response("Page not found", { status: 404 });
  }

  try {
    const storefront = getStorefront(context, request);
    const { data } = await storefront.graphql(PAGE_QUERY, {
      variables: { handle },
    });

    if (data?.page) {
      return { page: data.page };
    }
  } catch {
    // Fall through to defaults
  }

  const fallbacks: Record<string, { title: string; body: string }> = {
    about: {
      title: "About Songe Roy",
      body: "<p>Songe Roy is a contemporary fashion house founded on the principles of deliberate design, material longevity, and sustainable artisanship. We collaborate with master craftspeople globally to produce limited-run collections designed for timeless relevance.</p>",
    },
    shipping: {
      title: "Shipping & Delivery",
      body: "<p>We offer carbon-neutral worldwide fulfillment. Standard orders are dispatched within 2 business days. Express courier services are available at checkout with real-time end-to-end tracking.</p>",
    },
    returns: {
      title: "Returns & Exchanges",
      body: "<p>We accept returns of unworn items with original tags within 30 days of delivery. Prepaid return labels are provided for hassle-free worldwide exchanges.</p>",
    },
    privacy: {
      title: "Privacy Policy",
      body: "<p>Your privacy and data protection are paramount. Songe Roy adheres strictly to international privacy frameworks and never sells personal customer information to third parties.</p>",
    },
  };

  const defaultPage = fallbacks[handle.toLowerCase()];
  if (defaultPage) {
    return {
      page: {
        id: `local-${handle}`,
        title: defaultPage.title,
        handle,
        body: defaultPage.body,
        bodySummary: defaultPage.title,
      },
    };
  }

  throw new Response("Page not found", { status: 404 });
}

export default function ContentPage() {
  const { page } = useLoaderData<typeof loader>();

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <nav className="text-xs uppercase tracking-wider text-neutral-500 flex items-center space-x-2">
        <Link to="/" className="hover:text-neutral-900 dark:hover:text-white transition-colors">
          Home
        </Link>
        <span>/</span>
        <span className="text-neutral-900 dark:text-white font-semibold">
          {page.title}
        </span>
      </nav>

      <header className="border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight">
          {page.title}
        </h1>
      </header>

      <div
        className="prose dark:prose-invert max-w-none text-neutral-700 dark:text-neutral-300 leading-relaxed text-sm sm:text-base space-y-4"
        dangerouslySetInnerHTML={{ __html: page.body }}
      />
    </article>
  );
}
