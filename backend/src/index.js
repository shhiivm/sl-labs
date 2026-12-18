
import { Hono } from "hono";
import { cors } from "hono/cors";

import products from "./routes/products.js";
import shipping from "./routes/shipping.js";
import orders from "./routes/orders.js";
import {
  releaseExpiredReservations,
} from "./services/inventoryService.js";

const app = new Hono();

app.use(
  "/api/*",
  cors({
    origin: [
      "http://localhost:5173",
      "https://sllabscare.com",
      "https://www.sllabscare.com",
    ],
    allowMethods: [
      "GET", "POST", "PATCH", "DELETE", "OPTIONS"
    ],
    allowHeaders: ["Content-Type", "Authorization"],
  })
);

app.get("/", (c) => {
  return c.json({
    success: true,
    message: "Welcome to SL Labs API",
    version: "1.0.0",
  });
});

app.get("/api/health", (c) => {
  return c.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
});

app.route("/api/products", products);
app.route("/api/shipping", shipping);
app.route("/api/orders", orders);


export default {
  fetch: app.fetch,

  async scheduled(event, env, ctx) {
    const result = await releaseExpiredReservations(
      env.sl_labs_db
    );

    console.log(
      "Expired reservations released:",
      result.released
    );
  },
};

