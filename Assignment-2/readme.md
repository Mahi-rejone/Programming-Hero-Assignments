# 🐝 EventHive: Event & Ticket Booking REST API

EventHive is a backend platform where **organizers** create and manage events and **attendees** (or other organizers) book tickets. It handles authentication, role-based access, seat management, and booking cancellation, with strict business rules enforced at the database level.

![EventHive API Screenshot](./docs/screenshot.png)
<!-- Replace with a real screenshot: Postman collection, the 86/86 test run, or the live root URL response. Save it as docs/screenshot.png -->

---

## 🔗 Links

| | |
|---|---|
| **Live API** | https://assignment-2-six-chi.vercel.app |
| **GitHub Repository** | `<your-github-repo-link>` |
| **API Base URL** | `https://assignment-2-six-chi.vercel.app/api/v1` |
| **Interview Video** | `<your-video-link>` |

---

## 🛠 Technologies Used

- **Node.js** (v22+) with **TypeScript** (strict mode)
- **Express 5**: HTTP server and routing
- **PostgreSQL** with the native **pg** driver (`Pool`), using raw parameterized SQL and no ORM
- **JWT** (`jsonwebtoken`): stateless authentication
- **bcrypt**: password hashing
- **Zod**: request validation
- **Vercel**: backend deployment
- **Neon / Supabase**: hosted PostgreSQL

---

## ✨ Main Features

- **Authentication:** signup (`attendee` or `organizer`, default `attendee`) and login with JWT
- **Role-based access control:** only organizers can create events; only the event owner can update or delete it
- **Event management:** create, list, search (case-insensitive `ILIKE` on title/description), view with organizer details, update, delete
- **Ticket booking:** seat availability check, automatic `total_price` calculation, seat decrement
- **Booking cancellation:** status change to `cancelled` and seats restored
- **Smart seat adjustment:** updating `total_seats` recalculates `available_seats` based on tickets already sold
- **Protected history:** events with confirmed bookings cannot be deleted
- **Consistent responses:** every success and error follows one JSON structure; stack traces and raw SQL errors are never exposed

### API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/auth/signup` | Public |
| POST | `/api/v1/auth/login` | Public |
| POST | `/api/v1/events` | Organizer |
| GET | `/api/v1/events?search=` | Public |
| GET | `/api/v1/events/:id` | Public |
| PATCH | `/api/v1/events/:id` | Event owner |
| DELETE | `/api/v1/events/:id` | Event owner |
| POST | `/api/v1/bookings` | Authenticated |
| GET | `/api/v1/bookings` | Authenticated (own bookings) |
| PATCH | `/api/v1/bookings/:id/cancel` | Booking owner |

Protected routes accept `Authorization: Bearer <token>` or `Authorization: <token>`.

### Business Rules Enforced

- Organizers cannot book their own events (403)
- Booking or cancelling is not allowed once the event date has passed (400)
- Booking fails when seats are insufficient (400)
- Cancelling an already cancelled booking returns 409
- Lowering `total_seats` below tickets already sold is rejected (400)
- Price changes affect only future bookings; existing bookings keep their original `total_price`

---

## 📦 Dependencies

**Runtime**

| Package | Purpose |
|---|---|
| `express` | Web framework (v5) |
| `pg` | PostgreSQL client |
| `jsonwebtoken` | Create and verify JWTs |
| `bcrypt` | Password hashing |
| `zod` | Input validation |
| `dotenv` | Load environment variables |

**Development**

| Package | Purpose |
|---|---|
| `typescript` | Type safety |
| `tsx` / `ts-node-dev` | Run TypeScript in development |
| `@types/*` | Type definitions (express, node, pg, bcrypt, jsonwebtoken) |

> The full list with exact versions is in [`package.json`](./package.json).

---

## 🚀 Run Locally

### Prerequisites

- Node.js v22 or newer
- A PostgreSQL database (local, or a free Neon/Supabase instance)

### Steps

```bash
# 1. Clone the repository
git clone <your-github-repo-link>
cd <project-folder>

# 2. Install dependencies
npm install

# 3. Create your environment file
cp .env.example .env
```

Fill in `.env`:

```env
PORT=5000
DATABASE_URL=postgresql://user:password@host:5432/dbname
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
```

```bash
# 4. Start the dev server
npm run dev

# Or build and run the production version
npm run build
npm start
```

The server runs at `http://localhost:5000`. Visiting `/` returns:

```json
{ "success": true, "message": "this is eventhive", "data": null }
```

Tables (`users`, `events`, `bookings`) are created from the schema/migration script included in the project.

---

## 🧗 Challenges Faced

- **Keeping seat counts correct under concurrent bookings.** Two users booking the last seats at the same time could oversell an event.
- **Seat recalculation on update.** Changing `total_seats` must account for tickets already sold, without ever producing negative availability.
- **Strict response contracts.** The API is checked by automated scripts, so a wrong status code (for example `200` instead of `201` on signup) breaks the contract even when the data is right.
- **Invalid input reaching the database.** A non-numeric id like `/bookings/abc/cancel` went straight into a SQL query and returned a `500` instead of a clean `400`.
- **Serverless deployment.** Getting an Express + `pg` app running reliably on Vercel with a hosted database and environment variables.

## ✅ Challenges Solved

- **Transactions with row locks.** Booking and cancellation run inside a transaction using `SELECT ... FOR UPDATE` on both the booking and the event, so seat updates are atomic and race-free.
- **Seat adjustment logic.** `available_seats = new_total_seats - confirmed_tickets_sold`, rejected with `400` if the result is negative.
- **Centralized error handling.** A custom `AppError` class and one global error handler map every failure to the right status code and the standard JSON error shape, so raw SQL errors never leak.
- **Input validation at the edge.** Zod schemas and id checks return `400` before any query runs.
- **Ownership and role checks.** Role is checked from the decoded JWT (`req.user`), never from the request body, so users cannot act on resources they don't own.
- **End-to-end verification.** Two Bash scripts (`scripts/test-eventhive.sh`, `scripts/test-past-events.sh`) exercise every route and business rule against the live deployment: **86/86 and 11/11 checks passing**.

---

## 💡 Why These Technologies?

| Technology | Reason |
|---|---|
| **TypeScript (strict)** | Catches errors at compile time and makes the service and repository layers self-documenting |
| **Express 5** | Minimal, flexible, and now handles async errors natively |
| **PostgreSQL** | Relational data (users → events → bookings) with foreign keys, transactions, and row-level locking for seat consistency |
| **Native `pg` (no ORM)** | Full control over SQL, parameterized queries against injection, and explicit transactions |
| **JWT** | Stateless auth that fits serverless hosting well |
| **bcrypt** | Industry-standard password hashing with salting |
| **Zod** | Declarative validation with clear, field-level error messages |
| **Vercel + Neon/Supabase** | Free, fast deployment with a managed Postgres database |

---

## 🗂 Project Structure

```
src/
├── modules/
│   ├── auth/       # route → controller → service → repository
│   ├── events/
│   └── bookings/
├── middlewares/    # auth, role guard, error handler
├── utils/          # AppError, sendResponse
├── config/         # env + database pool
└── app.ts
scripts/
├── test-eventhive.sh
└── test-past-events.sh
```

> Adjust this tree to match your actual folders.

---

## 📬 Response Format

**Success**
```json
{ "success": true, "message": "Operation description", "data": {} }
```

**Error**
```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

---

## 👤 Author

**Mahi**, full-stack web development student
