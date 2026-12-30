# Hotel Danfe website

The website for Hotel Danfe: public pages for guests, and a private staff area at `/staff`.

| For guests | For staff |
| --- | --- |
| Home, rooms, gallery, about, contact, privacy | See new booking requests, then confirm or decline them |
| Send a booking request (no online payment) | Read messages from the contact page |
| Check a booking with its reference and email | Change rooms, prices, photos and hotel details |

The site never confirms more rooms than the hotel has. It does not send emails yet, so staff contact guests themselves.

## Filling in the real hotel details

You don't need to change any code. Open `/staff`, sign in, and use **Rooms**, **Photos** and **Hotel details**.
The example rooms carry a "Sample" label until you save them with real details. The "Preview" bar at the top
disappears, and search engines may list the site, once no visible room is a sample and an address and a phone number or email are filled in.

## Running it on your own computer

You need [Node.js](https://nodejs.org) version 22 or newer.

1. Download this repository and open a terminal in its folder.
2. Run `npm install`.
3. Copy `.env.example` to a new file named `.env.local`, and write a password of at least 12 characters after `STAFF_PASSWORD=`.
4. Run `npm run dev`, then open <http://localhost:3000>.

Data is kept in a folder named `.data`. To start again from nothing, stop the site and delete that folder.

## Putting it online

The site needs a host that runs Node.js apps and a Postgres database. Set these on the host:

| Name | What to enter |
| --- | --- |
| `STAFF_PASSWORD` | A password of at least 12 characters. Changing it signs everyone out. |
| `DATABASE_URL` | The connection address that the database provider gives you |
| `SITE_URL` | The public address, such as `https://example.com` |

Build with `npm run build` and start with `npm start`. Tables are created on the first visit.
Never write the password or database address in a file in this repository, because it is public.
Turn on backups at the database provider, since bookings and photos are stored there.
The limits on repeated form use rely on the visitor address that the host passes on in `X-Forwarded-For`.

## For developers

Next.js (App Router) and Postgres. Without `DATABASE_URL`, development uses PGlite, a Postgres that runs inside Node.

- `src/lib/booking.ts`: booking rules. `createBooking` is the place to add instant booking or online payment.
- `src/lib/schema.ts`: database tables and the sample rooms.
- `src/lib/auth.ts`: staff sign-in. Every staff page and action must call `requireStaff()`.
- `src/app/(site)`: public pages. `src/app/staff`: staff area.
- Checks: `npm run typecheck`, `npm test`, `npm run build`.
