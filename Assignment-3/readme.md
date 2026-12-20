# EventHive Event Booking System

## Project Overview

EventHive is a PostgreSQL database project for an event and ticket booking platform.
It stores users, events and bookings, and answers practical questions such as which events have never been booked, which tech events still have seats, and how much each popular event has earned.

The project shows relational design (primary keys, foreign keys, constraints) together with the four core SQL query types: joins, existence checks, filtering and grouping.

## Design Considerations

- The database has three tables: users, events and bookings.
- One user can book the same event more than once, and one event can be booked by many users.
- The role uses a PostgreSQL ENUM type (attendee or organizer), and the booking status uses a CHECK constraint (confirmed or cancelled).
- A booking keeps its total price as it was on the day of booking. A later change to an event's ticket price does not change old bookings.
- The number of available seats of an event always stays between zero and the total number of seats, so the database rejects overbooking.
- A cancelled booking is kept in the booking history. Its seats are given back, and it is left out of ticket sales and revenue.
- An organizer cannot book a ticket for an event they run themselves. A trigger rejects it.
- Passwords are stored as hashes, never as plain text.
- Every table has created_at and updated_at timestamps that fill in automatically, and updated_at is refreshed on every change.
- Money values use two decimal places, and event dates use a time zone aware timestamp.
- SQL keywords are written in UPPERCASE and every table has a short alias to keep the queries readable.

## Database Tables

### Users Table

Stores the people who use the platform.

Attributes:

- id (Primary Key, auto-generated)
- name (required)
- email (Unique, required)
- password (required, hashed)
- role (attendee or organizer, default attendee)
- created_at, updated_at

### Events Table

Stores the events that organizers run.

Attributes:

- id (Primary Key, auto-generated)
- title (required, not unique because different events can share a title)
- description (required)
- category (required)
- date (required, date and time)
- location (required)
- total_seats (greater than 0)
- available_seats (between 0 and total_seats, starts equal to total_seats)
- price (0 or more, two decimal places)
- organizer_id (Foreign Key referencing Users)
- created_at, updated_at

### Bookings Table

Stores every booking a user makes. It links users and events.

Attributes:

- id (Primary Key, auto-generated)
- event_id (Foreign Key referencing Events)
- attendee_id (Foreign Key referencing Users)
- tickets_booked (at least 1)
- total_price (0 or more, fixed at booking time)
- status (confirmed or cancelled, default confirmed)
- created_at, updated_at

## Table Relationships

| Relationship | Forward | Reverse | Meaning |
| --- | --- | --- | --- |
| User → Events | 1:N | N:1 | An organizer can run zero or more events. Each event has one organizer. |
| User → Bookings | 1:N | N:1 | A user can make zero or more bookings. Each booking belongs to one user. |
| Event → Bookings | 1:N | N:1 | An event can have zero or more bookings. Each booking is for one event. |
| Users ↔ Events | M:N | M:N | A user can attend many events and an event can have many attendees. The bookings table sits in the middle and holds the extra data such as tickets, total price and status. |

## ERD

[EventHive ERD](https://drawsql.app/teams/mahi-rejone/diagrams/assignment-3)

## queries.sql Explanation

All four queries are written in the queries.sql file, in order, and each one is labelled with a comment.

### Query 1: INNER JOIN

Requirement:
Show every booking with the attendee's name and the event's title, including cancelled bookings.

Explanation:
The bookings table is joined to users through attendee_id and to events through event_id, both with INNER JOIN.
Every booking has a valid user and a valid event because of the foreign keys, so no booking is lost.
Confirmed and cancelled bookings both appear, and ORDER BY booking ID gives the required order.

### Query 2: NOT EXISTS

Requirement:
Find events that have never received a booking.

Explanation:
For each event, the inner SELECT looks for any row in bookings that points to it.
NOT EXISTS keeps the event only when that search finds nothing.
An event whose only bookings were cancelled still has history, so it is not listed.

### Query 3: WHERE

Requirement:
List tech events that still have a free seat and start on or after 1 February 2027 at 09:00 in Dhaka.

Explanation:
Three conditions are joined with AND: the category is tech, available_seats is above zero, and the date is on or after 2027-02-01 09:00:00+06 (an event starting exactly at that time is included).
An event with no free seat is filtered out.
The result is sorted by start time, then by event ID.

### Query 4: GROUP BY and HAVING

Requirement:
Find events with more than two confirmed bookings and show how many confirmed bookings, tickets sold and revenue each has.

Explanation:
WHERE removes cancelled bookings before the grouping happens, because WHERE filters rows.
GROUP BY event ID makes one group per event, which keeps two events with the same title separate.
HAVING then removes groups with two or fewer confirmed bookings, because HAVING filters groups after COUNT and SUM are calculated.
The result is sorted by revenue (highest first), then by event ID.

## Key Features

- Clean three-table design with proper keys and constraints
- Ticket price snapshot stored at booking time
- Seat limits enforced by the database
- Use of INNER JOIN, NOT EXISTS, WHERE, GROUP BY, HAVING, COUNT and SUM
- Queries tested in PostgreSQL against the sample dataset (5 users, 7 events, 15 bookings)

## Viva Video

[VIDEO-LINK](https://drive.google.com/drive/u/0/folders/1aVr7tFvDM2mz1mplqV6NCL26T0uDJ7Sy)

## Conclusion

EventHive shows how an event booking platform can be modelled with three related tables and queried with joins, existence checks, filters and grouped reports.
