import type { z } from "zod";
import type { bookingValidation } from "./booking.validation";

export type ICreateBooking = z.infer<
  typeof bookingValidation.createBookingSchema
>;

export interface IBookingRow {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: "confirmed" | "cancelled";
  created_at: Date;
  updated_at: Date;
}
