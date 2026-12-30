// Runs every time the server starts. Every statement must be safe to repeat.
export const schema = `
create table if not exists settings (
  key text primary key,
  value text not null
);
create table if not exists rooms (
  id serial primary key,
  slug text not null unique,
  name text not null,
  summary text not null default '',
  description text not null default '',
  beds text not null default '',
  features text not null default '',
  max_guests int not null default 2 check (max_guests between 1 and 20),
  quantity int not null default 1 check (quantity between 1 and 500),
  price numeric(12,2) check (price >= 0),
  is_sample boolean not null default false,
  is_visible boolean not null default true,
  position int not null default 0
);
create table if not exists bookings (
  id serial primary key,
  reference text not null unique,
  room_id int references rooms(id) on delete set null,
  room_name text not null,
  check_in date not null,
  check_out date not null,
  rooms int not null default 1 check (rooms between 1 and 10),
  guests int not null check (guests > 0),
  name text not null,
  email text not null,
  phone text not null,
  message text not null default '',
  price numeric(12,2),
  currency text not null default '',
  status text not null default 'new' check (status in ('new','confirmed','declined','cancelled')),
  staff_note text not null default '',
  created_at timestamptz not null default now(),
  check (check_out > check_in)
);
create index if not exists bookings_room_dates on bookings (room_id, check_in, check_out) where status = 'confirmed';
create table if not exists messages (
  id serial primary key,
  name text not null,
  email text not null,
  phone text not null default '',
  message text not null,
  is_done boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists photos (
  id serial primary key,
  room_id int references rooms(id) on delete cascade,
  alt text not null,
  mime text not null,
  data bytea not null,
  position int not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists attempts (
  bucket text not null,
  at timestamptz not null default now()
);
create index if not exists attempts_bucket on attempts (bucket, at);
insert into settings (key, value) values ('secret', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''))
  on conflict do nothing;
`;

// Example rooms so the site has something to show. They carry a "Sample" label
// on the site until someone saves the real details in the staff area.
export const sampleRooms = `
insert into rooms (slug, name, summary, description, beds, features, max_guests, quantity, is_sample, position)
select * from (values
  ('standard-room', 'Standard room', 'A simple double room for one or two guests.',
   'This is sample text. Replace it with a few sentences about the real room: its size, what the window looks onto, and what makes guests like it.',
   '1 double bed', '', 2, 4, true, 1),
  ('twin-room', 'Twin room', 'Two single beds, for friends or colleagues sharing.',
   'This is sample text. Replace it with a few sentences about the real room: its size, what the window looks onto, and what makes guests like it.',
   '2 single beds', '', 2, 3, true, 2),
  ('family-room', 'Family room', 'More space and beds for up to four guests.',
   'This is sample text. Replace it with a few sentences about the real room: its size, what the window looks onto, and what makes guests like it.',
   '1 double bed and 2 single beds', '', 4, 2, true, 3)
) as v
where not exists (select 1 from rooms) and not exists (select 1 from settings where key = 'seeded');
insert into settings (key, value) values ('seeded', 'yes') on conflict do nothing;
`;
