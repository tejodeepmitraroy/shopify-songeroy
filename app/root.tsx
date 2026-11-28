import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";
import { StorefrontLayout } from "./components/layout/storefront-layout";
import { storefrontContext } from "./lib/context";
import { handleRequest } from "./lib/shopify.server";

export const middleware: Route.MiddlewareFunction[] = [
  async ({ request, context }, next) => {
    return handleRequest(request, async (_req, storefrontClient) => {
      context.set(storefrontContext, storefrontClient);
      return next();
    });
  },
];

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="antialiased selection:bg-neutral-900 selection:text-white dark:selection:bg-white dark:selection:text-neutral-900">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <StorefrontLayout>
      <Outlet />
    </StorefrontLayout>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Page Not Found";
  let details = "The page you are looking for does not exist or has moved.";

  if (isRouteErrorResponse(error)) {
    if (error.status !== 404) {
      message = `Error ${error.status}`;
      details = error.statusText || "A server error occurred while processing your request.";
    }
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    message = "Application Error";
    details = error.message;
  }

  return (
    <StorefrontLayout>
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="text-4xl sm:text-5xl font-serif font-bold tracking-tight text-neutral-950 dark:text-white">
          {message}
        </h1>
        <p className="mt-4 text-base text-neutral-600 dark:text-neutral-400 max-w-md mx-auto">
          {details}
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <a
            href="/"
            className="px-6 py-3 bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 text-sm font-semibold tracking-wider uppercase rounded hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors"
          >
            Return Home
          </a>
          <a
            href="/collections"
            className="px-6 py-3 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white text-sm font-semibold tracking-wider uppercase rounded hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors"
          >
            View Collections
          </a>
        </div>
      </div>
    </StorefrontLayout>
  );
}
