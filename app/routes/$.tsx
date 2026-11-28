import { Link } from "react-router";
import type { Route } from "./+types/$";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "404 — Page Not Found — SONGE ROY" },
    { name: "description", content: "The requested page could not be found." },
  ];
}

export async function loader() {
  throw new Response("Page not found", { status: 404 });
}

export default function NotFound() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-6">
      <p className="text-xs uppercase tracking-[0.3em] font-semibold text-neutral-500">
        404 Error
      </p>
      <h1 className="text-4xl sm:text-5xl font-serif font-bold tracking-tight">
        Page Not Found
      </h1>
      <p className="text-base text-neutral-600 dark:text-neutral-400 max-w-md mx-auto">
        The destination you are looking for has moved or does not exist on our storefront.
      </p>
      <div className="pt-4 flex justify-center gap-4">
        <Link
          to="/"
          className="px-6 py-3 bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 text-sm font-semibold tracking-wider uppercase rounded hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors"
        >
          Return Home
        </Link>
        <Link
          to="/collections"
          className="px-6 py-3 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white text-sm font-semibold tracking-wider uppercase rounded hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors"
        >
          Explore Collections
        </Link>
      </div>
    </div>
  );
}
