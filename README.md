# Prescripto — Doctor Appointment Booking Platform

A full-stack **MERN** healthcare appointment booking platform built as a three-app suite: a **Patient Portal** (`frontend/`), a dual **Admin & Doctor Dashboard** (`admin/`), and a **REST API Backend** (`backend/`).

---

## Features

### Patient Portal (`frontend/`)
- Browse doctors by speciality (General Physician, Gynecologist, Dermatologist, Pediatrician, Neurologist, Gastroenterologist)
- View doctor details and related doctors
- Book and cancel appointment time slots
- Manage personal profile and profile photo upload
- Online payments and verification via **Stripe** and **Razorpay**

### Admin & Doctor Panel (`admin/`)
- **Admin Dashboard:** Add new doctors with image upload, view all doctors, toggle doctor availability, inspect all appointments, and cancel bookings
- **Doctor Dashboard:** View personal appointment queue, mark appointments completed or cancelled, track earnings, toggle availability, and update profile

### Backend API (`backend/`)
- Role-based **JWT authentication** (`authUser`, `authDoctor`, `authAdmin`)
- Password hashing with **bcrypt** and input validation with **validator**
- Image upload handling via **Multer** + **Cloudinary**
- Payment order creation and verification with **Stripe** and **Razorpay**

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend & Admin** | React 18, Vite 5, Tailwind CSS 3, React Router v6, Axios, React Toastify |
| **Backend** | Node.js (ESM), Express 4, MongoDB, Mongoose 8 |
| **Auth & Security** | JWT (`jsonwebtoken`), bcrypt, validator, CORS |
| **Media & Payments** | Multer, Cloudinary, Stripe, Razorpay |
| **Deployment Config** | Vercel (`vercel.json` in `frontend/` and `admin/`) |

---

## Project Structure

```text
Prescripto/
├── frontend/          # Patient-facing React + Vite web app
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/     # Home, Doctors, Appointment, MyAppointments, MyProfile, Verify, Login, About, Contact
│   └── package.json
├── admin/             # Admin & Doctor React + Vite dashboard
│   ├── src/
│   │   ├── components/
│   │   ├── context/   # AdminContext, DoctorContext, AppContext
│   │   └── pages/     # Admin/* and Doctor/* views + Login
│   └── package.json
└── backend/           # Express + MongoDB REST API
    ├── config/        # mongodb.js, cloudinary.js
    ├── controllers/   # userController, doctorController, adminController
    ├── middleware/    # authUser, authDoctor, authAdmin, multer
    ├── models/        # userModel, doctorModel, appointmentModel
    ├── routes/        # userRoute, doctorRoute, adminRoute
    ├── server.js
    └── package.json
```

---

## API Endpoints

Base URL: `http://localhost:4000` (default)

### User (`/api/user`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/register` | Public | Register a new patient account |
| `POST` | `/login` | Public | Log in as a patient |
| `GET` | `/get-profile` | User | Fetch logged-in user's profile |
| `POST` | `/update-profile` | User | Update profile (supports `image` upload) |
| `POST` | `/book-appointment` | User | Book an appointment slot |
| `GET` | `/appointments` | User | List patient's appointments |
| `POST` | `/cancel-appointment` | User | Cancel an appointment |
| `POST` | `/payment-razorpay` | User | Create a Razorpay payment order |
| `POST` | `/verifyRazorpay` | User | Verify a Razorpay payment |
| `POST` | `/payment-stripe` | User | Create a Stripe checkout session |
| `POST` | `/verifyStripe` | User | Verify a Stripe payment |

### Doctor (`/api/doctor`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/list` | Public | List available doctors |
| `POST` | `/login` | Public | Log in as a doctor |
| `GET` | `/appointments` | Doctor | List doctor's appointments |
| `POST` | `/complete-appointment` | Doctor | Mark an appointment as completed |
| `POST` | `/cancel-appointment` | Doctor | Cancel an appointment |
| `POST` | `/change-availability` | Doctor | Toggle doctor availability |
| `GET` | `/dashboard` | Doctor | Fetch doctor dashboard metrics |
| `GET` | `/profile` | Doctor | Fetch doctor's profile |
| `POST` | `/update-profile` | Doctor | Update doctor's profile |

### Admin (`/api/admin`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/login` | Public | Log in as admin |
| `POST` | `/add-doctor` | Admin | Add a new doctor (supports `image` upload) |
| `GET` | `/all-doctors` | Admin | List all doctors |
| `POST` | `/change-availability` | Admin | Toggle a doctor's availability |
| `GET` | `/appointments` | Admin | List all appointments |
| `POST` | `/cancel-appointment` | Admin | Cancel an appointment |
| `GET` | `/dashboard` | Admin | Fetch admin dashboard metrics |

---

## Environment Variables

> **Note:** Never commit real credentials to a public repository. `.env` is ignored in `backend/.gitignore`, `frontend/.gitignore`, and `admin/.gitignore`.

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

## Local Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/tilak2276/Prescripto.git
   cd Prescripto
   ```

2. **Install dependencies and start each app** (in separate terminals)

   **Backend:**
   ```bash
   cd backend
   npm install
   npm run server   # uses nodemon (or `npm start` for node)
   ```

   **Frontend (Patient Portal):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   **Admin & Doctor Panel:**
   ```bash
   cd admin
   npm install
   npm run dev
   ```

3. Open the local Vite URLs printed in your terminals (and ensure `VITE_BACKEND_URL` points to your running backend).

---

## Author

**Balyam Tilak** — [GitHub](https://github.com/tilak2276) · [LinkedIn](https://www.linkedin.com/in/tilakbalyam/)