import { gql } from "@shopify/hydrogen";
import { Link, useLoaderData } from "react-router";
import type { Route } from "./+types/collection-detail";
import { ProductGrid } from "~/components/product/product-grid";
import { getStorefront } from "~/lib/shopify.server";

const COLLECTION_DETAIL_QUERY = gql(
  `#graphql
  query CollectionDetailQuery($handle: String!) {
    collection(handle: $handle) {
      id
      title
      handle
      description
      image {
        url
        altText
      }
      products(first: 24) {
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
    }
  }`
);

export function meta({ params }: Route.MetaArgs) {
  const title = params.handle
    ? `${params.handle.replace(/-/g, " ").toUpperCase()} — SONGE ROY`
    : "Collection — SONGE ROY";
  return [
    { title },
    {
      name: "description",
      content: "Explore bespoke collections by Songe Roy.",
    },
  ];
}

export async function loader({ params, context, request }: Route.LoaderArgs) {
  const { handle } = params;
  if (!handle) {
    throw new Response("Collection not found", { status: 404 });
  }

  const storefront = getStorefront(context, request);
  const { data } = await storefront.graphql(COLLECTION_DETAIL_QUERY, {
    variables: { handle },
  });

  if (!data?.collection) {
    throw new Response("Collection not found", { status: 404 });
  }

  return {
    collection: data.collection,
  };
}

export default function CollectionDetail() {
  const { collection } = useLoaderData<typeof loader>();
  const products = collection.products?.nodes || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Breadcrumb */}
      <nav className="text-xs uppercase tracking-wider text-neutral-500 flex items-center space-x-2">
        <Link to="/" className="hover:text-neutral-900 dark:hover:text-white transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link to="/collections" className="hover:text-neutral-900 dark:hover:text-white transition-colors">
          Collections
        </Link>
        <span>/</span>
        <span className="text-neutral-900 dark:text-white font-semibold">
          {collection.title}
        </span>
      </nav>

      {/* Header Banner */}
      <div className="border-b border-neutral-200 dark:border-neutral-800 pb-8">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight">
          {collection.title}
        </h1>
        {collection.description && (
          <p className="mt-3 text-sm sm:text-base text-neutral-600 dark:text-neutral-400 max-w-2xl leading-relaxed">
            {collection.description}
          </p>
        )}
      </div>

      {/* Products Grid */}
      <ProductGrid
        products={products}
        emptyMessage={`No items found in ${collection.title}.`}
      />
    </div>
  );
}
