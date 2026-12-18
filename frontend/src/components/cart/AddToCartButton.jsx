
import { useCart } from "../../context/CartContext";

export default function AddToCartButton({ product }) {
  const { addToCart, cartItems } = useCart();

  const cartItem = cartItems.find(
    (item) => item.id === product.id
  );

  const quantity = cartItem?.quantity || 0;

  const outOfStock = product.stock <= 0;

  const limitReached =
    quantity >= Math.min(product.stock, 20);

  const cartFull =
    !cartItem && cartItems.length >= 20;

  return (
    <button
      type="button"
      onClick={() => addToCart(product)}
      disabled={outOfStock || limitReached || cartFull}
      className="w-full rounded-lg bg-green-900
        text-white py-3 font-medium hover:bg-green-800
        disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {outOfStock
        ? "Out of stock"
        : cartFull
        ? "Cart limit reached"
        : limitReached
        ? "Maximum quantity added"
        : quantity > 0
        ? `Add more (${quantity} in cart)`
        : "Add to cart"}
    </button>
  );
}
