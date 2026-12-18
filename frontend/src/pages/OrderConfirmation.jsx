
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  ShoppingBag,
  ArrowRight,
  AlertCircle,
} from "lucide-react";

import {
  Link,
  useLocation,
  useParams,
} from "react-router-dom";

import ReservationTimer from
  "../components/checkout/ReservationTimer";

import { getOrderSession } from
  "../utils/orderSession";

function formatCurrency(paise) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(paise / 100);
}

function ConfirmationContent({ session }) {
  const { order, items } = session;

  const expiresAt = order.reservationExpiresAt;

  const [now, setNow] = useState(
    () => Math.floor(Date.now() / 1000)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Math.floor(Date.now() / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const expired =
    Number.isFinite(expiresAt) && now >= expiresAt;

  const showTimer =
    order.reservationStatus === "reserved" &&
    order.paymentStatus === "pending" &&
    Number.isFinite(expiresAt);

  const estimatedSubtotal = items.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  const priceChanged =
    estimatedSubtotal !== order.subtotal;

  return (
    <div className="min-h-screen bg-[#F8F8F5] pt-28">
      <div className="mx-auto max-w-3xl px-5 py-12">

        {/* Confirmation header */}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="text-center"
        >
          <div className="mx-auto flex h-20 w-20
            items-center justify-center rounded-full
            bg-[#E5EEE5]"
          >
            <CheckCircle2
              className="h-11 w-11 text-[#1F3A2D]"
            />
          </div>

          <p className="mt-6 text-xs font-semibold
            uppercase tracking-[0.3em] text-[#B88746]"
          >
            Order received
          </p>

          <h1 className="mt-3 text-4xl font-semibold
            tracking-tight text-[#1F3A2D]"
          >
            Thank you for your order.
          </h1>

          <p className="mt-4 text-sm leading-7 text-[#666666]">
            Your order has been created successfully.
            Payment has not been collected yet.
          </p>
        </motion.div>

        {/* Order reference */}

        <section className="mt-10 rounded-3xl
          border border-[#E8E3DA] bg-white p-6 text-center"
        >
          <p className="text-xs font-semibold uppercase
            tracking-[0.2em] text-[#B88746]"
          >
            Order reference
          </p>

          <p className="mt-3 break-all font-semibold
            text-[#1F3A2D]"
          >
            {order.orderNumber}
          </p>

          <div className="mt-5 flex flex-wrap
            justify-center gap-3"
          >
            <span className="rounded-full bg-[#F3F1EB]
              px-4 py-2 text-xs font-medium text-[#1F3A2D]"
            >
              Order: {order.orderStatus}
            </span>

            <span className="rounded-full bg-amber-50
              px-4 py-2 text-xs font-medium text-amber-800"
            >
              Payment: {order.paymentStatus}
            </span>
          </div>

          <p className="mt-3 text-xs text-[#777D75]">
            Status recorded at order creation.
          </p>
        </section>

        {/* Order summary */}

        <section className="mt-6 rounded-3xl
          border border-[#E8E3DA] bg-white p-6 sm:p-8"
        >
          <h2 className="text-xl font-semibold text-[#1F3A2D]">
            Order summary
          </h2>

          <div className="mt-6 divide-y divide-[#E8E3DA]">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 py-5"
              >
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-16 rounded-lg object-contain"
                  />
                )}

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold
                    text-[#222222]"
                  >
                    {item.name}
                  </h3>

                  <p className="mt-1 text-xs text-[#777D75]">
                    {item.volume}
                  </p>

                  <p className="mt-2 text-sm text-[#666666]">
                    Quantity: {item.quantity}
                  </p>
                </div>

                {!priceChanged && (
                  <p className="text-sm font-semibold
                    text-[#1F3A2D]"
                  >
                    {formatCurrency(
                      item.price * item.quantity
                    )}
                  </p>
                )}
              </div>
            ))}
          </div>

          {priceChanged && (
            <p className="my-4 rounded-xl bg-amber-50
              p-3 text-xs text-amber-800"
            >
              Final prices were calculated by the server.
              Please refer to the order totals below.
            </p>
          )}

          <div className="mt-5 space-y-4 border-t
            border-[#E8E3DA] pt-5 text-sm"
          >
            <div className="flex justify-between">
              <span className="text-[#666666]">
                Subtotal
              </span>

              <span>
                {formatCurrency(order.subtotal)}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-[#666666]">
                Shipping
              </span>

              <span className="font-medium">
                {order.shippingCharge === 0
                  ? "FREE"
                  : formatCurrency(order.shippingCharge)}
              </span>
            </div>

            <div className="flex items-center
              justify-between border-t border-[#E8E3DA] pt-5"
            >
              <span className="font-semibold text-[#1F3A2D]">
                Total amount
              </span>

              <span className="text-2xl font-semibold
                text-[#1F3A2D]"
              >
                {formatCurrency(order.total)}
              </span>
            </div>
          </div>
        </section>

        {/* Reservation countdown */}

        {showTimer && (
          <div className="mt-6">
            <ReservationTimer expiresAt={expiresAt} />
          </div>
        )}

        {/* Payment actions */}

        <section className="mt-6 rounded-3xl
          border border-[#E8E3DA] bg-white p-6 text-center"
        >
          <h2 className="text-lg font-semibold text-[#1F3A2D]">
            Payment information
          </h2>

          <p className="mt-3 text-sm leading-7 text-[#666666]">
            {expired
              ? "The reservation window has ended. Please start a new checkout."
              : "Online payment is not available during this development phase."}
          </p>

          {expired ? (
            <Link
              to="/checkout"
              className="mt-6 block rounded-full
                bg-[#1F3A2D] px-6 py-4 text-sm
                font-semibold text-white"
            >
              Return to checkout
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="mt-6 w-full rounded-full
                bg-[#1F3A2D] px-6 py-4 text-sm
                font-semibold text-white opacity-50
                cursor-not-allowed"
            >
              Payment pending
            </button>
          )}
        </section>

        {/* Navigation */}

        <div className="mt-8 flex flex-wrap
          justify-center gap-4"
        >
          <Link
            to="/products"
            className="inline-flex items-center gap-2
              rounded-full border border-[#1F3A2D]
              px-6 py-3 text-sm font-semibold
              text-[#1F3A2D] transition
              hover:bg-[#1F3A2D] hover:text-white"
          >
            <ShoppingBag className="h-4 w-4" />
            Continue shopping
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-2
              px-6 py-3 text-sm font-semibold
              text-[#1F3A2D]"
          >
            Back to home
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <p className="mt-12 text-center text-xs
          tracking-widest text-[#B88746]"
        >
          SCIENCE INSPIRED. NATURE POWERED.
        </p>

      </div>
    </div>
  );
}

export default function OrderConfirmation() {
  const { orderId } = useParams();
  const location = useLocation();

  const navigationSession = location.state?.session;

  const session =
    navigationSession?.order?.id === orderId
      ? navigationSession
      : getOrderSession(orderId);

  if (!session) {
    return (
      <div className="min-h-screen bg-[#F8F8F5]
        px-5 pt-40 text-center"
      >
        <AlertCircle
          className="mx-auto h-12 w-12 text-[#B88746]"
        />

        <h1 className="mt-5 text-3xl font-semibold
          text-[#1F3A2D]"
        >
          Order details unavailable
        </h1>

        <p className="mx-auto mt-4 max-w-md
          text-sm leading-7 text-[#666666]"
        >
          This order confirmation is not available
          in your current browser session.
        </p>

        <Link
          to="/products"
          className="mt-7 inline-block rounded-full
            bg-[#1F3A2D] px-6 py-3 text-white"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <ConfirmationContent
      key={orderId}
      session={session}
    />
  );
}
