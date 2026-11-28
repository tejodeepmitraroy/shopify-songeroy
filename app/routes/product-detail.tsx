import { gql } from "@shopify/hydrogen";
import { useState } from "react";
import { Form, Link, useLoaderData, useNavigation } from "react-router";
import type { Route } from "./+types/product-detail";
import { Price } from "~/components/product/price";
import { getStorefront } from "~/lib/shopify.server";

const PRODUCT_DETAIL_QUERY = gql(
  `#graphql
  query ProductDetailQuery($handle: String!) {
    product(handle: $handle) {
      id
      title
      handle
      description
      descriptionHtml
      availableForSale
      options {
        name
        optionValues {
          name
        }
      }
      images(first: 6) {
        nodes {
          url
          altText
          width
          height
        }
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
      variants(first: 20) {
        nodes {
          id
          title
          availableForSale
          price {
            amount
            currencyCode
          }
          compareAtPrice {
            amount
            currencyCode
          }
          selectedOptions {
            name
            value
          }
        }
      }
    }
  }`
);

const CREATE_CART_MUTATION = gql(
  `#graphql
  mutation CreateCart($lines: [CartLineInput!]!) {
    cartCreate(input: { lines: $lines }) {
      cart {
        id
        checkoutUrl
      }
      userErrors {
        message
      }
    }
  }`
);

const ADD_TO_CART_MUTATION = gql(
  `#graphql
  mutation AddToCart($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        id
        checkoutUrl
      }
      userErrors {
        message
      }
    }
  }`
);

export function meta({ params }: Route.MetaArgs) {
  const title = params.handle
    ? `${params.handle.replace(/-/g, " ").toUpperCase()} — SONGE ROY`
    : "Product — SONGE ROY";
  return [
    { title },
    {
      name: "description",
      content: "Purchase contemporary luxury pieces at Songe Roy.",
    },
  ];
}

export async function loader({ params, context, request }: Route.LoaderArgs) {
  const { handle } = params;
  if (!handle) {
    throw new Response("Product not found", { status: 404 });
  }

  const storefront = getStorefront(context, request);
  const { data } = await storefront.graphql(PRODUCT_DETAIL_QUERY, {
    variables: { handle },
  });

  if (!data?.product) {
    throw new Response("Product not found", { status: 404 });
  }

  return {
    product: data.product,
  };
}

export async function action({ request, context }: Route.ActionArgs) {
  const formData = await request.formData();
  const merchandiseId = formData.get("merchandiseId")?.toString();
  const quantity = parseInt(formData.get("quantity")?.toString() || "1", 10);

  if (!merchandiseId) {
    return { error: "Please select a variant." };
  }

  const storefront = getStorefront(context, request);
  const cookieHeader = request.headers.get("Cookie") || "";
  const match = cookieHeader.match(/cart=([^;]+)/);
  const cartId = match ? decodeURIComponent(match[1]) : null;

  try {
    if (!cartId) {
      const { data } = await storefront.graphql(CREATE_CART_MUTATION, {
        variables: {
          lines: [{ merchandiseId, quantity }],
        },
      });

      const createdCart = data?.cartCreate?.cart;
      if (createdCart?.id) {
        return new Response(JSON.stringify({ success: true, cart: createdCart }), {
          headers: {
            "Content-Type": "application/json",
            "Set-Cookie": `cart=${encodeURIComponent(createdCart.id)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`,
          },
        });
      }
    } else {
      const { data } = await storefront.graphql(ADD_TO_CART_MUTATION, {
        variables: {
          cartId,
          lines: [{ merchandiseId, quantity }],
        },
      });

      return {
        success: true,
        cart: data?.cartLinesAdd?.cart,
      };
    }
  } catch (err: any) {
    return { error: err.message || "Failed to add to cart." };
  }

  return { success: true };
}

export default function ProductDetail() {
  const { product } = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  const images = product.images?.nodes || [];
  const variants = product.variants?.nodes || [];

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    variants[0]?.id || "",
  );
  const [quantity, setQuantity] = useState(1);

  const selectedVariant =
    variants.find((v: { id: string }) => v.id === selectedVariantId) || variants[0];

  const currentPrice = selectedVariant?.price || product.priceRange?.minVariantPrice;
  const currentCompareAtPrice =
    selectedVariant?.compareAtPrice || product.compareAtPriceRange?.minVariantPrice;
  const isAvailable = selectedVariant?.availableForSale ?? product.availableForSale;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb */}
      <nav className="text-xs uppercase tracking-wider text-neutral-500 flex items-center space-x-2 mb-8">
        <Link to="/" className="hover:text-neutral-900 dark:hover:text-white transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link to="/collections" className="hover:text-neutral-900 dark:hover:text-white transition-colors">
          Collections
        </Link>
        <span>/</span>
        <span className="text-neutral-900 dark:text-white font-semibold line-clamp-1">
          {product.title}
        </span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
        {/* Product Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square overflow-hidden rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            {images[activeImageIndex]?.url ? (
              <img
                src={images[activeImageIndex].url}
                alt={images[activeImageIndex].altText || product.title}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-neutral-400">
                No preview image
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex space-x-3 overflow-x-auto pb-2">
              {images.map((img: { url: string; altText?: string | null }, idx: number) => (
                <button
                  key={img.url + idx}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative w-20 h-20 rounded-md overflow-hidden border-2 flex-shrink-0 ${
                    activeImageIndex === idx
                      ? "border-neutral-950 dark:border-white ring-1 ring-neutral-950 dark:ring-white"
                      : "border-neutral-200 dark:border-neutral-800 opacity-60 hover:opacity-100"
                  } transition-all`}
                  aria-label={`View image ${idx + 1} of ${product.title}`}
                >
                  <img
                    src={img.url}
                    alt={img.altText || `${product.title} thumb ${idx + 1}`}
                    className="h-full w-full object-cover object-center"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info & Actions */}
        <div className="space-y-6">
          <div className="border-b border-neutral-200 dark:border-neutral-800 pb-6 space-y-2">
            <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-neutral-950 dark:text-white">
              {product.title}
            </h1>
            <Price price={currentPrice} compareAtPrice={currentCompareAtPrice} className="text-xl" />
          </div>

          {/* Variant Selector */}
          {variants.length > 1 && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold tracking-wider uppercase text-neutral-700 dark:text-neutral-300">
                Select Option: {selectedVariant?.title}
              </label>
              <div className="flex flex-wrap gap-2.5">
                {variants.map((v: { id: string; title: string; availableForSale: boolean }) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`px-4 py-2 text-sm font-medium rounded border transition-colors ${
                      selectedVariantId === v.id
                        ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 border-neutral-950 dark:border-white"
                        : "bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 border-neutral-300 dark:border-neutral-700 hover:border-neutral-500"
                    } ${!v.availableForSale ? "opacity-50 line-through" : ""}`}
                  >
                    {v.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Add to Cart Form */}
          <Form method="post" className="space-y-5 pt-2">
            <input type="hidden" name="merchandiseId" value={selectedVariantId} />

            <div className="flex items-center space-x-4">
              <label htmlFor="quantity-input" className="text-xs font-semibold tracking-wider uppercase text-neutral-700 dark:text-neutral-300">
                Quantity
              </label>
              <div className="flex items-center border border-neutral-300 dark:border-neutral-700 rounded">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-1.5 text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <input
                  id="quantity-input"
                  type="number"
                  name="quantity"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-12 text-center text-sm font-medium bg-transparent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3 py-1.5 text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <button
                type="submit"
                disabled={!isAvailable || isSubmitting}
                className="w-full py-4 bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 font-semibold text-sm tracking-wider uppercase rounded hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting
                  ? "Adding to Bag..."
                  : isAvailable
                  ? "Add to Shopping Bag"
                  : "Currently Sold Out"}
              </button>

              <Link
                to="/cart"
                className="block text-center text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white py-2"
              >
                View Shopping Bag &rarr;
              </Link>
            </div>
          </Form>

          {/* Description */}
          {product.descriptionHtml ? (
            <div className="pt-6 border-t border-neutral-200 dark:border-neutral-800 space-y-3 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed prose dark:prose-invert">
              <h2 className="text-xs font-semibold tracking-wider uppercase text-neutral-900 dark:text-white">
                Details &amp; Specifications
              </h2>
              <div dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} />
            </div>
          ) : product.description ? (
            <div className="pt-6 border-t border-neutral-200 dark:border-neutral-800 space-y-3 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
              <h2 className="text-xs font-semibold tracking-wider uppercase text-neutral-900 dark:text-white">
                Details
              </h2>
              <p>{product.description}</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
