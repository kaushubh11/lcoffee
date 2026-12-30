# L'Coffee

Café website (React + Vite) with an Express API, a MongoDB database and a staff dashboard.

## Run it

```
npm install
npm run dev
```

- Website: http://localhost:5173
- Staff dashboard: http://localhost:5173/admin (password is `ADMIN_PASSWORD` in `.env`)
- Database: `mongodb://127.0.0.1:27017/lcoffee` (you can open this in MongoDB Compass)

On a new computer, copy `.env.example` to `.env` and fill it in first.

`npm run dev` starts a local MongoDB for you and keeps its data in `.data/`.
To use MongoDB Atlas instead, set `MONGODB_URI` in `.env` and restart.
An empty database is filled with the starter content the first time it is used.

## Go live on Vercel

Vercel builds the website and runs the API from `api/index.js`; `vercel.json` holds the setup.

1. Create a MongoDB Atlas cluster. Under Network Access allow `0.0.0.0/0`, because Vercel has no fixed address.
2. In the Vercel project, open Settings, then Environment Variables, and add `MONGODB_URI`,
   `ADMIN_PASSWORD` and `SESSION_SECRET`.
3. Redeploy, then open `/api/health`. It should say `{"database":"connected"}`.

## Go live on another Node host

1. Create a MongoDB Atlas cluster and copy its connection string.
2. On a Node host, set `NODE_ENV=production`, `MONGODB_URI`, `ADMIN_PASSWORD` and `SESSION_SECRET`
   (plus `TRUST_PROXY=1` if the host sits behind a proxy).
3. Build with `npm run build`, start with `npm start`. One server delivers both the site and the API.

## Where things are

| Path | What it does |
| --- | --- |
| `shared/booking.js` | Opening hours, seats per slot, largest party, how far ahead guests can book |
| `server/models.js` | Database collections and validation |
| `server/app.js` | API routes |
| `server/reservations.js` | Seat availability and booking rules |
| `api/index.js` | Vercel's entry point to the API; Vercel needs it in this folder |
| `src/App.jsx` | Every page address and the shared page layout |
| `src/pages/` | One file per page |
| `src/pages/admin/` | Staff dashboard |
| `src/components/layout/` | Top bar, navigation, footer and scroll tools, shown on every page |
| `src/components/home/` | Sections of the home page |
| `src/components/common/` | Pieces reused across pages |
| `src/data/coffeeData.js` | Page copy and starter content |
| `src/lib/` | Small helpers: API calls, animations, favourites, images |

Run the API tests with `npm test`.
