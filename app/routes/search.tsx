import { gql } from "@shopify/hydrogen";
import { useLoaderData, useSearchParams } from "react-router";
import type { Route } from "./+types/search";
import { ProductGrid } from "~/components/product/product-grid";
import { SearchForm } from "~/components/search/search-form";
import { getStorefront } from "~/lib/shopify.server";

const SEARCH_QUERY = gql(
  `#graphql
  query SearchProducts($query: String!) {
    products(first: 24, query: $query) {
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
  }`
);

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Search Catalog — SONGE ROY" },
    {
      name: "description",
      content: "Search products, collections, and contemporary apparel at Songe Roy.",
    },
  ];
}

export async function loader({ request, context }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const q = url.searchParams.get("q")?.trim() || "";

  if (!q) {
    return {
      query: "",
      products: [],
    };
  }

  const storefront = getStorefront(context, request);
  const { data } = await storefront.graphql(SEARCH_QUERY, {
    variables: { query: q },
  });

  return {
    query: q,
    products: data?.products?.nodes || [],
  };
}

export default function Search() {
  const { query, products } = useLoaderData<typeof loader>();
  const [searchParams] = useSearchParams();
  const currentQuery = searchParams.get("q") || "";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-xl mx-auto space-y-4">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight">
          Search the Storefront
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Find garments, seasonal arrivals, and essentials.
        </p>
        <SearchForm initialQuery={currentQuery} />
      </div>

      {query && (
        <div className="border-t border-neutral-200 dark:border-neutral-800 pt-8 space-y-6">
          <div className="flex items-center justify-between text-sm text-neutral-600 dark:text-neutral-400">
            <span>
              Showing {products.length} {products.length === 1 ? "result" : "results"} for{" "}
              <strong className="text-neutral-900 dark:text-white">&ldquo;{query}&rdquo;</strong>
            </span>
          </div>

          <ProductGrid
            products={products}
            emptyMessage={`No products found matching "${query}". Try adjusting your search term.`}
          />
        </div>
      )}
    </div>
  );
}
