import { gql } from "@shopify/hydrogen";
import { useLoaderData } from "react-router";
import type { Route } from "./+types/collections";
import { CollectionCard, type CollectionCardData } from "~/components/collection/collection-card";
import { getStorefront } from "~/lib/shopify.server";

const COLLECTIONS_QUERY = gql(
  `#graphql
  query CollectionsQuery {
    collections(first: 20) {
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
    { title: "All Collections — SONGE ROY" },
    {
      name: "description",
      content: "Browse all curated collections and seasonal editions by Songe Roy.",
    },
  ];
}

export async function loader({ context, request }: Route.LoaderArgs) {
  const storefront = getStorefront(context, request);
  const { data } = await storefront.graphql(COLLECTIONS_QUERY);

  return {
    collections: (data?.collections?.nodes || []) as CollectionCardData[],
  };
}

export default function Collections() {
  const { collections } = useLoaderData<typeof loader>();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight">
          All Collections
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2">
          Explore our complete range of bespoke series and timeless capsules.
        </p>
      </div>

      {collections.length === 0 ? (
        <div className="text-center py-24 border border-dashed border-neutral-300 dark:border-neutral-800 rounded-lg">
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            No collections are currently published.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {collections.map((collection: CollectionCardData) => (
            <CollectionCard key={collection.id} collection={collection} />
          ))}
        </div>
      )}
    </div>
  );
}
