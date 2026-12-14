# EventHive â€“ Event & Ticket Booking API

A RESTful backend API for managing community events and ticket bookings. EventHive supports role-based access control, JWT authentication, event management, booking operations, and automatic seat inventory management.

## Live API

**Base URL:** https://assignment-2-six-chi.vercel.app

**API Prefix:** `/api/v1`

**Health Check:** `GET /`

## Features

- User registration and login with JWT authentication.
- Two user roles: `attendee` and `organizer`.
- Password hashing using bcrypt.
- Role-based authorization.
- Public event browsing and searching.
- Organizer-only event creation, updating, and deletion.
- Ticket booking with automatic price calculation.
- Automatic available-seat management.
- Booking history for authenticated users.
- Booking cancellation with seat restoration.
- Ownership verification for events and bookings.
- Centralized error handling and request validation.
- Parameterized PostgreSQL queries to prevent SQL injection.
- Transaction-based booking operations to maintain data consistency.

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| TypeScript | Type safety |
| Express.js 5 | REST API framework |
| PostgreSQL | Relational database |
| `pg` | PostgreSQL connection and queries |
| JWT (`jsonwebtoken`) | Authentication |
| bcrypt | Password hashing |
| Zod | Request validation |
| dotenv | Environment configuration |
| tsx / tsup | Development and build tooling |

## User Roles & Permissions

### Attendee
- Register and log in.
- Browse and search all events.
- Book tickets for events.
- View personal booking history.
- Cancel personal bookings.

### Organizer
- Access attendee permissions.
- Create events.
- Update events they created.
- Delete events they created, provided they have no confirmed bookings.
- Cannot book tickets for their own events.

## Project Structure

The application follows a modular, layered architecture.

```text
Assignment-2/
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ config/
â”‚   â”œâ”€â”€ db/
â”‚   â”œâ”€â”€ middleware/
â”‚   â”œâ”€â”€ modules/
â”‚   â”‚   â”œâ”€â”€ auth/
â”‚   â”‚   â”œâ”€â”€ events/
â”‚   â”‚   â””â”€â”€ bookings/
â”‚   â”œâ”€â”€ types/
â”‚   â”œâ”€â”€ utils/
â”‚   â”œâ”€â”€ app.ts
â”‚   â””â”€â”€ server.ts
â”œâ”€â”€ .env
â”œâ”€â”€ .env.example
â”œâ”€â”€ .gitignore
â”œâ”€â”€ package.json
â”œâ”€â”€ tsconfig.json
â””â”€â”€ README.md
```

*This is an overview of the main application areas; individual filenames may vary.*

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

Create a `.env` file in the project root.

```env
PORT=5000
DATABASE_URL=postgresql://username:password@host:5432/database_name
JWT_SECRET=your_strong_secret_key
JWT_EXPIRES_IN=7d
```

Replace the database connection string and JWT secret with your own values.

**Never commit your actual `.env` file or expose database credentials and JWT secrets.**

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

## Authentication

EventHive uses JSON Web Tokens (JWT) for authentication.

After successful login, include the returned token in the `Authorization` header when accessing protected endpoints.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The API also accepts the raw JWT token in the `Authorization` header.

The JWT payload contains:

```json
{
  "id": 1,
  "role": "organizer"
}
```

### Authorization Rules

| HTTP Status | Meaning |
|---|---|
| 401 | Missing, invalid, or expired token |
| 403 | Insufficient permissions or ownership |
| 404 | Requested resource not found |

## API Documentation

All endpoints use the `/api/v1` prefix.

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/signup` | Public | Register a new user |
| POST | `/auth/login` | Public | Authenticate a user |

#### Register

`POST /api/v1/auth/signup`

Request body:

```json
{
  "name": "Sarah Connor",
  "email": "sarah@example.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

The `role` field is optional and defaults to `attendee`.

#### Login

`POST /api/v1/auth/login`

Request body:

```json
{
  "email": "sarah@example.com",
  "password": "securePassword123"
}
```

A successful login returns a JWT token and user information.

### Events

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/events` | Organizer | Create an event |
| GET | `/events` | Public | Retrieve all events |
| GET | `/events/:id` | Public | Retrieve a single event |
| PATCH | `/events/:id` | Event owner | Update an event |
| DELETE | `/events/:id` | Event owner | Delete an event |

#### Create Event

`POST /api/v1/events`

Request body:

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "A deep dive into TypeScript and software architecture.",
  "category": "tech",
  "date": "2027-01-15T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500
}
```

The organizer ID is extracted from the authenticated user, not from the request body. Available seats are initialized to the total number of seats.

#### Get All Events

`GET /api/v1/events`

Optional search:

`GET /api/v1/events?search=TypeScript`

Search uses case-insensitive partial matching against event titles and descriptions.

#### Get Single Event

`GET /api/v1/events/:id`

Returns event information along with organizer details.

#### Update Event

`PATCH /api/v1/events/:id`

Request body example:

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

Only supplied fields are updated.

When `total_seats` changes, available seats are recalculated:

```text
available_seats = new_total_seats - confirmed_tickets_sold
```

The update is rejected if the new total capacity is lower than the number of tickets already sold.

#### Delete Event

`DELETE /api/v1/events/:id`

An organizer can delete only their own event. An event cannot be deleted while it has confirmed bookings.

### Bookings

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/bookings` | Authenticated | Book event tickets |
| GET | `/bookings` | Authenticated | Retrieve personal bookings |
| PATCH | `/bookings/:id/cancel` | Booking owner | Cancel a booking |

#### Book Tickets

`POST /api/v1/bookings`

Request body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

The API:
1. Checks whether the event exists.
2. Prevents organizers from booking their own events.
3. Rejects bookings for events that have already passed.
4. Checks available seat capacity.
5. Calculates the total booking price.
6. Decreases available seats and creates the booking.

Total price:

```text
total_price = event.price Ã— tickets_booked
```

#### Get User Bookings

`GET /api/v1/bookings`

Returns the authenticated user's booking history, newest first, including relevant event details.

#### Cancel Booking

`PATCH /api/v1/bookings/:id/cancel`

Only the owner of a booking can cancel it.

Cancellation:
- Rejects nonexistent bookings.
- Rejects bookings belonging to another user.
- Rejects already cancelled bookings.
- Rejects cancellations after the event has started.
- Changes booking status to `cancelled`.
- Restores the booked seats to the event.

## Database Design

The application uses three main PostgreSQL tables.

### Users

| Column | Description |
|---|---|
| `id` | Primary key |
| `name` | User's name |
| `email` | Unique email |
| `password` | Hashed password |
| `role` | `attendee` or `organizer` |
| `created_at` | Creation timestamp |
| `updated_at` | Last update timestamp |

### Events

| Column | Description |
|---|---|
| `id` | Primary key |
| `title` | Event title |
| `description` | Event description |
| `category` | Event category |
| `date` | Event date and time |
| `location` | Event location |
| `total_seats` | Total capacity |
| `available_seats` | Remaining capacity |
| `price` | Price per ticket |
| `organizer_id` | Reference to the organizer |
| `created_at` | Creation timestamp |
| `updated_at` | Last update timestamp |

### Bookings

| Column | Description |
|---|---|
| `id` | Primary key |
| `event_id` | Reference to the event |
| `attendee_id` | Reference to the user |
| `tickets_booked` | Number of tickets |
| `total_price` | Total booking price |
| `status` | `confirmed` or `cancelled` |
| `created_at` | Creation timestamp |
| `updated_at` | Last update timestamp |

## Error Handling

The API uses a centralized error-handling mechanism and a custom `AppError` class.

Standard success response:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Standard validation error response:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```

### HTTP Status Codes

| Status | Description |
|---|---|
| 200 | Successful operation |
| 201 | Resource created |
| 400 | Invalid input or business-rule violation |
| 401 | Authentication required |
| 403 | Permission denied |
| 404 | Resource not found |
| 409 | Conflict, such as duplicate email or cancelled booking |
| 500 | Internal server error |

## Security & Data Integrity

- Passwords are hashed using bcrypt.
- JWT tokens authenticate protected routes.
- Role-based middleware restricts organizer-only operations.
- Resource ownership is verified before updates, deletion, and cancellation.
- SQL queries use parameterized values.
- Booking operations use database transactions to protect seat inventory.
- Event capacity is checked before confirming bookings.
- Sensitive environment variables are excluded from version control.

## Deployment

The API is deployed on Vercel.

**Production URL:** https://assignment-2-six-chi.vercel.app

The deployed application uses environment variables configured in the hosting platform. Make sure the production database URL and JWT secret are configured before deployment.

## Author

**Mahi Rejone**

GitHub: [Mahi-rejone](https://github.com/Mahi-rejone)

Project Repository: [Programming-Hero-Assignments](https://github.com/Mahi-rejone/Programming-Hero-Assignments/tree/main/Assignment-2)

---

*EventHive â€“ Event & Ticket Booking Platform | Programming Hero Assignment 2*