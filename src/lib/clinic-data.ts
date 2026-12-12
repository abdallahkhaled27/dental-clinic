// Static content for the clinic website.
// This is a stand-in for real data until Feature 3 (Database integration),
// when this will move into the database and be fetched via queries instead.
// (Services themselves have since moved into the database — see
// services.ts and the Service model in schema.prisma — because unlike
// this file's remaining content, they're something staff actually add to
// and edit from /admin, not fixed facts about the clinic itself.)

export const clinicInfo = {
  name: "Bright Smile Dental",
  tagline: "Modern dental care for the whole family",
  phone: "+20 155 555 2764",
  // Shown to visitors (contact section, structured data, chatbot). This is
  // a demo build, so it's a placeholder on the reserved .example domain
  // rather than a real inbox a patient might actually write to.
  email: "hello@brightsmile-dental.example",
  // Where staff notifications (new bookings, new chatbot leads) are sent —
  // see email.ts. Kept separate from the public address above so the demo
  // can show a placeholder while the owner still receives real alerts.
  notificationEmail: "abdallah.khaled2003@gmail.com",
  address: "Rehab City, New Cairo",
  // Digits only, country code first, no "+" or spaces — the format
  // wa.me links require.
  whatsapp: "201555552764",
};

// The one place the production domain is written down — metadataBase,
// the sitemap, robots.txt, and the JSON-LD structured data all read this
// instead of repeating the literal string, so there's exactly one spot to
// update if the domain ever changes.
export const siteUrl = "https://dentalclinic.abdallahyoussef.com";

// A fixed booking deposit, not the service's full price — this app has
// no per-service pricing to charge against (see the Service model's own
// comment on why prices were deliberately never added), and a flat
// deposit is what actually stops a no-show, which is the point: staff
// still handle the real service cost at the visit, same as before Stripe
// existed in this app at all. Stored in whole EGP; Stripe's own amount
// field wants the smallest currency unit (piastres, 100 to the pound),
// so callers multiply by 100 — see stripe.ts.
export const depositAmountEgp = 200;

// Matches the cancellation-policy knowledge base entry staff see in the
// chatbot's FAQ ("at least 24 hours' notice"): a deposit is only refunded
// on cancellation if there's still at least this much notice before the
// appointment. Cancel with less notice (or after the appointment's own
// time, i.e. a no-show) and the deposit is kept — otherwise it never
// actually deters a last-minute no-show, which is the entire reason it
// exists (see the comment on depositAmountEgp).
export const cancellationNoticeHours = 24;

export const hours: { day: string; time: string }[] = [
  { day: "Sunday – Thursday", time: "9:00 AM – 5:00 PM" },
  { day: "Friday", time: "Closed" },
  { day: "Saturday", time: "Closed" },
];

// The structured half of `hours` above — used by validateAppointment to
// actually reject bookings on a closed day, not just display text a
// patient (or the AI) could still book straight through. Kept in sync
// with `hours` by hand: 0 = Sunday, ..., 6 = Saturday (JS Date#getUTCDay()).
export const closedWeekdays = [5, 6]; // Friday, Saturday

// "Today", anchored to the clinic's own timezone — not the visitor's
// device, and not the server's. A patient's browser (or Vercel's own
// server clock) can be in any timezone; `new Date().toISOString()` gives
// UTC, which drifts a day off from Cairo's actual calendar date for
// several hours around midnight UTC (Cairo is UTC+2/+3). Since this is a
// real clinic in one real place, every visitor should see the same
// "today" — the clinic's — regardless of where they're browsing from.
// "en-CA" is a locale quirk: it's the one built-in Intl locale that
// formats as YYYY-MM-DD, matching the date strings used everywhere else
// in this app.
export function getClinicToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date());
}

// Tomorrow, by the same clinic-timezone rule as getClinicToday — used by
// the reminders cron job to find "appointments happening tomorrow" without
// drifting a day off near midnight UTC. Anchored at noon UTC before adding
// a day so the add can never cross a calendar boundary in the wrong
// direction (see validateAppointmentDate in appointments.ts for the same
// noon-anchor trick).
export function getClinicTomorrow(): string {
  const anchored = new Date(`${getClinicToday()}T12:00:00Z`);
  anchored.setUTCDate(anchored.getUTCDate() + 1);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(anchored);
}

// Weekday + open/closed for an arbitrary YYYY-MM-DD date, in the clinic's
// timezone — the same noon-UTC-anchor trick as getClinicTomorrow, so the
// result can't drift a day off near midnight UTC. Exists so the chatbot can
// look up *any* date a patient names (not just today/tomorrow) without
// doing the weekday arithmetic itself — see the comment on
// buildInstructions in the chat route for why that arithmetic can't be
// trusted to a small model. Returns null for a malformed or unparseable date.
export function getWeekdayInfo(date: string): { weekday: string; isOpen: boolean } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const anchor = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(anchor.getTime())) return null;
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Cairo",
    weekday: "long",
  }).format(anchor);
  return { weekday, isOpen: !closedWeekdays.includes(anchor.getUTCDay()) };
}

// The current time of day in the clinic's timezone, as minutes since
// midnight — used to reject booking a same-day slot that's already
// passed (see timeSlotToMinutes/validateAppointmentDate in
// appointments.ts). Same Intl + explicit "Africa/Cairo" pattern as
// getClinicToday: correct regardless of the browser's or server's own
// clock timezone, since only the *instant* (new Date()) needs to be
// accurate, not the environment's zone.
export function getClinicNowMinutes(): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Cairo",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return hour * 60 + minute;
}
