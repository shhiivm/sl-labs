
import { Hono } from "hono";

const products = new Hono();

// Get all active products
products.get("/", async (c) => {
  try {
    const { results } = await c.env.sl_labs_db
      .prepare("SELECT id, sku, name, slug, description, category, volume, mrp, price, stock - reserved_stock AS stock, image, active, created_at, updated_at FROM products WHERE active = 1")
      .all();

    return c.json({
      success: true,
      data: results,
    });
  } catch (error) {
    console.error(error);

    return c.json({
      success: false,
      message: "Failed to fetch products",
    }, 500);
  }
});

// Get a single product by slug
products.get("/:slug", async (c) => {
  try {
    const slug = c.req.param("slug");

    const product = await c.env.sl_labs_db
      .prepare(
        "SELECT id, sku, name, slug, description, category, volume, mrp, price, stock - reserved_stock AS stock, image, active, created_at, updated_at FROM products WHERE slug = ? AND active = 1"
      )
      .bind(slug)
      .first();

    if (!product) {
      return c.json({
        success: false,
        message: "Product not found",
      }, 404);
    }

    return c.json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error(error);

    return c.json({
      success: false,
      message: "Failed to fetch product",
    }, 500);
  }
});

export default products;
