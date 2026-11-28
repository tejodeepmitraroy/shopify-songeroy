import { Link } from "react-router";

export function SiteFooter() {
  return (
    <footer className="bg-neutral-950 text-neutral-300 border-t border-neutral-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="space-y-4">
            <h3 className="text-xl font-serif tracking-widest uppercase font-bold text-white">
              SONGE ROY
            </h3>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Curated contemporary essentials crafted with timeless elegance and responsible sourcing.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold tracking-wider uppercase text-white mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/collections" className="hover:text-white transition-colors">
                  All Collections
                </Link>
              </li>
              <li>
                <Link to="/search" className="hover:text-white transition-colors">
                  Search Catalog
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-white transition-colors">
                  Shopping Bag
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold tracking-wider uppercase text-white mb-4">
              Customer Care
            </h4>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              <li>
                <Link to="/pages/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/pages/shipping" className="hover:text-white transition-colors">
                  Shipping &amp; Delivery
                </Link>
              </li>
              <li>
                <Link to="/pages/returns" className="hover:text-white transition-colors">
                  Returns &amp; Exchanges
                </Link>
              </li>
              <li>
                <Link to="/pages/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold tracking-wider uppercase text-white mb-4">
              Stay Connected
            </h4>
            <p className="text-sm text-neutral-400 mb-4">
              Receive exclusive invitations and updates on new seasonal collections.
            </p>
            <div className="flex">
              <input
                type="email"
                placeholder="Enter your email"
                className="bg-neutral-900 border border-neutral-700 text-white px-3.5 py-2 text-sm rounded-l focus:outline-none focus:border-neutral-400 flex-1"
                aria-label="Newsletter email subscription placeholder"
                readOnly
              />
              <button
                type="button"
                className="bg-white text-neutral-950 font-semibold text-xs uppercase tracking-wider px-4 py-2 rounded-r hover:bg-neutral-200 transition-colors"
                title="Newsletter subscription placeholder"
              >
                Join
              </button>
            </div>
            <p className="text-xs text-neutral-500 mt-2">
              Newsletter subscription placeholder.
            </p>
          </div>
        </div>

        <div className="border-t border-neutral-800 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 gap-4">
          <p>&copy; {new Date().getFullYear()} SONGE ROY. Powered by Shopify Hydrogen.</p>
          <div className="flex space-x-6">
            <span>Secure Shopify Checkout</span>
            <span>Ethical Standards</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
