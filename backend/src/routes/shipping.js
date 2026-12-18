
import { Hono } from "hono";
import { SHIPPING_CONFIG } from "../config/shipping.js";

const shipping = new Hono();

shipping.get("/policy", (c) => {
  return c.json({
    success: true,
    data: SHIPPING_CONFIG,
  });
});

export default shipping;
