import { z } from "zod";

const hasMax2Decimals = (v: number) =>
  Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;

const text = (max: number) =>
  z
    .string({ error: "Required" })
    .trim()
    .min(1, { error: "Required" })
    .max(max, { error: `Maximum ${max} characters allowed` });

const dateField = z
  .string({ error: "Required" })
  .refine((v) => !Number.isNaN(Date.parse(v)), {
    error: "Must be a valid date",
  });

const totalSeats = z
  .number({ error: "Must be a number" })
  .int({ error: "Must be a whole number" })
  .min(1, { error: "Must be greater than 0" })
  .max(1_000_000, { error: "Too large" });

const price = z
  .number({ error: "Must be a number" })
  .min(0, { error: "Must be 0 or greater" })
  .max(99_999_999.99, { error: "Too large" })
  .refine(hasMax2Decimals, {
    error: "Must have at most 2 decimal places",
  });

const createEventSchema = z.object({
  title: text(255),
  description: text(10_000),
  category: text(100),
  date: dateField,
  location: text(255),
  total_seats: totalSeats,
  price,
});

const updateEventSchema = z
  .object({
    title: text(255).optional(),
    description: text(10_000).optional(),
    category: text(100).optional(),
    date: dateField.optional(),
    location: text(255).optional(),
    total_seats: totalSeats.optional(),
    price: price.optional(),
  })
  .refine((obj) => Object.values(obj).some((v) => v !== undefined), {
    error: "At least one updatable field is required",
  });


export const eventValidation = {
  createEventSchema,
  updateEventSchema,
};
