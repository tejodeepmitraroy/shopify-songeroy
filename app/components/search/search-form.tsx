import { Form } from "react-router";

export interface SearchFormProps {
  initialQuery?: string;
  className?: string;
}

export function SearchForm({ initialQuery = "", className = "" }: SearchFormProps) {
  return (
    <Form method="get" action="/search" className={`flex w-full max-w-xl mx-auto ${className}`}>
      <div className="relative flex-1">
        <label htmlFor="search-input" className="sr-only">
          Search products
        </label>
        <input
          id="search-input"
          type="search"
          name="q"
          defaultValue={initialQuery}
          placeholder="Search collections and products..."
          className="w-full px-4 py-3 pl-11 text-sm bg-neutral-50 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded-l-md text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-950 dark:focus:ring-white"
        />
        <svg
          className="w-5 h-5 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>
      <button
        type="submit"
        className="px-6 py-3 bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 text-sm font-medium tracking-wide uppercase rounded-r-md hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors"
      >
        Search
      </button>
    </Form>
  );
}
