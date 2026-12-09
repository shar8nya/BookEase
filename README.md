# BookEase — Smart Event Booking Platform (V2 Full-Stack)

A modern, syllabus-aligned event discovery and booking platform built with **React, Vite, Express.js, MongoDB (Mongoose), JWT, and Multer**.

---

## 1. Project Overview & Architecture

The project contains three distinct components:
1. `client/`: Modern Single Page Application (SPA) built with **React, Vite, React Router, and Context API**. Uses the BookEase visual identity with light/dark theme persistence.
2. `server/`: RESTful API backend built with **Node.js, Express, MongoDB (Mongoose), JWT, bcryptjs, and Multer**.
3. `BookEase-V2/`: The original vanilla HTML/CSS/JS prototype, preserved completely intact for direct comparison during university viva presentations.

---

## 2. University Syllabus-to-Feature Mapping

| Syllabus Requirement | Technology / Concept | Implementation in BookEase |
| :--- | :--- | :--- |
| **Component Architecture** | React Functional Components, JSX, Props | `client/src/components/*`, `client/src/pages/*` |
| **State & Lifecycle Management** | `useState`, `useEffect` | Dynamic seat selection, search filters, live subtotal updates |
| **Global State Management** | React Context API | `AuthContext` (JWT & user session) and `ThemeContext` (Light/Dark mode) |
| **Client-Side Routing** | React Router (`react-router-dom`) | Declarative routes, URL params (`:eventId`, `:id`), navigation guards (`ProtectedRoute`) |
| **REST API Server** | Node.js, Express.js, CORS | `server/server.js`, `server/routes/*`, `server/controllers/*` |
| **Database & Modeling** | MongoDB, Mongoose Schemas & Models | `User.js`, `Event.js`, `Booking.js`, `SeatReservation.js` |
| **Authentication & Authorization** | bcryptjs, jsonwebtoken (JWT) | Password hashing, token signing, `protect` middleware, `adminOnly` guard |
| **File Handling & Multipart** | Multer | Event poster uploads to `server/uploads/` with 2 MB limit & MIME type validation |
| **Concurrency & Double-Booking Prevention** | Compound Unique Index & Atomic Error Handling | `SeatReservation` unique index `{ event: 1, seatId: 1 }` mapping error `11000` to HTTP `409 Conflict` |
| **Date & Time Validation** | JavaScript Date API, ISO Parsing | Server-side & client-side strict rejection of past events |
| **Algorithmic Heuristics** | ES6 JavaScript Array Methods, Scoring | `seatRecommender.js` rule-based smart seat recommendation engine |

---

## 3. Quick Start & Setup Instructions

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB (Local MongoDB running on port 27017 **OR** a MongoDB Atlas cloud URI)

### Step 1: Configure Environment Variables
Inside `server/`, create a `.env` file (copy from `.env.example`):
```bash
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/bookease
JWT_SECRET=bookease_super_secret_jwt_key_2026
NODE_ENV=development
```
*(If using MongoDB Atlas, replace `MONGODB_URI` with your connection string: `mongodb+srv://<user>:<password>@cluster.mongodb.net/bookease?retryWrites=true&w=majority`)*

### Step 2: Seed the Database
Seed the administrator account (`admin@bookease.com` / `admin123`) and initial upcoming events:
```bash
cd server
node seed.js
```

### Step 3: Start the Backend Server
```bash
cd server
npm start
# Server listens on http://localhost:5000
```

### Step 4: Start the React Frontend
In a new terminal window:
```bash
cd client
npm run dev
# Frontend runs on http://localhost:3000
```

---

## 4. How Double-Booking Prevention Works (Viva Explanation)

1. **The Vulnerability in Frontend-Only Systems**: If Customer A and Customer B both open seat selection at 10:00 AM, both see seat `A1` as available. If they click confirm at the same time, both bookings would succeed if checked only in the browser or via simple read queries.
2. **The Solution**: We created a dedicated Mongoose collection [`SeatReservation`](file:///c:/Users/TVISHA/OneDrive/Desktop/bookease-v2/server/models/SeatReservation.js) with a compound unique index:
   ```javascript
   seatReservationSchema.index({ event: 1, seatId: 1 }, { unique: true });
   ```
3. **Engine-Level Guarantee**: MongoDB enforces this constraint inside its B-tree index. Even if two concurrent requests hit the database in the exact same millisecond, MongoDB executes one insert and immediately rejects the second with error code `11000`.
4. **HTTP 409 Conflict**: In `bookingController.js`, we catch error `11000`, trigger a safe cleanup rollback, and send HTTP `409 Conflict` to the client, which alerts the user and refreshes seat availability.

---

## 5. How the Rule-Based Seat Recommender Works

- **Not Machine Learning**: We do not use external AI APIs or black-box neural networks. It is a 100% explainable, transparent rule-based scoring function in `client/src/utils/seatRecommender.js`.
- **How It Evaluates**:
  1. Filters unbooked seats for the venue layout.
  2. Identifies contiguous adjacent blocks equal to requested ticket count.
  3. Verifies that total cost does not exceed `maxBudget`.
  4. Scores candidates based on:
     - Area preference (Front, Middle, Back): +35 points
     - Stage sightline proximity (closer to center column): +20 points
     - Tier match (VIP vs Regular): +20 points
  5. Returns the top choice with an explanation in plain language (e.g. *"Recommended B5, B6 because these 2 seats are together in the central view with a direct stage view and fit your budget."*).

---

## 6. Automated Test Suite

Run the full automated test suite (61 tests covering Auth, Events, Booking Concurrency, and Seat Recommendations):
```bash
npm test
```
