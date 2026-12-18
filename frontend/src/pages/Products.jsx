import {ShoppingBag} from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import useProducts from "../hooks/useProducts";
import ProductSection from "../components/sections/ProductSection";

function ProductsPage() {
  const { products = [], loading, error } = useProducts();

  const { cartCount } = useCart();

  return (
    <div className="min-h-screen bg-[#F8F8F5] pt-28">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">

        {/* Page introduction */}

        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-3xl">

            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[#1F3A2D] sm:text-5xl">
              Our signature collections, refined for everyday rituals.
            </h1>

            <p className="mt-5 text-base leading-8 text-[#666666]">
              Discover the formulas that define the SL Labs
              experience, from botanical hair care to
              everyday skincare essentials.
            </p>
          </div>

          <Link
            to="/cart"
            className="inline-flex items-center gap-3 rounded-full
              border border-[#E8E3DA] bg-white px-5 py-3
              text-sm font-semibold text-[#1F3A2D]
              transition hover:border-[#1F3A2D]"
          >
            <ShoppingBag className="h-5 w-5" />

            Cart ({cartCount})
          </Link>
        </div>
        <ProductSection/>

        {!loading && !error && products.length > 0 && (
          <div className="mt-16 rounded-3xl border border-[#E8E3DA]
            bg-white px-6 py-8 text-center"
          >
            <p className="text-xs font-semibold uppercase
              tracking-[0.25em] text-[#B88746]"
            >
              The SL Labs Experience
            </p>

            <h2 className="mt-3 text-xl font-semibold text-[#1F3A2D]">
              Thoughtfully formulated. Made for everyday care.
            </h2>

            <p className="mt-2 text-sm text-[#666666]">
              Science Inspired. Nature Powered.
            </p>
          </div>
        )}

      </div>
    </div>
  );
}

export default ProductsPage;
