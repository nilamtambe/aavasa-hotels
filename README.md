# AAVASA Hotels — Indian Luxury Hotel Booking & Management Platform

**India, Beautifully Stayed.**

AAVASA Hotels is a Next.js App Router hospitality platform designed for Indian stays — spanning heritage palaces in Rajasthan, coastal resorts in Goa, misty tea estates in Kerala, Himalayan hill retreats, and business hotels in Pune and Delhi — paired with an integrated Admin Management Portal.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **UI & Styling:** Tailwind CSS v4, Lucide React, Motion (`motion/react`)
- **Locale & Formatting:** Indian Rupees (`INR / ₹` with `en-IN` grouping), `DD/MM/YYYY` dates, `+91` phone formatting, `Asia/Kolkata` (IST), and Indian City / State / PIN code fields
- **Persistence (Demo):** Local browser `localStorage` repository (`/lib/storage/store.ts`) with live cross-tab and in-app synchronization between the Customer site and Admin panel.

## Routes Implemented

### Customer Website
- `/` — Homepage with luxury palace hero, Indian destination search widget, handpicked hotels, popular destinations, seasonal offers, guest testimonials, and newsletter
- `/hotels` — Search & multi-filter hotel catalog (INR price slider, star rating, property type, facilities, sorting)
- `/hotels/[slug]` — Hotel detail gallery, amenities, available room suites, and guest review submission
- `/booking` — Date validation, room/guest configuration, Indian contact/address fields (`+91` & PIN code), simulated payment selection (`UPI`, `Credit/Debit Card`, `Net Banking` — demo only), GST/taxes calculation, and booking confirmation reference (`AV-YYYY-XXXXX`)
- `/my-bookings` — Guest reservation lookup, status filter, booking details modal, and cancellation flow
- `/login` & `/register` — Demo customer authentication and registration
- `/about` & `/contact` — Brand philosophy, core hospitality values, and Pune Corporate Office contact desk

### Admin Management Portal
- `/admin/login` — Demonstration admin sign-in
- `/admin` — Executive overview with demo KPIs, monthly revenue chart in INR, booking status overview, and popular properties
- `/admin/hotels` & `/admin/hotels/new` — Full hotel CRUD (create, edit, toggle active/inactive, delete with confirmation)
- `/admin/rooms` — Room inventory CRUD synced to hotel starting rates and booking availability
- `/admin/bookings` — Search, filter, inspect, confirm, cancel, and update reservation statuses
- `/admin/customers` — Guest directory with live booking counts and lifetime spend in INR
- `/admin/reviews` — Approve or hide customer reviews
- `/admin/settings` — Platform brand, contact, currency, tax rate configuration, and demo data reset

## Corporate Office (Demo)

- **AAVASA Hotels – Corporate Office**
- Office 402, Demo Business Plaza, Baner Road, Baner, Pune, Maharashtra – 411045, India.
- Email: `hello@aavasa.example`
- Phone: `+91 00000 00000`

## Demonstration Credentials

> **Notice:** Authentication, payments, and persistence in this release use client-side `localStorage` strictly for demonstration and evaluation purposes. Replace `/lib/storage/store.ts` with a server database, payment gateway, and encrypted auth provider before production deployment.

- **Admin Portal (`/admin/login`):**
  - Email: `admin@aavasa.example`
  - Password: `Admin@123`
- **Customer Portal (`/login`):**
  - Email: `aarav.deshmukh@aavasa.example`
  - Password: `Guest@123`

## Running Locally

```bash
# Install dependencies
npm install

# Run the development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```
