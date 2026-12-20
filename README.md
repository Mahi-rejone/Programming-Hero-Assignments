# Mahi's Web Development Assignments

A collection of my course assignments, from TypeScript fundamentals to a deployed REST API and a PostgreSQL database design.
Each assignment lives in its own folder with its own README.

## Assignments

| # | Assignment | Topic | Folder | Links |
| --- | --- | --- | --- | --- |
| 1 | Problem Solving with TypeScript & OOP | TypeScript, OOP, problem solving | [assignment-1-typescript](./assignment-1-typescript) | [Blog 1](./assignment-1-typescript) · [Blog 2](./assignment-1-typescript) |
| 2 | EventHive Backend | REST API with Express, TypeScript and PostgreSQL | [assignment-2-eventhive-backend](./assignment-2-eventhive-backend) | [Live API](PASTE-LIVE-URL-HERE) · [Interview video](PASTE-VIDEO-LINK-HERE) |
| 3 | EventHive Database Design | ERD and SQL queries in PostgreSQL | [assignment-3-eventhive-database](./assignment-3-eventhive-database) | [ERD](PASTE-DRAWSQL-LINK-HERE) · [Viva video](PASTE-VIDEO-LINK-HERE) |

## Assignment 1 · TypeScript & OOP

Solutions to a set of problem-solving tasks written in TypeScript with object-oriented programming, plus two short blog posts.

- **Solutions:** `solutions.ts`
- **Blogs:** type vs interface, and type narrowing in TypeScript
- **Skills shown:** types and interfaces, classes, type narrowing, clean problem solving

## Assignment 2 · EventHive Backend

A REST API for an event and ticket booking platform. Organizers create events and attendees book tickets.

- **Stack:** Node.js, TypeScript (strict), Express 5, PostgreSQL with the native `pg` Pool (no ORM), bcrypt, jsonwebtoken
- **Structure:** feature-based layers (route, controller, service, repository) with centralized error handling
- **API:** 10 endpoints under `/api/v1` for auth, events and bookings, with `attendee` and `organizer` roles
- **Security:** hashed passwords, JWT authentication, parameterized SQL queries
- **Deployment:** backend on PASTE-HOST (Render / Railway / Vercel), database on PASTE-DB-HOST (Neon / Supabase / Aiven)

Live URL: PASTE-LIVE-URL-HERE
Setup, `.env.example` and API documentation are in the assignment's own README.

## Assignment 3 · EventHive Database Design

A PostgreSQL database for the same EventHive idea, designed from scratch with three tables: `users`, `events` and `bookings`.

- **Design:** primary and foreign keys, `CHECK` constraints, a `user_role` ENUM, triggers for `updated_at` and the organizer self-booking rule
- **Business rules:** seats never go below zero or above capacity, booking totals keep the price at booking time, cancelled bookings stay in the history
- **Queries:** INNER JOIN, NOT EXISTS, WHERE with AND and ORDER BY, and GROUP BY with HAVING, COUNT and SUM
- **Files:** `schema.sql`, `queries.sql`, `README.md` and the ERD

## Repository Structure

```text
.
├── assignment-1-typescript/
│   ├── solutions.ts
│   ├── blog-1.md
│   ├── blog-2.md
│   └── README.md
├── assignment-2-eventhive-backend/
│   ├── src/
│   ├── .env.example
│   └── README.md
├── assignment-3-eventhive-database/
│   ├── schema.sql
│   ├── queries.sql
│   └── README.md
└── README.md
```

## Tech Used

TypeScript · Node.js · Express · PostgreSQL · JWT · bcrypt · Neon

## About Me

I'm Mahi, a university student focused on full-stack web development, learning by building projects like these.
