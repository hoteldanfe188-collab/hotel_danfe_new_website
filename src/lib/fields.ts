// Describes every form in the admin panel. Both the forms and the checks on the server read this file,
// so adding a field here (and a column in schema.ts) is all it takes to make something new editable.
export type FieldDef = {
  name: string; label: string; hint?: string; required?: boolean; max?: number; min?: number;
  type: "text" | "long" | "rich" | "lines" | "number" | "price" | "date" | "check" | "email" | "url" | "currency" | "zone";
  suggest?: string[];
};
export const photoCategories = ["Rooms", "Dining", "Views", "Events"];

const seo: FieldDef[] = [
  { name: "slug", label: "Web address", type: "text", max: 80, hint: "The last part of the page address. Leave empty to make it from the name" },
  { name: "meta_title", label: "Meta title", type: "text", max: 120, hint: "The blue line in Google. Aim for 30 to 60 characters. Leave empty to use the name" },
  { name: "meta_description", label: "Meta description", type: "long", max: 320, hint: "The text under it in Google. Aim for 70 to 160 characters. Leave empty to use the summary" },
];
const shown: FieldDef = { name: "is_visible", label: "Show on the website", type: "check" };
const position: FieldDef = { name: "position", label: "Place in the list", type: "number", min: 0, max: 9999, hint: "1 comes first" };

export type ContentType = "rooms" | "packages" | "posts" | "faqs" | "reviews";
export const contentTypes: Record<ContentType, {
  title: string; one: string; path?: string; place?: string; empty: string; fields: FieldDef[]; side: FieldDef[]; seo: FieldDef[];
}> = {
  rooms: {
    title: "Rooms", one: "room type", path: "/rooms", place: "room", empty: "No room types yet.",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, max: 80 },
      { name: "summary", label: "One-line summary", type: "text", max: 200, hint: "Shown in the list of rooms" },
      { name: "description", label: "Description", type: "rich", max: 20000 },
      { name: "beds", label: "Beds", type: "text", max: 120, hint: "Such as: 1 double bed" },
      { name: "features", label: "Amenities", type: "lines", max: 4000, hint: "One on each line" },
    ],
    side: [
      { name: "price", label: "Starting price for one night", type: "price", hint: "Leave empty to show “Price on request”" },
      { name: "max_guests", label: "Most guests in one room", type: "number", required: true, min: 1, max: 30 },
      { name: "quantity", label: "How many of these rooms", type: "number", required: true, min: 1, max: 500 },
      position, shown,
    ],
    seo,
  },
  packages: {
    title: "Packages", one: "package", path: "/packages", place: "package", empty: "No packages yet.",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, max: 100 },
      { name: "summary", label: "One-line summary", type: "text", max: 200, hint: "Shown on the package card" },
      { name: "description", label: "Description", type: "rich", max: 20000 },
      { name: "inclusions", label: "What is included", type: "lines", max: 4000, hint: "One on each line" },
      { name: "exclusions", label: "What is not included", type: "lines", max: 4000, hint: "One on each line" },
      { name: "terms", label: "Terms", type: "long", max: 6000 },
    ],
    side: [
      { name: "category", label: "Category", type: "text", max: 40, hint: "Guests filter by this", suggest: ["Nature", "Pilgrimage", "Family"] },
      { name: "duration", label: "Duration", type: "text", max: 60, hint: "Such as: 3 nights" },
      { name: "price", label: "Price", type: "price", hint: "Leave empty to show “Price on request”" },
      { name: "price_note", label: "What the price covers", type: "text", max: 60, hint: "Such as: for two people" },
      position, { name: "is_featured", label: "Feature on the landing page", type: "check" }, shown,
    ],
    seo,
  },
  posts: {
    title: "Blogs", one: "blog post", path: "/blog", place: "post", empty: "No blog posts yet.",
    fields: [
      { name: "name", label: "Title", type: "text", required: true, max: 140 },
      { name: "summary", label: "Short answer or summary", type: "long", max: 300, hint: "Shown first on the page. Say the main point in one or two sentences" },
      { name: "description", label: "Post", type: "rich", max: 60000 },
    ],
    side: [
      { name: "category", label: "Category", type: "text", max: 40, suggest: ["Nature", "Travel tips", "Hotel news"] },
      { name: "author", label: "Written by", type: "text", max: 80 },
      { name: "published_on", label: "Date", type: "date", hint: "A future date keeps the post hidden until that day" },
      shown,
    ],
    seo,
  },
  faqs: {
    title: "FAQs", one: "question", empty: "No questions yet.",
    fields: [
      { name: "name", label: "Question", type: "text", required: true, max: 200 },
      { name: "description", label: "Answer", type: "long", required: true, max: 3000, hint: "Start with the answer itself, then add details" },
    ],
    side: [{ name: "category", label: "Group", type: "text", max: 40, suggest: ["Booking", "Your stay", "Getting here"] }, position, shown],
    seo: [],
  },
  reviews: {
    title: "Reviews", one: "review", empty: "No reviews yet. The landing page shows this section once there is one.",
    fields: [
      { name: "name", label: "Guest’s name", type: "text", required: true, max: 80 },
      { name: "description", label: "What they said", type: "long", required: true, max: 1500, hint: "Only add words a real guest wrote, with their permission" },
    ],
    side: [{ name: "source", label: "Where they wrote it", type: "text", max: 80, hint: "Such as: Google, March 2027" }, position, shown],
    seo: [],
  },
};

export type SettingGroup = { id: string; title: string; about: string; fields: FieldDef[]; photos?: { place: string; label: string }[] };
export const settingGroups: SettingGroup[] = [
  { id: "landing", title: "Landing page", about: "The first page guests see.", photos: [{ place: "page:home", label: "Photo beside the highlights" }], fields: [
    { name: "hero_title", label: "Headline", type: "text", required: true, max: 80 },
    { name: "hero_text", label: "Text under the headline", type: "long", max: 240 },
    { name: "highlights", label: "Highlights", type: "lines", max: 2000, hint: "One on each line: title | short text" },
  ] },
  { id: "contact", title: "Contact and map", about: "Shown on the Contact page, in the footer and to search engines.", fields: [
    { name: "phone", label: "Phone", type: "text", max: 40 },
    { name: "email", label: "Email", type: "email", max: 200 },
    { name: "whatsapp", label: "WhatsApp number", type: "text", max: 40, hint: "With the country code. A WhatsApp button appears once this is filled in" },
    { name: "address", label: "Address", type: "long", max: 400 },
    { name: "map_query", label: "Place to show on the map", type: "text", max: 200, hint: "An address or coordinates, such as 29.267, 80.933" },
    { name: "google_business", label: "Google Business Profile link", type: "url", max: 500 },
    { name: "directions", label: "How to get here", type: "rich", max: 6000 },
    { name: "facebook", label: "Facebook link", type: "url", max: 300 },
    { name: "instagram", label: "Instagram link", type: "url", max: 300 },
    { name: "tiktok", label: "TikTok link", type: "url", max: 300 },
  ] },
  { id: "about", title: "About page", about: "The hotel’s story, facilities and team.", photos: [{ place: "page:about", label: "Photos on the About page" }], fields: [
    { name: "about_story", label: "Story", type: "rich", max: 20000 },
    { name: "about_facilities", label: "Facilities", type: "lines", max: 4000, hint: "One on each line" },
    { name: "about_team", label: "Team", type: "lines", max: 4000, hint: "One person on each line: name | what they do" },
  ] },
  { id: "experiences", title: "Dining, events, nearby", about: "Each part appears once it has text.", photos: [{ place: "page:dining", label: "Dining photos" }, { place: "page:events", label: "Event photos" }], fields: [
    { name: "dining", label: "Restaurant and menu", type: "rich", max: 20000 },
    { name: "events", label: "Halls and events", type: "rich", max: 20000 },
    { name: "nearby", label: "Nearby attractions", type: "rich", max: 20000 },
  ] },
  { id: "rules", title: "Rules and policies", about: "Check with a lawyer before you publish legal text.", fields: [
    { name: "check_in_time", label: "Check-in time", type: "text", max: 80 },
    { name: "check_out_time", label: "Check-out time", type: "text", max: 80 },
    { name: "currency", label: "Currency", type: "currency" },
    { name: "timezone", label: "Time zone", type: "zone" },
    { name: "policy_privacy", label: "Extra privacy text", type: "rich", max: 30000, hint: "Added after the standard text about what this website stores" },
    { name: "policy_terms", label: "Terms", type: "rich", max: 30000 },
    { name: "policy_cancellation", label: "Cancellation policy", type: "rich", max: 30000 },
  ] },
  { id: "brand", title: "Favicon and logo", about: "The favicon is the small picture in the browser tab. Use a square picture.", photos: [{ place: "brand:favicon", label: "Favicon" }, { place: "brand:logo", label: "Logo" }, { place: "brand:share", label: "Picture shown when someone shares a link" }], fields: [] },
  { id: "alerts", title: "Email alerts", about: "Who hears about a new query.", fields: [
    { name: "alert_to", label: "Send alerts to", type: "text", max: 400, hint: "One or more email addresses with commas between them" },
    { name: "send_confirmation", label: "Send guests an automatic confirmation email", type: "check" },
  ] },
];
export const settingFields = settingGroups.flatMap((g) => g.fields);

/** Pages whose search title and description are edited on the SEO page. */
export const sitePages: Record<string, { name: string; title: string; description: string }> = {
  "/": { name: "Landing", title: "Hotel Danfe in Silgadhi, Doti, Nepal", description: "Hotel Danfe is a hotel in Silgadhi, Doti, in far-western Nepal. See rooms and packages, and send an enquiry for your dates." },
  "/rooms": { name: "Rooms", title: "Rooms at Hotel Danfe, Silgadhi", description: "Compare room types at Hotel Danfe in Silgadhi, Doti: beds, number of guests, amenities and starting prices." },
  "/packages": { name: "Packages", title: "Stay packages in Silgadhi, Doti", description: "Packages at Hotel Danfe in Silgadhi, with duration, price, and what is and isn’t included." },
  "/gallery": { name: "Gallery", title: "Photos of Hotel Danfe", description: "Photos of Hotel Danfe in Silgadhi, Doti: rooms, dining, views and events." },
  "/blog": { name: "Blog", title: "Blog: Silgadhi, Doti and Khaptad", description: "Guides and news from Hotel Danfe about Silgadhi, Doti district and Khaptad National Park." },
  "/about": { name: "About", title: "About Hotel Danfe", description: "The story, facilities and team of Hotel Danfe in Silgadhi, Doti, Nepal." },
  "/experiences": { name: "Dining, events, nearby", title: "Dining, events and places near Silgadhi", description: "Food and events at Hotel Danfe, and places to visit nearby such as Shaileshwari temple and Khaptad National Park." },
  "/contact": { name: "Contact", title: "Contact Hotel Danfe, Silgadhi", description: "Send an enquiry to Hotel Danfe, or find its phone number, email address, map and directions." },
  "/faqs": { name: "FAQs", title: "Questions about staying at Hotel Danfe", description: "Answers about booking, payment, check-in and getting to Hotel Danfe in Silgadhi, Doti." },
  "/privacy": { name: "Privacy", title: "Privacy", description: "What the Hotel Danfe website stores about you, and why." },
  "/terms": { name: "Terms", title: "Booking terms", description: "The booking terms of Hotel Danfe in Silgadhi, Doti." },
  "/cancellation": { name: "Cancellation", title: "Cancellation policy", description: "How to cancel a booking at Hotel Danfe, and what it costs." },
};
