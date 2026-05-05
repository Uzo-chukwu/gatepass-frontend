# GatePass Frontend

GatePass is a single-estate visitor access management frontend for admins, residents, and guards.

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

The frontend runs at:

```txt
http://localhost:3001
```

Set `NEXT_PUBLIC_API_BASE_URL` in `.env.local` if your backend is not running at:

```txt
http://localhost:3000
```

The backend must be running before using the app. Swagger docs are available at:

```txt
http://localhost:3000/docs
```

Do not run the frontend on port `3000` unless you also change `NEXT_PUBLIC_API_BASE_URL`; port `3000` is reserved for the NestJS backend in the default setup.

Open the frontend through the dev server URL, not by opening source files directly:

```txt
http://localhost:3001/login
```

If login says it cannot connect to the server, start the backend first and confirm this works:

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
 
