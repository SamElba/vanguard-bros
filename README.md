# Vanguard Bros: lawn care website

A full-stack website for **Vanguard Bros**, a two-person lawn care business I co-founded in London, Ontario.
Customers can request quotes with photos and leave reviews. The two of us run the business from a private admin dashboard: requests, scheduling, a before/after gallery, reports and team access.

**Live site:** https://vanguard-bros.vercel.app

![Homepage](docs/screenshots/home.jpg)

## Features

**For customers**
- Responsive homepage: services, how it works, featured before/after projects, reviews, about us, FAQ
- Free-quote form with photo uploads (up to 5), phone/email validation and spam protection (honeypot + timing check)
- Gallery of past jobs with before/after sliders
- Private one-time review links, sent to customers after a finished job
- A sticky call/quote bar on phones

**For the business (admin dashboard)**
- Email login, with two roles (owner / staff) and access that can be revoked instantly
- Quote request inbox with status tracking (new → contacted → quoted → closed), filters, and one-tap call, text or map buttons
- Staff-only job details: estimate, date, start time, assigned person, final price, private notes
- Schedule view grouped by day, with overdue and "needs a date" lists, a "Mine" filter and Google Calendar links
- Closing a job records revenue, labour and material costs, which feed a profit report by month and service
- Gallery manager: upload before/after photos, feature them on the homepage, hide or delete them
- Review moderation: nothing appears publicly until it's approved
- Team page (owners only): add, promote or revoke admins
- Email alert for every new quote request and review

**SEO**
- Sitemap, robots.txt, Open Graph share previews and LocalBusiness structured data

| Quote form | Phone | FAQ |
|---|---|---|
| ![Quote form](docs/screenshots/quote.jpg) | ![Phone view](docs/screenshots/phone.jpg) | ![FAQ](docs/screenshots/faq.jpg) |

## Tech stack

| | |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Server Components, Server Actions), React 19, TypeScript |
| Styling | Tailwind CSS v4 |
| Database & auth | [Supabase](https://supabase.com): PostgreSQL, Auth, Storage |
| Email | [Resend](https://resend.com) |
| Hosting | [Vercel](https://vercel.com), deployed automatically on every push to `main` |

## How it's secured

- **Row-level security (RLS) on every table.** Visitors can only *insert* quote requests and read published gallery projects and approved reviews. Everything else requires an active admin, checked inside the database by an `is_admin()` function.
- **Staff-only data is kept in its own table** (`quote_details`). Visitors can write to `quote_requests`, so nothing sensitive is stored there.
- **Quote photos live in a private storage bucket.** Admins see them through signed links that expire after 1 hour.
- **Review links are random tokens that work once.** Submitting goes through a `security definer` function. Column-level grants stop visitors from ever reading the tokens.
- **Every server action re-checks who's logged in and validates its input.** Hiding a button is never treated as security.
- **Secrets** (the Resend key) live only in environment variables, never in the code.

## Project structure

```
app/
  page.tsx                 homepage
  quote/                   quote form + server action
  gallery/                 public gallery
  review/[token]/          customer review page
  login/                   admin login
  admin/                   dashboard: requests, schedule, gallery, reviews, reports, team
components/                shared UI (header, footer, cards, before/after slider, ...)
lib/
  site.ts                  business details, services, logo: one place to edit
  supabase*.ts             database clients (public, server, browser)
  auth.ts                  requireAdmin() / requireOwner()
supabase/                  SQL scripts for tables, policies and functions
proxy.ts                   keeps admin logins fresh, protects /admin
```

## Running it locally

```bash
npm install
cp .env.example .env.local   # then fill in your own values
npm run dev                  # http://localhost:3000
```

Environment variables:

| Name | What it is |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key (safe to be public: RLS protects the data) |
| `RESEND_API_KEY` | Resend API key (secret) |
| `NOTIFY_EMAIL` | where new-request alerts go |
| `SITE_URL` | optional: your domain, used for SEO and links |

Run the scripts in `supabase/` in the Supabase SQL Editor to create the tables and policies.

## Roadmap

- Recurring weekly visits
- A route planner for the day's jobs
- Online payments
- Booking confirmation emails to customers
