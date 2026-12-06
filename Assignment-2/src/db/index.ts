import { Pool } from "pg";
import { env_config } from "../config/env";

export const pool = new Pool({
  connectionString: env_config.database_url,
});

let initializationPromise: Promise<void> | null = null;

export const initDB = (): Promise<void> => {
  if (!initializationPromise) {
    initializationPromise = (async () => {
      try {
        await pool.query(`
          DO $$ BEGIN
            CREATE TYPE user_role AS ENUM ('attendee', 'organizer');
          EXCEPTION
            WHEN duplicate_object THEN NULL;
          END $$;
        `);

        await pool.query(`
          CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            name VARCHAR(150) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role user_role NOT NULL DEFAULT 'attendee',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          )
        `);

        await pool.query(`
          CREATE TABLE IF NOT EXISTS events (
            id SERIAL PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            description TEXT NOT NULL,
            category VARCHAR(100) NOT NULL,
            date TIMESTAMP NOT NULL,
            location TEXT NOT NULL,
            total_seats INTEGER NOT NULL CHECK (total_seats > 0),
            available_seats INTEGER NOT NULL,
            price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
            organizer_id INTEGER NOT NULL
              REFERENCES users(id) ON DELETE CASCADE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            CHECK (
              available_seats >= 0
              AND available_seats <= total_seats
            )
          )
        `);

        await pool.query(`
          CREATE TABLE IF NOT EXISTS bookings (
            id SERIAL PRIMARY KEY,
            event_id INTEGER NOT NULL
              REFERENCES events(id) ON DELETE CASCADE,
            attendee_id INTEGER NOT NULL
              REFERENCES users(id) ON DELETE CASCADE,
            tickets_booked INTEGER NOT NULL CHECK (tickets_booked > 0),
            total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
            status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
              CHECK (status IN ('confirmed', 'cancelled')),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          )
        `);

        console.log("Database connected successfully!");
      } catch (error) {
        console.error("Database initialization failed:", error);
        throw error;
      }
    })().catch((error) => {
      initializationPromise = null;
      throw error;
    });
  }

  return initializationPromise;
};
