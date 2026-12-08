import { z } from "zod";

export const createOrderSchema = z.object({
  fulfillment: z.enum(["delivery", "pickup"]),
  paymentMethod: z.enum(["cash_on_delivery", "card"]),
  postalCode: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  desiredTime: z.union([z.literal("asap"), z.string()]).optional(),
  lines: z.array(
    z.object({
      menuItemId: z.string(),
      size: z.enum(["S", "M", "L"]).optional(),
      quantity: z.number().int().positive(),
      toppingIds: z.array(z.string()).optional(),
    }),
  ),
});

export const UNPROCESSABLE_ORDER_ERRORS = new Set([
  "outside_hours",
  "outside_delivery_area",
  "below_minimum_order",
  "cod_requires_delivery",
  "delivery_contact_required",
]);

export function httpStatusForCreateOrderError(error) {
  if (UNPROCESSABLE_ORDER_ERRORS.has(error)) return 422;
  return 400;
}