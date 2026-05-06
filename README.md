# CivicSense — Civic Issue Reporting Portal

A full-stack MERN application where citizens report civic issues (potholes,
broken street lights, garbage, water problems, encroachment, public-property
damage), authorities review and assign them, and field officials resolve them
on the ground. Citizens, authorities, and officials all log in to **the same
URL** — the role on their account decides what they see.

## Stack

- **MongoDB** — data store (users, issues)
- **Node.js + Express** — REST API and static file server
- **React 18** — UI (loaded as UMD + in-browser Babel; no build step required)
- **JWT + bcrypt** — auth

The Express server serves both the API (`/api/*`) and the frontend
(`/public`) on a single port — there is only one URL to open.

## Project layout

```
civic sense we project/
├── server.js              Express app, Mongo connect, route registration
├── seed.js                Drops + reseeds demo users and issues
├── package.json
├── .env                   PORT, MONGODB_URI, JWT_SECRET
├── models/
│   ├── User.js
│   └── Issue.js
├── middleware/
│   └── auth.js            requireAuth, requireRole, signToken
├── routes/
│   ├── auth.js            /api/auth/{register, login, me, demo-accounts}
│   ├── issues.js          /api/issues  (list, create, update, upvote, delete)
│   └── officials.js       /api/officials
└── public/                Served as static
    ├── index.html         Boot file (UMD React + Babel + JSX)
    ├── app-data.jsx       Constants + window.api client
    ├── app-auth.jsx       Login / Register screen
    ├── app-citizen.jsx    Citizen dashboard, submit, my complaints
    ├── app-authority.jsx  Authority dashboard, all issues, officials
    ├── app-official.jsx   Official task list, task detail
    └── tweaks-panel.jsx   Stub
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

### 3. Seed the database (creates demo users + sample issues)

```bash
npm run seed
```

### 4. Start the server

```bash
npm start
```

Open **http://localhost:5000** in your browser.

## Demo accounts

After running `npm run seed`, you can log in with any of these:

| Role           | Email                     | Password   |
| -------------- | ------------------------- | ---------- |
| Citizen        | aryan@email.com           | pass123    |
| Citizen        | priya@email.com           | pass123    |
| Authority      | commissioner@civis.gov    | admin123   |
| Field Official | suresh@civis.gov          | off123     |
| Field Official | deepak@civis.gov          | off123     |

You can also register your own account from the same login screen — pick
the role (Citizen / Authority / Field Official) and fill in the form.

## How the three roles work

- **Citizen** — Reports issues with title, category, location, priority and
  description. Tracks the resolution status of their own complaints. Can
  upvote any issue in the community feed.
- **Authority** — Sees all issues across the city on a map and in a sortable
  table. Updates status, assigns issues to a Field Official, and adds
  internal notes.
- **Field Official** — Sees only the issues assigned to them. Marks issues
  as `In Progress` or `Resolved` from the field, and submits remarks.

The status workflow:

```
Pending → Under Review → Assigned → In Progress → Resolved
```

## API reference

All endpoints below `/api/issues` and `/api/officials` require a
`Authorization: Bearer <token>` header.

### Auth

| Method | Path                       | Body / Query                            | Notes                                  |
| ------ | -------------------------- | --------------------------------------- | -------------------------------------- |
| POST   | `/api/auth/register`       | `{name, email, password, role, ward?}` | Returns `{token, user}`                |
| POST   | `/api/auth/login`          | `{email, password, role?}`             | `role` is enforced if provided         |
| GET    | `/api/auth/me`             | —                                       | Current user from JWT                  |
| GET    | `/api/auth/demo-accounts`  | —                                       | List of users (for the demo panel)     |

### Issues

| Method | Path                       | Roles                | Description                              |
| ------ | -------------------------- | -------------------- | ---------------------------------------- |
| GET    | `/api/issues`              | any                  | Supports `?mine=true` and `?assigned=true` |
| GET    | `/api/issues/:id`          | any                  | Get one issue                            |
| POST   | `/api/issues`              | citizen              | Create a new issue                       |
| PUT    | `/api/issues/:id`          | authority / official | Update status / assigned official / note |
| POST   | `/api/issues/:id/upvote`   | any                  | Upvote (one per user)                    |
| DELETE | `/api/issues/:id`          | reporter / authority | Delete issue                             |

### Officials

| Method | Path                | Description                                     |
| ------ | ------------------- | ----------------------------------------------- |
| GET    | `/api/officials`    | List of officials with active / resolved counts |

## Configuration (`.env`)

```ini
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/civicsense
JWT_SECRET=change_this_secret_key_in_production_civicsense_2026
JWT_EXPIRES_IN=7d
```

Change `JWT_SECRET` to a long random string before deploying.

## Development tips

- Run with auto-restart: `npx nodemon server.js`
- Reset the database any time: `npm run seed`
- The frontend uses in-browser Babel (no build), so editing any
  `public/*.jsx` file just requires a browser refresh.
