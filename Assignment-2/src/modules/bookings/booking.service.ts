import { pool } from "../../db";
import {withTransaction} from "../../config/db";
import AppError from "../../utils/app_error";
import type { IEvent} from "../events/event.interface";
import type {IBookingRow, ICreateBooking } from "./booking.interface";

const createBookingIntoDB = async (
  attendeeId: number,
  payload: ICreateBooking,
) => {
  const {event_id, tickets_booked}= payload;
  return withTransaction(async (client) => {
    const found = await client.query<IEvent>(
      `SELECT * FROM events
       WHERE id = $1
       FOR UPDATE`,
      [event_id],
    );
    const event = found.rows[0];

    if (!event) {
      throw new AppError(404, "Event not found");
    }
    console.log (event.organizer_id , attendeeId)
    if (Number(event.organizer_id) === attendeeId) {
      throw new AppError(
        403,
        "Organizers cannot book tickets for their own events",
      );
    }
    if (new Date(event.date).getTime() <Date.now()) {
      throw new AppError(
        400,
        "Cannot book tickets for an event that has already passed",
      );
    }
    if (event.available_seats<tickets_booked) {
      throw new AppError(400,"Insufficient available seats for this event");
    }
    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1::int,
       updated_at = NOW()
       WHERE id = $2`,
      [tickets_booked, event_id],
    );
    const result = await client.query<IBookingRow>(
      `INSERT INTO bookings (
         event_id,
         attendee_id,
         tickets_booked,
         total_price,
         status
       )
       VALUES (
         $1,
         $2,
         $3::int,
         $4::numeric * $3::int,
         'confirmed'
       )
       RETURNING *`,
      [event_id, attendeeId, tickets_booked, event.price],
    );
    const booking = result.rows[0];
    if (!booking) {
      throw new AppError(500, "Failed to create booking");
    }
    return booking;
  });
};
const getUserBookingsFromDB= async (userId: number) => {
  const result=await pool.query(
    `SELECT
       b.id,
       b.tickets_booked,
       b.total_price,
       b.status,
       b.created_at,
       e.id AS event_id,
       e.title AS event_title,
       e.date AS event_date,
       e.location AS event_location
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC, b.id DESC`,
    [userId],
  );
    return result.rows.map((row) => ({
    id: row.id,
    event:{
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const cancelBookingIntoDB= async(bookingId: number,userId: number)=>{
  return withTransaction(async (client)=>{
    const bookingResult = await client.query<IBookingRow>(
      `SELECT * FROM bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId],
    );
    const booking=bookingResult.rows[0];
    if(!booking){
      throw new AppError(404, "Booking not found");
    }
    if (Number(booking.attendee_id) !== userId){
      throw new AppError(403, "You can only cancel your own bookings");
    }
    if (booking.status === "cancelled"){
      throw new AppError(409, "Booking is already cancelled");
    }
    const eventResult = await client.query<IEvent>(
      `SELECT * FROM events
       WHERE id = $1
       FOR UPDATE`,
      [booking.event_id],
    );
    const event=eventResult.rows[0];

    if(!event){
      throw new AppError(404, "Event not found");
    }
    if (new Date(event.date).getTime() < Date.now()) {
      throw new AppError(
        400,
        "Cannot cancel a booking after the event has started",
      );
    }
    const result=await client.query<IBookingRow>(
      `UPDATE bookings
       SET status = 'cancelled',
       updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [bookingId],
    );
    const cancelledBooking= result.rows[0];
    if (!cancelledBooking){
      throw new AppError(500,"Failed to cancel booking");
    }
    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1::int,
       updated_at = NOW()
       WHERE id = $2`,
      [booking.tickets_booked,booking.event_id],
    );
    return cancelledBooking;
  });
};

export const bookingService = {
  createBookingIntoDB,
  getUserBookingsFromDB,
  cancelBookingIntoDB,
};
