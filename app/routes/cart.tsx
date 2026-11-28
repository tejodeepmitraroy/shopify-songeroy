import { gql } from "@shopify/hydrogen";
import { Form, Link, useLoaderData, useNavigation } from "react-router";
import type { Route } from "./+types/cart";
import { formatPrice } from "~/lib/format";
import { getStorefront } from "~/lib/shopify.server";

const CART_QUERY = gql(
  `#graphql
  query CartDetails($cartId: ID!) {
    cart(id: $cartId) {
      id
      checkoutUrl
      totalQuantity
      cost {
        subtotalAmount {
          amount
          currencyCode
        }
        totalAmount {
          amount
          currencyCode
        }
      }
      lines(first: 50) {
        nodes {
          id
          quantity
          cost {
            totalAmount {
              amount
              currencyCode
            }
          }
          merchandise {
            ... on ProductVariant {
              id
              title
              product {
                title
                handle
              }
              image {
                url
                altText
              }
              price {
                amount
                currencyCode
              }
            }
          }
        }
      }
    }
  }`
);

const CART_REMOVE_MUTATION = gql(
  `#graphql
  mutation CartRemoveLine($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart {
        id
        totalQuantity
      }
    }
  }`
);

const CART_UPDATE_MUTATION = gql(
  `#graphql
  mutation CartUpdateLine($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) {
      cart {
        id
        totalQuantity
      }
    }
  }`
);

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Shopping Bag — SONGE ROY" },
    {
      name: "description",
      content: "Review your selected items and proceed to secure Shopify checkout.",
    },
  ];
}

export async function loader({ request, context }: Route.LoaderArgs) {
  const cookieHeader = request.headers.get("Cookie") || "";
  const match = cookieHeader.match(/cart=([^;]+)/);
  const cartId = match ? decodeURIComponent(match[1]) : null;

  if (!cartId) {
    return { cart: null };
  }

  try {
    const storefront = getStorefront(context, request);
    const { data } = await storefront.graphql(CART_QUERY, {
      variables: { cartId },
    });

    return {
      cart: data?.cart || null,
    };
  } catch {
    return { cart: null };
  }
}

export async function action({ request, context }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent")?.toString();
  const lineId = formData.get("lineId")?.toString();
  const quantity = parseInt(formData.get("quantity")?.toString() || "0", 10);

  const cookieHeader = request.headers.get("Cookie") || "";
  const match = cookieHeader.match(/cart=([^;]+)/);
  const cartId = match ? decodeURIComponent(match[1]) : null;

  if (!cartId || !lineId) {
    return { error: "Cart line not found." };
  }

  const storefront = getStorefront(context, request);

  try {
    if (intent === "remove" || quantity <= 0) {
      await storefront.graphql(CART_REMOVE_MUTATION, {
        variables: { cartId, lineIds: [lineId] },
      });
    } else if (intent === "update") {
      await storefront.graphql(CART_UPDATE_MUTATION, {
        variables: {
          cartId,
          lines: [{ id: lineId, quantity }],
        },
      });
    }
  } catch (err: any) {
    return { error: err.message || "Failed to update cart." };
  }

  return { success: true };
}

export default function Cart() {
  const { cart } = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const isUpdating = navigation.state === "submitting";

  const lines = cart?.lines?.nodes || [];
  const subtotal = cart?.cost?.subtotalAmount;
  const checkoutUrl = cart?.checkoutUrl;

  if (!cart || lines.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-6">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight">
          Your Shopping Bag is Empty
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-sm mx-auto">
          Explore our seasonal arrivals and discover foundational pieces for your wardrobe.
        </p>
        <div className="pt-4">
          <Link
            to="/collections"
            className="inline-block px-8 py-3.5 bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 font-semibold text-sm tracking-wider uppercase rounded hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors"
          >
            Explore Collections
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="border-b border-neutral-200 dark:border-neutral-800 pb-6 mb-8">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight">
          Shopping Bag ({cart.totalQuantity})
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Line Items List */}
        <div className="lg:col-span-8 divide-y divide-neutral-200 dark:divide-neutral-800">
          {lines.map((line: any) => {
            const merchandise = line.merchandise;
            return (
              <div key={line.id} className="py-6 flex space-x-6 items-center">
                <div className="w-24 h-24 flex-shrink-0 overflow-hidden rounded bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                  {merchandise?.image?.url ? (
                    <img
                      src={merchandise.image.url}
                      alt={merchandise.image.altText || merchandise.product?.title || "Item"}
                      className="h-full w-full object-cover object-center"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-neutral-400">
                      No image
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h2 className="text-base font-semibold text-neutral-900 dark:text-white truncate">
                    <Link
                      to={`/products/${merchandise?.product?.handle}`}
                      className="hover:underline"
                    >
                      {merchandise?.product?.title}
                    </Link>
                  </h2>
                  {merchandise?.title !== "Default Title" && (
                    <p className="text-xs text-neutral-500 mt-0.5">
                      {merchandise?.title}
                    </p>
                  )}
                  <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100 mt-1">
                    {formatPrice(merchandise?.price)}
                  </p>

                  <div className="flex items-center space-x-4 mt-3">
                    <Form method="post" className="flex items-center border border-neutral-300 dark:border-neutral-700 rounded">
                      <input type="hidden" name="intent" value="update" />
                      <input type="hidden" name="lineId" value={line.id} />
                      <button
                        type="submit"
                        name="quantity"
                        value={line.quantity - 1}
                        disabled={isUpdating}
                        className="px-2.5 py-1 text-xs text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white"
                        aria-label="Decrease quantity"
                      >
                        -
                      </button>
                      <span className="px-2 text-xs font-semibold">
                        {line.quantity}
                      </span>
                      <button
                        type="submit"
                        name="quantity"
                        value={line.quantity + 1}
                        disabled={isUpdating}
                        className="px-2.5 py-1 text-xs text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </Form>

                    <Form method="post">
                      <input type="hidden" name="intent" value="remove" />
                      <input type="hidden" name="lineId" value={line.id} />
                      <button
                        type="submit"
                        disabled={isUpdating}
                        className="text-xs text-neutral-500 hover:text-red-600 transition-colors underline"
                      >
                        Remove
                      </button>
                    </Form>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-base font-semibold text-neutral-900 dark:text-white">
                    {formatPrice(line.cost?.totalAmount)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary & Checkout */}
        <div className="lg:col-span-4 bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800 p-6 rounded-lg space-y-6">
          <h2 className="text-lg font-serif font-bold text-neutral-900 dark:text-white">
            Order Summary
          </h2>

          <div className="space-y-3 text-sm border-b border-neutral-200 dark:border-neutral-800 pb-4">
            <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
              <span>Subtotal</span>
              <span className="font-medium text-neutral-900 dark:text-neutral-100">
                {formatPrice(subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
              <span>Shipping</span>
              <span>Calculated at checkout</span>
            </div>
            <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
              <span>Taxes</span>
              <span>Calculated at checkout</span>
            </div>
          </div>

          <div className="flex justify-between text-base font-bold text-neutral-900 dark:text-white">
            <span>Estimated Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>

          {checkoutUrl ? (
            <a
              href={checkoutUrl}
              className="block w-full py-4 text-center bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 font-semibold text-sm tracking-wider uppercase rounded hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors shadow-sm"
            >
              Proceed to Shopify Checkout
            </a>
          ) : (
            <button
              disabled
              className="w-full py-4 text-center bg-neutral-300 dark:bg-neutral-800 text-neutral-500 font-semibold text-sm tracking-wider uppercase rounded cursor-not-allowed"
            >
              Checkout Unavailable
            </button>
          )}

          <p className="text-xs text-neutral-500 text-center leading-relaxed">
            Taxes, duties, and promotional vouchers are applied securely during Shopify checkout.
          </p>
        </div>
      </div>
    </div>
  );
}
