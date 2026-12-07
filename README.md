# LocalSeva — Local Service Booking App

A full-stack local service booking marketplace built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Prisma + SQLite**.

## Service Categories
- **Purohit** (Puja, Griha Pravesh, Havan & Vedic rituals)
- **Sound System** (PA setups, wireless mics, event audio)
- **Catering** (Traditional veg feasts, buffets & live counters)
- **Househelp** (Daily domestic help, cooking & home care)
- **DJ & VJ** (Party DJs, LED VJ visuals & lighting)
- **Plumbing** (Leak repair, fittings & pipe work)
- **Cleaning** (Deep home cleaning & post-event cleanup)
- **Electrician** (Wiring, MCB, inverter & festive lighting)

## Features
- Search, category, city, budget, rating filters, and sorting
- Real-time date & time-slot availability checking (prevents provider double-booking)
- Simulated checkout (`UPI`, `Card`, or `Pay After Service`) with transaction references
- Customer booking management, cancellation with simulated refund, and 1–5 star reviews
- Provider Studio dashboard for managing service listings and incoming bookings
- Cookie-based authentication with `CUSTOMER` and `PROVIDER` roles

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env` from `.env.example`:
   ```bash
   cp .env.example .env
   ```

3. Push the Prisma schema to SQLite and seed sample data:
   ```bash
   npm run db:push
   npm run db:seed
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

## Demo Accounts (Password: `demo1234`)
- **Customer:** `customer@localseva.in`
- **Provider (Purohit):** `provider@localseva.in`
- Additional seeded providers: `sound@localseva.in`, `catering@localseva.in`, `househelp@localseva.in`, `djvj@localseva.in`, `trades@localseva.in`, `cleaning@localseva.in`
