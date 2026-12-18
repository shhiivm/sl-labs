
import { motion } from "framer-motion";
import {
  ArrowRight,
  ShoppingBag,
  LoaderCircle,
  AlertCircle,
  PackageOpen,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useCart } from "../../context/CartContext";
import useProducts from "../../hooks/useProducts";

function formatCurrency(paise) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(paise / 100);
}

const productImages = {
  "hairglow-hair-oil":
    "https://res.cloudinary.com/dgzmz1cls/image/upload/v1791167074/Botanical_HairGlow_Oil_Product_Display_pbvlfh.png",
  "hairglow-hair-spray":
    "https://res.cloudinary.com/dgzmz1cls/image/upload/v1791166699/Botanical_HairGlow_Spray_Still_Life_gfga3o.png",
  "rose-water":
    "https://res.cloudinary.com/dgzmz1cls/image/upload/v1791166523/image-gen-1_2_mkp08y.png",
};

function ProductSection() {
  const { products = [], loading, error } = useProducts();

  const { addToCart, cartItems, cartCount } = useCart();

  return (
    <div className="min-h-screen bg-[#F8F8F5]">
      <div className="mx-auto max-w-7xl py-16 px-6 lg:px-8">

        {/* Page introduction */}

        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-[#B88746]">
              Products
            </p>
            </div>
        </div>

        {/* Loading state */}

        {loading && (
          <div className="flex min-h-80 flex-col items-center justify-center gap-4">
            <LoaderCircle className="h-8 w-8 animate-spin text-[#1F3A2D]" />

            <p className="text-sm text-[#666666]">
              Loading our collections...
            </p>
          </div>
        )}

        {/* Error state */}

        {!loading && error && (
          <div
            role="alert"
            className="mt-12 flex flex-col items-center rounded-3xl
              border border-red-200 bg-white p-10 text-center"
          >
            <AlertCircle className="h-10 w-10 text-red-500" />

            <h2 className="mt-4 text-xl font-semibold text-[#1F3A2D]">
              Unable to load products
            </h2>

            <p className="mt-2 text-sm text-[#666666]">
              Please check your connection and try again.
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-full bg-[#1F3A2D]
                px-6 py-3 text-sm font-semibold text-white"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}

        {!loading && !error && products.length === 0 && (
          <div className="mt-12 flex flex-col items-center rounded-3xl
            border border-[#E8E3DA] bg-white p-12 text-center"
          >
            <PackageOpen className="h-12 w-12 text-[#B88746]" />

            <h2 className="mt-4 text-xl font-semibold text-[#1F3A2D]">
              New collections coming soon
            </h2>

            <p className="mt-2 text-sm text-[#666666]">
              We are preparing something special for you.
            </p>
          </div>
        )}

        {/* Product collection */}

        {!loading && !error && products.length > 0 && (
          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">

            {products.map((product, index) => {
              const productImage =
                product.image || productImages[product.slug];
              const cartItem = cartItems.find(
                (item) => item.id === product.id
              );

              const cartQuantity = cartItem?.quantity || 0;

              const outOfStock = product.stock <= 0;

              const limitReached =
                cartQuantity >= Math.min(product.stock, 20);

              const cartFull =
                !cartItem && cartItems.length >= 20;

              const discount =
                product.mrp > product.price
                  ? Math.round(
                      ((product.mrp - product.price) /
                        product.mrp) * 100
                    )
                  : 0;

              return (
                <motion.article
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.08,
                  }}
                  className="group flex h-full flex-col overflow-hidden
                    rounded-4xl border border-[#E8E3DA] bg-white
                    shadow-[0_20px_60px_rgba(31,58,45,0.08)]"
                >

                  {/* Product image */}

                  <Link
                    to={`/products/${product.slug}`}
                    className="relative block overflow-hidden bg-[#F3F1EB]"
                  >
                    {productImage ? (
                      <img
                        src={productImage}
                        alt={product.name}
                        loading="lazy"
                        className="h-72 w-full object-cover
                          transition-transform duration-500
                          group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-72 items-center justify-center">
                        <PackageOpen className="h-12 w-12 text-[#B88746]" />
                      </div>
                    )}

                    {discount > 0 && (
                      <span className="absolute left-4 top-4
                        rounded-full bg-[#1F3A2D] px-3 py-1.5
                        text-xs font-semibold text-white"
                      >
                        {discount}% OFF
                      </span>
                    )}

                    {outOfStock && (
                      <span className="absolute right-4 top-4
                        rounded-full bg-white px-3 py-1.5
                        text-xs font-semibold text-red-600"
                      >
                        Sold out
                      </span>
                    )}
                  </Link>

                  {/* Product information */}

                  <div className="flex flex-1 flex-col p-7">

                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-semibold uppercase
                        tracking-[0.2em] text-[#B88746]"
                      >
                        {product.category}
                      </p>

                      {product.volume && (
                        <span className="text-xs text-[#777D75]">
                          {product.volume}
                        </span>
                      )}
                    </div>

                    <Link to={`/products/${product.slug}`}>
                      <h2 className="mt-3 text-2xl font-semibold
                        text-[#222222] transition hover:text-[#1F3A2D]"
                      >
                        {product.name}
                      </h2>
                    </Link>

                    {/* Pricing */}

                    <div className="mt-3 flex flex-wrap items-baseline gap-3">
                      <p className="text-xl font-semibold text-[#1F3A2D]">
                        {formatCurrency(product.price)}
                      </p>

                      {product.mrp > product.price && (
                        <p className="text-sm text-[#777D75]">
                          MRP{" "}
                          <del>
                            {formatCurrency(product.mrp)}
                          </del>
                        </p>
                      )}
                    </div>

                    <p className="mt-3 text-xs text-[#777D75]">
                      Inclusive of applicable taxes
                    </p>

                    {/* Description */}

                    <p className="mt-4 line-clamp-3 text-sm
                      leading-7 text-[#666666]"
                    >
                      {product.description}
                    </p>

                    {/* Stock availability */}

                    <div className="mt-5 flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          outOfStock
                            ? "bg-red-500"
                            : "bg-green-600"
                        }`}
                      />

                      <span
                        className={`text-xs font-medium ${
                          outOfStock
                            ? "text-red-600"
                            : "text-[#1F3A2D]"
                        }`}
                      >
                        {outOfStock
                          ? "Currently unavailable"
                          : product.stock <= 5
                          ? `Only ${product.stock} left in stock`
                          : "In stock"}
                      </span>
                    </div>

                    {/* Purchase actions */}

                    <div className="mt-auto pt-7 space-y-3">

                      <button
                        type="button"
                        onClick={() => addToCart(product)}
                        disabled={
                          outOfStock ||
                          limitReached ||
                          cartFull
                        }
                        className="inline-flex w-full items-center
                          justify-center gap-2 rounded-full
                          bg-[#1F3A2D] px-5 py-3.5 text-sm
                          font-semibold text-white transition
                          hover:bg-[#2C503E]
                          disabled:cursor-not-allowed
                          disabled:opacity-50"
                      >
                        <ShoppingBag className="h-4 w-4" />

                        {outOfStock
                          ? "Out of stock"
                          : cartFull
                          ? "Cart limit reached"
                          : limitReached
                          ? "Maximum quantity added"
                          : cartQuantity > 0
                          ? `Add more (${cartQuantity} in cart)`
                          : "Add to cart"}
                      </button>

                      <Link
                        to={`/products/${product.slug}`}
                        className="inline-flex w-full items-center
                          justify-center gap-2 rounded-full
                          border border-[#1F3A2D] px-5 py-3
                          text-sm font-semibold text-[#1F3A2D]
                          transition hover:bg-[#1F3A2D]
                          hover:text-white"
                      >
                        View Details

                        <ArrowRight className="h-4 w-4" />
                      </Link>

                      {cartQuantity > 0 && (
                        <Link
                          to="/cart"
                          className="block text-center text-xs
                            font-medium text-[#1F3A2D]
                            underline underline-offset-4"
                        >
                          View shopping cart
                        </Link>
                      )}

                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Shipping information */}


      </div>
    </div>
  );
}

export default ProductSection;
