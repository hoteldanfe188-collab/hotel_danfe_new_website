# Hotel Danfe website

The website for Hotel Danfe in Silgadhi, Doti: public pages for guests, and a private admin panel at `/admin`.

| For guests | For the hotel |
| --- | --- |
| Landing page with the flying danfe, rooms, packages, gallery, blog, dining and nearby places, about, FAQs, contact | Dashboard with movable cards |
| Send an enquiry for a room, a package or a question | See each query, change its status, add notes, download them as CSV |
| Privacy, terms and cancellation pages | Add, edit, hide and delete rooms, packages, blogs, photos, FAQs and reviews |
| | Edit contact details, landing page text, favicon, meta titles, descriptions and image alt text |

Guests send enquiries only. There is no online booking or payment yet.

## Filling in the real hotel details

You don't need to change any code. Sign in at `/admin` and follow the **Before you go live** card. It lists every sample
detail that is left, such as the phone number, the email address and the prices. While any remain, a preview bar shows
at the top and search engines are asked not to list the site.

## Running it on your own computer

You need [Node.js](https://nodejs.org) version 22 or newer.

1. Download this repository and open a terminal in its folder.
2. Run `npm install`.
3. Copy `.env.example` to a new file named `.env.local`, and fill in `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
4. Run `npm run dev`, then open <http://localhost:3000>.

Data is kept in a folder named `.data`. To start again from nothing, stop the site and delete that folder.

## Putting it online

The site needs a host that runs Node.js apps and a Postgres database. Set the names from `.env.example` on the host.
Build with `npm run build` and start with `npm start`. Tables are created on the first visit.

- Never write a password or the database address in a file in this repository, because it is public.
- Turn on daily backups at the database provider, since queries, text and photos are stored there.
- Use https. Most hosts do this for you.
- The limits on repeated form use rely on the visitor address that the host passes on in `X-Forwarded-For`.

## Emails

Set `SMTP_URL` and `MAIL_FROM`, then choose who gets alerts in **Site content**, **Email alerts**.
Without them everything else still works, and new queries show in the admin panel.

## Forgotten password

- With email set up, use **Forgotten password** on the sign-in page.
- An owner can make a password link for anyone in **Team**.
- Otherwise, stop the site if it uses the local `.data` folder, then run `npm run reset-link -- name@example.com`
  with the same settings as the site. It prints a link that works once, for one hour.

## For developers

Next.js (App Router) and Postgres. Without `DATABASE_URL`, development uses PGlite, a Postgres that runs inside Node.

- `src/lib/fields.ts`: every field in the admin forms. A new field also needs a column in `src/lib/schema.ts`.
- `src/lib/samples.ts`: the text a new site starts with.
- `src/lib/auth.ts`: accounts. Every admin page and action must call `requireUser()`, or `requireUser("owner")`.
- `src/components/danfe`: the flying danfe. Phones, slow connections and reduced motion get a lighter version.
- `src/app/(site)`: public pages. `src/app/admin`: admin panel.
- Checks: `npm run typecheck`, `npm test`, `npm run build`.
