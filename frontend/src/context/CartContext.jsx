
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

const CartContext = createContext(null);

const STORAGE_KEY = "sllabs_cart_v1";

function loadCart() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    return Array.isArray(saved)
      ? saved.filter(
          (item) =>
            Number.isInteger(item.id) &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0 &&
            item.quantity <= 20 &&
            Number.isSafeInteger(item.price) &&
            item.price >= 0
        )
      : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(loadCart);

  useEffect(() => {
  localStorage.setItem(
    "sllabs_cart_v1",
    JSON.stringify(cartItems)
  );
}, [cartItems]);

//   useEffect(() => {
//     try {
//       localStorage.setItem(
//         STORAGE_KEY,
//         JSON.stringify(cartItems)
//       );
//     } catch (error) {
//       console.error("Unable to save cart", error);
//     }
//   }, [cartItems]);

  const addToCart = (product, quantity = 1) => {
    if (
      !Number.isInteger(product.id) ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      !Number.isSafeInteger(product.price) ||
      product.price < 0 ||
      !Number.isInteger(product.stock) ||
      product.stock < 1
    ) {
      return;
    }

    setCartItems((previous) => {
      const existing = previous.find(
        (item) => item.id === product.id
      );

      const maxQuantity = Math.min(product.stock, 20);

      if (existing) {
        return previous.map((item) =>
          item.id === product.id
            ? {
                ...item,
                price: product.price,
                mrp: product.mrp,
                stock: product.stock,
                quantity: Math.min(
                  item.quantity + quantity,
                  maxQuantity
                ),
              }
            : item
        );
      }

      if (previous.length >= 20) return previous;

      return [
        ...previous,
        {
          id: product.id,
          name: product.name,
          slug: product.slug,
          price: product.price,
          mrp: product.mrp,
          image: product.image,
          volume: product.volume,
          stock: product.stock,
          quantity: Math.min(quantity, maxQuantity),
        },
      ];
    });
  };

  const updateQuantity = (productId, quantity) => {
    if (!Number.isInteger(quantity)) return;

    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCartItems((previous) =>
      previous.map((item) =>
        item.id === productId
          ? {
              ...item,
              quantity: Math.min(
                quantity,
                item.stock,
                20
              ),
            }
          : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setCartItems((previous) =>
      previous.filter((item) => item.id !== productId)
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = cartItems.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        subtotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}
