
import useProducts from "../hooks/useProducts";
import { formatCurrency } from "../utils/currency";

export default function ProductTest() {
  const { products, loading, error } = useProducts();

  if (loading) {
    return <p>Loading products...</p>;
  }

  if (error) {
    return <p>Error: {error}</p>;
  }

  if (products.length === 0) {
    return <p>No products available.</p>;
  }

  return (
    <div className="grid gap-6 p-6 md:grid-cols-3">
      {products.map((product) => (
        <div
          key={product.id}
          className="rounded-xl border p-5 shadow-sm"
        >
          <h2 className="text-xl font-semibold">
            {product.name}
          </h2>

          <p>{product.volume}</p>
          <p>SKU: {product.sku}</p>

          <p className="text-lg font-bold text-green-800">
            {formatCurrency(product.price)}
          </p>

          <p className="text-gray-500 line-through">
            {formatCurrency(product.mrp)}
          </p>

          <p>Stock: {product.stock}</p>

          <button
            disabled={product.stock === 0}
            className="mt-4 w-full rounded-lg bg-green-900
                       px-4 py-2 text-white disabled:opacity-50"
          >
            {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
          </button>
        </div>
      ))}
    </div>
  );
}
