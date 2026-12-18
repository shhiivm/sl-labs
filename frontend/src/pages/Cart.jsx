
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

import {
  getShippingPolicy,
  calculateShipping,
} from "../services/shippingService";

function formatCurrency(paise) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(paise / 100);
}

export default function Cart() {
  const {
    cartItems,
    cartCount,
    subtotal,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [policy, setPolicy] = useState(null);

  useEffect(() => {
    getShippingPolicy()
      .then(setPolicy)
      .catch(() => setPolicy(null));
  }, []);

  const shipping = policy
    ? calculateShipping(subtotal, policy)
    : null;

  if (cartItems.length === 0) {
    return (
      <main className="max-w-xl mx-auto py-24 px-4 text-center">
        <h1 className="text-3xl font-semibold">
          Your cart is empty
        </h1>

        <p className="text-gray-500 mt-3">
          Explore our products and find your next favourite.
        </p>

        <Link
          to="/"
          className="inline-block mt-6 rounded-lg
            bg-green-900 text-white px-6 py-3"
        >
          Continue shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-semibold">
            Shopping cart
          </h1>

          <p className="text-gray-500 mt-1">
            {cartCount} items
          </p>
        </div>

        <button
  type="button"
  onClick={() => clearCart()}
  className="cursor-pointer text-sm font-medium
    text-red-600 transition hover:text-red-800"
>
  Clear cart
</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border bg-white p-4
                flex flex-wrap sm:flex-nowrap gap-4 items-center"
            >
              {item.image && (
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-28 object-contain"
                />
              )}

              <div className="flex-1">
                <h2 className="font-semibold">
                  {item.name}
                </h2>

                <p className="text-sm text-gray-500">
                  {item.volume}
                </p>

                <p className="mt-2 font-medium">
                  {formatCurrency(item.price)}
                </p>

                {item.mrp > item.price && (
                  <p className="text-sm line-through text-gray-400">
                    {formatCurrency(item.mrp)}
                  </p>
                )}

                <div className="flex items-center gap-3 mt-3">
                  <button
                    aria-label="Decrease quantity"
                    onClick={() =>
                      updateQuantity(
                        item.id,
                        item.quantity - 1
                      )
                    }
                    className="border rounded px-3 py-1"
                  >
                    −
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    aria-label="Increase quantity"
                    onClick={() =>
                      updateQuantity(
                        item.id,
                        item.quantity + 1
                      )
                    }
                    disabled={
                      item.quantity >= Math.min(item.stock, 20)
                    }
                    className="border rounded px-3 py-1
                      disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="text-right">
                <p className="font-semibold">
                  {formatCurrency(
                    item.price * item.quantity
                  )}
                </p>

                <button
                  onClick={() => removeFromCart(item.id)}
                  className="text-sm text-red-600 mt-3"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside>
          <div className="rounded-xl border bg-white p-5
            space-y-4 lg:sticky lg:top-24">

            <h2 className="text-xl font-semibold">
              Order summary
            </h2>

            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>

            <div className="flex justify-between">
              <span>Shipping</span>
              <span>
                {shipping === null
                  ? "At checkout"
                  : shipping === 0
                  ? "FREE"
                  : formatCurrency(shipping)}
              </span>
            </div>

            {policy && (
              <div className="bg-green-50 rounded-lg
                p-3 text-sm text-green-800">
                {subtotal >= policy.freeShippingThreshold
                  ? "You have unlocked free shipping!"
                  : `Add ${formatCurrency(
                      policy.freeShippingThreshold - subtotal
                    )} more for free shipping.`}
              </div>
            )}

            <hr />

            <div className="flex justify-between
              text-lg font-semibold">
              <span>Estimated total</span>

              <span>
                {shipping === null
                  ? "At checkout"
                  : formatCurrency(subtotal + shipping)}
              </span>
            </div>

            <Link
              to="/checkout"
              className="block text-center rounded-lg
                bg-green-900 text-white py-3
                font-medium hover:bg-green-800"
            >
              Proceed to checkout
            </Link>

            <Link
              to="/"
              className="block text-center text-sm
                text-green-800"
            >
              Continue shopping
            </Link>

          </div>
        </aside>
      </div>
    </main>
  );
}
