# CivicSense

A full-stack MERN platform for reporting, tracking, and resolving civic issues with geolocation, photo evidence, and community upvoting.

## Stack

- **Server:** Node.js, Express, MongoDB (Mongoose), JWT auth, Cloudinary uploads (multer)
- **Client:** React 18 (Vite), Tailwind CSS, React Router, Context API, react-leaflet, axios
- **Maps:** OpenStreetMap tiles via Leaflet

## Folder structure

```
.
├── server/        # Express API (auth, reports, uploads)
└── client/        # React + Vite + Tailwind SPA
```

## Getting started

### 1. Server

```bash
cd server
cp .env.example .env   # fill MONGO_URI, JWT_SECRET, Cloudinary keys
npm install
npm run dev
```

API runs at `http://localhost:5000`.

### 2. Client

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

App runs at `http://localhost:5173`. Vite proxies `/api` to the server.

## Key API endpoints

| Method | Path                              | Auth       | Purpose                       |
| ------ | --------------------------------- | ---------- | ----------------------------- |
| POST   | `/api/auth/register`              | public     | Create account                |
| POST   | `/api/auth/login`                 | public     | Login, returns JWT            |
| GET    | `/api/auth/me`                    | Bearer     | Current user                  |
| GET    | `/api/reports`                    | public     | Filter by status/category, sort by upvotes |
| POST   | `/api/reports`                    | Bearer     | Create report (multipart)     |
| GET    | `/api/reports/:id`                | public     | Report details                |
| PATCH  | `/api/reports/:id/upvote`         | Bearer     | Toggle upvote                 |
| PATCH  | `/api/reports/:id/status`         | Bearer admin | Update status               |
| DELETE | `/api/reports/:id`                | Bearer     | Owner or admin                |
| GET    | `/api/reports/leaderboard/top`    | public     | Top reports by upvote count   |

## Data model highlights

- `Report.location` uses **GeoJSON Point** and a **2dsphere** index, enabling `$near` proximity queries (`GET /api/reports?near=lng,lat&maxDistance=5000`).
- `upvotes` is an array of User ObjectIDs — toggle logic prevents duplicate votes.
- Status flow: `Pending → Verified → In-Progress → Resolved` (visualized by `ProgressBar` stepper).

## Frontend highlights

- Auth + reports in `Context API` providers, persisted via `localStorage`.
- `MapView` renders color-coded status markers and supports click-to-pick location for new reports.
- Skeleton loaders during list fetches.
- Leaderboard sidebar fed by `/reports/leaderboard/top`.

## Environment

`server/.env`

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/civicsense
JWT_SECRET=...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

`client/.env`

```
VITE_API_URL=http://localhost:5000/api
```
