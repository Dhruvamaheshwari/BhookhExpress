<!-- @format -->

# Food_Restorent

A simple food ordering application (React + Node/Express + MongoDB).

## Repository structure

- Backend/ — Express API, Mongoose models, controllers, routes
- Frontend/ — React (Vite) single-page app

## Prerequisites

- Node.js (v18+ recommended)
- npm
- MongoDB (local or Atlas)

## Environment variables

Create a `.env` file in `Backend/` with at least:

- MONGO_URI=your_mongodb_connection_string
- JWT_SECRET=your_jwt_secret
- CLOUDINARY_CLOUD_NAME=...
- CLOUDINARY_API_KEY=...
- CLOUDINARY_API_SECRET=...
- PORT=5000 (optional)

## Setup

Backend

```bash
cd Backend
npm install
# (optional) seed sample data
node seed.js
# start backend (uses nodemon in dev)
npm run start
```

Frontend

```bash
cd Frontend
npm install
npm run dev
# Open the app in your browser (Vite shows the exact URL, commonly http://localhost:5173 or 5174)
```

## Notes

- Orders: regular users may only mark their orders as `Cancelled` (if not final) or `Delivered` (only when current status is `Out for Delivery`). Admins can manage all statuses via the admin UI.
- Once an order is `Delivered` or `Cancelled`, the backend rejects any further status updates.
- Static fallback data: the backend provides static restaurant/food data if the DB is empty (useful for demo without admin-entered data).

## Helpful commands

- Run backend tests (if any): `cd Backend && npm test`
- Lint/format code according to repo tooling if configured.

If you'd like, I can expand this README with more details (API docs, example .env, deployment steps).
