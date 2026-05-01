# GatePass Frontend

GatePass is a single-estate visitor access management frontend for admins, residents, and guards.

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set `NEXT_PUBLIC_API_BASE_URL` in `.env.local` if your backend is not running at:

```txt
http://localhost:3000
```

The backend must be running before using the app. Swagger docs are available at:

```txt
http://localhost:3000/docs
```

## Scripts

```bash
npm run dev
npm run lint
npm run build
```

## Roles

- `ADMIN`: dashboard, users, houses, gates, access logs
- `RESIDENT`: dashboard, visitor invites, one-time OTP display after invite creation
- `GUARD`: dashboard, OTP verification, visitor check-in, visitor check-out

No multi-tenancy, billing, subscriptions, payments, or super-admin functionality is included.
