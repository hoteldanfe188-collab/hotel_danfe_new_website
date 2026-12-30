// First content for a new database. It is added once and can all be changed in the admin panel.
// Anything made up says "sample", and the site shows a preview bar until it is replaced.
const q = (s: string) => `'${s.replace(/'/g, "''")}'`;

const danfePost = `The danfe is the Himalayan monal, a large pheasant of the high mountains and the national bird of Nepal. In English you may also see it called the Impeyan pheasant, and in Nepali the name is written danfe or danphe.

## What does a danfe look like?

The male is the colourful one. He has a long, metallic green crest, coppery feathers on the back and neck, a white rump that shows when he flies, and a rust-coloured tail that is darker at the tip.

## Where do danfe live?

- **Height:** between about 2,100 and 4,500 metres, most often between 2,700 and 3,700 metres
- **Places:** upper oak and conifer forest, open grassy slopes, cliffs and alpine meadows
- **Winter:** they move down to around 2,000 metres

## Is there danfe country near Silgadhi?

Khaptad National Park, which is reached on foot from Silgadhi, reaches 3,200 metres at Sahashra Linga, its highest point. About 266 kinds of bird have been recorded in the park. Seeing any one of them depends on the season and on luck.

## When is a good time to go to Khaptad?

The park office suggests spring (March to May) and autumn (October to November). Paths are muddy in the monsoon, and winter brings snow.

## Sources

- [Himalayan monal, Wikipedia](https://en.wikipedia.org/wiki/Himalayan_monal)
- [Khaptad National Park, Department of National Parks and Wildlife Conservation](https://dnpwc.gov.np/en/conservation-area-detail/77)`;

const roomText = "This is sample text. Replace it with a few sentences about the real room: its size, what the window looks onto, and what guests like about it.";
const packageText = "This is sample text. Replace it with what guests do on each day, who the package suits, and the best months for it.";

const settings: Record<string, string> = {
  hero_title: "Hotel Danfe",
  hero_text: "A hotel in Silgadhi, Doti, in the hills of far-western Nepal.",
  highlights: "In the town of Silgadhi | Silgadhi is in Doti district, in Sudurpashchim Province.\nOn the way to Khaptad | The walk to Khaptad National Park starts from Silgadhi.\nNear Shaileshwari temple | The Shaileshwari temple is in Silgadhi, with special pujas at Dashain.",
  address: "Silgadhi, Doti\nSudurpashchim Province, Nepal",
  phone: "+977 000 000 0000",
  email: "hello@example.com",
  map_query: "Silgadhi, Doti, Nepal",
  check_in_time: "1 pm (sample)",
  check_out_time: "11 am (sample)",
  currency: "NPR",
  timezone: "Asia/Kathmandu",
  about_story: "This is sample text. Tell guests who runs Hotel Danfe, when it opened and what it is like to stay here.",
  about_facilities: "Sample facility, such as hot water\nSample facility, such as parking\nSample facility, such as Wi-Fi",
  nearby: "## Shaileshwari temple\n\nThis temple is in Silgadhi. Its grounds also hold a Shiva lingam and shrines to Chaturbhuj Narayan, Ganesh, Bhairab and Masta. Special pujas are offered during Dashain. [More from the Nepal Tourism Board](https://ntb.gov.np/shaileshwari--doti-)\n\n## Khaptad National Park\n\nKhaptad covers 225 square kilometres of forest and open grassland. From Silgadhi it is a walk of about 6 hours to the park entrance, and another 7 to 8 hours to the park headquarters. The park office suggests March to May and October to November. [More from the park office](https://dnpwc.gov.np/en/conservation-area-detail/77)",
  policy_terms: "This is sample text. Write your booking rules here: how a booking is confirmed, how guests pay, ID needed at check-in, and house rules.",
  policy_cancellation: "This is sample text. Write how many days before arrival a guest can cancel, and what they pay after that.",
  send_confirmation: "yes",
};

export const samples = `
insert into rooms (slug, name, summary, description, beds, features, max_guests, quantity, price, is_sample, position)
select * from (values
  ('standard-room', 'Standard room', 'A simple double room for one or two guests.', ${q(roomText)}, '1 double bed', 'Sample item, such as private bathroom', 2, 4, 2000, true, 1),
  ('twin-room', 'Twin room', 'Two single beds, for friends or colleagues sharing.', ${q(roomText)}, '2 single beds', 'Sample item, such as private bathroom', 2, 3, 2200, true, 2),
  ('family-room', 'Family room', 'More space and beds for up to four guests.', ${q(roomText)}, '1 double bed and 2 single beds', 'Sample item, such as private bathroom', 4, 2, 3500, true, 3)
) as v where not exists (select 1 from settings where key = 'seeded');
insert into packages (slug, name, category, summary, description, duration, price, price_note, inclusions, exclusions, terms, is_featured, is_sample, position)
select * from (values
  ('khaptad-walk', 'Khaptad walk', 'Nature', 'Stay in Silgadhi before and after a walk to Khaptad National Park.', ${q(packageText)}, '4 nights', 12000, 'for each person', ${q("Sample: room and breakfast\nSample: packed lunch")}, ${q("Sample: park entry fee\nSample: guide")}, 'Sample terms.', true, true, 1),
  ('temple-visit', 'Shaileshwari temple visit', 'Pilgrimage', 'A short stay for families visiting the temple in Silgadhi.', ${q(packageText)}, '2 nights', 5000, 'for two people', ${q("Sample: room and breakfast")}, ${q("Sample: offerings and donations")}, 'Sample terms.', true, true, 2),
  ('family-weekend', 'Family weekend', 'Family', 'A family room and meals for two nights.', ${q(packageText)}, '2 nights', 9000, 'for four people', ${q("Sample: family room\nSample: breakfast and dinner")}, ${q("Sample: transport")}, 'Sample terms.', true, true, 3)
) as v where not exists (select 1 from settings where key = 'seeded');
insert into posts (slug, name, category, summary, description, author, published_on, meta_title, meta_description, position)
select 'what-is-a-danfe', 'What is a danfe?', 'Nature', 'The danfe is the Himalayan monal, a pheasant of the high mountains and the national bird of Nepal.', ${q(danfePost)}, 'Hotel Danfe', '2026-12-30',
  'What is a danfe? Nepal''s national bird explained', 'The danfe is the Himalayan monal, Nepal''s national bird. See what it looks like, how high it lives, and when to visit Khaptad from Silgadhi.', 1
where not exists (select 1 from settings where key = 'seeded');
insert into faqs (name, category, description, is_visible, position)
select * from (values
  ('How do I book a room?', 'Booking', 'Send an enquiry with your dates from any room or package page. The hotel replies by phone or email and confirms the room with you.', true, 1),
  ('Do I pay on this website?', 'Booking', 'No. The website only sends your enquiry to the hotel. You agree on payment with the hotel when it replies.', true, 2),
  ('Where is Hotel Danfe?', 'Getting here', 'In Silgadhi, in Doti district, Sudurpashchim Province, Nepal.', true, 3),
  ('What time is check-in?', 'Your stay', 'Write the answer here, then turn on "Show on the website".', false, 4),
  ('Can I cancel?', 'Booking', 'Write the answer here, then turn on "Show on the website".', false, 5),
  ('Are pets allowed?', 'Your stay', 'Write the answer here, then turn on "Show on the website".', false, 6),
  ('Is there parking?', 'Getting here', 'Write the answer here, then turn on "Show on the website".', false, 7)
) as v where not exists (select 1 from settings where key = 'seeded');
${Object.entries(settings).map(([k, v]) => `insert into settings (key, value) select ${q(k)}, ${q(v)} where not exists (select 1 from settings where key = 'seeded') on conflict do nothing;`).join("\n")}
insert into settings (key, value) values ('seeded', 'yes') on conflict do nothing;
`;
