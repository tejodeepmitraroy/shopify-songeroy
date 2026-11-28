export interface ServerEnv {
  PUBLIC_STORE_DOMAIN: string;
  PUBLIC_STOREFRONT_API_TOKEN?: string;
  PRIVATE_STOREFRONT_API_TOKEN?: string;
  SHOP_ID?: string;
  PUBLIC_STOREFRONT_ID?: string;
  PUBLIC_CUSTOMER_ACCOUNT_API_CLIENT_ID?: string;
  SESSION_SECRET?: string;
}

export function getServerEnv(): ServerEnv {
  const storeDomain = (process.env.PUBLIC_STORE_DOMAIN || "").trim() || "mock.shop";
  const publicStorefrontToken = (process.env.PUBLIC_STOREFRONT_API_TOKEN || "").trim() || undefined;
  const privateStorefrontToken = (process.env.PRIVATE_STOREFRONT_API_TOKEN || "").trim() || undefined;
  const sessionSecret = (process.env.SESSION_SECRET || "").trim() || "songeroy-storefront-session-secret-key-32";
  const shopId = (process.env.SHOP_ID || "").trim() || undefined;
  const storefrontId = (process.env.PUBLIC_STOREFRONT_ID || "").trim() || undefined;
  const customerAccountClientId = (process.env.PUBLIC_CUSTOMER_ACCOUNT_API_CLIENT_ID || "").trim() || undefined;

  return {
    PUBLIC_STORE_DOMAIN: storeDomain,
    PUBLIC_STOREFRONT_API_TOKEN: publicStorefrontToken,
    PRIVATE_STOREFRONT_API_TOKEN: privateStorefrontToken,
    SHOP_ID: shopId,
    PUBLIC_STOREFRONT_ID: storefrontId,
    PUBLIC_CUSTOMER_ACCOUNT_API_CLIENT_ID: customerAccountClientId,
    SESSION_SECRET: sessionSecret,
  };
}
