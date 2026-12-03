import { z } from "zod";

const createBookingSchema = z.object({
  event_id: z
    .number({ required_error: "Required", invalid_type_error: "Must be a number" })
    .int("Must be a whole number")
    .min(1, "Must be at least 1")
    .max(2147483647, "Too large"),
  tickets_booked: z
    .number({ required_error: "Required", invalid_type_error: "Must be a number" })
    .int("Must be a whole number")
    .min(1, "Must be at least 1")
    .max(1_000_000, "Too large"),
});

export const bookingValidation = {
  createBookingSchema,
};
