# CivicSense v2 — Real-time Civic Issue Portal

A full-stack MERN application with **live updates** powered by Socket.IO.
Citizens file complaints, authorities see them appear instantly on their
dashboard, assign them to field officials, who see the new tasks in real
time and resolve them on the ground. All three roles log in to the **same
URL** — the role on their account decides what they see.

## What changed in v2

- **Three separate user collections** (`citizens`, `authorities`, `officials`)
  instead of one `users` collection — cleaner separation, role-specific fields,
  easier to query and scale.
- **MERN-standard folder layout** with `controllers/` extracted out of `routes/`.
- **Live updates via Socket.IO** with role-based rooms — no polling, no refresh.
- **Toast notifications** for live events (new complaint, assignment, status change).
- **Animated counters**, **pulse-on-new** highlight, **skeleton loaders**,
  **page transitions**, and a **live connection indicator** in every sidebar.
- **Activity feed** on the authority dashboard showing real-time events.
- **In-call upvote tracking** (one per user, persisted in DB).
- **Internal remarks / activity log** on every issue.

## Stack

- **MongoDB** — three collections (`citizens`, `authorities`, `officials`) + `issues`
- **Node.js + Express** — REST API + static frontend
- **Socket.IO** — real-time push, JWT-authenticated rooms per role
- **React 18** — UMD + in-browser Babel (no build step)
- **JWT + bcrypt** — auth

The Express server hosts the API (`/api/*`), the WebSocket (`ws://`),
and the React frontend on a single port.

## Project layout

```
civic sense we project/
├── server.js                  Express + Socket.IO bootstrapping
├── socket.js                  Room helpers + emit functions
├── seed.js                    Drops + reseeds three collections
├── package.json
├── .env                       PORT, MONGODB_URI, JWT_SECRET
│
├── models/                    ── Mongoose schemas (one collection each)
│   ├── Citizen.js
│   ├── Authority.js
│   ├── Official.js
│   └── Issue.js
│
├── middleware/
│   └── auth.js                requireAuth, requireRole, signToken (role-aware)
│
├── controllers/               ── Business logic (no Express)
│   ├── authController.js
│   ├── issueController.js
│   └── officialController.js
│
├── routes/                    ── Thin HTTP wrappers
│   ├── auth.js
│   ├── issues.js
│   └── officials.js
│
└── public/                    ── Served as static
    ├── index.html             Boots React, manages socket lifecycle
    ├── styles.css             Design tokens, animations, components
    ├── app-data.jsx           Constants + `window.api` + socket client
    ├── app-toast.jsx          Toast notification system
    ├── app-shared.jsx         Sidebar, StatCard, Card, IssueRow, Skeletons…
    ├── app-auth.jsx           Login / Register
    ├── app-citizen.jsx        Citizen dashboard, submit, my complaints
    ├── app-authority.jsx      Authority dashboard, all issues, officials
    └── app-official.jsx       Official task list, task detail
```

## Setup

### 1. Prerequisites

- **Node.js 18+**
- **MongoDB** running locally (default: `mongodb://127.0.0.1:27017`)
  - Install MongoDB Community Server, or run `mongod` from a terminal,
    or use MongoDB Atlas and update `MONGODB_URI` in `.env`.

### 2. Install dependencies

```bash
npm install
```

### 3. Seed the database

```bash
npm run seed
```

This wipes all four collections and inserts:
- 4 citizens (incl. **Usman**, **Aryan**, **Priya**, **Ravi**)
- 1 authority (**Commissioner Verma**)
- 5 officials (incl. **Faiq**, **Suresh**, **Deepak**, **Meena**, **Rajan**)
- 9 sample issues spread across the workflow

### 4. Start the server

```bash
npm start
```

Open **http://localhost:5000** in your browser.

> **See the live updates**: open two browser windows side-by-side. Log in as
> a Citizen (e.g. Usman) on the left and the Authority on the right. File a
> complaint as the citizen — it pops onto the authority's dashboard within
> milliseconds, with a toast and a pulse animation. Assign it to Faiq —
> Faiq's task list updates the moment he's logged in.

## Demo accounts

| Role           | Email                     | Password   |
| -------------- | ------------------------- | ---------- |
| Citizen        | usman@email.com           | pass123    |
| Citizen        | aryan@email.com           | pass123    |
| Citizen        | priya@email.com           | pass123    |
| Authority      | commissioner@civis.gov    | admin123   |
| Field Official | faiq@civis.gov            | off123     |
| Field Official | suresh@civis.gov          | off123     |
| Field Official | deepak@civis.gov          | off123     |

The login screen lists clickable demo accounts that autofill the form.

## How real-time works

```
                           ┌──────────────────────┐
   Citizen ──── POST ──▶   │   /api/issues        │
                           │   (issueController)  │
                           └─────────┬────────────┘
                                     │ saves to MongoDB
                                     ▼
                           ┌──────────────────────┐
                           │  socket.js emits to  │
                           │  the right rooms     │
                           └─────────┬────────────┘
                                     │
                ┌────────────────────┼────────────────────┐
                ▼                    ▼                    ▼
        room: "authority"   room: citizen:<id>    room: official:<id>
        (all authorities    (the reporter, on     (the assigned official)
         see new issue)      every tab)
```

Rooms are joined automatically on socket connection based on the JWT role.
Authorities join `authority`, every other user joins their personal room.
The frontend listens for `issue:created` / `issue:updated` / `issue:deleted`
and reconciles state without a refetch.

## API reference

All endpoints below `/api/issues` and `/api/officials` require
`Authorization: Bearer <token>`.

### Auth

| Method | Path                  | Body / Query                                                 | Notes                       |
| ------ | --------------------- | ------------------------------------------------------------ | --------------------------- |
| POST   | `/api/auth/register`  | `{name, email, password, role, ward?, department?, phone?}`  | Creates user in correct collection |
| POST   | `/api/auth/login`     | `{email, password, role}`                                    | Returns `{token, user}`     |
| GET    | `/api/auth/me`        | —                                                            | Current user                |

### Issues

| Method | Path                       | Roles                | Description                                  |
| ------ | -------------------------- | -------------------- | -------------------------------------------- |
| GET    | `/api/issues`              | any                  | Supports `?mine=true` `?assigned=true` `?status=X` `?category=X` |
| GET    | `/api/issues/:id`          | any                  | Get one issue                                |
| POST   | `/api/issues`              | citizen              | Create — broadcasts to authority room        |
| PUT    | `/api/issues/:id`          | authority / official | Update status / assignment / priority / note |
| POST   | `/api/issues/:id/upvote`   | any                  | Upvote (one per user)                        |
| DELETE | `/api/issues/:id`          | reporter / authority | Delete                                       |

### Officials

| Method | Path                | Description                                           |
| ------ | ------------------- | ----------------------------------------------------- |
| GET    | `/api/officials`    | List of officials with active / resolved issue counts |

## Configuration (`.env`)

```ini
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/civicsense
JWT_SECRET=change_this_secret_key_in_production_civicsense_2026
JWT_EXPIRES_IN=7d
```

Change `JWT_SECRET` to a long random string before deploying.

## Development tips

- Auto-restart on save: `npx nodemon server.js`
- Reset the database: `npm run seed`
- The frontend uses in-browser Babel, so editing any `public/*.jsx` file
  just requires a browser refresh — no build step.
- Watch the server console: each socket connection / disconnection,
  every API call, and every emit shows up there.

## Troubleshooting

- **"Couldn't reach the server"** on first load → MongoDB isn't running.
  Start it (`mongod`) or update `MONGODB_URI` in `.env`.
- **Login fails with "registered as X, not Y"** → the demo accounts have
  fixed roles. Switch the role tab on the login screen to match the email.
- **Live updates aren't working** → check the sidebar pill: green "Live"
  means the socket is connected; red "Offline" means it's not. Refresh
  to reconnect.
- **CDN blocked / offline** → React, Babel and Socket.IO are loaded from
  unpkg/cdn.socket.io. If you're offline, install them locally with npm
  and serve from `public/vendor/`.
