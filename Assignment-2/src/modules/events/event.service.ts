import {
  type ICreateEvent,
  type IEvent,
  type IUpdateEvent,
} from "./event.interface";
import { pool } from "../../db";
import AppError from "../../utils/app_error";
import type { Role } from "../../types";


const createEventintoDB = async (
  organizerId: number,
  payload: ICreateEvent,
): Promise<IEvent> => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query<IEvent>(
    `INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ],
  );

  if (!result.rows[0]) {
    throw new AppError(500, "Failed to create event");
  }
  return result.rows[0];
};

const getAllEventsFromDB = async (search?: string): Promise<IEvent[]> => {
  if (search) {
    const result = await pool.query<IEvent>(
      `SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1 order by created_at DESC`,
      [`%${search}%`],
    );
    return result.rows;
  }
  const result = await pool.query<IEvent>(
    `SELECT * FROM events order by created_at DESC`,
  );
  return result.rows;
};

const getSingleEventFromDB = async (id: number) => {
  const result = await pool.query(
    `
    SELECT e.*, u.name AS organizer_name, u.email AS organizer_email
    FROM events e
    JOIN users u ON u.id = e.organizer_id
    WHERE e.id=$1
    `,
    [id],
  );
  const row = result.rows[0];
  if (!row) {
    throw new AppError(404, "Event not found");
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    date: row.date,
    location: row.location,
    total_seats: row.total_seats,
    available_seats: row.available_seats,
    price: row.price,
    organizer_id: row.organizer_id,
    organizer: {
      id: row.organizer_id,
      name: row.organizer_name,
      email: row.organizer_email,
    },
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
};

const UPDATABLE_FIELDS = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "price",
] as const;

const updateEventIntoDB = async (
  id: number,
  userId: number,
  role: Role,
  payload: IUpdateEvent,
) => {
  const found = await pool.query<IEvent>("SELECT * FROM events WHERE id = $1", [
    id,
  ]);

  const event = found.rows[0];

  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (role !== "organizer" || Number(event.organizer_id) !== userId) {
    throw new AppError(403, "You can only modify your own events");
  }

  const sets: string[] = [];
  const values: unknown[] = [];

  for (const field of UPDATABLE_FIELDS) {
    const value = payload[field];

    if (value !== undefined) {
      values.push(value);
      sets.push(`${field} = $${values.length}`);
    }
  }

  if (payload.total_seats !== undefined) {
    const soldResult = await pool.query(
      `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'`,
      [id],
    );

    const sold = Number(soldResult.rows[0].sold);
    const availableSeats = payload.total_seats - sold;

    if (availableSeats < 0) {
      throw new AppError(
        400,
        "Total seats cannot be lower than tickets already sold",
      );
    }

    values.push(availableSeats);
    sets.push(`available_seats = $${values.length}`);
  }

  sets.push("updated_at = NOW()");

  values.push(id);

  const result = await pool.query<IEvent>(
    `UPDATE events
     SET ${sets.join(", ")}
     WHERE id = $${values.length}
     RETURNING *`,
    values,
  );

  const updatedEvent = result.rows[0];

  if (!updatedEvent) {
    throw new AppError(500, "Failed to update event");
  }

  return updatedEvent;
};

const deleteEventFromDB = async (
  id: number, 
  userId: number,
  role: Role,
) => {
  const found = await pool.query<IEvent>("SELECT * FROM events WHERE id = $1", [
    id,
  ]);

  const event = found.rows[0];

  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (role !== "organizer" || Number(event.organizer_id) !== userId) {
    throw new AppError(403, "You can only delete your own events");
  }
  const confirmed = await pool.query(
    `SELECT COUNT(*) AS count
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [id],
  );
  if (Number(confirmed.rows[0].count) > 0) {
    throw new AppError(
      400,
      "Cannot delete an event that has confirmed bookings",
    );
  }
  await pool.query("DELETE FROM events WHERE id = $1", [id]);

  return null;
};

export const eventService = {
  createEventintoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
  deleteEventFromDB,
};
