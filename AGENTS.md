# AGENTS.md — Shopify Hydrogen + React Router Ecommerce Storefront

> Project instructions for AI coding agents (Antigravity, Cursor, Claude Code, etc.).
> Follow the installed versions and the existing project conventions. Do not blindly replace a working application.

## 1. Mission

Build and maintain a production-ready headless Shopify ecommerce storefront using:

- React Router v7 in **Framework Mode** (SSR, route loaders/actions, route modules).
- Shopify Hydrogen (`@shopify/hydrogen`) for Storefront API access, cart operations, Shopify request handling, money formatting, analytics and customer-account integration when configured.
- TypeScript with strict checking.
- Tailwind CSS for responsive styling.
- Yarn 4 (Corepack) as the package manager.
- Accessible, reusable React components and feature-oriented modules.

This is a storefront, not a Shopify theme. Shopify remains the commerce backend and checkout provider. Do not build a separate product/order database unless explicitly requested.

## 2. Mandatory working rules

1. **Inspect before changing.** Read `package.json`, `yarn.lock`, `vite.config.*`, `react-router.config.*`, `tsconfig.json`, `app/routes.ts`, `app/root.tsx`, existing styles and installed Hydrogen version before editing.
2. Preserve the existing app, scripts, dependencies, design system and route conventions wherever possible.
3. Do not migrate to Next.js, Remix legacy APIs, or a different router. Use the installed React Router Framework Mode APIs.
4. Use Yarn 4. Do not run `npm install`, `npm ci`, `npx` or create a second lockfile. Use `yarn`, `yarn add`, `yarn dlx` and `yarn exec` as appropriate. If a Shopify CLI command requires `npx`, first check whether the equivalent local/Yarn command is available.
5. Never downgrade or upgrade major dependencies without a clear compatibility reason. Check the installed package version and its matching documentation before using an API.
6. Implement complete, working files—not pseudo-code, TODO-only components, fake API calls or dead buttons.
7. Do not invent store credentials, product data, customer data, payment flows or checkout URLs.
8. After each integration stage, run type generation, typecheck, lint and build. Fix errors before moving on.
9. Ask only when a required decision or credential is genuinely unavailable. Otherwise use safe defaults and document assumptions.
10. Keep changes focused. Do not reformat or rewrite unrelated files.

## 3. Source of truth and official documentation

Use the current official Shopify documentation and match it to the installed Hydrogen version:

- Add Hydrogen to an existing project: https://shopify.dev/docs/storefronts/hydrogen/getting-started/add-to-existing-project
- Step 3 — wire Hydrogen into the app: https://shopify.dev/docs/storefronts/hydrogen/getting-started/add-to-existing-project#step-3-wire-hydrogen-into-your-app
- Hydrogen getting started: https://shopify.dev/docs/storefronts/hydrogen/getting-started
- Hydrogen API reference: https://shopify.dev/docs/api/hydrogen/latest
- React Router Framework Mode: https://reactrouter.com/start/framework
- Shopify Storefront API: https://shopify.dev/docs/api/storefront

Important Shopify integration requirements:

- Hydrogen runs in the server request lifecycle before the router. This application must support server rendering/request handling; a browser-only or static-only app is not sufficient.
- Wire Hydrogen request handlers before the React Router app and handle Shopify redirects after the router returns a 404, following the current official **Wire Hydrogen request handlers** guide.
- In React Router, put the Storefront API client into router context from root route middleware. Loaders access it through that context.
- Keep private environment variables on the server. Never import server environment modules into client components or modules imported by client components.
- Use the standard Shopify route patterns unless the project already has compatible routes:
  - `/collections`
  - `/collections/:handle`
  - `/products/:handle`
  - `/search`
  - `/cart`
- Do not create page routes for handler-owned paths such as `/api/cart`, `/checkout`, or `/cart/:variantId:quantity`.
- Add `hydrogen gql check --fail-on-warn` to the typecheck pipeline after React Router type generation and TypeScript checking.
- Use the Storefront API schema and current Hydrogen APIs. Do not copy stale examples from older Hydrogen versions.

## 4. First task: audit the existing project

Before writing code, report briefly:

- Current directory and package manager/lockfile.
- Installed versions of `react-router`, `@react-router/dev`, `@shopify/hydrogen`, `vite`, `typescript` and Tailwind.
- Existing routes and root layout.
- Whether the project already has a Hydrogen Storefront client, request handlers, route manifest, cart integration and environment variables.
- Existing scripts for `dev`, `build`, `typecheck` and `lint`.

Then create a small implementation plan. Do not ask the user to repeat information already present in the repository.

## 5. Target project structure

Adapt this structure to the existing project. Do not duplicate equivalent files if they already exist.

```text
.
├── AGENTS.md
├── .env.example
├── package.json
├── vite.config.ts
├── react-router.config.ts
├── react-router-serve.json                 # only if required by current setup
├── app/
│   ├── root.tsx
│   ├── routes.ts
│   ├── routes/
│   │   ├── home.tsx
│   │   ├── products.tsx
│   │   ├── product-detail.tsx
│   │   ├── collections.tsx
│   │   ├── collection-detail.tsx
│   │   ├── search.tsx
│   │   ├── cart.tsx
│   │   ├── pages.$handle.tsx
│   │   └── $.tsx                           # not-found
│   ├── components/
│   │   ├── layout/
│   │   │   ├── announcement-bar.tsx
│   │   │   ├── site-header.tsx
│   │   │   ├── site-footer.tsx
│   │   │   ├── mobile-navigation.tsx
│   │   │   └── storefront-layout.tsx
│   │   ├── product/
│   │   │   ├── product-card.tsx
│   │   │   ├── product-grid.tsx
│   │   │   ├── product-gallery.tsx
│   │   │   ├── product-form.tsx
│   │   │   └── price.tsx
│   │   ├── collection/
│   │   │   └── collection-card.tsx
│   │   ├── cart/
│   │   │   ├── cart-drawer.tsx
│   │   │   ├── cart-line-item.tsx
│   │   │   └── cart-summary.tsx
│   │   ├── search/
│   │   │   └── search-form.tsx
│   │   └── ui/                             # shared primitives
│   ├── features/
│   │   ├── storefront/
│   │   │   ├── queries/
│   │   │   └── types/
│   │   ├── cart/
│   │   │   ├── actions/
│   │   │   └── types/
│   │   └── search/
│   ├── lib/
│   │   ├── context.ts
│   │   ├── shopify.server.ts
│   │   ├── env.server.ts
│   │   ├── format.ts
│   │   ├── seo.ts
│   │   └── utils.ts
│   ├── styles/
│   │   └── app.css
│   └── welcome/                            # remove only if unused
├── public/
└── ...
```

The route filenames above are illustrative. The authoritative route mapping is `app/routes.ts`. Use React Router's current route configuration API and generated `./+types/...` route types.

## 6. Shopify environment configuration

Create `.env.example` with placeholders only. Never commit `.env`.

For a mock.shop development connection:

```dotenv
PUBLIC_STORE_DOMAIN=pets.mock.shop
# Do not set an empty token. Omit it entirely when using tokenless mock.shop access.
# PUBLIC_STOREFRONT_API_TOKEN=

# Optional; configure only when the related Shopify features are enabled.
# SHOP_ID=
# PUBLIC_STOREFRONT_ID=
# PUBLIC_CUSTOMER_ACCOUNT_API_CLIENT_ID=
# SESSION_SECRET=
```

For a real Shopify store, use the variable names required by the current Shopify docs and the installed Hydrogen client:

```dotenv
PUBLIC_STORE_DOMAIN=your-store.myshopify.com
PRIVATE_STOREFRONT_API_TOKEN=replace-with-server-only-token

# Optional integrations:
# PUBLIC_STOREFRONT_API_TOKEN=replace-with-public-token
# SHOP_ID=your-numeric-shop-id
# PUBLIC_STOREFRONT_ID=your-storefront-id
# PUBLIC_CUSTOMER_ACCOUNT_API_CLIENT_ID=your-customer-account-client-id
# SESSION_SECRET=generate-a-random-secret-of-at-least-32-characters
```

Rules:

- `PRIVATE_STOREFRONT_API_TOKEN` is server-only. Never expose it in loader data, HTML, logs, client bundles or public-prefixed variables.
- Do not use `VITE_` prefixes for secrets.
- Never assign an empty string to an optional token; omit the variable when not used.
- Validate required environment values at server startup/request time with clear, non-secret error messages.
- Use mock.shop without a token for initial UI and API integration testing. mock.shop checkout is simulated and does not take payment or create real orders.
- Real customer accounts require a real store and Customer Account API configuration.
- Do not enable customer accounts until the required store credentials and OAuth configuration exist.

## 7. Hydrogen integration sequence

Complete these stages in order. After each code-changing stage, run `yarn typecheck` and fix all errors before continuing.

### Stage A — dependencies and compatibility

- Verify Node.js is on a Shopify-supported version (currently Node 22 or 24 according to the linked guide).
- Verify Yarn 4 is active and that the repository has only one intended lockfile.
- Run the official Hydrogen setup command using the project's existing package-manager environment. If the setup CLI incorrectly invokes npm or fails with `spawn npm ENOENT`, do not repeatedly retry it or change package managers. Inspect the CLI output and package state, install/configure Hydrogen using Yarn only if necessary, and manually follow the official wiring steps.
- Preserve the existing React Router/Vite versions unless official peer requirements require a change.
- Do not run an install command that may create `package-lock.json`.

### Stage B — server environment

- Create `app/lib/env.server.ts` or use the project's existing server-only environment module.
- Read and validate Shopify environment values only in server code.
- Export a typed configuration object; do not leak private values to client modules.
- Add `.env.example` and ensure `.env*` secrets are ignored by Git (except `.env.example`).

### Stage C — Storefront API client and router context

- Create `app/lib/context.ts` using React Router's `createContext` and the installed Hydrogen `StorefrontClient` type.
- Create `app/lib/shopify.server.ts` to initialize the Storefront API client and expose the request-handler integration required by the installed Hydrogen version.
- Follow the official Hydrogen React Router framework-wiring guide for exact function signatures and ordering. Do not guess handler APIs.
- In `app/root.tsx`, register root middleware that calls Hydrogen's request handler and places the resulting Storefront API client in router context.
- Ensure loaders retrieve the client with `context.get(storefrontContext)`.
- If the installed React Router version requires middleware configuration in `react-router.config.ts`, enable it using the documented option for that version.

### Stage D — request lifecycle and redirects

- Run Hydrogen's request handlers before the router.
- Allow the router to handle normal application routes.
- When the router returns a 404, check and return Shopify redirects using the official Hydrogen integration.
- Do not implement a competing custom cart API route where Hydrogen already owns the endpoint.
- Preserve normal 404 responses when Shopify has no redirect.

### Stage E — route manifest

Use `app/routes.ts` to define the route tree. Include these user-facing routes:

| Page | URL |
|---|---|
| Home | `/` |
| All collections | `/collections` |
| Collection detail | `/collections/:handle` |
| Product detail | `/products/:handle` |
| Search | `/search` |
| Cart | `/cart` |
| Shopify content page | `/pages/:handle` |
| Not found | `*` |

Use the React Router route helpers available in the installed version (`index`, `route`, `layout`, etc.). Ensure the route manifest exports the correct route configuration. Do not add handler-owned `/api/cart`, `/checkout`, or variant-cart paths as normal UI routes.

### Stage F — product query proof

- Add a server loader to the home page.
- Query a small number of products through the Storefront API using Hydrogen's `gql` helper.
- Render product title, image, price and a link to the product detail page.
- Use generated route types and typed loader data.
- Include a loading/empty/error state where appropriate.
- Use Shopify image URLs and responsive image sizing; provide useful `alt` text.
- Format currency from Shopify's returned amount and currency code. Do not hardcode INR or USD if the store returns another currency.
- Do not query Shopify directly from a browser component.

### Stage G — typecheck pipeline

Update existing scripts without removing unrelated scripts. Ensure the final `typecheck` script runs in this order:

```json
{
  "scripts": {
    "typecheck": "react-router typegen && tsc && hydrogen gql check --fail-on-warn"
  }
}
```

Use the installed Hydrogen CLI syntax. If the project uses a different valid TypeScript invocation, preserve it while retaining route type generation and GraphQL validation.

## 8. Required storefront pages and behavior

Build the following pages with a consistent responsive storefront shell.

### Home `/`

- Announcement bar (configurable copy; no invented promotions).
- Responsive header with logo placeholder, navigation, search entry and cart link/count.
- Hero section with editable headline, supporting copy, image placeholder and primary CTA.
- Featured collections from Shopify.
- Featured products from Shopify.
- Optional editorial/value-proposition section.
- Newsletter UI only if a real submission integration exists; otherwise show a clearly non-functional placeholder only if explicitly requested.
- Footer with navigation and policy links.
- Proper SEO title, description, canonical URL and social metadata.

### Collections `/collections`

- Fetch collections from Shopify.
- Responsive collection cards with image, title and accessible links.
- Empty state when no collections are published.

### Collection `/collections/:handle`

- Fetch collection by handle and its products.
- Product grid with image, title, price and availability.
- Pagination using Storefront API cursors where appropriate.
- Return a proper 404 for an unknown collection.
- Filters/sorting only when backed by supported Storefront API query parameters and actual product data. Do not create decorative non-working filters.

### Product `/products/:handle`

- Fetch product by handle, including description, images, variants, price, availability and SEO fields.
- Product gallery with keyboard-accessible thumbnails.
- Variant selection that updates the selected variant and price/availability.
- Quantity selection with a sensible minimum of 1.
- Add-to-cart action using Hydrogen cart APIs/request handlers.
- Disable purchase when the selected variant is unavailable.
- Show meaningful pending, success and error feedback.
- Return a proper 404 for unknown products.
- Never fabricate product reviews, stock counts, discounts or product attributes.

### Search `/search`

- Use a GET search form so the query is shareable/bookmarkable.
- Fetch search results through the Storefront API.
- Show query, result count and product cards.
- Provide empty and no-results states.
- Sanitize/validate query length and handle special characters safely.

### Cart `/cart`

- Read the cart through Hydrogen's cart integration.
- Display line items, selected variants, quantities, line totals and cart subtotal.
- Support quantity updates and line removal through Hydrogen cart actions.
- Show loading and error states.
- Checkout CTA must use the actual `cart.checkoutUrl` returned by Shopify.
- Never fabricate a checkout URL or claim that a payment has succeeded.
- Do not build a custom payment form; Shopify checkout handles payment.

### Content page `/pages/:handle`

- Fetch Shopify page content by handle.
- Render safe rich text/HTML using a deliberate sanitization strategy consistent with Shopify's content model.
- Return 404 when the page does not exist.

### Not found

- Branded 404 page with a route back to home and links to collections/search.
- Do not turn all server errors into 404 responses.

## 9. Design and component standards

- Mobile-first responsive layout. Support small phones, tablets, laptops and wide desktop screens.
- Use a consistent spacing scale, typography hierarchy, container widths, radii and design tokens.
- Prefer a clean premium ecommerce visual language; avoid generic gradients, excessive shadows, random animations and clutter.
- Build shared components for header, footer, product card, product grid, price, buttons, forms, empty states and loading states.
- Use semantic HTML (`header`, `nav`, `main`, `section`, `article`, `footer`).
- All controls must have labels, keyboard support, visible focus states and accessible names.
- Respect reduced-motion preferences. Animations must not obstruct shopping.
- Use `Link`/`NavLink` for internal navigation and forms/actions for mutations.
- Do not use clickable `div` elements where a button or link is appropriate.
- Use Tailwind utilities consistently. Avoid introducing a second styling framework.
- Keep components focused; extract reusable logic when it improves clarity, not merely to create more files.

## 10. Data, caching and performance

- Use route loaders for server-side reads and route actions/fetchers for mutations.
- Prefer server-side Storefront API calls. Do not fetch public catalog data from client components without a specific documented reason.
- Use Hydrogen's current caching utilities and recommendations for the installed version. Set cache policies deliberately; do not cache personalized cart/customer data publicly.
- Avoid caching customer-specific, session-specific or cart-specific responses in a shared cache.
- Use Shopify image transformations/responsive sizes where supported.
- Avoid N+1 Storefront API queries. Request only fields needed by the page.
- Use pagination for large product/collection lists.
- Add error boundaries and handle Storefront API errors without leaking tokens or raw internal errors.
- Do not store Shopify data in localStorage as the source of truth for cart state.

## 11. Security and privacy

- Never expose private tokens, session secrets, OAuth secrets or server configuration to the browser.
- Never log credentials, access tokens, session cookies or sensitive customer data.
- Validate all form/action inputs on the server.
- Use safe redirect handling; do not permit open redirects.
- Preserve secure cookie/session settings in production (HTTPS, HttpOnly, Secure, appropriate SameSite).
- Follow Shopify's current customer-account/OAuth and privacy requirements when adding account features.
- Do not collect customer information unless required for a real feature.
- Do not claim PCI compliance or payment security guarantees.

## 12. SEO and accessibility

- Provide route-specific titles and meta descriptions.
- Add canonical URLs and Open Graph metadata where the canonical domain is known.
- Use product/collection structured data only when its fields are accurate and derived from Shopify data.
- Use descriptive image alt text; decorative images should have empty alt text.
- Ensure headings follow a logical hierarchy.
- Ensure forms have labels and actionable validation messages.
- Test keyboard navigation, focus visibility and color contrast.
- Use correct status codes for 404s and server failures.

## 13. Quality checks

Before declaring the task complete, run the available scripts (create missing scripts only when compatible with the project):

```bash
yarn typecheck
yarn lint
yarn build
```

Also verify manually:

- Home page renders from server loader data.
- Storefront API connection works with mock.shop or the configured real store.
- Product and collection routes resolve.
- Unknown product/collection handles return 404.
- Search submits and returns results.
- Cart add/update/remove operations use Hydrogen handlers.
- Checkout link comes from Shopify cart data.
- No private token appears in client bundles, HTML, logs or loader responses.
- Responsive navigation and all primary controls work.
- No broken links, hydration warnings or console errors.

If a check cannot run because credentials are missing, state exactly which integration remains unverified. Do not report a successful test that was not run.

## 14. Definition of done

The task is complete only when:

- Hydrogen is integrated into the existing React Router request lifecycle.
- Storefront client is available to route loaders through router context.
- Shopify request handlers and redirect handling are wired correctly.
- Route manifest contains the required storefront routes.
- Home page displays real Storefront API product data (mock.shop is acceptable for initial development).
- Collection, product, search and cart pages are implemented with working data flows.
- Environment examples and setup notes are present.
- Type generation, TypeScript, GraphQL validation, lint and production build pass—or remaining blockers are documented precisely.
- No secrets, invented checkout flows, fake commerce behavior or unnecessary dependencies have been introduced.

## 15. Required execution behavior for the coding agent

When asked to set up or implement the storefront:

1. Audit the repository and identify existing working pieces.
2. Present a concise plan based on the actual project.
3. Implement Hydrogen integration in the sequence in Section 7.
4. Create or update the required route files and reusable components.
5. Build the home page first and verify it displays Storefront API data.
6. Implement collection, product, search and cart routes.
7. Run checks after each integration stage and at the end.
8. Summarize files created/changed, commands run, test results and any missing Shopify credentials.

Do not stop after writing this instruction file. When the user asks you to execute the setup, make the changes in the repository and verify them.
