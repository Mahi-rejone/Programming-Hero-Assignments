# EventHive – Event & Ticket Booking API

A scalable, modular backend platform for managing community events, ticket reservations with seat-count inventory, and role-based event organization.

Built for **Programming Hero – Assignment 2**.

## Quick Links

| Item | Link |
|---|---|
| Live API (Base URL) | https://assignment-2-six-chi.vercel.app |
| API Prefix | `/api/v1` |
| Health Check | `GET /` |
| GitHub Repository | https://github.com/Mahi-rejone/Programming-Hero-Assignments/tree/main/Assignment-2 |
| Interview Video | https://drive.google.com/drive/folders/1GksjUXO3tLuZocuYCGQYIDrVNGKzhhCg?usp=sharing |

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [User Roles & Permissions](#user-roles--permissions)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [Authentication](#authentication)
- [API Documentation](#api-documentation)
- [Response Patterns & Status Codes](#response-patterns--status-codes)
- [Database Design](#database-design)
- [Security & Data Integrity](#security--data-integrity)
- [Deployment](#deployment)
- [Technical Interview Video](#technical-interview-video)
- [Author](#author)

## Features

- User registration and login with JWT authentication.
- Two user roles: `attendee` and `organizer`.
- Password hashing with bcrypt (passwords are never returned in responses).
- Role-based authorization middleware.
- Public event browsing and case-insensitive search.
- Organizer-only event creation, updating, and deletion with ownership checks.
- Ticket booking with automatic price calculation.
- Automatic available-seat management (decrement on booking, restore on cancellation).
- Booking history for authenticated users.
- Booking cancellation with seat restoration.
- Centralized error handling with a custom `AppError` class.
- Request validation with Zod (body, query and path parameters).
- Parameterized PostgreSQL queries (native `pg` Pool, no ORM) to prevent SQL injection.
- Transaction-based booking operations to keep seat inventory consistent.
- Database-level `CHECK`, `UNIQUE`, `NOT NULL` and foreign key constraints.

## Technology Stack

| Technology | Requirement / Purpose |
|---|---|
| Node.js | LTS runtime (22.x or 24.x) |
| TypeScript | Strict mode enabled (`strict: true`) |
| Express.js 5 | REST API framework, feature-based layered architecture |
| PostgreSQL | Relational database via native `pg` (`Pool`) driver. **No ORMs** |
| Raw SQL | Parameterized queries (`pool.query($1, $2)`) for every database operation |
| bcrypt | Password hashing |
| `jsonwebtoken` | JWT generation and verification |
| Zod | Request validation through custom validation middleware |
| dotenv | Environment configuration |
| tsx / tsup | Development and build tooling |

**Architecture:** feature-based (modular) with layers: `route → controller → service → repository` (the repository layer is optional).

## User Roles & Permissions

### Attendee

- Register and log in.
- Browse and search events (all events are publicly visible; there is no draft/published state).
- Book tickets for events (with automatic seat validation and price calculation).
- View own booking history and cancel own bookings.

### Organizer

- Has all attendee permissions, **except** booking tickets for their own events (rejected with `403`).
- Create, update, and delete their own events.
- Cannot delete an event that has confirmed bookings.

## Project Structure

```text
Assignment-2/
├── src/
│   ├── config/
│   ├── db/
│   ├── middleware/
│   ├── modules/
│   │   ├── auth/
│   │   ├── events/
│   │   └── bookings/
│   ├── types/
│   ├── utils/
│   ├── app.ts
│   └── server.ts
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

Each module contains its own route, controller, service, and other needed files. This is an overview of the main application areas; individual filenames may vary.

## Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/Mahi-rejone/Programming-Hero-Assignments.git
```

### 2. Navigate to Assignment-2

```bash
cd Programming-Hero-Assignments/Assignment-2
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Copy the example file and fill in your own values:

```bash
cp .env.example .env
```

See [Environment Variables](#environment-variables) below.

### 5. Run the development server

```bash
npm run dev
```

### 6. Build the project

```bash
npm run build
```

### 7. Run the production build

Use the production start script configured in `package.json`.

## Environment Variables

`.env.example`:

```env
PORT=5000
DATABASE_URL=postgresql://username:password@host:5432/database_name
JWT_SECRET=your_strong_secret_key
JWT_EXPIRES_IN=7d
```

| Variable | Description |
|---|---|
| `PORT` | Port the server listens on |
| `DATABASE_URL` | PostgreSQL connection string (NeonDB, Supabase, Aiven, etc.) |
| `JWT_SECRET` | Secret used to sign and verify JWTs |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |

> **Never commit your real `.env` file or expose database credentials and JWT secrets.**

## Authentication

EventHive uses JSON Web Tokens (JWT). After a successful login, send the token in the `Authorization` header on protected endpoints. Both formats are accepted:

```http
Authorization: Bearer <JWT_TOKEN>
Authorization: <JWT_TOKEN>
```

The JWT payload:

```json
{
  "id": 1,
  "role": "organizer"
}
```

After verification, the auth middleware attaches the decoded payload (`id`, `role`) to `req.user`.

### Authorization Rules

| Situation | Status |
|---|---|
| Missing, malformed, expired or invalid token | `401` |
| Valid token but wrong role | `403` |
| Endpoint with `:id` | Resource existence is checked first (`404`), then ownership/permission (`403`) |

## API Documentation

All endpoints use the `/api/v1` prefix. There are 10 endpoints.

| # | Method | Endpoint | Access | Description |
|---|---|---|---|---|
| 1 | POST | `/auth/signup` | Public | Register a new user |
| 2 | POST | `/auth/login` | Public | Log in and receive a JWT |
| 3 | POST | `/events` | Organizer | Create an event |
| 4 | GET | `/events` | Public | Get all events (optional `?search=`) |
| 5 | GET | `/events/:id` | Public | Get a single event with organizer details |
| 6 | PATCH | `/events/:id` | Event owner (organizer) | Update an event |
| 7 | DELETE | `/events/:id` | Event owner (organizer) | Delete an event |
| 8 | POST | `/bookings` | Authenticated | Book event tickets |
| 9 | GET | `/bookings` | Authenticated | Get own bookings |
| 10 | PATCH | `/bookings/:id/cancel` | Booking owner | Cancel a booking |

---

### Authentication Module

#### 1. User Registration

`POST /api/v1/auth/signup` · **Public**

`role` is optional and defaults to `attendee`. Only `attendee` and `organizer` are accepted.

Request body:

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

Success response (`201 Created`):

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

Error cases: `400` validation failure · `409` email already registered

#### 2. User Login

`POST /api/v1/auth/login` · **Public**

Request body:

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

Error cases: `400` validation failure · `401` invalid email or password (the same message is used for both cases)

---

### Events Module

#### 3. Create Event

`POST /api/v1/events` · **Protected (organizer only)**

Headers: `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)

Request body:

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

`organizer_id` is taken from the decoded JWT (`req.user.id`), never from the request body. `available_seats` is initialized to `total_seats`.

Success response (`201 Created`):

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Error cases: `400` validation failure · `401` missing/invalid token · `403` caller is not an organizer

#### 4. Get All Events (with optional search)

`GET /api/v1/events` or `GET /api/v1/events?search=TypeScript` · **Public**

- `search` (optional): case-insensitive partial match (`ILIKE`) on `title` or `description`.
- When omitted, all events are returned ordered by `created_at` descending (newest first).
- An empty result returns `200` with `"data": []`.

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

#### 5. Get Single Event by ID

`GET /api/v1/events/:id` · **Public**

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Error cases: `400` invalid id · `404` event not found

#### 6. Update Event

`PATCH /api/v1/events/:id` · **Protected (organizer who created the event; any other user gets `403`)**

Headers: `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)

Updatable fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` (at least one is required). Only the fields present in the request body are changed; the `SET` clause is built dynamically with fully parameterized values.

Request body example:

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

**Seat adjustment rule:** the confirmed tickets already sold are counted (sum of `tickets_booked` for bookings with status `confirmed`). When `total_seats` is updated:

```text
available_seats = new_total_seats - sold
```

- If `total_seats` is not in the request, `available_seats` stays unchanged.
- If the result would be negative (new total is lower than tickets already sold), the request is rejected with `400`.
- Example: an event has 50 seats and 10 are sold. Updating `total_seats` to 60 gives `available_seats = 50`.
- Changing `price` only affects future bookings; existing bookings keep their original `total_price`.

Success response (`200 OK`), assuming no tickets have been sold yet:

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

Error cases: `400` validation failure / empty body / `total_seats` below tickets sold · `401` · `403` not the owner · `404` event not found

#### 7. Delete Event

`DELETE /api/v1/events/:id` · **Protected (organizer who created the event)**

Headers: `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)

Before deleting, the API checks for bookings with status `confirmed`. If any exist, deletion is rejected with `400` to preserve booking history. Otherwise the event is deleted, and any remaining `cancelled` bookings of that event are removed with it (cascade delete).

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

Error cases: `400` event has confirmed bookings · `401` · `403` not the owner · `404` event not found

---

### Bookings Module

#### 8. Book Event Tickets

`POST /api/v1/bookings` · **Protected (attendee or organizer)**

Headers: `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)

Request body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

Business rules, in order:

1. Find the event by `event_id`; if not found → `404`.
2. If the event's `organizer_id` equals `req.user.id` → `403` (organizers cannot book their own events).
3. If the event date has already passed → `400`.
4. If `available_seats < tickets_booked` → `400` (sold out / insufficient seats).
5. Calculate the price:

   ```text
   total_price = event.price × tickets_booked
   ```

6. Decrement `available_seats` and insert the booking with status `confirmed` (inside a database transaction).

Success response (`201 Created`):

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

Error cases: `400` validation failure / insufficient seats / event already passed · `401` · `403` organizer booking own event · `404` event not found

#### 9. Get User Bookings

`GET /api/v1/bookings` · **Protected (any authenticated user)**

Headers: `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)

Returns only the bookings of `req.user.id`, newest first. An empty list returns `200` with `"data": []`.

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

Error cases: `401` missing/invalid token

#### 10. Cancel Booking

`PATCH /api/v1/bookings/:id/cancel` · **Protected (attendee or organizer who owns the booking)**

Headers: `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)

Business rules, in order:

1. If the booking does not exist → `404`. If its `attendee_id` is not `req.user.id` → `403`.
2. If the booking status is already `cancelled` → `409`.
3. If the event date has already passed → `400` (a booking cannot be cancelled after the event has started).
4. Set the booking status to `cancelled` and add `tickets_booked` back to the event's `available_seats`.

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

Error cases: `400` invalid id / event already passed · `401` · `403` booking belongs to another user · `404` booking not found · `409` already cancelled

## Response Patterns & Status Codes

Standard success response:

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

Standard error response:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

Business-rule failures (for example sold out, or deletion blocked) return a clear message such as `"Insufficient available seats for this event"`; the `errors` array is optional for them. Stack traces and raw SQL errors are never exposed.

### HTTP Status Codes

| Status | Description |
|---|---|
| 200 | Successful GET, PATCH, DELETE |
| 201 | Successful POST that creates a resource |
| 400 | Validation failure, invalid input, insufficient seats, booking or cancelling for an event that already passed, `total_seats` lower than tickets sold, or deletion blocked by confirmed bookings |
| 401 | Missing, malformed, expired, or invalid JWT |
| 403 | Insufficient role, organizer booking their own event, or accessing/modifying another user's resource |
| 404 | Event, booking or user not found |
| 409 | Duplicate email, or cancelling an already cancelled booking |
| 500 | Unexpected server or database failure |

## Database Design

Three PostgreSQL tables. Constraints are enforced at the database level (`CHECK`, `UNIQUE`, `NOT NULL`, foreign keys) in addition to application checks. `created_at` and `updated_at` are set on insert, and `updated_at` is refreshed on every update (event update, booking cancel, seat changes).

### `users`

| Column | Constraint / Rules | Description |
|---|---|---|
| `id` | Primary key | Unique identifier |
| `name` | Required | Full display name |
| `email` | Unique, required | Login email |
| `password` | Required | Hashed password (never returned) |
| `role` | Default `attendee`, required, `attendee` or `organizer` | Access control role |
| `created_at` | Auto timestamp | Creation time |
| `updated_at` | Auto timestamp | Last update time |

### `events`

| Column | Constraint / Rules | Description |
|---|---|---|
| `id` | Primary key | Unique identifier |
| `title` | Required | Event title |
| `description` | Required | Event description |
| `category` | Required | Category tag (e.g. tech, music, workshop) |
| `date` | Required | Scheduled date and time |
| `location` | Required | Venue or online link |
| `total_seats` | Required, `> 0` | Maximum capacity |
| `available_seats` | Required, `>= 0` and `<= total_seats` | Remaining seats |
| `price` | Required, `>= 0`, decimal (2 places) | Price per ticket |
| `organizer_id` | Foreign key → `users.id`, required | Organizing user |
| `created_at` | Auto timestamp | Creation time |
| `updated_at` | Auto timestamp | Last update time |

### `bookings`

| Column | Constraint / Rules | Description |
|---|---|---|
| `id` | Primary key | Unique identifier |
| `event_id` | Foreign key → `events.id`, required, cascade delete | Booked event |
| `attendee_id` | Foreign key → `users.id`, required | Attending user |
| `tickets_booked` | Required, `> 0` | Seats reserved |
| `total_price` | Required, decimal (2 places) | `tickets_booked × event.price` |
| `status` | Default `confirmed`, required, `confirmed` or `cancelled` | Booking state |
| `created_at` | Auto timestamp | Creation time |
| `updated_at` | Auto timestamp | Last update time |

Cancelled bookings are removed together with their event (cascade delete). Events with confirmed bookings cannot be deleted.

## Security & Data Integrity

- Passwords are hashed with bcrypt and never returned in responses.
- JWT authentication on protected routes (`Authorization` header, with or without `Bearer`).
- Role-based middleware restricts organizer-only operations.
- Resource existence is checked before ownership (`404` before `403`).
- Every SQL query is parameterized; user input is never concatenated into SQL.
- Booking and cancellation use database transactions to protect seat inventory.
- Event capacity is validated before confirming bookings.
- Centralized error handling hides stack traces and raw SQL errors.
- Sensitive environment variables are excluded from version control.

## Deployment

- **Backend:** Vercel – https://assignment-2-six-chi.vercel.app
- **Database:** hosted PostgreSQL (NeonDB / Supabase / Aiven)

Environment variables (`DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `PORT`) are configured in the hosting platform. Make sure the production database URL and JWT secret are set before deploying.

## Technical Interview Video

📹 **Video link:** https://drive.google.com/drive/folders/1GksjUXO3tLuZocuYCGQYIDrVNGKzhhCg?usp=sharing

## Author

**Mahi Rejone**

- GitHub: [Mahi-rejone](https://github.com/Mahi-rejone)
- Project Repository: [Programming-Hero-Assignments](https://github.com/Mahi-rejone/Programming-Hero-Assignments/tree/main/Assignment-2)

---

*EventHive – Event & Ticket Booking Platform | Programming Hero Assignment 2*
