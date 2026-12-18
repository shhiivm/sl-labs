
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { createOrderSchema } from "../utils/validation.js";
import {
  createOrder,
  OrderError,
} from "../services/orderService.js";

const orders = new Hono();

orders.post(
  "/",
  bodyLimit({
    maxSize: 16 * 1024,
    onError: (c) => c.json({
      success: false,
      message: "Request too large",
    }, 413),
  }),
  async (c) => {
    try {
      let body;

      try {
        body = await c.req.json();
      } catch {
        return c.json({
          success: false,
          message: "Invalid JSON request",
        }, 400);
      }

      const validation = createOrderSchema.safeParse(body);

      if (!validation.success) {
        return c.json({
          success: false,
          message: "Invalid order details",
          errors: validation.error.issues.map(issue => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        }, 400);
      }

      const result = await createOrder(
        c.env.sl_labs_db,
        validation.data
      );

      return c.json({
        success: true,
        message: result.reused
          ? "Existing order returned"
          : "Order created successfully",
        data: result.order,
      }, result.reused ? 200 : 201);

    } catch (error) {
      if (error instanceof OrderError) {
        return c.json({
          success: false,
          message: error.message,
        }, error.status);
      }

      console.error("Order creation failed", error.name);

      return c.json({
        success: false,
        message: "Unable to create order",
      }, 500);
    }
  }
);

export default orders;
