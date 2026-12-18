
import { calculateShipping } from "../services/shippingService";

function formatCurrency(paise) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(paise / 100);
}

export default function OrderSummary({
  cartItems,
  policy,
  loading,
  disabled,
}) {
  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const shipping = calculateShipping(subtotal, policy);
  const total = subtotal + shipping;

  const remaining = Math.max(
    0,
    policy.freeShippingThreshold - subtotal
  );

  return (
    <div className="rounded-xl border bg-white p-5 space-y-5">
      <h2 className="text-xl font-semibold">
        Order summary
      </h2>

      {cartItems.map((item) => (
        <div
          key={item.id}
          className="flex gap-3 items-center"
        >
          {item.image && (
            <img
              src={item.image}
              alt={item.name}
              className="w-16 h-20 rounded-lg object-contain"
            />
          )}

          <div className="flex-1">
            <p className="font-medium text-sm">
              {item.name}
            </p>

            <p className="text-sm text-gray-500">
              Qty: {item.quantity}
            </p>

            <p className="text-sm">
              {formatCurrency(item.price)}
            </p>
          </div>

          <p className="font-medium text-sm">
            {formatCurrency(item.price * item.quantity)}
          </p>
        </div>
      ))}

      <hr />

      <div className="space-y-3 text-sm">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>

        <div className="flex justify-between">
          <span>Shipping</span>

          <span>
            {shipping === 0
              ? "FREE"
              : formatCurrency(shipping)}
          </span>
        </div>
      </div>

      <div className="rounded-lg bg-green-50 p-3 text-sm text-green-800">
        {remaining > 0
          ? `Add ${formatCurrency(remaining)} more for free shipping.`
          : "You have unlocked free shipping!"}
      </div>

      <hr />

      <div className="flex justify-between text-lg font-semibold">
        <span>Estimated total</span>
        <span>{formatCurrency(total)}</span>
      </div>

      <button
        type="submit"
        disabled={loading || disabled}
        className="w-full rounded-lg bg-green-900 text-white
          py-3 font-medium hover:bg-green-800
          disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? "Creating order..." : "Place order"}
      </button>

      <p className="text-xs text-center text-gray-500">
        Final prices are verified by the server.
        No payment will be collected in this test phase.
      </p>
    </div>
  );
}
