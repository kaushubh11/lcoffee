# L'Coffee

A website for L'Coffee, a café in Patan, Kathmandu. Guests can browse the menu and book a table online.
Staff manage bookings, messages and the website's content from a private dashboard, without touching the code.

**Live site:** https://lcoffee-five.vercel.app

## What guests can do

- **Book a table.** Pick a date, party size and time. Only times with enough free seats can be chosen,
  and every booking gets a reference such as `LC-7KQ2MX`.
- **Browse the menu.** Coffee, restaurant and bakery items, with search, sorting by price, and a
  heart to save favourites on their own device.
- **Look around.** Photo gallery with category filters, blog, services, café history and FAQ.
- **Get in touch** through the contact form.

The site works on phones, tablets and computers. If the database is slow or down, guests still see a built-in
copy of the menu and pages, but bookings and messages need the database.

## What staff can do

Staff sign in at `/admin` with one shared password.

| Section | What it is for |
| --- | --- |
| Reservations | See upcoming and past bookings, then confirm, complete, cancel or restore them |
| Messages | Read, reply to and delete messages from the contact form |
| Menu | Change dishes and prices, mark items as sold out, choose what shows on the home page |
| Blog | Write articles, or keep them as drafts |
| Gallery, Reviews, FAQ | Add, edit and remove entries |

The website does not send emails. New bookings appear in the dashboard as **Pending**, and staff
contact the guest by phone or email to confirm.

## How booking works

- Guests book in 30-minute slots, up to 60 days ahead. The last table is seated an hour before closing.
- Each slot takes 24 guests. Parties of more than 12 are asked to call.
- Seats are claimed in a single database step, so two guests can never take the last table.
- Cancelling a booking frees its seats straight away.

Opening hours and all of these limits are set in [`shared/booking.js`](shared/booking.js). The website and
the API both read that file, so they always agree.

## Built with

| Part | Tools |
| --- | --- |
| Website | React, React Router, Tailwind CSS, Framer Motion, Vite |
| API | Node.js, Express |
| Database | MongoDB with Mongoose |
| Hosting | Vercel and MongoDB Atlas |

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.12 or newer. You do not need to install MongoDB.

1. Download the project and install its packages:

   ```
   git clone https://github.com/kaushubh11/lcoffee.git
   cd lcoffee
   npm install
   ```

2. Copy `.env.example` to a new file called `.env`, and fill in `ADMIN_PASSWORD` and `SESSION_SECRET`.

3. Start it:

   ```
   npm run dev
   ```

Then open:

- Website: http://localhost:5173
- Staff dashboard: http://localhost:5173/admin
- Database, for example in MongoDB Compass: `mongodb://127.0.0.1:27017/lcoffee`

This starts a local MongoDB for you and keeps its data in `.data/`. The first start takes longer because
it downloads MongoDB. An empty database is filled with starter content the first time it is used.

### Settings

These go in `.env` on your computer, or in the host's environment variables. Never commit `.env`.

| Name | What it is |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string. Leave it out on your computer to use the local database |
| `ADMIN_PASSWORD` | Password for the staff dashboard. Sign-in is off until this is set |
| `SESSION_SECRET` | Long random text that keeps staff sign-ins secure |
| `PORT` | Port for the API, 5000 by default. Not needed on Vercel |
| `TRUST_PROXY` | Set to `1` on a host that sits behind a proxy. Not needed on Vercel |

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the database, API and website together |
| `npm test` | Runs the API tests |
| `npm run lint` | Checks the code for mistakes |
| `npm run build` | Builds the website into `dist/` |
| `npm start` | Serves the built website and the API from one server |

## Put it online

### Vercel

Vercel builds the website and runs the API from `api/index.js`; `vercel.json` holds the setup.

1. Create a MongoDB Atlas cluster. Under Network Access allow `0.0.0.0/0`, because Vercel has no fixed address.
2. In the Vercel project, open Settings, then Environment Variables, and add `MONGODB_URI`,
   `ADMIN_PASSWORD` and `SESSION_SECRET`.
3. Redeploy, then open `/api/health`. It should say `{"database":"connected"}`.

### Another Node host

1. Create a MongoDB Atlas cluster and copy its connection string.
2. Set `NODE_ENV=production`, `MONGODB_URI`, `ADMIN_PASSWORD` and `SESSION_SECRET`
   (plus `TRUST_PROXY=1` if the host sits behind a proxy).
3. Build with `npm run build`, then start with `npm start`.

## Where things are

| Path | What it does |
| --- | --- |
| `shared/booking.js` | Opening hours, seats per slot, largest party, how far ahead guests can book |
| `server/models.js` | Database collections and validation |
| `server/app.js` | API routes |
| `server/reservations.js` | Seat availability and booking rules |
| `server/seed.js` | Fills an empty database with starter content |
| `api/index.js` | Vercel's entry point to the API; Vercel needs it in this folder |
| `src/App.jsx` | Every page address and the shared page layout |
| `src/pages/` | One file per page |
| `src/pages/admin/` | Staff dashboard |
| `src/components/layout/` | Top bar, navigation, footer and scroll tools, shown on every page |
| `src/components/home/` | Sections of the home page |
| `src/components/common/` | Pieces reused across pages |
| `src/data/coffeeData.js` | Page copy and starter content |
| `src/lib/` | Small helpers: API calls, animations, favourites, images |
