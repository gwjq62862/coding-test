# Meeting Room Booking Backend API

A TypeScript + Bun backend API for managing users and meeting room bookings with role-based access control (RBAC), booking conflict prevention, and reporting endpoints.

## Overview

This service provides:

- User management (`admin`, `owner`, `user` roles)
- Booking creation and deletion
- Booking conflict detection (no overlapping slots)
- Daily booking limit per user (max 3/day)
- Summary and grouped booking analytics for elevated roles

## Tech Stack

- Runtime: Bun
- Framework: Express 5
- Language: TypeScript
- Database: PostgreSQL (Neon-compatible)
- ORM: Drizzle ORM
- DB Tooling: drizzle-kit

## Project Structure

```text
backend/
  src/
    controllers/
      admin.controller.ts
      booking.controller.ts
    db/
      index.ts
      schema.ts
    middlewares/
      auth.middleware.ts
    routes/
      admin.route.ts
      booking.route.ts
    types/
      express.d.ts
    index.ts
  api.http
  drizzle.config.ts
  package.json
```

## Authentication and Authorization Model

This API currently uses header-based identity for protected routes:

- Send `x-user-id: <user_id>` in requests
- Middleware looks up the user in DB
- Access is granted only if user exists and role is allowed



## Business Rules

1. Booking overlap prevention:
   - A new booking is rejected if it overlaps any existing booking.
2. Daily limit:
   - A user can create at most 3 bookings per day (based on booking start date).
3. Delete permissions:
   - Booking deletion is allowed for:
     - the booking owner
     - `owner` role
     - `admin` role
4. Reporting access:
   - Only `owner` and `admin` can access summary/grouped analytics endpoints.

## Database Schema

### `users`

- `id` (text, PK)
- `name` (text, not null)
- `role` (`admin` | `owner` | `user`, default `user`)

### `bookings`

- `id` (text, PK)
- `user_id` (text, FK -> `users.id`, cascade on delete)
- `start_time` (timestamp with timezone)
- `end_time` (timestamp with timezone)
- `created_at` (timestamp, default now)

## Environment Variables

Create a `.env` file in `backend/`:

```env
DATABASE_URL=postgresql://<user>:<password>@<host>/<db>?sslmode=require
PORT=3000
```

Notes:

- `DATABASE_URL` is required
- `PORT` is optional (defaults to `3000`)

## Setup and Run

1. Install dependencies:

```bash
bun install
```

2. Configure `.env` with a valid `DATABASE_URL`

3. Push schema to database:

```bash
bun run db:push
```

4. Start development server:

```bash
bun run dev
```

Server runs on:

```text
http://localhost:3000
```

Health check:

```http
GET /
```

Expected response:

```text
Meeting Room Booking API is running...
```

## Available Scripts

- `bun run dev` - start server with watch mode
- `bun run start` - start server once
- `bun run db:push` - sync Drizzle schema to DB
- `bun run db:studio` - open Drizzle Studio

## API Reference

Base URL:

```text
http://localhost:3000/api
```

### Admin Routes

#### Create User

`POST /admin/users`

Access:

- Public (no role middleware on this route)

Body:

```json
{
  "name": "Alice",
  "role": "admin"
}
```

#### List Users

`GET /admin/users`

Access:

- `admin`

Headers:

```http
x-user-id: <admin_id>
```

#### Update User Role

`PATCH /admin/users/:id/role`

Access:

- `admin`

Body:

```json
{
  "role": "owner"
}
```

Valid roles: `admin`, `owner`, `user`

#### Delete User

`DELETE /admin/users/:id`

Access:

- `admin`

Behavior:

- Deletes all bookings for that user, then deletes the user

### Booking Routes

#### Create Booking

`POST /bookings`

Access:

- `user`, `owner`, `admin`

Body:

```json
{
  "startTime": "2026-03-22T12:00:00Z",
  "endTime": "2026-03-22T13:00:00Z"
}
```

Behavior:

- Rejects conflicts with existing bookings
- Rejects if user already has 3 bookings on that day

#### List Bookings

`GET /bookings`

Access:

- `user`, `owner`, `admin`

Behavior:

- Returns all bookings currently in table

#### Delete Booking

`DELETE /bookings/:id`

Access:

- `user`, `owner`, `admin` (with ownership/role check)

Allowed if:

- Request user is booking owner, or
- Request user role is `owner` or `admin`

#### Booking Summary

`GET /bookings/summary`

Access:

- `owner`, `admin`

Response shape:

```json
[
  {
    "userId": "abc123",
    "totalBookings": 4
  }
]
```

#### Group Bookings by User

`GET /bookings/grouped`

Access:

- `owner`, `admin`

Response shape:

```json
{
  "abc123": [
    {
      "id": "booking1",
      "userId": "abc123",
      "startTime": "2026-03-22T12:00:00.000Z",
      "endTime": "2026-03-22T13:00:00.000Z",
      "createdAt": "2026-03-22T10:00:00.000Z"
    }
  ]
}
```

## Common Response Codes

- `200` - Success
- `201` - Created
- `400` - Validation/business rule error
- `401` - Missing identity header on protected route
- `403` - Permission denied / user not authorized
- `404` - Resource not found
- `500` - Internal server error

## API Testing

Use `api.http` for ready-made test scenarios:

- User lifecycle (create/list/update/delete)
- Booking creation
- Overlap conflict test
- Daily limit test
- RBAC checks

This file is compatible with REST Client style tooling in editors.


