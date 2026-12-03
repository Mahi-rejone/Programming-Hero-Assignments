import { z } from "zod";
import { eventValidation } from "./event.validation";

export type ICreateEvent = z.infer<typeof eventValidation.createEventSchema>;
export type IUpdateEvent = z.infer<typeof eventValidation.updateEventSchema>;

export interface IEvent {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}