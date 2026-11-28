import { gql } from "@shopify/hydrogen";
import { Link, useLoaderData } from "react-router";
import type { Route } from "./+types/home";
import { CollectionCard } from "~/components/collection/collection-card";
import { ProductGrid } from "~/components/product/product-grid";
import { getStorefront } from "~/lib/shopify.server";

const HOME_QUERY = gql(
  `#graphql
  query HomeQuery {
    products(first: 8) {
      nodes {
        id
        title
        handle
        availableForSale
        featuredImage {
          url
          altText
          width
          height
        }
        priceRange {
          minVariantPrice {
            amount
            currencyCode
          }
        }
        compareAtPriceRange {
          minVariantPrice {
            amount
            currencyCode
          }
        }
      }
    }
    collections(first: 4) {
      nodes {
        id
        title
        handle
        description
        image {
          url
          altText
        }
      }
    }
  }`
);

export function meta({}: Route.MetaArgs) {
  return [
    { title: "SONGE ROY — Curated Luxury & Essentials" },
    {
      name: "description",
      content:
        "Explore timeless craftsmanship and sustainable luxury fashion with Songe Roy.",
    },
  ];
}

export async function loader({ context, request }: Route.LoaderArgs) {
  const storefront = getStorefront(context, request);
  const { data } = await storefront.graphql(HOME_QUERY);

  return {
    products: data?.products?.nodes || [],
    collections: data?.collections?.nodes || [],
  };
}

export default function Home() {
  const { products, collections } = useLoaderData<typeof loader>();

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative bg-neutral-900 text-white min-h-[550px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#ffffff33_1px,#0a0a0a_1px)] [background-size:24px_24px]" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center space-y-6">
          <p className="text-xs uppercase tracking-[0.3em] text-neutral-300 font-semibold">
            Spring &bull; Summer Edition
          </p>
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-serif font-bold tracking-tight leading-tight">
            The Modern Standard of Everyday Luxury
          </h1>
          <p className="text-base sm:text-lg text-neutral-300 max-w-2xl mx-auto font-light leading-relaxed">
            Thoughtfully crafted silhouettes, sustainable textiles, and enduring design made for life in motion.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/collections"
              className="w-full sm:w-auto px-8 py-3.5 bg-white text-neutral-950 font-semibold text-sm tracking-wider uppercase rounded hover:bg-neutral-100 transition-colors"
            >
              Shop Collections
            </Link>
            <Link
              to="/search"
              className="w-full sm:w-auto px-8 py-3.5 border border-neutral-600 text-white font-semibold text-sm tracking-wider uppercase rounded hover:bg-white/10 transition-colors"
            >
              Explore Catalog
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight">
              Featured Arrivals
            </h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
              Handpicked pieces designed to effortlessly anchor your wardrobe.
            </p>
          </div>
          <Link
            to="/collections"
            className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-neutral-900 dark:text-neutral-100 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors mt-4 sm:mt-0"
          >
            All Products &rarr;
          </Link>
        </div>
        <ProductGrid products={products} />
      </section>

      {/* Featured Collections */}
      {collections.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 pb-4 border-b border-neutral-200 dark:border-neutral-800">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight">
              Curated Collections
            </h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
              Explore by thematic curation and signature styles.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {collections.map((col) => (
              <CollectionCard key={col.id} collection={col} />
            ))}
          </div>
        </section>
      )}

      {/* Value Proposition / Brand Story */}
      <section className="bg-neutral-50 dark:bg-neutral-900/50 border-y border-neutral-200 dark:border-neutral-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center sm:text-left">
            <div className="space-y-3">
              <h3 className="font-serif font-bold text-lg text-neutral-900 dark:text-white">
                Exceptional Materiality
              </h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                We select low-impact fibers, certified organic cottons, and responsibly milled wools built to last for seasons.
              </p>
            </div>
            <div className="space-y-3">
              <h3 className="font-serif font-bold text-lg text-neutral-900 dark:text-white">
                Conscious Craftsmanship
              </h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Partnered exclusively with ethical manufacturing facilities providing fair wages and transparent supply chains.
              </p>
            </div>
            <div className="space-y-3">
              <h3 className="font-serif font-bold text-lg text-neutral-900 dark:text-white">
                Direct Global Fulfillment
              </h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Carbon-neutral delivery directly from our regional warehouses, with complimentary returns worldwide.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
