import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("collections", "routes/collections.tsx"),
  route("collections/:handle", "routes/collection-detail.tsx"),
  route("products/:handle", "routes/product-detail.tsx"),
  route("search", "routes/search.tsx"),
  route("cart", "routes/cart.tsx"),
  route("pages/:handle", "routes/pages.$handle.tsx"),
  route("*", "routes/$.tsx"),
] satisfies RouteConfig;
