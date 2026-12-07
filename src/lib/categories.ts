export interface CategoryMeta {
  slug: string;
  label: string;
  shortDesc: string;
  accentBg: string;
  accentText: string;
  borderColor: string;
  badgeBg: string;
}

export const SERVICE_CATEGORIES: CategoryMeta[] = [
  {
    slug: "purohit",
    label: "Purohit",
    shortDesc: "Puja, Griha Pravesh, Havan & Vedic rituals",
    accentBg: "bg-amber-50",
    accentText: "text-amber-700",
    borderColor: "border-amber-200",
    badgeBg: "bg-amber-100 text-amber-800",
  },
  {
    slug: "sound-system",
    label: "Sound System",
    shortDesc: "PA systems, mics, line arrays & event audio",
    accentBg: "bg-sky-50",
    accentText: "text-sky-700",
    borderColor: "border-sky-200",
    badgeBg: "bg-sky-100 text-sky-800",
  },
  {
    slug: "catering",
    label: "Catering",
    shortDesc: "Traditional feasts, party buffets & live counters",
    accentBg: "bg-orange-50",
    accentText: "text-orange-700",
    borderColor: "border-orange-200",
    badgeBg: "bg-orange-100 text-orange-800",
  },
  {
    slug: "househelp",
    label: "Househelp",
    shortDesc: "Daily chores, cooking assistance & home care",
    accentBg: "bg-emerald-50",
    accentText: "text-emerald-700",
    borderColor: "border-emerald-200",
    badgeBg: "bg-emerald-100 text-emerald-800",
  },
  {
    slug: "dj-vj",
    label: "DJ & VJ",
    shortDesc: "Party DJs, LED VJ visuals, console & lighting",
    accentBg: "bg-fuchsia-50",
    accentText: "text-fuchsia-700",
    borderColor: "border-fuchsia-200",
    badgeBg: "bg-fuchsia-100 text-fuchsia-800",
  },
  {
    slug: "plumbing",
    label: "Plumbing",
    shortDesc: "Leak fixes, tap fittings, motors & pipe work",
    accentBg: "bg-cyan-50",
    accentText: "text-cyan-700",
    borderColor: "border-cyan-200",
    badgeBg: "bg-cyan-100 text-cyan-800",
  },
  {
    slug: "cleaning",
    label: "Cleaning",
    shortDesc: "Deep home cleaning, sofa/kitchen & post-event",
    accentBg: "bg-teal-50",
    accentText: "text-teal-700",
    borderColor: "border-teal-200",
    badgeBg: "bg-teal-100 text-teal-800",
  },
  {
    slug: "electrician",
    label: "Electrician",
    shortDesc: "Wiring, MCB, inverter setup & festive lighting",
    accentBg: "bg-yellow-50",
    accentText: "text-yellow-700",
    borderColor: "border-yellow-200",
    badgeBg: "bg-yellow-100 text-yellow-800",
  },
];

export const CITIES = [
  "Mumbai",
  "Delhi NCR",
  "Bengaluru",
  "Pune",
  "Hyderabad",
  "Chennai",
  "Jaipur",
  "Ahmedabad",
];

export const DEFAULT_TIME_SLOTS = [
  "07:00",
  "09:00",
  "11:00",
  "13:00",
  "15:00",
  "17:00",
  "19:00",
  "21:00",
];

export function getCategoryMeta(slug: string): CategoryMeta {
  return (
    SERVICE_CATEGORIES.find((c) => c.slug === slug) ?? {
      slug,
      label: slug,
      shortDesc: "Local service",
      accentBg: "bg-slate-50",
      accentText: "text-slate-700",
      borderColor: "border-slate-200",
      badgeBg: "bg-slate-100 text-slate-800",
    }
  );
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDuration(mins: number): string {
  if (mins < 60) return `${mins} mins`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem === 0 ? `${hrs} hr${hrs > 1 ? "s" : ""}` : `${hrs}h ${rem}m`;
}
