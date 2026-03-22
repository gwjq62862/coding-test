# Meeting Room Booking App

Full-stack meeting room booking project with:

- `frontend`: Next.js 16 + React 19 UI
- `backend`: Bun + Express + Drizzle API

## Prerequisites

- Node.js 20+
- Bun 1.x
- PostgreSQL database (Neon-compatible URL works)

## Project Structure

```text
coding-test/
  backend/
  frontend/
```

## Quick Start

1. Start the backend

```bash
cd backend
bun install
```

Create `backend/.env`:

```env
DATABASE_URL=postgresql://<user>:<password>@<host>/<db>?sslmode=require
PORT=5000
```

Run database push and dev server:

```bash
bun run db:push
bun run dev
```

Backend will run at `http://localhost:5000`.

2. Start the frontend (new terminal)

```bash
cd frontend
npm install
npm run dev
```

Frontend will run at `http://localhost:3000`.

## Frontend to Backend Connection

Frontend API base URL:

- `NEXT_PUBLIC_API_URL` if set
- fallback: `http://localhost:5000/api`

If your backend runs on a different host or port, create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## Useful Commands

Backend:

- `bun run dev` - run with watch mode
- `bun run start` - run once
- `bun run db:push` - push schema
- `bun run db:studio` - open Drizzle Studio

Frontend:

- `npm run dev` - development server
- `npm run build` - production build
- `npm run start` - run production build
- `npm run lint` - lint project
