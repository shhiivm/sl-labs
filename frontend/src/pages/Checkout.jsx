
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import CheckoutForm from "../components/checkoutForm";
import OrderSummary from "../components/OrderSummary";

import { createOrder } from "../services/orderService";
import { getShippingPolicy } from "../services/shippingService";
import { validateCheckout } from "../utils/checkoutValidation";
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import { saveOrderSession } from "../utils/orderSession";

const initialForm = {
  name: "",
  phone: "",
  email: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
  notes: "",
};



export default function Checkout() {
  const { cartItems } = useCart();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [policy, setPolicy] = useState(null);
  const [policyError, setPolicyError] = useState("");
  const [createdOrder, setCreatedOrder] = useState(null);

  const submitting = useRef(false);
  const attempt = useRef(null);
  const navigate = useNavigate();
  useEffect(() => {
    let active = true;

    getShippingPolicy()
      .then((data) => {
        if (active) setPolicy(data);
      })
      .catch((error) => {
        if (active) setPolicyError(error.message);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      submitting.current ||
      !cartItems.length ||
      !policy ||
      createdOrder
    ) {
      return;
    }

    setApiError("");

    const validationErrors = validateCheckout(form);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const payload = {
      customer: {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
      },

      address: {
        line1: form.line1.trim(),
        line2: form.line2.trim() || undefined,
        city: form.city.trim(),
        state: form.state,
        pincode: form.pincode.trim(),
        country: "India",
      },

      items: cartItems.map((item) => ({
        productId: Number(item.id),
        quantity: Number(item.quantity),
      })),

      notes: form.notes.trim() || undefined,
    };

    const fingerprint = JSON.stringify(payload);

    if (attempt.current?.fingerprint !== fingerprint) {
      attempt.current = {
        fingerprint,
        key: crypto.randomUUID(),
      };
    }

    submitting.current = true;
    setLoading(true);

    try {
      const order = await createOrder({
  ...payload,
  idempotencyKey: attempt.current.key,
});

const session = saveOrderSession(order, cartItems);

setCreatedOrder(order);

navigate(`/order-confirmation/${order.id}`, {
  replace: true,
  state: { session },
});

      setCreatedOrder(order);
    } catch (error) {
      setApiError(
        error.message || "Something went wrong. Please try again."
      );

      if (
        error.status === 409 &&
        /checkout has expired/i.test(error.message)
      ) {
        attempt.current = null;
      }
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  if (createdOrder) {
  return (
    <p className="py-20 text-center">
      Opening order confirmation...
    </p>
  );
}

  if (cartItems.length === 0) {
    return (
      <main className="py-20 text-center">
        <h1 className="text-2xl font-semibold">
          Your cart is empty
        </h1>

        <Link
          to="/"
          className="inline-block mt-4 text-green-800 underline"
        >
          Continue shopping
        </Link>
      </main>
    );
  }

  if (policyError) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center">
        <p className="text-red-600">{policyError}</p>

        <button
          onClick={() => window.location.reload()}
          className="mt-4 underline"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!policy) {
    return (
      <p className="py-20 text-center">
        Loading checkout...
      </p>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">
      <Link to="/cart" className="text-sm text-green-800">
        ← Back to cart
      </Link>

      <h1 className="text-3xl font-semibold mt-4 mb-8">
        Checkout
      </h1>

      {apiError && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200
            bg-red-50 p-4 text-sm text-red-700"
        >
          {apiError}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
      >
        <div className="lg:col-span-2">
          <CheckoutForm
            form={form}
            setForm={setForm}
            errors={errors}
            disabled={loading}
          />
        </div>

        <div className="lg:col-span-1">
          <div className="lg:sticky lg:top-24">
            <OrderSummary
              cartItems={cartItems}
              policy={policy}
              loading={loading}
              disabled={false}
            />
          </div>
        </div>
      </form>
    </main>
  );
}
