# Prescripto — Doctor Appointment Booking Platform

A full-stack **MERN** healthcare appointment booking platform built as a three-app suite: a **Patient Portal** (`frontend/`), a dual **Admin & Doctor Dashboard** (`admin/`), and a hardened **REST API Backend** (`backend/`).

---

## Key Features

### Patient Portal (`frontend/`)
- **Doctor Discovery:** Live search by name/speciality, **Available Only** filter, sort by fee or experience, URL query-param sync, shimmer loading skeletons, and empty states
- **Smart Symptom Finder:** Interactive symptom-to-speciality triage modal recommending matching available doctors with one-click booking
- **Appointment Booking & Receipts:** Browse time slots, book/cancel appointments, pay via **Stripe** or **Razorpay**, and generate printable **PDF Appointment Receipts**
- **Resilience:** Global React ErrorBoundary, custom `404` page, automatic `401` session expiration handling

### Admin & Doctor Panel (`admin/`)
- **Role-Based Route Guards:** Strict Admin vs Doctor routing with automatic role redirects
- **Analytics Dashboards:** Interactive SVG **Status Breakdown Donut Chart** (Completed / Upcoming / Cancelled) and **Bookings & Revenue by Speciality** bar chart, plus KPI cards
- **Appointments Management:** Live search, status filter tabs (`All`, `Upcoming`, `Completed`, `Cancelled`), pagination, and **CSV Export**
- **Doctor Management:** Add doctors with Cloudinary image upload, toggle availability, and update doctor profiles

### Backend API (`backend/`)
- **Atomic Slot Booking:** Uses MongoDB `findOneAndUpdate` to prevent race conditions / double-booked time slots, with automatic slot release on cancellation (patient, doctor, **and** admin)
- **Auth & Security:** Structured JWT tokens with `7d` expiry (`authUser`, `authDoctor`, `authAdmin`), bcrypt hashing, custom security headers, sliding-window rate limiting (`429` + `Retry-After`), request validation (`400`), proper HTTP status codes (`400/401/403/404/409/429/500`), and centralized error handling
- **Lazy Payment Init:** Stripe and Razorpay initialize lazily so missing keys never crash server startup
- **Docs & Health:** OpenAPI 3.0 spec at `/api-docs/openapi.json`, interactive **Swagger UI** at `/api-docs`, and health check at `/api/health`
- **Automated Tests:** Built-in Node test suite (`npm test` inside `backend/`)

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend & Admin** | React 18, Vite 5, Tailwind CSS 3, React Router v6, Axios, React Toastify, custom SVG Analytics |
| **Backend** | Node.js (ESM), Express 4, MongoDB, Mongoose 8, OpenAPI 3.0 |
| **Auth & Security** | JWT (`jsonwebtoken`), bcrypt, validator, security headers, rate limiter |
| **Media & Payments** | Multer, Cloudinary, Stripe, Razorpay |
| **Containers & Tests** | Docker, Docker Compose, Node built-in test runner (`node --test`) |

---

## Local Setup

### Option A — Standard Local Run
1. Clone the repository:
   ```bash
   git clone https://github.com/tilak2276/Prescripto.git
   cd Prescripto
   ```
2. Configure `.env` files in `backend/`, `frontend/`, and `admin/` (never commit real secrets — `.env` is gitignored in all three packages).
3. Start each app in separate terminals:
   ```bash
   cd backend && npm install && npm run server
   cd frontend && npm install && npm run dev
   cd admin && npm install && npm run dev
   ```
4. Visit `/api-docs` on `http://localhost:4000/api-docs` for Swagger API docs, and `/api/health` for health checks.

### Option B — Docker Compose
```bash
docker compose up --build
```
- Backend API: `http://localhost:4000`
- Patient Portal: `http://localhost:5173`
- Admin & Doctor Panel: `http://localhost:5174`

### Running Tests
```bash
cd backend
npm test
```

---

## Environment Variables

### `backend/.env`
```env
PORT=4000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
CURRENCY=INR
CLOUDINARY_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_SECRET_KEY=your_cloudinary_secret_key
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
STRIPE_SECRET_KEY=your_stripe_secret_key
```

### `frontend/.env`
```env
VITE_BACKEND_URL=http://localhost:4000
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

### `admin/.env`
```env
VITE_BACKEND_URL=http://localhost:4000
```

---

## Author

**Balyam Tilak** — [GitHub](https://github.com/tilak2276) · [LinkedIn](https://www.linkedin.com/in/tilakbalyam/)