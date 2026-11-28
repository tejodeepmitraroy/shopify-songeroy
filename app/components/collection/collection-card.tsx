import { Link } from "react-router";

export interface CollectionCardData {
  id: string;
  title: string;
  handle: string;
  description?: string | null;
  image?: {
    url: string;
    altText?: string | null;
  } | null;
}

export function CollectionCard({ collection }: { collection: CollectionCardData }) {
  return (
    <Link
      to={`/collections/${collection.handle}`}
      className="group relative block overflow-hidden rounded-lg border border-neutral-200 dark:border-neutral-800 aspect-[4/3] bg-neutral-100 dark:bg-neutral-900"
    >
      {collection.image?.url ? (
        <img
          src={collection.image.url}
          alt={collection.image.altText || collection.title}
          loading="lazy"
          className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-neutral-200 dark:bg-neutral-800 text-neutral-400 text-sm">
          {collection.title}
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col justify-end p-5">
        <h3 className="text-lg font-serif font-bold text-white tracking-wide">
          {collection.title}
        </h3>
        {collection.description && (
          <p className="text-xs text-neutral-200 mt-1 line-clamp-1">
            {collection.description}
          </p>
        )}
        <span className="text-xs font-semibold text-white/90 uppercase tracking-widest mt-2 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
          Explore Collection &rarr;
        </span>
      </div>
    </Link>
  );
}
