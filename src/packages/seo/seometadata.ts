import { SeoMetadata } from "./seo.types";

// Keep these defaults in step with the static tags in src/index.html
export const SITE_URL = "https://juzt.dance/";
export const DEFAULT_IMAGE = "dance.png";

export const defaultSeo: SeoMetadata = {
  title: "Juzt.Dance - Dance Events, Classes & Parties",
  description:
    "Discover dance events and parties, book classes and earn rewards with our partners, all in one place on Juzt.Dance.",
};

const page = (name: string, description: string): SeoMetadata => ({
  title: `${name} | Juzt.Dance`,
  description,
});

const events = page(
  "Dance Events & Parties",
  "Browse upcoming dance events and parties and book your tickets on Juzt.Dance."
);
const myEvents = page("My Events", "Create and manage your dance events on Juzt.Dance.");
const partner = page(
  "Dance Partners",
  "Partner with Juzt.Dance to promote your dance events and classes and reward loyal dancers."
);
const login = page("Log In", "Log in to Juzt.Dance to book dance events and classes.");
const register = page(
  "Sign Up",
  "Create a free Juzt.Dance account to discover dance events, book classes and earn rewards."
);
const loyalty = page(
  "Loyalty Rewards",
  "Join loyalty programs from Juzt.Dance partners and earn rewards and discounts when you dance."
);
const orders = page("My Orders", "View your Juzt.Dance orders and payments.");

/** Keyed by hash route, without the leading "#". */
const routeSeo: Record<string, SeoMetadata> = {
  "": defaultSeo,
  home: defaultSeo,
  landing: defaultSeo,
  search: page(
    "Find Dance Events & Classes",
    "Search for dance classes, events and parties near you on Juzt.Dance."
  ),
  events,
  "events/myevents": myEvents,
  myevents: myEvents,
  classes: page("Dance Classes", "Find and book dance classes on Juzt.Dance."),
  calendar: page("My Classes", "Your booked dance classes on Juzt.Dance."),
  mycalendar: page("My Dance Calendar", "Keep track of your dance events and classes on Juzt.Dance."),
  news: page(
    "Dance News",
    "The latest dance news and announcements from Juzt.Dance partners and vendors."
  ),
  map: page("Dance Events Map", "See dance events and venues near you on the Juzt.Dance map."),
  partners: page(
    "Find Dance Partners",
    "Meet the instructors, organisers and vendors on Juzt.Dance."
  ),
  partner,
  tickets: page(
    "My Dance Tickets",
    "Your Juzt.Dance tickets. Use your mobile phone as your ticket at dance events."
  ),
  loyalty,
  loyaltycarousel: loyalty,
  userloyalty: loyalty,
  qrcode: page("Invite Friends", "Share your Juzt.Dance QR code and invite friends to dance."),
  profile: page("My Profile", "Manage your Juzt.Dance profile and preferences."),
  orders,
  payorder: orders,
  placeorder: orders,
  finances: page("Finances", "Manage your Juzt.Dance finances."),
  locations: page("My Locations", "Manage your dance venues and locations on Juzt.Dance."),
  store: page("Dance Store", "Shop for dance merchandise on Juzt.Dance."),
  login,
  magic: login,
  reset: page("Change Password", "Change your Juzt.Dance password."),
  register,
  referral: register,
};

/** Exact route first, then the first segment (e.g. "news/12" uses "news"). */
export const getRouteSeo = (hash: string): SeoMetadata => {
  const path = hash.replace(/^#/, "").split("?")[0].replace(/\/+$/, "");
  return routeSeo[path] ?? routeSeo[path.split("/")[0]] ?? defaultSeo;
};
