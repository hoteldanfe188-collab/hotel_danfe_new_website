import { samples } from "./samples.ts";

const page = `
  slug text not null unique,
  meta_title text not null default '',
  meta_description text not null default '',
  is_sample boolean not null default false,
  is_visible boolean not null default true,
  position int not null default 0,
  updated_at timestamptz not null default now()`;

// Runs every time the server starts. Every statement must be safe to repeat.
export const schema = `
create table if not exists settings (key text primary key, value text not null);
create table if not exists rooms (
  id serial primary key, name text not null, summary text not null default '', description text not null default '',
  beds text not null default '', features text not null default '', max_guests int not null default 2,
  quantity int not null default 1, price numeric(12,2) check (price >= 0), ${page}
);
create table if not exists packages (
  id serial primary key, name text not null, category text not null default '', summary text not null default '',
  description text not null default '', duration text not null default '', price numeric(12,2) check (price >= 0),
  price_note text not null default '', inclusions text not null default '', exclusions text not null default '',
  terms text not null default '', is_featured boolean not null default false, ${page}
);
create table if not exists posts (
  id serial primary key, name text not null, category text not null default '', summary text not null default '',
  description text not null default '', author text not null default '', published_on text not null default '', ${page}
);
create table if not exists faqs (
  id serial primary key, name text not null, category text not null default '', description text not null default '',
  is_visible boolean not null default true, position int not null default 0, updated_at timestamptz not null default now()
);
create table if not exists reviews (
  id serial primary key, name text not null, source text not null default '', description text not null default '',
  is_visible boolean not null default true, position int not null default 0, updated_at timestamptz not null default now()
);
create table if not exists photos (
  id serial primary key,
  place text not null default '',      -- what it belongs to, such as room:3, page:about or brand:favicon
  alt text not null default '', caption text not null default '', category text not null default '',
  in_gallery boolean not null default true,
  mime text not null, data bytea not null, small bytea, width int not null, height int not null,
  position int not null default 0, created_at timestamptz not null default now()
);
create index if not exists photos_place on photos (place, position);
create table if not exists page_meta (path text primary key, title text not null default '', description text not null default '');
create table if not exists redirects (old_path text primary key, new_path text not null);
create table if not exists enquiries (
  id serial primary key, reference text not null unique,
  kind text not null check (kind in ('room','package','contact')), item_id int, item_name text not null default '',
  name text not null, phone text not null, email text not null,
  check_in text not null default '', check_out text not null default '', guests int, message text not null default '',
  status text not null default 'new' check (status in ('new','contacted','confirmed','closed')),
  alert text not null default 'off' check (alert in ('off','sending','sent','failed')),
  first_reply_at timestamptz, created_at timestamptz not null default now()
);
create index if not exists enquiries_created on enquiries (created_at);
create table if not exists users (
  id serial primary key, name text not null, email text not null unique, password text not null default '',
  role text not null default 'staff' check (role in ('owner','staff')), board text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists enquiry_notes (
  id serial primary key, enquiry_id int not null references enquiries(id) on delete cascade,
  author text not null, body text not null, created_at timestamptz not null default now()
);
create table if not exists sessions (token text primary key, user_id int not null references users(id) on delete cascade, expires_at timestamptz not null);
create table if not exists resets (token text primary key, user_id int not null references users(id) on delete cascade, expires_at timestamptz not null);
create table if not exists visits (day text not null, path text not null, n int not null default 0, primary key (day, path));
create table if not exists attempts (bucket text not null, at timestamptz not null default now());
create index if not exists attempts_bucket on attempts (bucket, at);
${samples}`;
