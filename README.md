# TurfBook: Turf Sports Booking Management System

A full-stack MERN web application for booking sports turfs online. Players find a turf, pick a free slot and pay for it. Turf owners list their grounds, set prices per sport and track bookings and reviews. An admin checks every listing before it goes live.

**Live site: https://turfbook-2hex.onrender.com**

> Hosted on Render's free plan. If nobody has used it for a while, the first visit can take about a minute while the server wakes up.

| Try it as | Email | Password |
| --- | --- | --- |
| Player | `user@turfbook.local` | `demo123` |
| Turf owner | `owner@turfbook.local` | `demo123` |

The login page also has one-click buttons that fill these in.

---

## Contents

- [Why this project](#why-this-project)
- [Features](#features)
  - [Player module](#player-module)
  - [Owner module](#owner-module)
  - [Admin module](#admin-module)
- [How a booking works](#how-a-booking-works)
- [Reliability and security](#reliability-and-security)
- [Design and motion](#design-and-motion)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Data model](#data-model)
- [API reference](#api-reference)
- [Run it locally](#run-it-locally)
- [Deploy your own copy](#deploy-your-own-copy)
- [Environment variables](#environment-variables)

---

## Why this project

Most local turfs still take bookings by phone calls and paper registers. Players can't see which hours are free, owners double-book slots, and nobody keeps a record of payments or feedback.

TurfBook moves the whole flow online:

| Before (manual) | With TurfBook |
| --- | --- |
| Call or visit the turf to ask about free hours | See every free slot for any date, live |
| Bookings kept on paper or in spreadsheets | Every booking stored with player, slot, amount and status |
| Double bookings when two people call at once | The database refuses a second booking for the same slot |
| Turfs found by word of mouth | Search by city, area, sport and price across 15 cities |
| No record of what players thought | Star ratings and reviews on each turf, with owner replies |
| No check on who lists a ground | Admin approves each listing and verifies owners |

---

## Features

The app has three kinds of accounts: **player**, **turf owner** and **admin**. Each one sees its own screens after login.

### Player module

| Feature | What it does |
| --- | --- |
| Register and login | Create a player account with name, email, mobile, city and address. Passwords are hashed and sessions use JWT tokens |
| Search turfs | Search by turf name, area or landmark, and filter by city, sport and maximum price. Results show 24 at a time with a "Show more" button |
| Turf details | Address, landmark, opening hours, slot length, phone number, owner name, every sport with its price and floor type, and all reviews |
| Check free slots | Pick a sport and a date to see the day's slots. Booked slots and hours that have already passed today are struck out |
| Make a booking | Enter name, number of players, mobile, address and card details. The amount comes from the sport's price, and a summary shows everything before paying |
| My bookings | Upcoming and past bookings in two tabs, with turf, sport, date, slot, players, amount and the last four digits of the card used |
| Cancel a booking | Cancel any upcoming booking. The slot opens up again for others straight away |
| Post feedback | After a game, rate the turf from 1 to 5 stars and write a review. It appears on the turf page |
| My profile | Update name, mobile, city, address and password |

### Owner module

| Feature | What it does |
| --- | --- |
| Register and login | Owner accounts also store a business name |
| Overview dashboard | Total revenue, bookings, number of turfs and average rating, a revenue chart for the last 30 days compared with the 30 days before, and the next upcoming games |
| Post turf details | Academy name, sports, slot duration, date bookings open, opening and closing time, address, city, location, landmark, mobile and description. New turfs go to the admin for review |
| Manage turfs | Edit or remove turfs and see each one's review status and any note from the admin. A rejected turf goes back for review once it is edited. A turf with upcoming bookings can't be removed |
| Add sports details | Add each sport a turf offers with its own price per slot and floor type (artificial grass, natural grass, synthetic, wooden, acrylic, concrete or clay) |
| Manage sports | Edit prices and floors, or remove a sport that has no upcoming bookings. Filter the list by turf |
| View user bookings | Upcoming, past and cancelled bookings, with the player's name, email, mobile, address, number of players and amount. Mark games as played or cancel a slot you can't host |
| View feedback | Every review across all your turfs with the average rating. Reply to a review and the reply shows on the public turf page |
| My profile | Update personal and business details. Shows whether the admin has verified you |

### Admin module

| Feature | What it does |
| --- | --- |
| Overview | Turfs waiting for review, live turfs, players, owners and total bookings, plus the review queue |
| View and approve turfs | Filter turfs by waiting, approved, rejected or all. Open any turf to see its full details next to the owner's contact details and verification status, then approve it, reject it with a note (a note is required), or take a live turf down for review |
| View user details | Every player with contact details, city, number of bookings and join date. Search the list, and block or unblock an account |
| View owner details | Every owner with business name, contact details, city and how many turfs they have live and waiting. Verify owners after checking them, and block or unblock accounts |

Blocked accounts can't log in, and any session they already have stops working.

---

## How a booking works

```text
Player searches turfs ──► opens a turf ──► picks sport + date
                                              │
                                              ▼
                      server lists slots from opening hours and slot length,
                      marks the ones already booked
                                              │
                                              ▼
              player picks a free slot ──► fills details + card ──► pays
                                              │
                                              ▼
          server checks: turf approved? slot offered? date not in the past?
                         card number valid? slot still free?
                                              │
                         ┌────────────────────┴───────────────────┐
                         ▼                                        ▼
               booking confirmed                     "Someone just booked this slot"
     (shows in My bookings and the owner's list)         (player picks another)
                         │
                         ▼
        game day ──► owner marks it played ──► player leaves a review
```

---

## Reliability and security

- **No double bookings.** A unique index in MongoDB allows only one confirmed booking per sport, date and slot. If two people pay for the same slot at the same moment, the second one gets a clear message instead of a clash.
- **The server sets the price.** The amount comes from the sport's price stored on the server, never from the browser, so it can't be changed by editing the page.
- **Card details are never stored.** Card numbers are checked with the Luhn algorithm and only the last four digits and the cardholder name are saved. Payment itself is simulated. A real gateway such as Razorpay or Stripe can be added at `POST /api/user/bookings`.
- **Passwords are hashed** with bcrypt. Logins return a JWT that expires after 7 days.
- **Role checks on every route.** A player can't open owner or admin pages, and an owner can only see and change their own turfs, sports, bookings and reviews.
- **Only approved turfs are public.** Pending and rejected listings never appear in search.
- **Safe production start.** In production the server refuses to start without a database URL, a JWT secret and a strong admin password.

---

## Design and motion

- **Quiet, readable interface:** neutral surfaces with one turf-green accent, clear type and no clutter, following the [unslop](https://github.com/heydamir/unslop) guidelines by Damir Sokolovsky (CC BY 4.0).
- **Pitches drawn in code:** every turf card and turf page shows a pitch made in SVG, with markings that match the sport: a football pitch, a cricket strip or a court.
- **Dot-field background:** every page has a field of dots that moves away from your cursor. On the home page the dots trace a full football pitch.
- **Physics bubbles:** round sport and slot-time bubbles on the home page fall with light gravity and can be pushed or thrown. Clicking a sport opens the turfs that offer it.
- **Scroll animations (GSAP + ScrollTrigger):** as you scroll the home page, the headline flies apart while the pitch zooms, the figures slide in and count up, two giant text rows slide against each other, the steps run sideways while the section is pinned, city chips tumble into place, turf cards tilt up into view and the owner panel opens out. Lenis adds smooth scrolling on public pages.
- **Small touches:** numbers count up on dashboards, chart bars rise, and slot buttons give a quick press effect.
- **Accessible:** all motion turns off for people who enable "reduce motion" on their device, the chart has a hidden data table for screen readers, and every control works from the keyboard.
- **Responsive:** layouts adapt to phones and tablets.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, React Router 7, Bootstrap 5, custom CSS3 |
| Animation | GSAP with ScrollTrigger, Lenis, Anime.js, canvas and SVG |
| Icons | lucide-react |
| Backend | Node.js, Express 5 |
| Database | MongoDB with Mongoose |
| Auth | JSON Web Tokens, bcryptjs |
| Hosting | Render (app) and MongoDB Atlas (database) |
| Tools | Visual Studio Code, MongoDB |

---

## Project structure

```text
turfbook/
├── backend/
│   ├── server.js            Express app, connects to MongoDB, serves the built frontend
│   ├── seed.js              Admin account and demo data (100+ turfs in 15 cities)
│   ├── slots.js             Builds slot times from opening hours and slot length
│   ├── middleware/auth.js   JWT login check and role guard
│   ├── models/              User, Turf, Sport, Booking, Feedback
│   └── routes/              auth, turfs (public), user, owner, admin
├── frontend/
│   └── src/
│       ├── pages/           Home, Turfs, TurfDetail, Auth, Profile
│       │   ├── user/        Book, MyBookings
│       │   ├── owner/       OwnerHome, OwnerTurfs, OwnerSports, OwnerBookings, OwnerFeedback
│       │   └── admin/       AdminHome, AdminTurfs, AdminPeople
│       ├── components/      Layouts, Pitch drawing, DotField, Bubbles, RevenueChart, UI pieces
│       ├── scroll.js        GSAP, ScrollTrigger and smooth-scroll setup
│       ├── motion.jsx       Count-up, entrance and press animations
│       └── styles.css       Design tokens and all styling
├── render.yaml              One-click Render deployment
└── package.json             Build and start scripts for hosting
```

---

## Data model

| Collection | Key fields |
| --- | --- |
| `users` | name, email (unique), hashed password, mobile, address, city, businessName, role (user, owner or admin), verified, active |
| `turfs` | owner, academyName, sportsName, duration, date, openTime, closeTime, address, city, location, landmark, mobile, description, status (pending, approved or rejected), adminNote |
| `sports` | turf, owner, sportsName, price, floor |
| `bookings` | user, owner, turf, sport, name, persons, amount, mobile, address, date, slot, cardHolder, cardLast4, status (confirmed, cancelled or completed) |
| `feedbacks` | user, owner, turf, booking, rating (1–5), comment, reply |

---

## API reference

All routes start with `/api`. Routes for players, owners and admins need a `Bearer` token from login.

| Area | Method and path | Purpose |
| --- | --- | --- |
| Auth | `POST /auth/register` | Create a player or owner account |
| | `POST /auth/login` | Log in and get a token |
| | `GET /auth/me`, `PUT /auth/me` | Read or update your profile |
| Public | `GET /turfs?q&city&sport&maxPrice` | Search approved turfs |
| | `GET /turfs/cities` | Cities that have live turfs |
| | `GET /turfs/:id` | Turf details, sports, slots and reviews |
| | `GET /turfs/:id/availability?sport&date` | Slots and which ones are taken |
| Player | `POST /user/bookings`, `GET /user/bookings` | Book a slot, list your bookings |
| | `PATCH /user/bookings/:id/cancel` | Cancel an upcoming booking |
| | `POST /user/feedback` | Review a played booking |
| Owner | `GET /owner/stats`, `GET /owner/stats/daily` | Dashboard figures and the 30-day revenue series |
| | `GET/POST /owner/turfs`, `GET/PUT/DELETE /owner/turfs/:id` | Manage turfs |
| | `GET/POST /owner/sports`, `PUT/DELETE /owner/sports/:id` | Manage sports and prices |
| | `GET /owner/bookings`, `PATCH /owner/bookings/:id` | View bookings, mark played or cancel |
| | `GET /owner/feedback`, `PATCH /owner/feedback/:id/reply` | Read and reply to reviews |
| Admin | `GET /admin/stats` | Platform figures |
| | `GET /admin/turfs?status`, `PATCH /admin/turfs/:id` | Review queue, approve or reject |
| | `GET /admin/users`, `GET /admin/owners` | Players and owners |
| | `PATCH /admin/users/:id` | Block, unblock or verify an account |

---

## Run it locally

**Requirements:** Node.js 20 or newer, and MongoDB Community Server running on `mongodb://127.0.0.1:27017`.

**1. Backend**

```bash
cd backend
npm install
cp .env.example .env
npm start
```

The API runs on http://localhost:5050. Set `SEED_DEMO=1` in `.env` the first time to load the demo data.

**2. Frontend** (in a second terminal)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The frontend forwards `/api` calls to the backend.

**No MongoDB installed?** Run `npm run dev:memory` inside `backend` instead of `npm start`. It starts a temporary in-memory database with demo data, which is wiped when you stop it.

Locally the admin login is `admin@turfbook.local` / `admin123`.

---

## Deploy your own copy

1. Create a free **MongoDB Atlas** cluster. Add a database user and allow network access from `0.0.0.0/0`, since Render's free plan has no fixed IP address.
2. On **Render**, choose New, then Blueprint, and select this repository. `render.yaml` sets up one web service that builds the React app and serves it together with the API.
3. When asked, fill in `MONGO_URI` (your Atlas connection string with `/turf_booking` as the database name) and `ADMIN_PASSWORD`.
4. Render builds and starts the app. On a fresh database the demo data loads in the background.

After that, every push to `main` deploys automatically.

---

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `MONGO_URI` | Yes, in production | MongoDB connection string |
| `JWT_SECRET` | Yes, in production | Secret used to sign login tokens. Render generates one |
| `ADMIN_PASSWORD` | Yes, in production | Password for the admin account. `admin123` is refused in production |
| `ADMIN_EMAIL` | No | Admin login email. Defaults to `admin@turfbook.local` |
| `SEED_DEMO` | No | `1` loads demo owners, players, turfs, bookings and reviews into an empty database |
| `PORT` | No | Port for the server. Defaults to `5050` locally; Render sets its own |
| `CLIENT_URL` | No | Allowed origin for the API during local development |
| `NODE_ENV` | No | `production` turns on the production checks |

---

Built by [Gurav Yadav](https://github.com/gurav01m).
