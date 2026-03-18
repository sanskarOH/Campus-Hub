# 🎓 Campus Hub — College Event Management System

A full-stack event management platform for universities. Students can discover events, view details, register, and manage their registrations. Admins can create and manage events.

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + React Router v6 + Tailwind CSS |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| HTTP Client | Axios |

---

## 📁 Project Structure

```
campus-hub/
├── backend/
│   ├── config/          # DB connection
│   ├── controllers/     # Business logic (auth, events, registrations)
│   ├── middleware/       # JWT auth middleware (protect, authorize, optionalAuth)
│   ├── models/          # Mongoose schemas (User, Event, Registration)
│   ├── routes/          # Express routers
│   ├── scripts/         # Seed script
│   └── server.js        # App entry point
│
└── frontend/
    └── src/
        ├── components/  # Navbar, EventCard, ProtectedRoute
        ├── context/     # AuthContext (global auth state)
        ├── pages/       # LoginPage, SignupPage, EventsPage, EventDetailPage, MyRegistrationsPage
        ├── services/    # api.js, authService, eventService, registrationService
        └── utils/       # helpers (date formatting, category styles)
```

---

## 🚀 Setup & Running

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your MONGO_URI and JWT_SECRET

npm install
npm run dev        # starts on port 5000
```

### 2. Seed the database (optional but recommended)

```bash
cd backend
node scripts/seed.js
```

This creates:
- **Admin**: `admin@campushub.edu` / `admin123`
- **Student**: `student@campushub.edu` / `student123`
- 6 sample events across all categories

### 3. Frontend

```bash
cd frontend
npm install
npm start          # starts on port 3000
```

The frontend proxies `/api` requests to `http://localhost:5000`.

---

## 🔌 API Reference

### Auth — `/api/auth`

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/signup` | Public | Register new user |
| POST | `/login` | Public | Login → returns JWT |
| GET | `/me` | Private | Get current user |

**Login request:**
```json
{ "email": "user@example.com", "password": "password123" }
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGci...",
  "user": { "_id": "...", "name": "Jane", "email": "...", "role": "student" }
}
```

---

### Events — `/api/events`

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET | `/` | Public | List all events (filterable) |
| GET | `/:id` | Public | Get single event |
| POST | `/` | Admin | Create event |
| PUT | `/:id` | Admin | Update event |
| DELETE | `/:id` | Admin | Delete event |

**Query params for GET /:**
- `category` — filter by category (Academic, Cultural, Sports, Tech, Workshop, Social, Career, Other)
- `search` — full-text search on title/description/tags
- `upcoming=true` — only future events
- `page`, `limit` — pagination

---

### Registrations — `/api/registrations`

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/:eventId` | Student | Register for event (or join waitlist if full) |
| DELETE | `/:eventId` | Student | Cancel registration |
| GET | `/my` | Student | Get all my registrations |
| GET | `/status/:eventId` | Student | Check status for one event |

---

## ✅ Implemented User Stories

### US-01 — User Authentication
- Signup with name, email, password, department, year
- Login with email + password
- JWT issued on signup/login (7-day expiry)
- Passwords hashed with bcrypt (salt rounds: 12)
- Auth middleware: `protect`, `authorize(role)`, `optionalAuth`
- Token stored in `localStorage` under `campus_hub_token`
- Global token verification on app load via `/api/auth/me`
- Auto-logout + redirect on 401

### US-02 — View Event Details
- Events list page with search, category filters, upcoming toggle, pagination
- Event detail page with full info, organizer, location, capacity progress bar
- Registration deadline display
- Optimistic UI updates

### US-03 — Event Registration
- Register button → "Registered ✅" status immediately on success
- Auto-join waitlist if event is full, shows "Waitlisted" status
- Cancel registration with count update
- My Registrations page with all registered events
- Unauthenticated users redirected to login (with return URL)

---

## 🔐 Auth Flow

```
User submits login form
     ↓
POST /api/auth/login
     ↓
bcrypt.compare(password, hash)
     ↓
jwt.sign({ id }) → token
     ↓
Store token in localStorage
     ↓
AuthContext sets user globally
     ↓
Axios interceptor attaches Bearer token to all requests
```

---

## 📋 Upcoming User Stories (Future Sprints)

- **US-04**: Admin dashboard — create/edit/delete events
- **US-05**: Email notifications on registration
- **US-06**: Event search with autocomplete
- **US-07**: Student profile page
- **US-08**: Event check-in (QR code)
- **US-09**: Admin analytics dashboard

---

## 🗂️ Data Models

### User
```
name, email, password (hashed), role (student|admin), department, year
```

### Event
```
title, description, shortDescription, category, date, endDate,
location { venue, address, mapLink }, capacity, registeredCount,
image, tags[], organizer (→ User), registrationDeadline,
isPublished, isFeatured
```

### Registration
```
user (→ User), event (→ Event), status (registered|waitlisted|cancelled|attended),
registeredAt
```
Unique index on `(user, event)` prevents duplicate registrations.
