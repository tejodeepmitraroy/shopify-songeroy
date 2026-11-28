import {
  createCartServerHandlers,
  createShopifyRequestContext,
  createStorefrontClient,
  defineShopifyI18n,
  handleShopifyRedirects,
  handleShopifyRoutes,
  type StorefrontClient,
} from "@shopify/hydrogen";
import { storefrontContext } from "./context";
import { getServerEnv } from "./env.server";
import { routeTemplates } from "./route-templates";

export const i18n = defineShopifyI18n({
  defaultLocale: { language: "EN", country: "US" },
});

export function createRequestStorefrontClient(request: Request): StorefrontClient {
  const env = getServerEnv();
  const requestContext = createShopifyRequestContext({
    request,
    i18n,
    buyerIp: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1",
  });

  if (env.PRIVATE_STOREFRONT_API_TOKEN && !env.PRIVATE_STOREFRONT_API_TOKEN.startsWith("<")) {
    return createStorefrontClient({
      type: "private",
      requestContext,
      config: {
        storeDomain: env.PUBLIC_STORE_DOMAIN,
        privateStorefrontToken: env.PRIVATE_STOREFRONT_API_TOKEN,
        storefrontId: env.PUBLIC_STOREFRONT_ID,
      },
    });
  }

  return createStorefrontClient({
    type: "public",
    requestContext,
    config: {
      storeDomain: env.PUBLIC_STORE_DOMAIN,
      publicStorefrontToken: env.PUBLIC_STOREFRONT_API_TOKEN,
      storefrontId: env.PUBLIC_STOREFRONT_ID,
    },
  });
}

const cartHandlers = createCartServerHandlers();

export async function handleRequest(
  request: Request,
  next: (request: Request, storefrontClient: StorefrontClient) => Promise<Response>,
): Promise<Response> {
  const storefrontClient = createRequestStorefrontClient(request);
  const { requestContext } = storefrontClient;

  // 1. Run Hydrogen request handlers before the router (handles /api/cart, etc.)
  const shopifyResponse = await handleShopifyRoutes({
    request,
    requestContext,
    storefrontClient,
    routeTemplates,
    handlers: [cartHandlers],
  });

  if (shopifyResponse) {
    return shopifyResponse;
  }

  // 2. Hand over to React Router
  let response = await next(request, storefrontClient);

  // 3. Handle Shopify redirects when the router returns 404
  if (response.status === 404) {
    const redirect = await handleShopifyRedirects({
      request,
      storefrontClient,
      routeTemplates,
    });
    if (redirect) {
      return redirect;
    }
  }

  return response;
}

export function getStorefront(
  context: { get: (ctx: typeof storefrontContext) => StorefrontClient | undefined },
  request?: Request,
): StorefrontClient {
  const client = context.get(storefrontContext);
  if (client) {
    return client;
  }
  return createRequestStorefrontClient(request ?? new Request("http://localhost:3000/"));
}
