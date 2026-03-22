# Frontend (Meeting Room Booking)

Next.js frontend for the meeting room booking system.

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4

## Features

- Login by selecting a user
- Dashboard with role and navigation
- Booking creation and list
- User management
- Booking summary

## Prerequisites

- Node.js 20+
- Backend API running (default: `http://localhost:5000`)

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure API URL (optional):

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

If not set, frontend uses default fallback:

```text
http://localhost:5000/api
```

## Run

Development:

```bash
npm run dev
```

Open `http://localhost:3000`.

Production build:

```bash
npm run build
npm run start
```

## Scripts

- `npm run dev` - start development server
- `npm run build` - build production bundle
- `npm run start` - serve production build
- `npm run lint` - run ESLint

## Folder Highlights

```text
frontend/
  app/          # route pages
  components/   # UI components
  hooks/        # React hooks
  lib/          # API client and helpers
  types/        # shared TypeScript types
```
