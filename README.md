# Bright Smile Dental — Clinic Website with AI Receptionist

A full-stack, bilingual (English / Arabic) website for a dental clinic: patients can learn about the clinic, chat with an AI receptionist, book an appointment, pay a deposit online and manage their bookings, while staff run everything from an admin dashboard.

**Live demo:** https://dentalclinic.abdallahyoussef.com
*(Demo build for a sample clinic. Clinic details are illustrative.)*

---

## Features

### For patients
- **AI receptionist chat** — answers questions about services, hours and location using the clinic's own knowledge base (retrieval-augmented generation), checks whether a date is open, and can book an appointment for a signed-in patient directly from the conversation.
- **Online booking** — choose a service, dentist, date and time slot. Double-booking is prevented at the database level.
- **Deposits with Stripe Checkout** — a slot is reserved first, then confirmed as paid only by the Stripe webhook, never by the browser redirect.
- **Patient accounts** — register / sign in with email and password or Google, forgot / reset password, and a dashboard listing upcoming appointments.
- **Email notifications** — booking confirmations and a day-before reminder (sent once per appointment by a scheduled job).
- **English and Arabic** — full right-to-left Arabic version with a language switcher.

### For clinic staff (`/admin`)
- Manage **appointments** (edit, delete, deposit status), **dentists**, **services** (with English and Arabic copy), and **patients**.
- **Leads** captured by the chatbot from visitors who showed interest but didn't book, with a follow-up status.
- **Knowledge base editor** — add or edit the FAQ/policy entries the AI receptionist answers from; embeddings are generated automatically.

---

## How the AI receptionist works

1. **Retrieval:** every knowledge entry is stored with an OpenAI embedding (`text-embedding-3-small`). For each question, the most similar entries are retrieved by cosine similarity and given to the model as context.
2. **Tool calling:** the model can call strictly-typed tools instead of guessing:
   - `check_date` — returns the weekday and open/closed status for a date (date arithmetic is never left to the model).
   - `book_appointment` — creates a booking; its schema only allows services, dentists and time slots that actually exist, and it is only offered to signed-in patients.
   - `capture_lead` — saves a visitor's contact details for staff follow-up.
3. **Guardrails:** requests are rate-limited, and bookings made through chat go through the same validation and database constraints as the booking form.

---

## Tech stack

| Area | Technology |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Database | PostgreSQL with Prisma ORM |
| Auth | Auth.js (NextAuth v5) for patients, including Google sign-in; separate staff login |
| AI | OpenAI API (chat + embeddings), RAG, function calling |
| Payments | Stripe Checkout + webhooks |
| Email | Resend |
| i18n | next-intl (English / Arabic, RTL) |
| Testing | Vitest (unit) and Playwright (end-to-end) |
| Hosting | Vercel (with a Vercel Cron job for reminders) |

---

## Project structure

```
src/
  app/
    [locale]/(site)/   Public pages: home, booking, login/register, patient dashboard
    admin/             Staff dashboard: appointments, dentists, services, knowledge base
    api/
      chat/            AI receptionist endpoint
      appointments/    Booking
      stripe/          Checkout session + webhook
      patient/         Patient auth (register, login, password reset)
      admin/           Staff CRUD endpoints
      cron/reminders/  Day-before reminder emails
  components/          UI components (chat widget, booking form, admin tables...)
  lib/                 Business logic: appointments, RAG, tools, payments, email, validation
  i18n/                Locale routing
messages/              English and Arabic UI strings
prisma/                Schema, migrations, seed data, admin bootstrap script
tests/e2e/             Playwright tests (booking, patient auth, admin auth, locales)
```

---

## Running locally

**Requirements:** Node.js 20+, Docker (for PostgreSQL), an OpenAI API key.

```bash
# 1. Install dependencies
npm install

# 2. Start PostgreSQL (exposed on port 5433)
docker compose up -d

# 3. Configure environment variables
cp .env.example .env
#    then fill in the values (see the table below)

# 4. Create the database schema and seed sample data
npx prisma migrate deploy
npx tsx prisma/seed.ts

# 5. Create the first staff account (uses ADMIN_EMAIL / ADMIN_PASSWORD)
npx tsx prisma/create-admin.ts

# 6. Start the app
npm run dev
```

Open http://localhost:3000. The staff dashboard is at http://localhost:3000/admin.

### Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `OPENAI_API_KEY` | AI receptionist (chat + embeddings) |
| `AUTH_SECRET` | Signs patient sessions |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in for patients |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used once to create the first staff account |
| `RESEND_API_KEY` | Confirmation and reminder emails |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Deposit payments and payment confirmation |
| `CRON_SECRET` | Protects the reminder cron endpoint |

---

## Testing

```bash
npm test           # unit tests (Vitest)
npm run test:e2e   # end-to-end tests (Playwright)
```

---

## Rebranding for another clinic

Clinic name, hours, contact details and copy live in `src/lib/clinic-data.ts` and `messages/*.json`. Dentists, services and the AI knowledge base are managed from the admin dashboard, so a new clinic can be set up without code changes to those.

---

## Author

Built by **Abdallah Khaled** — Computer Engineer (German University in Cairo), data and backend engineer.
