# TurfBook: Turf Sports Booking Management (MERN)

**Live site: https://turfbook-2hex.onrender.com**

It runs on Render's free plan, so the first visit after a quiet spell can take about a minute while the server wakes up. Demo logins: player `user@turfbook.local` / `demo123`, owner `owner@turfbook.local` / `demo123`.

Players search turfs and book slots, owners list turfs and sports, and an admin approves listings.

- **Frontend:** React 19 (Vite), React Router, Bootstrap 5 + custom CSS3, lucide icons
- **Backend:** Node.js, Express 5, JWT auth, bcrypt
- **Database:** MongoDB with Mongoose

## Run it

You need Node.js 18+ and MongoDB Community Server running on `mongodb://127.0.0.1:27017`.

```bash
cd backend
npm install
cp .env.example .env        # edit JWT_SECRET; set SEED_DEMO=1 the first time for demo data
npm start                   # API on http://localhost:5050
```

```bash
cd frontend
npm install
npm run dev                 # app on http://localhost:5173 (proxies /api to 5050)
```

Without MongoDB installed, `npm run dev:memory` in `backend` starts an in-memory MongoDB with demo data. Everything is lost when it stops.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@turfbook.local | admin123 (set by `ADMIN_EMAIL` / `ADMIN_PASSWORD`) |
| Owner | owner@turfbook.local | demo123 |
| Player | user@turfbook.local | demo123 |

The admin account is created on first start. The owner and player accounts are only there when `SEED_DEMO=1`. The login page has one-click buttons that fill them in.

## Modules

**Admin:** review and approve or reject turfs (a note to the owner is required when rejecting), view players and block them, view owners with their live and waiting turfs, and verify or block owners.

**Owner:** register and log in, post turfs (academy name, sports, slot duration, booking start date, hours, address, city, location, landmark, mobile), edit or remove them, add sports per turf (name, price per slot, floor), view bookings and mark them played or cancel them, read feedback and reply, edit the profile.

**User:** register and log in, search turfs by text, city, sport and price, see sports with prices and floors, check free slots on a date, book (name, number of players, amount, mobile, address, card details), cancel upcoming bookings, review played bookings, edit the profile.

## Details worth knowing

- **No double bookings.** A unique partial index on `sport + date + slot` for confirmed bookings means two people paying for the same slot at the same moment can't both get it. The second one gets a clear error.
- **The server sets the price.** The amount comes from the sport's price on the server, not from the browser.
- **Payment is simulated.** Card numbers pass a Luhn check and only the last four digits and the cardholder name are saved. To take real payments, plug in Razorpay or Stripe at `POST /api/user/bookings`.
- **Only approved turfs are public.** When a rejected turf is edited, it goes back to the review queue.
- **Blocked accounts** cannot log in or use an existing session.

## API

| Area | Endpoints |
| --- | --- |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET/PUT /api/auth/me` |
| Public | `GET /api/turfs?q&city&sport&maxPrice`, `GET /api/turfs/cities`, `GET /api/turfs/:id`, `GET /api/turfs/:id/availability?sport&date` |
| User | `POST/GET /api/user/bookings`, `PATCH /api/user/bookings/:id/cancel`, `POST /api/user/feedback` |
| Owner | `GET /api/owner/stats`, CRUD `/api/owner/turfs`, CRUD `/api/owner/sports`, `GET/PATCH /api/owner/bookings`, `GET /api/owner/feedback`, `PATCH /api/owner/feedback/:id/reply` |
| Admin | `GET /api/admin/stats`, `GET/PATCH /api/admin/turfs`, `GET /api/admin/users`, `GET /api/admin/owners`, `PATCH /api/admin/users/:id` |

## Design

The interface follows the [unslop](https://github.com/heydamir/unslop) skill by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0. That means neutral surfaces with one turf-green accent, no gradients or glow on the interface, no emoji, sentence case and plain copy, and weights 400 to 600. The pitches in the hero and on the turf cards are drawn in SVG, with markings that match the sport, and slot times are set in mono like a scoreboard. The direction is written at the top of `frontend/src/styles.css`.

The second pass takes cues from antigravity.google and moves them into the turf world. Every page has a dot field behind it that moves away from your cursor, and the home page traces a pitch in dots. Round sport and slot bubbles fall with light physics and can be pushed or thrown. Headlines are big and tight, and buttons are pills. All motion is off for people who turn on reduced motion (`frontend/src/components/DotField.jsx`, `Bubbles.jsx`, `motion.jsx`).

Scrolling uses GSAP with ScrollTrigger and Lenis smooth scroll, on public pages only; the dashboards scroll normally. On the home page the headline flies apart while the dot pitch zooms in, the figures slide in from both sides, two giant marquee rows move against each other, the steps run sideways while the section is pinned, city chips tumble into place, turf cards tilt up into view, and the owner panel opens out from a smaller window (`frontend/src/scroll.js`, `frontend/src/pages/Home.jsx`).
