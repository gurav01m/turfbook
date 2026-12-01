# TurfBook

Book sports turfs online. Players find a free slot and pay, owners manage their grounds, and an admin approves every listing.

**Live:** https://turfbook-2hex.onrender.com · Demo player `user@turfbook.local` / `demo123` · Demo owner `owner@turfbook.local` / `demo123`

> Free hosting, so the first load after a quiet spell can take about a minute.

**Stack:** MongoDB · Express · React · Node.js · Bootstrap · GSAP

## Features

**Player:** search turfs by city, area, sport and price · see free slots for any date · book and pay · cancel upcoming bookings · rate and review after the game · edit profile

**Owner:** post and manage turfs · set sports, prices and floor types · see bookings and mark games played · reply to reviews · revenue chart for the last 30 days

**Admin:** approve or reject turfs (with a note) · view players and owners · verify owners · block accounts

**Also:** 100+ demo turfs in 15 cities, a cursor-reactive dot background, physics bubbles, GSAP scroll animations, and a responsive layout. All motion turns off with "reduce motion".

## Security

- **No double bookings:** the database allows only one booking per slot, even when requests arrive at the same moment
- **Server-side pricing:** the amount comes from the server, never the browser
- **Card safety:** numbers are checked with the Luhn algorithm and only the last 4 digits are stored. Payment is simulated
- **Auth:** bcrypt-hashed passwords, JWT sessions, a role check on every route, and blocked users are logged out at once
- **Data isolation:** owners and players can only touch their own turfs, bookings and reviews
- **Rate limits:** 10 failed logins per 15 minutes, 10 sign-ups per hour, 300 API calls per minute
- **Injection guard:** MongoDB operators in requests are rejected, inputs are type-checked and search text is escaped
- **Security headers:** CSP, clickjacking protection, HSTS, nosniff and referrer policy. The server name is hidden
- **Clean errors:** no stack traces, and every text field has a length limit
- **No secrets in the code:** keys live in environment variables, and the production server won't start with weak defaults

Tested with 88 automated functional and security checks, all passing.

## Run locally

Needs Node.js 20+ and MongoDB.

```bash
cd backend && npm install && cp .env.example .env && npm start
```

```bash
cd frontend && npm install && npm run dev
```

Open http://localhost:5173. Set `SEED_DEMO=1` in `backend/.env` for demo data. Local admin login: `admin@turfbook.local` / `admin123`. With no MongoDB installed, run `npm run dev:memory` in `backend` instead.

## Deploy

Create a free MongoDB Atlas cluster, then on Render choose **New → Blueprint** and pick this repo. Set `MONGO_URI` and `ADMIN_PASSWORD` when asked. Every push to `main` redeploys automatically.

## Structure

```text
backend/    Express API: models, routes, auth middleware, seed data
frontend/   React app: pages for player, owner and admin, animations, styles
render.yaml One-click deploy config
```

---

Built by [Gurav Yadav](https://github.com/gurav01m)
