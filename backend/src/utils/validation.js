
import { z } from "zod";

export const createOrderSchema = z.object({
  idempotencyKey: z.string().uuid(),

  customer: z.object({
    name: z.string().trim().min(2).max(100),

    phone: z.string().trim()
      .regex(/^[6-9]\d{9}$/, "Invalid mobile number"),

    email: z.string().trim().email().max(254).optional(),
  }),

  address: z.object({
    line1: z.string().trim().min(5).max(200),
    line2: z.string().trim().max(200).optional(),
    city: z.string().trim().min(2).max(100),
    state: z.string().trim().min(2).max(100),

    pincode: z.string()
      .regex(/^[1-9]\d{5}$/, "Invalid PIN code"),

    country: z.literal("India").default("India"),
  }),

  items: z.array(
    z.object({
      productId: z.number().int().positive(),
      quantity: z.number().int().min(1).max(20),
    })
  ).min(1).max(20),

  notes: z.string().trim().max(500).optional(),
}).strict().superRefine((data, ctx) => {
  const ids = data.items.map(item => item.productId);

  if (new Set(ids).size !== ids.length) {
    ctx.addIssue({
      code: "custom",
      path: ["items"],
      message: "Duplicate products are not allowed",
    });
  }
});
