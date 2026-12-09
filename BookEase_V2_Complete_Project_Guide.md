# BookEase V2 — Complete Technical Project Guide, Syllabus Mapping & Viva Preparation Manual

> **Course Level:** Full-Stack Web Development (MERN Stack)  
> **Project:** BookEase V2 — Smart Event Discovery & Interactive Seat Booking Platform  
> **Architecture:** Decoupled Client-Server (React 18 + Vite | Node.js + Express | MongoDB + Mongoose)  
> **Author & Mentorship:** Full-Stack Architecture, University Curriculum & Project Viva Reference  
> **Status:** Fully Inspected & Grounded in Actual Codebase  

---

# Table of Contents
1. [PART 1 — Project Overview & Architecture](#part-1--project-overview--architecture)
2. [PART 2 — University Syllabus Concept Mapping](#part-2--university-syllabus-concept-mapping)
3. [PART 3 — Frontend Architecture & Component Deep-Dive](#part-3--frontend-architecture--component-deep-dive)
4. [PART 4 — JavaScript ES6+ Concepts in BookEase](#part-4--javascript-es6-concepts-in-bookease)
5. [PART 5 — Backend Architecture, Middleware & Request Tracing](#part-5--backend-architecture-middleware--request-tracing)
6. [PART 6 — MongoDB Database Design & Mongoose Schemas](#part-6--mongodb-database-design--mongoose-schemas)
7. [PART 7 — Authentication, Authorization & Security](#part-7--authentication-authorization--security)
8. [PART 8 — Booking System & Smart Seat Recommender Engine](#part-8--booking-system--smart-seat-recommender-engine)
9. [PART 9 — Deep-Dive: The Three Signature Features](#part-9--deep-dive-the-three-signature-features)
10. [PART 10 — Complete REST API Reference](#part-10--complete-rest-api-reference)
11. [PART 11 — Testing, Verification & Debugging Guide](#part-11--testing-verification--debugging-guide)
12. [PART 12 — Comprehensive Viva Preparation & Presentation Scripts](#part-12--comprehensive-viva-preparation--presentation-scripts)
13. [PART 13 — System Audit, Limitations & Final Checklist](#part-13--system-audit-limitations--final-checklist)

---

# PART 1 — Project Overview & Architecture

## 1.1 The Problem BookEase Solves
Conventional event ticketing websites suffer from four distinct user-experience and technical flaws:
1. **Decision Paralysis:** Users are overwhelmed by static grids of hundreds of events with no intuitive way to find experiences that match their current mood, budget, or city schedule.
2. **Disconnected Group Decision-Making:** Friends discuss going to an event over WhatsApp group chats with broken links, messy screenshots, and conflicting opinions, often leading to cancelled plans.
3. **Rigid Seat Selection:** Users booking for groups struggle to identify adjacent seats on dense, unlabelled SVG or grid maps, often accidentally picking seats separated by physical aisles or walkways.
4. **Concurrency Double-Booking:** In high-demand scenarios, multiple users clicking the same seat simultaneously cause race conditions, resulting in duplicate bookings or inconsistent database state.

**BookEase V2** solves these challenges by combining a full MERN stack architecture with:
- A guided mood-based discovery engine (**"Aaj Kya Scene Hai?"**).
- A real-time shareable collaborative shortlist with deduplicated participant voting (**"Plan With Your Gang"**).
- A physical layout-aware **Smart Seat Recommender** that strictly respects venue aisles, sightlines, budget limits, and physical contiguousness.
- A **compound unique index** at the MongoDB database level that guarantees concurrency conflict prevention (HTTP 409 Conflict) with automatic application-level rollback.

---

## 1.2 Target Users & Personas
1. **Event Attendees / Customers:**
   - Individuals or groups looking for concerts, comedy shows, plays, campus festivals, or conferences.
   - Users who want transparent pricing (subtotal + 5% convenience fee) without hidden surprises.
   - Users wanting digital admission passes accessible anytime from their account history.
2. **Event Organizers / Administrators:**
   - Organizers who need a secure portal to publish events, configure ticket prices (Regular vs VIP tiers), associate venues with realistic physical seating layouts, and upload event posters.
   - Administrators requiring role-based access control to prevent unauthorized modification of live events.

---

## 1.3 What Makes BookEase Different From a Basic Ticketing Site?
| Feature | Basic Event Website | BookEase V2 Implementation |
|---|---|---|
| **Discovery** | Static filter dropdowns (category, date) | Multi-step interactive decision tree ("Aaj Kya Scene Hai?") scoring events across City, Vibe, Budget, and Timing. |
| **Social Planning** | Manual link sharing via chat apps | Dedicated `Plan` model with unique 8-character invite codes, shortlisted events, and voter ID-deduplicated voting rooms. |
| **Seating Map** | Static HTML table or unvalidated clicks | Dynamic venue layout configurations (`concert`, `theatre`, `conference`, `stadium`) with explicit physical sections, aisles, and VIP rows. |
| **Seat Recommendations** | None or simple mathematical adjacency | Rule-based heuristic scoring 4 distinct preference modes while strictly bounding candidate blocks within physical section boundaries. |
| **Concurrency Protection** | Frontend-only disabled buttons | Atomic MongoDB compound unique index `{ event: 1, seatId: 1 }` backed by transactional rollback and HTTP 409 conflict responses. |
| **Visual Identity** | Generic corporate SaaS template | Indian Pop-Culture maximalist retro-paper aesthetic: warm cream `#FAF4E6` paper canvas, deep plum `#160B29` typography, Marigold `#FFB800`, and Rani Pink `#FF1381` accents. |

---

## 1.4 Major Modules and Their Interactions
The project is partitioned into five interacting functional domains:
```
┌────────────────────────────────────────────────────────────────────────┐
│                          BOOKEASE V2 PLATFORM                          │
├─────────────────┬─────────────────┬──────────────────┬─────────────────┤
│ 1. Identity &   │ 2. Catalog &    │ 3. Booking &     │ 4. Social &     │
│    Access       │    Venues       │    Seating       │    Collab       │
├─────────────────┼─────────────────┼──────────────────┼─────────────────┤
│ • Registration  │ • Event Catalog │ • Venue Layouts  │ • Gang Plans    │
│ • Login         │ • Future-Date   │ • Smart Recomm.  │ • Share Links   │
│ • JWT Tokens    │   Validation    │ • Concurrency    │ • Real-Time     │
│ • Admin Guards  │ • Multer Upload │ • Ticket Passes  │   Vote Tallies  │
└─────────────────┴─────────────────┴──────────────────┴─────────────────┘
```

---

## 1.5 Technology Stack & Architectural Rationale
- **Frontend: React 18 (Functional Components) + Vite**
  - *Why:* Vite provides instant Hot Module Replacement (HMR) and optimized Rollup-based production builds (`vite build` completes in <1.8s). React's component model enables modular UI composition where seat grids, event cards, and recommendation controls manage isolated state without re-rendering the entire DOM.
- **Client Routing: React Router DOM v6**
  - *Why:* Declarative nested route configuration (`<Routes>`, `<Route>`) with dynamic route parameters (`:id`, `:inviteCode`, `:eventId`) and programmatic navigation (`useNavigate`).
- **Styling: Vanilla CSS with Design System Variables (`index.css`)**
  - *Why:* Zero runtime CSS-in-JS overhead. Employs CSS custom properties (`--bg`, `--surface`, `--text`, `--border-ink`, `--primary`) supporting instant light/dark theme switching via `body.dark`.
- **Backend: Node.js + Express.js (CommonJS)**
  - *Why:* Non-blocking asynchronous I/O with an intuitive middleware pipeline (`cors`, `express.json`, `upload.single`, `protect`, `adminOnly`, `requireDB`).
- **Database: MongoDB (Local Community Edition / Atlas Compatible) + Mongoose 8**
  - *Why:* Document-oriented JSON-like schemas map directly to JavaScript objects. Mongoose adds strict schema validation, type casting, pre-save hooks (bcrypt hashing), and compound unique indexes.
- **Authentication: JSON Web Tokens (`jsonwebtoken`) + `bcryptjs`**
  - *Why:* Stateless authentication; the server signs a cryptographically secure token containing the user ID and role (`customer` or `admin`). The client sends it via standard `Authorization: Bearer <token>` headers.
- **File Handling: Multer**
  - *Why:* Multipart form-data processing with disk storage, sanitized timestamped filenames, MIME type validation (JPEG/PNG/WebP), and a 2 MB file size limit.

---

## 1.6 Complete End-to-End User Journeys

### Journey A: Customer Registration, Booking, and Admission Pass
```
1. Customer registers at /register ──> Password hashed with bcrypt (10 rounds) ──> JWT stored in localStorage
2. Discovers event on /events or /scene ──> Clicks "Book Seats"
3. Arrives at /booking/seats/:eventId ──> GET /api/events/:id + GET /api/bookings/event/:id/seats
4. Uses "Smart Seat Picker" (e.g. Sit Together, 3 seats) ──> Heuristic recommends B1, B2, B3 in Left Arena
5. Reviews Order at /booking/review ──> Subtotal calculated + 5% convenience fee added
6. Clicks "Confirm & Pay" ──> POST /api/bookings { eventId, seatIds: ["B1", "B2", "B3"] }
7. Backend validates seat bounds, recalculates prices, creates Booking doc, inserts SeatReservation docs
8. If conflict (MongoDB code 11000): Rollback executed, HTTP 409 returned with friendly alert
9. If success (HTTP 201): Redirected to /booking/ticket/:id displaying printable Admission Pass with QR badge
10. Can review order anytime at /my-bookings via GET /api/bookings/my-bookings
```

### Journey B: Organizer/Admin Event Creation & Publishing
```
1. Admin logs in at /admin/login ──> Server verifies role === "admin" in User collection
2. Directed to /admin dashboard ──> Displays published events and quick creation metrics
3. Clicks "+ Create New Event" ──> Navigates to /admin/create-event
4. Form loads predefined venues via GET /api/venues (Mumbai, Delhi, Pune, Bengaluru)
5. Admin selects City & Venue ──> Form automatically binds layout ("Skyline Arena" -> "concert")
6. Admin inputs title, description, future date/time, Regular Price (e.g. ₹1500), VIP Price (e.g. ₹3500)
7. Selects event poster image ──> Client FileReader generates instant live preview and checks 2 MB limit
8. Submits form via multipart/form-data ──> Multer sanitizes and stores in /uploads/
9. Backend rejects if date is in past or VIP price < Regular price
10. Event published to MongoDB with isPublished: true ──> Immediately visible to all customers on /events
```

---

## 1.7 Mermaid Architecture Diagram
```mermaid
flowchart TD
    subgraph Client["Frontend (React 18 + Vite :3000)"]
        UI["React SPA Views<br/>(Home, Events, SeatSelection, GuidedFinder, GroupPlan)"]
        Context["React Context Layer<br/>(AuthContext, ThemeContext)"]
        ApiClient["API Client Utility<br/>(client.js: JWT Injection, FormData handling)"]
        UI --> Context
        UI --> ApiClient
    end

    subgraph Server["Backend (Node.js + Express :5000)"]
        Middleware["Express Middleware Pipeline<br/>(cors, express.json, express.static, requireDB)"]
        Router["Route Dispatchers<br/>(/api/auth, /api/events, /api/bookings, /api/plans, /api/venues)"]
        AuthGuards["Security Middleware<br/>(protect, adminOnly, upload.single)"]
        Controllers["Controllers (Business Logic)<br/>(authController, eventController, bookingController, planController)"]
        
        Middleware --> Router
        Router --> AuthGuards
        AuthGuards --> Controllers
    end

    subgraph Database["Database Layer (MongoDB :27017)"]
        Models["Mongoose Schemas & Models<br/>(User, Event, Booking, SeatReservation, Plan)"]
        Storage[("MongoDB Database: bookease<br/>Collections: users, events, bookings, seatreservations, plans")]
        
        Controllers --> Models
        Models --> Storage
    end

    ApiClient -- "HTTP Requests with Bearer Token" --> Middleware
    Controllers -- "Compound Index & Atomicity" --> Models
```

---

# PART 2 — University Syllabus Concept Mapping

## 2.1 The Difference Between Dependency Presence vs. Application Usage
In a university project evaluation, examiners distinguish between:
1. **Installed Dependency:** A library declared in `package.json` (e.g. `multer`, `bcryptjs`). Simply having it installed earns zero marks if it is not imported and invoked.
2. **Integrated Application Code:** Code where the library is configured, wrapped in error handlers, mounted in routes, and actively processing requests (e.g. `upload.single("poster")` in `server/routes/eventRoutes.js`).

Every concept in the table below is backed by active source code in BookEase V2.

---

## 2.2 Comprehensive Curriculum Mapping Table

| Syllabus Concept | Used in BookEase? | Actual File / Location | What It Does In This Project | Why It Is Used | How To Explain It In A Viva |
|---|---|---|---|---|---|
| **HTML5 Semantic Elements** | Yes | `client/src/pages/*.jsx` | Renders `<main>`, `<header>`, `<section>`, `<article>`, `<nav>`, `<footer>` | Provides accessibility, SEO structure, and semantic markup standard. | "We used semantic tags like `<main>` and `<article>` to structure our component templates rather than generic `<div>` soup." |
| **CSS3 Custom Properties (Variables)** | Yes | `client/src/styles/index.css` (L1–L108) | Defines `--bg`, `--surface`, `--text`, `--primary`, `--border-ink` | Enables central theme customization and zero-runtime light/dark switching. | "We defined semantic color tokens in `:root` and overrode them in `body.dark`, allowing the entire app theme to toggle dynamically." |
| **CSS Flexbox & CSS Grid** | Yes | `client/src/styles/index.css` (L2300+, L3370+) | Lays out seat matrices, responsive event cards, and navigation headers | Handles complex 2D responsive grids (seats, cards) and 1D flex toolbars. | "We used CSS Grid for the seat matrix columns and event cards, and Flexbox for toolbars, badges, and modal headers." |
| **ES6 `const` & `let`** | Yes | All `.js` and `.jsx` files | Enforces block-scoped variable declarations; avoids `var` hoisting bugs | Code safety, immutability, and predictable block scope. | "`const` prevents reassignment of references like hooks or imports, while `let` is used for accumulators in price loops." |
| **ES6 Arrow Functions** | Yes | `client/src/components/*.jsx`, `server/controllers/*.js` | Functional components, array iterations, route handlers | Concise syntax, lexical `this` binding. | "Arrow functions provide clean, concise syntax for components and inline callbacks like `.map((ev) => ...)`." |
| **ES6 Destructuring** | Yes | `server/controllers/bookingController.js` (L54), `client/src/pages/ReviewBooking.jsx` (L31) | Unpacks `{ eventId, seatIds }` from `req.body` and `{ event, seats }` from state | Eliminates repetitive object dot-notation and makes code readable. | "Destructuring allows us to directly extract properties from request bodies or component props in a single clean statement." |
| **ES6 Spread Syntax (`...`)** | Yes | `client/src/pages/SeatSelection.jsx` (L51), `server/controllers/planController.js` (L66) | Creates immutable array copies when toggling selected seats: `[...selectedSeats, newSeat]` | Preserves React state immutability to trigger re-renders properly. | "In React, we never mutate state directly. We spread the existing array into a new array to preserve immutability." |
| **Array Methods (`map`, `filter`, `find`, `reduce`)** | Yes | `client/src/pages/ReviewBooking.jsx` (L46), `server/controllers/bookingController.js` (L66) | `reduce` computes totals; `filter` removes seats; `map` renders JSX; `find` checks duplicates | Functional programming primitives for declarative data transformation. | "We use `.reduce()` to compute subtotal amounts and `.map()` to project arrays of event documents into React JSX elements." |
| **React Functional Components** | Yes | All components in `client/src/components/` and `pages/` | Encapsulates modular, reusable UI logic and presentation | Standard modern React pattern; avoids legacy class component boilerplate. | "Every UI element in BookEase is a stateless or stateful functional component that accepts props and returns JSX." |
| **React Props** | Yes | `client/src/components/EventCard.jsx`, `SmartRecommender.jsx` | Passes event data, layout configurations, and callback handlers down component trees | Unidirectional data flow from parent to child components. | "Props allow parent components like `SeatSelection` to pass venue layout data and callback functions into child components." |
| **React State (`useState`)** | Yes | `client/src/pages/SeatSelection.jsx` (L10–L17) | Manages `selectedSeats`, `loading`, `error`, `validationMsg` | Tracks dynamic component data that updates the UI upon modification. | "`useState` declares reactive variables. Calling `setSelectedSeats()` triggers React to re-render the seat selection interface." |
| **React Lifecycle Hooks (`useEffect`)** | Yes | `client/src/pages/SeatSelection.jsx` (L34–L36), `AuthContext.jsx` (L12) | Fetches event details and booked seats from API when `eventId` changes | Synchronizes components with external systems (network I/O, DOM updates). | "`useEffect` runs side effects. Passing `[eventId]` in the dependency array ensures data is refetched whenever the route changes." |
| **React Context API** | Yes | `client/src/context/AuthContext.jsx`, `ThemeContext.jsx` | Supplies global authentication and theme state to all components | Prevents 'prop drilling' through intermediate component layers. | "Context API lets us provide `user`, `login`, and `logout` globally so any page or navbar can access auth state directly." |
| **React Router DOM v6** | Yes | `client/src/App.jsx`, `main.jsx` | Manages SPA client-side routing, protected routes, and URL params | Enables multi-page navigation without full browser page refreshes. | "`BrowserRouter` intercepts URL changes, and `<Routes>` renders the matching component while preserving client-side state." |
| **Controlled Forms & Validation** | Yes | `client/src/pages/Login.jsx`, `Register.jsx`, `CreateEvent.jsx` | Binds input values to React state (`value={email}`, `onChange=...`) | Provides immediate frontend validation and controlled form submission. | "In controlled components, React state serves as the single source of truth for input values, allowing real-time validation." |
| **Asynchronous JavaScript (`async`/`await`)** | Yes | `client/src/api/client.js`, `server/controllers/*.js` | Handles non-blocking API requests, database queries, and password hashing | Avoids callback hell and provides readable sequential asynchronous flow. | "`async`/`await` is syntactic sugar over Promises, allowing asynchronous code like database queries to read sequentially." |
| **Fetch API & REST Client** | Yes | `client/src/api/client.js` (L20–L37) | Dispatches HTTP requests with automatic `Authorization: Bearer <token>` header injection | Standard browser-native HTTP client requiring no heavy external libraries. | "Our centralized `api` client wraps the native `fetch` API, automatically injecting the JWT from `localStorage`." |
| **Node.js & Express.js** | Yes | `server/server.js`, `package.json` | Creates HTTP web server, mounts routers, serves uploads, handles errors | Lightweight, fast event-driven server environment. | "Node.js runs our JavaScript server, while Express provides a modular routing and middleware framework." |
| **Express Middleware** | Yes | `server/middleware/auth.js`, `upload.js`, `db.js` | `protect` (verifies JWT), `adminOnly` (checks role), `requireDB` (checks DB) | Intercepts requests to enforce security, validation, and pre-processing. | "Middleware functions execute sequentially in the request-response cycle, allowing us to guard routes before controllers run." |
| **HTTP Status Codes** | Yes | `server/controllers/*.js` | Returns 200 (OK), 201 (Created), 400 (Bad Request), 401 (Unauthorized), 403 (Forbidden), 404 (Not Found), 409 (Conflict), 503 (Service Unavailable) | Communicates semantic outcome of API requests to clients. | "We return semantic status codes: 409 for concurrency seat conflicts, 401 for bad tokens, and 201 for created resources." |
| **Password Hashing (bcrypt)** | Yes | `server/models/User.js` (L39–L51) | Hashes password with 10 salt rounds before saving; compares during login | Protects user passwords from plain-text exposure in database leaks. | "Bcrypt applies a one-way salted cryptographic hash. We hash passwords in a Mongoose `pre('save')` hook." |
| **JWT Authentication** | Yes | `server/controllers/authController.js` (L8–L15), `server/middleware/auth.js` | Signs tokens with user ID & role; validates in `protect` middleware | Enables stateless, scalable session management between client and server. | "JWTs encode user identity in a signed payload. The server validates the signature on every protected request." |
| **MongoDB Collections & Documents** | Yes | `server/models/*.js` | Stores users, events, bookings, seatreservations, and plans | Flexible NoSQL document model storing JSON-like BSON records. | "MongoDB organizes data into collections containing schema-validated BSON documents." |
| **Mongoose Schemas & Models** | Yes | `server/models/Event.js`, `Booking.js`, `User.js`, `Plan.js`, `SeatReservation.js` | Enforces data types, required rules, enums, defaults, and timestamps | Bridges MongoDB with Node.js, providing schema validation and ORM methods. | "Mongoose models provide an object data modeling layer to validate data types and define business logic methods." |
| **Document References (`ref` & `populate`)** | Yes | `server/models/Booking.js` (L16–L23), `server/controllers/bookingController.js` (L141, L178) | Links `Booking` to `User` and `Event` using `mongoose.Schema.Types.ObjectId` | Implements normalized relationships between documents without manual joins. | "`ref` creates a relationship to another model, and `.populate('event')` automatically dereferences and inflates the related document." |
| **Compound Unique Indexes** | Yes | `server/models/SeatReservation.js` (L40) | `index({ event: 1, seatId: 1 }, { unique: true })` | Enforces physical uniqueness at database engine level to stop double bookings. | "A compound unique index ensures that the combination of `event` and `seatId` can only exist once across the entire collection." |
| **Multer File Uploads** | Yes | `server/middleware/upload.js`, `server/routes/eventRoutes.js` (L24) | Receives multipart/form-data, validates JPEG/PNG/WebP, saves to `/uploads/` | Handles binary file uploads with file type and size restrictions. | "Multer parses `multipart/form-data`, validates that the file is an image under 2MB, and writes it to the server filesystem." |
| **Environment Variables (`dotenv`)** | Yes | `server/server.js` (L5), `server/config/db.js` | Loads `PORT`, `MONGODB_URI`, `JWT_SECRET` from `.env` file | Keeps sensitive configuration out of source code repositories. | "`dotenv` loads configuration from a `.env` file into `process.env`, keeping credentials separate from code." |

---

## 2.3 Syllabus Concepts NOT Present & Academic Advice
1. **Redux / Redux Toolkit:**
   - *Status:* Not present (and not needed).
   - *Viva Explanation:* "For BookEase V2, Redux was intentionally omitted in favor of native React Context (`AuthContext`, `ThemeContext`) and component state. Redux introduces heavy boilerplate, whereas React Context handles our global user and theme state cleanly without external dependencies."
2. **SQL / Relational Joins:**
   - *Status:* Not present (BookEase uses MongoDB).
   - *Viva Explanation:* "We chose a NoSQL document model because event schemas and venue configurations have flexible, hierarchical data structures (like nested seat arrays and candidate preference tallies) that fit naturally into BSON documents."
3. **WebSockets (Socket.io):**
   - *Status:* Group plan voting uses polling / client-side re-fetching rather than continuous WebSocket connections.
   - *Viva Explanation:* "To keep the architecture robust and simple for this phase, we implemented HTTP REST endpoints with clean polling. In a future production upgrade, Socket.io could be added for live vote tally streaming."

---

# PART 3 — Frontend Architecture & Component Deep-Dive

## 3.1 Folder Structure (`client/src`)
```
client/src/
├── api/
│   └── client.js             # Central fetch client with token injection & error mapping
├── components/
│   ├── CategoryPosterArtwork.jsx  # Dynamic SVG category poster generator
│   ├── EventCard.jsx              # Reusable event showcase card with hover effects
│   ├── Footer.jsx                 # Site footer with brand mark & legal links
│   ├── Navbar.jsx                 # Streamlined navigation bar with auth & theme toggles
│   ├── ProtectedRoute.jsx         # Route guard checking authentication & admin roles
│   └── SmartRecommender.jsx       # Interactive UI controls for smart seat selection
├── context/
│   ├── AuthContext.jsx            # User authentication state, login, register, logout
│   └── ThemeContext.jsx           # Light (warm cream) vs Dark (night plum) mode controller
├── pages/
│   ├── EventDetails.jsx           # Single event overview, pricing, venue details
│   ├── Events.jsx                 # Event catalog with search, category & city filters
│   ├── GroupPlan.jsx              # Collaborative gang plan voting room & shortlist
│   ├── GuidedFinder.jsx           # "Aaj Kya Scene Hai?" multi-step mood matcher
│   ├── Home.jsx                   # Landing page, hero, category grids, featured events
│   ├── Login.jsx                  # Customer authentication form
│   ├── MyBookings.jsx             # User's confirmed booking history & passes
│   ├── Register.jsx               # New customer registration form
│   ├── ReviewBooking.jsx          # Order breakdown, fee calculation, payment confirmation
│   ├── SeatSelection.jsx          # Interactive seat map with layout rendering & aisles
│   ├── Ticket.jsx                 # Digital admission pass with reference code
│   └── admin/
│       ├── AdminDashboard.jsx     # Organizer management portal & event list
│       ├── AdminLogin.jsx         # Administrator authentication portal
│       └── CreateEvent.jsx        # Event creation form with Multer poster upload
├── styles/
│   └── index.css                  # Design tokens, retro-paper aesthetic, responsive rules
├── utils/
│   └── seatRecommender.js         # Layout-aware heuristic seat recommendation algorithm
├── App.jsx                        # Top-level route declarations
└── main.jsx                       # Entry point mounting React DOM & Context Providers
```

---

## 3.2 Application Bootstrap & Routing Lifecycle
1. **`main.jsx`:** The entry point renders `<React.StrictMode>`. It nests:
   - `<BrowserRouter>` (React Router DOM)
   - `<ThemeProvider>` (Manages `--bg`, `--text` CSS variables)
   - `<AuthProvider>` (Manages user session, JWT restore)
   - `<App />` (Main component containing route declarations)
2. **`App.jsx`:** Mounts `<Navbar />`, `<Routes>`, and `<Footer />`.
   - **Public Routes:** `/`, `/events`, `/events/:id`, `/scene`, `/plans`, `/plans/:inviteCode`, `/booking/seats/:eventId`, `/booking/review`.
   - **Customer Protected Routes:** Wrapped in `<ProtectedRoute>`:
     - `/booking/ticket/:id` (Admission pass)
     - `/my-bookings` (Booking history)
   - **Admin Protected Routes:** Wrapped in `<ProtectedRoute requireAdmin={true}>`:
     - `/admin` (Dashboard)
     - `/admin/create-event` (Create/publish event)

---

## 3.3 State Management Strategy
BookEase uses a 3-tier state hierarchy:
1. **Global Shared State (React Context API):**
   - `AuthContext`: Holds `user`, `token`, `isAuthenticated`, `isAdmin`. Persisted via `localStorage.getItem('bookease_token')`.
   - `ThemeContext`: Holds `theme` (`light` vs `dark`). Synchronized with `document.body.classList.toggle('dark')`.
2. **Session / Checkout State (`sessionStorage`):**
   - `bookease_booking_draft`: Temporarily stores selected seats, event details, and subtotal between `/booking/seats/:eventId` and `/booking/review`.
   - `bookease_confirmed_ticket`: Stores the latest confirmed booking response so `/booking/ticket/:id` renders instantly without waiting for network re-fetch.
3. **Local Component State (`useState`):**
   - Search queries, active filters, form inputs, modal visibility, and local loading/error banners.

---

## 3.4 Component Deep-Dives with Line-by-Line Code Analysis

### A. Route Guard: `ProtectedRoute.jsx`
```jsx
// client/src/components/ProtectedRoute.jsx (Lines 5-29)
export const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user, loading, isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="empty">
        <div className="empty-icon">⏳</div>
        <p>Checking authentication...</p>
      </div>
    );
  }

  if (requireAdmin) {
    if (!isAuthenticated || !isAdmin) {
      return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }
  } else {
    if (!isAuthenticated) {
      return <Navigate to="/login" state={{ from: location }} replace />;
    }
  }

  return children;
};
```
**Line-by-Line Explanation:**
- **Lines 5–7:** Component accepts `children` (the protected page) and optional boolean prop `requireAdmin` (default `false`). Destructures authentication state from `useAuth()` and captures current path via `useLocation()`.
- **Lines 9–16:** While the app verifies the stored JWT against `/api/auth/me` on mount, `loading` is `true`. A spinner placeholder is rendered to prevent flashing unauthenticated redirects.
- **Lines 18–21:** If `requireAdmin` is `true`, the guard checks both `isAuthenticated` and `isAdmin`. If either is false, it redirects to `/admin/login`, preserving the intended destination in `state={{ from: location }}`.
- **Lines 22–26:** For standard customer routes, it checks `isAuthenticated`. If unauthenticated, redirects to `/login`.
- **Line 28:** If all authorization checks pass, it cleanly renders `children`.

---

### B. Seat Selection & State Coordination: `SeatSelection.jsx`
```jsx
// client/src/pages/SeatSelection.jsx (Lines 38-55)
  const toggleSeat = (seatId, row, col) => {
    setValidationMsg('');
    if (bookedSeats.includes(seatId)) return;

    const exists = selectedSeats.find((s) => s.seatId === seatId);
    if (exists) {
      setSelectedSeats(selectedSeats.filter((s) => s.seatId !== seatId));
    } else {
      const isVip = layoutConfig?.vipRows?.includes(row);
      const price = isVip ? event.vipPrice : event.regularPrice;
      const tier = isVip ? 'VIP' : 'Regular';

      setSelectedSeats([
        ...selectedSeats,
        { seatId, row, col, tier, price }
      ]);
    }
  };
```
**Line-by-Line Explanation:**
- **Lines 38–40:** `toggleSeat` is called when a customer clicks any seat in the venue grid. It resets any existing error message and exits early if the seat is already present in `bookedSeats` (preventing clicks on reserved seats).
- **Lines 42–44:** Searches `selectedSeats` array using `.find()`. If the seat is already selected, it deselects it by filtering it out (`filter((s) => s.seatId !== seatId)`).
- **Lines 45–49:** If not selected, it determines whether the seat's row letter exists in `layoutConfig.vipRows`. It assigns the appropriate ticket price (`event.vipPrice` or `event.regularPrice`) and tier label (`VIP` or `Regular`).
- **Lines 51–54:** Appends the newly selected seat object immutably using array spread syntax `[...selectedSeats, { ... }]`.

---

### C. Smart Seat Picker Integration: `SeatSelection.jsx`
```jsx
// client/src/pages/SeatSelection.jsx (Lines 57-71)
  const handleApplyRecommendation = (recommendedSeats) => {
    // Safety verification: ensure none of the recommended seats were booked concurrently
    const bookedSet = new Set(bookedSeats.map((s) => s.toUpperCase()));
    const unavailable = recommendedSeats.filter((s) => bookedSet.has(s.seatId.toUpperCase()));

    if (unavailable.length > 0) {
      setValidationMsg(`⚠️ Seat(s) ${unavailable.map((s) => s.seatId).join(', ')} were just reserved by another guest. Please re-run the assistant.`);
      return;
    }

    setSelectedSeats(recommendedSeats);
    const seatNames = recommendedSeats.map((s) => s.seatId).join(', ');
    const secName = recommendedSeats[0]?.sectionName ? ` in ${recommendedSeats[0].sectionName}` : '';
    setValidationMsg(`✓ Applied ${recommendedSeats.length} seats: ${seatNames}${secName}.`);
  };
```
**Line-by-Line Explanation:**
- **Lines 57–60:** Receives the candidate seats generated by the heuristic recommender. Creates a `Set` of known booked seats for $O(1)$ fast lookup.
- **Lines 61–65:** Filters candidate seats to check if any have been reserved since the page loaded. If unavailable, halts and displays a clear warning.
- **Lines 67–71:** If completely available, atomically sets `selectedSeats` to the recommended group and notifies the user with the exact seat labels and physical section name (e.g. `✓ Applied 3 seats: B1, B2, B3 in Left Arena.`).

---

# PART 4 — JavaScript ES6+ Concepts in BookEase

In a project viva, examiners frequently ask students to identify modern JavaScript features in their code and explain why they were used instead of legacy alternatives.

---

## 4.1 Concept: `const` and `let`
- **Definition:** Block-scoped variable declaration keywords introduced in ES6. `const` creates an immutable reference; `let` creates a reassignable block-scoped variable. Both avoid variable hoisting bugs caused by `var`.
- **BookEase Location:** `client/src/pages/ReviewBooking.jsx` (L46–L48)
```javascript
const subtotal = seats.reduce((sum, s) => sum + s.price, 0);
const fee = Math.round(subtotal * 0.05);
const total = subtotal + fee;
```
- **Line-by-Line:**
  - `const subtotal`: The calculated subtotal reference should never be reassigned.
  - `const fee`: Computes the 5% convenience fee.
  - `const total`: Sums `subtotal` and `fee`.
- **Why Appropriate:** Prevents accidental reassignment during calculation.
- **Viva Q&A:**
  - *Q:* "Why shouldn't we use `var` here?"
  - *A:* "`var` has function scope rather than block scope and is hoisted with `undefined`. `const` provides temporal dead zone safety and guarantees the calculation references remain fixed."

---

## 4.2 Concept: Array Method `.reduce()`
- **Definition:** Iterates through an array, accumulating values into a single output using a reducer callback.
- **BookEase Location:** `client/src/pages/ReviewBooking.jsx` (L46)
```javascript
const subtotal = seats.reduce((sum, s) => sum + s.price, 0);
```
- **Line-by-Line:**
  - `seats.reduce(...)`: Iterates over the selected seats array.
  - `(sum, s) => sum + s.price`: Accumulates each seat's price into `sum`.
  - `, 0`: Initial accumulator value starts at zero.
- **Why Appropriate:** Avoids creating an imperative `for` loop and an external mutable counter variable.
- **Viva Q&A:**
  - *Q:* "What happens if you omit the initial value `0` in `.reduce()`?"
  - *A:* "If omitted, `.reduce()` uses the first array element as the accumulator, which in our case is an object `{ seatId, price }`, causing object string concatenation instead of numeric addition."

---

## 4.3 Concept: Array Method `.some()`
- **Definition:** Tests whether at least one element in an array passes the condition implemented by the callback function. Returns a boolean.
- **BookEase Location:** `server/controllers/planController.js` (L133)
```javascript
const exists = plan.events.some((e) => e.toString() === eventId);
if (!exists) {
  plan.events.push(eventId);
  await plan.save();
}
```
- **Line-by-Line:**
  - `plan.events.some(...)`: Checks if `eventId` is already present in the plan's shortlisted event IDs.
  - `if (!exists)`: Only pushes the event if it does not already exist, preventing duplicate event entries in the shortlist.
- **Why Appropriate:** Short-circuits as soon as a match is found, making it more efficient than looping through the entire array.
- **Viva Q&A:**
  - *Q:* "What is the difference between `.some()` and `.find()`?"
  - *A:* "`.some()` returns a boolean (`true`/`false`), which is ideal for condition checks. `.find()` returns the actual matching element itself (or `undefined`)."

---

## 4.4 Concept: Object & Array Destructuring
- **Definition:** A JavaScript expression that unpacks values from arrays or properties from objects into distinct variables.
- **BookEase Location:** `server/controllers/bookingController.js` (L54)
```javascript
const { eventId, seatIds } = req.body;
```
- **Line-by-Line:**
  - Directly extracts `eventId` and `seatIds` from the parsed JSON `req.body` object in a single line.
- **Why Appropriate:** Cleaner syntax, eliminates writing `req.body.eventId` and `req.body.seatIds` repeatedly.
- **Viva Q&A:**
  - *Q:* "What happens if `req.body` does not contain `eventId` during destructuring?"
  - *A:* "The variable `eventId` will simply be assigned `undefined`. It does not throw an error unless `req.body` itself is `null` or `undefined`."

---

## 4.5 Concept: Spread Syntax (`...`)
- **Definition:** Expands an iterable (like an array or object) into individual elements or properties.
- **BookEase Location:** `server/controllers/bookingController.js` (L66)
```javascript
const uniqueSeatIds = [...new Set(seatIds.map((s) => String(s).trim().toUpperCase()))];
```
- **Line-by-Line:**
  - `seatIds.map(...)`: Trims and converts all incoming seat strings to uppercase.
  - `new Set(...)`: Removes all duplicate entries because ES6 Sets only store unique values.
  - `[...new Set(...)]`: Spreads the unique Set values back into a clean standard Array.
- **Why Appropriate:** Idiomatic, high-performance one-line duplicate deduplication.
- **Viva Q&A:**
  - *Q:* "Why do we spread the Set back into an array?"
  - *A:* "A Set does not have standard Array methods like `.map()`, `.filter()`, or `.length` (it has `.size`). Spreading it back into an array restores standard array operations."

---

## 4.6 Concept: Template Literals
- **Definition:** String literals enclosed by backticks (`` ` ``) that allow embedded expressions (`${expr}`) and multiline strings.
- **BookEase Location:** `client/src/utils/seatRecommender.js` (L386)
```javascript
explanation = `Together in ${best.sectionName}: Selected ${seatList} in Row ${best.rowLetter} (${best.rowTier}) — all ${numCount} seats are physically contiguous in the same row with zero aisle crossings.`;
```
- **Line-by-Line:**
  - Interpolates dynamic variables (`best.sectionName`, `seatList`, `best.rowLetter`, `best.rowTier`, `numCount`) directly into an explanation sentence.
- **Why Appropriate:** Replaces error-prone, hard-to-read string concatenation (`"Together in " + best.sectionName + ...`).

---

# PART 5 — Backend Architecture, Middleware & Request Tracing

## 5.1 Server Directory Structure (`server/`)
```
server/
├── config/
│   ├── db.js                 # Mongoose connection with fast-fail timeout & requireDB middleware
│   └── venues.js             # Predefined venue catalog & physical layout configurations
├── controllers/
│   ├── authController.js     # User registration, login verification, token issuance
│   ├── bookingController.js  # Booking creation, seat layout validation, concurrency conflict handling
│   ├── eventController.js    # Event CRUD, future date enforcement, Multer poster handling
│   └── planController.js     # Collaborative gang plan management, voting, tally generation
├── middleware/
│   ├── auth.js               # JWT verification (protect) and role verification (adminOnly)
│   └── upload.js             # Multer diskStorage, image MIME filter, 2MB size limit
├── models/
│   ├── Booking.js            # Customer booking records with seat breakdown and totals
│   ├── Event.js              # Event catalog with pricing, category, venue, and posterUrl
│   ├── Plan.js               # Collaborative group plans, invite codes, and vote schemas
│   ├── SeatReservation.js    # Atomic seat reservation holding compound unique index
│   └── User.js               # User accounts with bcrypt password hashing hook
├── routes/
│   ├── authRoutes.js         # /api/auth routes
│   ├── bookingRoutes.js      # /api/bookings routes
│   ├── eventRoutes.js        # /api/events routes
│   ├── planRoutes.js         # /api/plans routes
│   └── venueRoutes.js        # /api/venues routes
├── uploads/                  # Storage directory for uploaded poster images
├── seed.js                   # Database seeder initializing admin account and sample events
├── server.js                 # Express server configuration & route registration
└── test-*.js                 # Comprehensive automated unit test suites
```

---

## 5.2 The Express Middleware Pipeline
Every request to the Express server passes through a linear pipeline:
```
Incoming HTTP Request
       │
       ▼
1. cors() ──────────────────────────► Enables Cross-Origin Resource Sharing (port 3000 -> 5000)
       │
       ▼
2. express.json() ──────────────────► Parses application/json body into req.body
       │
       ▼
3. express.urlencoded() ────────────► Parses URL-encoded form data
       │
       ▼
4. express.static('/uploads') ──────► Serves static event poster images from disk
       │
       ▼
5. requireDB ───────────────────────► Checks mongoose.connection.readyState !== 1; returns HTTP 503 if DB is offline
       │
       ▼
6. Route Matching (/api/...) ───────► Dispatches to appropriate route module
       │
       ▼
7. protect / adminOnly ─────────────► Validates JWT and verifies role (if route is protected)
       │
       ▼
8. Controller Function ─────────────► Executes business logic & database queries
       │
       ▼
9. Centralized Error Handler ──────► Catches unhandled errors; formats { message, status } JSON
```

---

## 5.3 Detailed Request Trace: Customer Authentication (Login)
```
1. User enters email and password into Login.jsx form and clicks "Login".
2. Frontend api.post('/auth/login', { email, password }) sends POST request to Express.
3. Express server receives request on /api/auth/login.
4. requireDB middleware verifies MongoDB readyState === 1.
5. authController.login() executes:
   a. Checks if email and password are provided (returns 400 if empty).
   b. Queries User.findOne({ email: email.toLowerCase().trim() }).
   c. If user not found, returns 401 ("Invalid email or password").
   d. Calls user.comparePassword(password) which invokes bcrypt.compare().
   e. If false, returns 401 ("Invalid email or password").
   f. If true, calls generateToken(user) which signs { id: user._id, role: user.role } using process.env.JWT_SECRET.
6. Returns HTTP 200 with JSON payload: { message, user: { id, name, email, role }, token }.
7. AuthContext receives response, writes token to localStorage.setItem('bookease_token', data.token), and updates state.
8. User is programmatically navigated to their destination or homepage.
```

---

## 5.4 Detailed Request Trace: Creating a Booking (With Concurrency Control)
```
1. Customer reviews order at /booking/review and clicks "Confirm Booking".
2. Frontend sends POST /api/bookings with body { eventId, seatIds: ["A1", "A2"] } and Bearer Token header.
3. protect middleware intercepts request:
   a. Extracts token from Authorization header.
   b. Calls jwt.verify(token, secret).
   c. Queries User.findById(decoded.id).select("-password").
   d. Attaches authenticated user to req.user and calls next().
4. bookingController.createBooking() executes:
   a. Rejects duplicate seats in request using new Set().
   b. Finds Event by eventId; verifies isPublished === true and event date is in the future.
   c. Loops over seatIds: calls validateSeatForLayout(seatId, event.layout).
      - Checks row letter exists in venue layout (e.g. A-H).
      - Checks column number is within bounds (1-12).
      - Assigns VIP or Regular price based on layout.vipRows.
   d. Computes subtotal, adds 5% convenience fee, computes total.
   e. Creates new Booking document with status: "CONFIRMED".
   f. Saves booking document to MongoDB.
   g. Prepares SeatReservation documents for each seat: [{ event, seatId: "A1", booking, user }, ...].
   h. Calls SeatReservation.insertMany(reservationDocs, { ordered: true }).
5. SCENARIO A: NO CONFLICT
   - Unique compound index { event: 1, seatId: 1 } validates successfully.
   - Populates event details on booking.
   - Responds HTTP 201 Created with confirmed booking details.
6. SCENARIO B: CONCURRENCY CONFLICT (Double-Booking Race Condition)
   - MongoDB throws Error 11000 (Duplicate Key Error).
   - catch (error) block catches error.code === 11000.
   - Executes Rollback:
     * SeatReservation.deleteMany({ booking: createdBookingId })
     * Booking.findByIdAndDelete(createdBookingId)
   - Responds HTTP 409 Conflict: { message: "One or more of your selected seats have just been booked...", conflict: true }.
   - Frontend captures error.conflict === true and alerts user to re-select seats.
```

---

# PART 6 — MongoDB Database Design & Mongoose Schemas

## 6.1 Database Schema Audit Table

| Model | Purpose | Important Fields | Validation Rules | Relationships | Indexes |
|---|---|---|---|---|---|
| **`User`** | Stores customer and administrator accounts | `name`, `email`, `password`, `role` | `email`: unique, regex match; `password`: minlength 6; `role`: enum `['customer', 'admin']` | One-to-Many with `Booking` and `Plan` | `email: 1` (unique) |
| **`Event`** | Stores published events, pricing, and venue assignments | `title`, `description`, `category`, `city`, `venue`, `layout`, `date`, `time`, `regularPrice`, `vipPrice`, `posterUrl`, `isPublished`, `createdBy` | `category`: enum of 6 categories; `layout`: enum `['concert', 'theatre', 'conference', 'stadium']`; prices: min 1; date/time: validated server-side | `createdBy` -> `User` (`ObjectId`, `ref: 'User'`) | `date: 1`, `city: 1`, `category: 1` |
| **`Booking`** | Stores confirmed customer orders with seat details and prices | `bookingReference`, `user`, `event`, `seats` (array of subdocuments), `subtotal`, `convenienceFee`, `total`, `status` | `bookingReference`: unique, uppercase; prices/totals: min 0; `status`: enum `['CONFIRMED', 'CANCELLED']` | `user` -> `User` (`ref: 'User'`); `event` -> `Event` (`ref: 'Event'`) | `bookingReference: 1` (unique), `user: 1` |
| **`SeatReservation`** | Enforces atomic seat reservation and stops double bookings | `event`, `seatId`, `booking`, `user`, `reservedAt` | `seatId`: required string (e.g. `A1`); all references required | `event` -> `Event`; `booking` -> `Booking`; `user` -> `User` | **Compound Unique:** `{ event: 1, seatId: 1 }` (unique: true) |
| **`Plan`** | Manages collaborative gang event shortlists and votes | `title`, `description`, `inviteCode`, `createdBy`, `creatorName`, `events` (array of IDs), `votes` (array of subdocs) | `inviteCode`: unique 8-char uppercase hex; `title`: maxlength 120 | `createdBy` -> `User`; `events` -> `[Event]`; `votes.eventId` -> `Event` | `inviteCode: 1` (unique) |

---

## 6.2 Entity-Relationship (ER) Diagram
```mermaid
erDiagram
    USER ||--o{ BOOKING : "places"
    USER ||--o{ PLAN : "creates"
    USER ||--o{ EVENT : "publishes (admin)"
    EVENT ||--o{ BOOKING : "booked in"
    EVENT ||--o{ SEAT_RESERVATION : "reserves seat for"
    EVENT ||--o{ PLAN : "shortlisted in"
    BOOKING ||--|{ SEAT_RESERVATION : "contains"
    PLAN ||--o{ VOTE : "contains"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string password
        string role
        date createdAt
    }

    EVENT {
        ObjectId _id PK
        string title
        string category
        string city
        string venue
        string layout
        string date
        string time
        number regularPrice
        number vipPrice
        string posterUrl
        boolean isPublished
        ObjectId createdBy FK
    }

    BOOKING {
        ObjectId _id PK
        string bookingReference UK
        ObjectId user FK
        ObjectId event FK
        array seats
        number subtotal
        number convenienceFee
        number total
        string status
        date createdAt
    }

    SEAT_RESERVATION {
        ObjectId _id PK
        ObjectId event FK
        string seatId
        ObjectId booking FK
        ObjectId user FK
        date reservedAt
    }

    PLAN {
        ObjectId _id PK
        string title
        string inviteCode UK
        ObjectId createdBy FK
        string creatorName
        array events
        array votes
        date createdAt
    }

    VOTE {
        string voterId
        string voterName
        ObjectId eventId FK
        date votedAt
    }
```

---

## 6.3 Why Database Unique Indexes Outperform Frontend Validation
In a viva, examiners will ask: *"Why can't you just check if a seat is booked in React before letting the user click checkout?"*

**The Answer:**
- **Network Latency & Race Conditions:** Two users (User A and User B) can open the seat map at 10:00:00 AM when seat `B4` is free. Both users see green ("Available") seats on their screens.
- User A clicks "Confirm" at 10:00:02 AM.
- User B clicks "Confirm" at 10:00:02.100 AM (100 milliseconds later).
- Frontend checks are completely blind to concurrent actions happening on another computer.
- Only the database engine can serialize concurrent writes. With MongoDB's compound unique index `{ event: 1, seatId: 1 }`, the database engine accepts User A's insert and **immediately throws a Duplicate Key Exception (Code 11000)** for User B.
- BookEase catches this error, safely rolls back User B's pending booking, and returns HTTP 409 Conflict.

---

# PART 7 — Authentication, Authorization & Security

## 7.1 Password Hashing with Bcrypt
- **Mechanism:** In `server/models/User.js`, a Mongoose pre-save hook intercepts user creation or password updates:
```javascript
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});
```
- **Why Salt Rounds Matter:** A salt round of 10 means bcrypt applies $2^{10} = 1024$ hashing iterations. This makes brute-force dictionary attacks and pre-computed rainbow table lookups computationally infeasible.
- **Verification:** `user.comparePassword(enteredPassword)` executes `bcrypt.compare()` which hashes the input with the original stored salt and compares the hashes in constant time to prevent timing attacks.

---

## 7.2 JWT Token Generation and Verification
- **Token Creation (`server/controllers/authController.js`):**
```javascript
const generateToken = (user) => {
  const secret = process.env.JWT_SECRET || "bookease_dev_jwt_secret";
  return jwt.sign(
    { id: user._id, role: user.role },
    secret,
    { expiresIn: "7d" }
  );
};
```
- **Structure of the JWT:**
  1. *Header:* Algorithm (`HS256`) and Token Type (`JWT`).
  2. *Payload:* Authenticated User ID (`id`), Role (`customer` or `admin`), Expiration timestamp (`exp: 7d`).
  3. *Signature:* HMAC-SHA256 hash of `(header + payload, JWT_SECRET)`.
- **Token Verification (`server/middleware/auth.js`):**
  - Extracts token from header `Authorization: Bearer <token>`.
  - Verifies signature using `jwt.verify()`.
  - Fetches fresh user document from MongoDB excluding the password (`.select("-password")`).
  - Attaches user object to `req.user`.

---

## 7.3 Authentication vs. Authorization
- **Authentication:** Answers *"Who are you?"* (Handled by `protect` middleware verifying the user's JWT).
- **Authorization:** Answers *"What are you allowed to do?"* (Handled by `adminOnly` middleware verifying `req.user.role === 'admin'`).

---

## 7.4 Security Vulnerability Assessment & Defensive Protections in BookEase
1. **Privilege Escalation Defense:**
   - In `server/controllers/authController.js` (L38–L43), public registration strictly hardcodes `role: "customer"`. Even if a malicious user submits `{ "role": "admin" }` in their POST request body, the backend ignores it. Admin accounts can only be initialized via the secure server-side seed script.
2. **Untrusted Pricing Defense:**
   - In `server/controllers/bookingController.js` (L86–L108), the backend **completely ignores any price or total sent from the frontend**. The server independently looks up the event in MongoDB, revalidates whether each seat is VIP or Regular against the venue layout, and computes the subtotal and 5% fee on the server.
3. **Restricted File Uploads (Multer):**
   - Whitelists only image MIME types (`image/jpeg`, `image/png`, `image/webp`).
   - Limits file size to 2 MB to prevent Denial of Service (DoS) disk exhaustion attacks.
   - Generates randomized unique filenames (`poster-<timestamp>-<random>.jpg`) to prevent path traversal attacks or overwriting system files.
4. **Ownership Verification:**
   - Customers can only view their own booking tickets (`booking.user.toString() === req.user._id.toString()`). Attempting to view another customer's ticket returns HTTP 403 Forbidden.

---

# PART 8 — Booking System & Smart Seat Recommender Engine

## 8.1 The Complete Seat-Booking Lifecycle
```
[Select Event] ──> [Load Venue Layout & Booked Seats] ──> [Render Interactive Grid]
                                                                  │
                                                ┌─────────────────┴─────────────────┐
                                                ▼                                   ▼
                                       [Manual Click]                   [Smart Recommender]
                                                │                                   │
                                                └─────────────────┬─────────────────┘
                                                                  ▼
                                                       [Review Order & 5% Fee]
                                                                  │
                                                                  ▼
                                                     [Backend Price Revalidation]
                                                                  │
                                                                  ▼
                                                     [Atomic Seat Reservation]
                                                                  │
                                                ┌─────────────────┴─────────────────┐
                                                ▼                                   ▼
                                         [HTTP 201 Success]                 [HTTP 409 Conflict]
                                                │                                   │
                                        [Admission Pass]                   [Rollback & Refresh]
```

---

## 8.2 Real Pricing Formula & Convenience Fee
The platform applies a uniform, transparent pricing formula calculated strictly on the backend:
$$\text{Subtotal} = \sum_{i=1}^{n} \text{SeatPrice}_i$$
$$\text{Convenience Fee} = \text{round}(\text{Subtotal} \times 0.05)$$
$$\text{Total Amount} = \text{Subtotal} + \text{Convenience Fee}$$
Where:
- $\text{SeatPrice}_i = \text{VIP Price}$ if row is in `layoutConfig.vipRows`.
- $\text{SeatPrice}_i = \text{Regular Price}$ otherwise.

---

## 8.3 The Four Recommendation Preference Modes
The Smart Seat Picker (`client/src/utils/seatRecommender.js`) implements a deterministic heuristic scoring algorithm across four modes:

```
┌────────────────────────────────────────────────────────────────────────┐
│                   RECOMMENDATION HEURISTIC ENGINE                      │
├─────────────────────┬──────────────────────────────────────────────────┤
│ 1. SIT TOGETHER     │ Maximizes contiguous grouping in single row;     │
│                     │ strictly rejects aisle crossings.                │
├─────────────────────┼──────────────────────────────────────────────────┤
│ 2. BEST VIEW        │ Targets center stalls/middle rows; maximizes     │
│                     │ central sightline bonus: 35 - distFromCenter*4.5 │
├─────────────────────┼──────────────────────────────────────────────────┤
│ 3. LOWEST PRICE     │ Maximizes price-saving ratio: (1 - price/max)*60;│
│                     │ prioritizes Regular tier within budget.          │
├─────────────────────┼──────────────────────────────────────────────────┤
│ 4. CLOSER TO STAGE  │ Targets Row A / VIP rows; proximity bonus:       │
│                     │ stageProximity * 12 + frontBonus (25).           │
└─────────────────────┴──────────────────────────────────────────────────┘
```

---

## 8.4 Physical Aisle Separation & Adjacency Guarantee
In venue layouts (such as the standard `concert` layout with 12 columns and an aisle after column 6):
- Section 1 (Left Arena): Columns 1 through 6.
- Section 2 (Right Arena): Columns 7 through 12.

**The Algorithm Guarantee:**
```javascript
// client/src/utils/seatRecommender.js (Lines 199-207)
for (const sec of sections) {
  if (sec.width < numCount) continue;

  for (let startCol = sec.startCol; startCol <= sec.endCol - numCount + 1; startCol++) {
    // candidate seats are strictly bounded within sec.startCol and sec.endCol
  }
}
```
Because the candidate block loop is strictly bounded by `sec.endCol - numCount + 1`, a requested party of 4 seats starting at Column 5 can **never** pick `[5, 6, 7, 8]`. The loop for Section 1 terminates at `6 - 4 + 1 = 3`, meaning candidates can only start at Column 1, 2, or 3. This mathematically guarantees that aisle crossing is impossible.

---

## 8.5 Recommendation vs. Reservation Distinction
In an academic viva, clarify this vital technical distinction:
- **Recommendation:** A client-side or non-persisted heuristic suggestion that identifies optimal available seat coordinates matching user preferences. It holds **no locks** in the database.
- **Reservation:** An atomic database record created in the `SeatReservation` collection backed by a unique index that permanently claims the seat for a specific booking.

---

## 8.6 Is the Recommender "Machine Learning"?
**No.** The recommender is a **deterministic rule-based heuristic algorithm**.
- *Difference:* Machine learning models require training on historical datasets (e.g. past booking behaviors, user clickstreams) and generate probabilistic predictions using neural networks or regression. BookEase uses explicit mathematical scoring rules, geometry calculations, and boundary constraints.
- *Why Rule-Based is Superior Here:* Seating layout rules require 100% deterministic guarantees. An ML model might probabilistically suggest seats across an aisle; our heuristic mathematically guarantees that physical aisle crossings can never occur.

---

# PART 9 — Deep-Dive: The Three Signature Features

## 9.1 Feature 1: "Aaj Kya Scene Hai?" (Mood-Based Guided Event Matcher)
- **Frontend File:** [`client/src/pages/GuidedFinder.jsx`](file:///c:/Users/TVISHA/OneDrive/Desktop/bookease-v2/client/src/pages/GuidedFinder.jsx)
- **Purpose:** An interactive, multi-step discovery wizard for users who do not know what they want to attend.
- **User Inputs:**
  1. *City Selection:* All India, Mumbai, Delhi, Bengaluru, Pune.
  2. *Vibe / Mood:* Live Concerts, Standup Comedy, Theatre, Tech Summits, Live Sports, Campus Fests.
  3. *Budget Range:* Any Budget, Under ₹500, Under ₹1,000, Under ₹2,500, ₹2,500+ VIP.
  4. *Timing:* Anytime, This Weekend, Next 7 Days, This Month.
- **Scoring Weights:**
  - City Match: +30 points (-40 penalty if mismatch).
  - Vibe Match: +35 points (-30 penalty if mismatch).
  - Budget Match: +25 points (-20 penalty if over budget).
  - Date Match: +10 points.
- **Outcome:** Normalizes score to 10–100%. Generates human-readable match explanations (e.g. `95% Match: Happening in Mumbai • Matches your Music Concert mood • Comfortably under your ₹2,500 budget`).

---

## 9.2 Feature 2: "Plan With Your Gang" (Collaborative Shortlist & Voting Room)
- **Files:**
  - Model: [`server/models/Plan.js`](file:///c:/Users/TVISHA/OneDrive/Desktop/bookease-v2/server/models/Plan.js)
  - Controller: [`server/controllers/planController.js`](file:///c:/Users/TVISHA/OneDrive/Desktop/bookease-v2/server/controllers/planController.js)
  - Routes: [`server/routes/planRoutes.js`](file:///c:/Users/TVISHA/OneDrive/Desktop/bookease-v2/server/routes/planRoutes.js)
  - Frontend: [`client/src/pages/GroupPlan.jsx`](file:///c:/Users/TVISHA/OneDrive/Desktop/bookease-v2/client/src/pages/GroupPlan.jsx)
- **How It Works:**
  1. *Creation:* Authenticated customer creates a plan with a title and shortlisted events.
  2. *Invite Code:* Backend generates an 8-character uppercase alphanumeric code using `crypto.randomBytes(4).toString("hex").toUpperCase()`.
  3. *Public Room:* Friends open `/plans/:inviteCode` without requiring login.
  4. *Voting:* Friends enter their name and cast a vote for their preferred event.
  5. *Deduplication:* The backend checks `plan.votes.findIndex((v) => v.voterId === voterId)`. If the voter has already voted, it updates their existing vote rather than adding a duplicate count.
  6. *Live Leader:* `plan.getTallySummary()` aggregates votes per event and identifies the leading event (`leaderId`) to lock in the winning plan.

---

## 9.3 Feature 3: Smart Seat Picker
- **Files:**
  - Algorithm: [`client/src/utils/seatRecommender.js`](file:///c:/Users/TVISHA/OneDrive/Desktop/bookease-v2/client/src/utils/seatRecommender.js)
  - Component: [`client/src/components/SmartRecommender.jsx`](file:///c:/Users/TVISHA/OneDrive/Desktop/bookease-v2/client/src/components/SmartRecommender.jsx)
  - Unit Tests: [`server/test-recommender-unit.js`](file:///c:/Users/TVISHA/OneDrive/Desktop/bookease-v2/server/test-recommender-unit.js) (37 automated tests)
- **Core Capabilities:**
  - Supports 4 distinct venue layouts (`concert`, `theatre`, `conference`, `stadium`).
  - Pre-scans venue availability and reports honest diagnostic messages when seats are sold out, when groups cannot fit in any section, or when budgets fall short.
  - Computes exact subtotal, convenience fee, and total with fee before applying selection to the map.

---

# PART 10 — Complete REST API Reference

All requests and responses use standard JSON payloads (except image upload endpoints which use `multipart/form-data`).

---

## 10.1 Authentication Endpoints (`/api/auth`)

### 1. Register User
- **Method & URL:** `POST /api/auth/register`
- **Access:** Public
- **Request Body:**
```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "password": "password123"
}
```
- **Success Response (HTTP 201):**
```json
{
  "message": "Registration successful.",
  "user": {
    "id": "671aa100f91b2c3d4e5f6789",
    "name": "Aarav Sharma",
    "email": "aarav@example.com",
    "role": "customer"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```
- **Errors:** 400 (Missing fields, password <6 chars, email already in use), 500 (Server error).
- **Frontend Caller:** `client/src/pages/Register.jsx`

### 2. Login User
- **Method & URL:** `POST /api/auth/login`
- **Access:** Public
- **Request Body:**
```json
{
  "email": "aarav@example.com",
  "password": "password123"
}
```
- **Success Response (HTTP 200):**
```json
{
  "message": "Login successful.",
  "user": {
    "id": "671aa100f91b2c3d4e5f6789",
    "name": "Aarav Sharma",
    "email": "aarav@example.com",
    "role": "customer"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```
- **Errors:** 400 (Missing email/password), 401 (Invalid email or password).
- **Frontend Caller:** `client/src/pages/Login.jsx`, `AdminLogin.jsx`

### 3. Get Authenticated User Profile
- **Method & URL:** `GET /api/auth/me`
- **Access:** Private (`protect`)
- **Headers:** `Authorization: Bearer <token>`
- **Success Response (HTTP 200):**
```json
{
  "user": {
    "id": "671aa100f91b2c3d4e5f6789",
    "name": "Aarav Sharma",
    "email": "aarav@example.com",
    "role": "customer"
  }
}
```
- **Errors:** 401 (Missing or invalid token).
- **Frontend Caller:** `client/src/context/AuthContext.jsx`

---

## 10.2 Event Endpoints (`/api/events`)

### 1. Get Published Upcoming Events
- **Method & URL:** `GET /api/events?category=Music Concert&city=Mumbai&search=Neon`
- **Access:** Public
- **Query Parameters:** `category`, `city`, `search` (optional)
- **Success Response (HTTP 200):**
```json
{
  "events": [
    {
      "_id": "671ab200f91b2c3d4e5f0001",
      "title": "Neon Horizons Live",
      "category": "Music Concert",
      "city": "Mumbai",
      "venue": "Skyline Arena",
      "layout": "concert",
      "date": "2026-11-20",
      "time": "19:30",
      "regularPrice": 2500,
      "vipPrice": 5000,
      "posterUrl": "/uploads/poster-concert.svg",
      "isPublished": true
    }
  ]
}
```
- **Frontend Caller:** `client/src/pages/Events.jsx`, `Home.jsx`, `GuidedFinder.jsx`

### 2. Get Single Event Details with Layout Config
- **Method & URL:** `GET /api/events/:id`
- **Access:** Public
- **Success Response (HTTP 200):**
```json
{
  "event": {
    "_id": "671ab200f91b2c3d4e5f0001",
    "title": "Neon Horizons Live",
    "layout": "concert",
    "regularPrice": 2500,
    "vipPrice": 5000
  },
  "layoutConfig": {
    "layoutType": "concert",
    "rows": 8,
    "cols": 12,
    "vipRows": ["A", "B"],
    "aisles": [6],
    "sections": [
      { "name": "Left Arena", "startCol": 1, "endCol": 6 },
      { "name": "Right Arena", "startCol": 7, "endCol": 12 }
    ]
  }
}
```
- **Frontend Caller:** `client/src/pages/EventDetails.jsx`, `SeatSelection.jsx`

### 3. Create Event (Admin Only)
- **Method & URL:** `POST /api/events`
- **Access:** Private (`protect` + `adminOnly`)
- **Content-Type:** `multipart/form-data`
- **Body:** `title`, `description`, `category`, `city`, `venue`, `date`, `time`, `regularPrice`, `vipPrice`, `poster` (file)
- **Success Response (HTTP 201):**
```json
{
  "message": "Event successfully created and published.",
  "event": { "_id": "671ab...", "title": "New Event", "posterUrl": "/uploads/poster-172985.jpg" }
}
```
- **Errors:** 400 (Validation failure, past date, VIP < regular), 403 (Forbidden: not admin).
- **Frontend Caller:** `client/src/pages/admin/CreateEvent.jsx`

---

## 10.3 Booking Endpoints (`/api/bookings`)

### 1. Create Booking & Reserve Seats
- **Method & URL:** `POST /api/bookings`
- **Access:** Private (`protect`)
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
```json
{
  "eventId": "671ab200f91b2c3d4e5f0001",
  "seatIds": ["A1", "A2"]
}
```
- **Success Response (HTTP 201):**
```json
{
  "message": "Booking confirmed successfully.",
  "booking": {
    "_id": "671ac300f91b2c3d4e5f1111",
    "bookingReference": "BE-K9M2P4",
    "event": { "title": "Neon Horizons Live", "date": "2026-11-20" },
    "seats": [
      { "seatId": "A1", "row": "A", "col": 1, "tier": "VIP", "price": 5000 },
      { "seatId": "A2", "row": "A", "col": 2, "tier": "VIP", "price": 5000 }
    ],
    "subtotal": 10000,
    "convenienceFee": 500,
    "total": 10500,
    "status": "CONFIRMED"
  }
}
```
- **Conflict Response (HTTP 409):**
```json
{
  "message": "One or more of your selected seats have just been booked by another customer. Please choose different seats.",
  "conflict": true
}
```
- **Frontend Caller:** `client/src/pages/ReviewBooking.jsx`

### 2. Get Booked Seats for an Event
- **Method & URL:** `GET /api/bookings/event/:eventId/seats`
- **Access:** Public
- **Success Response (HTTP 200):**
```json
{
  "eventId": "671ab200f91b2c3d4e5f0001",
  "bookedSeats": ["A1", "A2", "C4", "C5"]
}
```
- **Frontend Caller:** `client/src/pages/SeatSelection.jsx`

### 3. Get User's Booking History
- **Method & URL:** `GET /api/bookings/my-bookings`
- **Access:** Private (`protect`)
- **Success Response (HTTP 200):**
```json
{
  "bookings": [
    {
      "_id": "671ac300f91b2c3d4e5f1111",
      "bookingReference": "BE-K9M2P4",
      "event": { "title": "Neon Horizons Live", "city": "Mumbai" },
      "total": 10500,
      "createdAt": "2026-10-25T14:30:00.000Z"
    }
  ]
}
```
- **Frontend Caller:** `client/src/pages/MyBookings.jsx`

---

## 10.4 Group Plan Endpoints (`/api/plans`)

### 1. Create Gang Plan
- **Method & URL:** `POST /api/plans`
- **Access:** Private (`protect`)
- **Request Body:**
```json
{
  "title": "Weekend Gig Squad",
  "description": "Shortlist for Saturday night out",
  "eventIds": ["671ab200f91b2c3d4e5f0001", "671ab200f91b2c3d4e5f0002"]
}
```
- **Success Response (HTTP 201):**
```json
{
  "success": true,
  "message": "Gang plan created successfully!",
  "inviteCode": "8F3A2B1C",
  "plan": { "_id": "671ad400...", "title": "Weekend Gig Squad" },
  "summary": { "totalVotes": 0, "leaderId": null }
}
```
- **Frontend Caller:** `client/src/pages/GroupPlan.jsx`

### 2. Lookup Plan by Invite Code
- **Method & URL:** `GET /api/plans/code/:inviteCode`
- **Access:** Public
- **Success Response (HTTP 200):**
```json
{
  "success": true,
  "plan": {
    "title": "Weekend Gig Squad",
    "inviteCode": "8F3A2B1C",
    "creatorName": "Aarav Sharma",
    "events": [ { "_id": "671ab2...", "title": "Neon Horizons Live" } ]
  },
  "summary": {
    "totalVotes": 3,
    "leaderId": "671ab2...",
    "tally": {
      "671ab2...": { "count": 2, "voters": [{ "name": "Pooja" }, { "name": "Rohan" }] }
    }
  }
}
```
- **Frontend Caller:** `client/src/pages/GroupPlan.jsx`

### 3. Cast or Change Vote
- **Method & URL:** `POST /api/plans/code/:inviteCode/vote`
- **Access:** Public
- **Request Body:**
```json
{
  "voterId": "voter_98765",
  "voterName": "Pooja Mehta",
  "eventId": "671ab200f91b2c3d4e5f0001"
}
```
- **Success Response (HTTP 200):**
```json
{
  "success": true,
  "message": "Vote recorded for Pooja Mehta!",
  "summary": { "totalVotes": 4, "leaderId": "671ab200f91b2c3d4e5f0001" }
}
```
- **Frontend Caller:** `client/src/pages/GroupPlan.jsx`

---

# PART 11 — Testing, Verification & Debugging Guide

## 11.1 Test Suite Breakdown
The project includes an automated suite of **105 targeted unit tests** running under Node.js:

| Test File | Focus Area | Concepts Verified | Pass Count |
|---|---|---|---|
| `server/test-auth-unit.js` | Authentication & JWT | Bcrypt hashing, password compare, token generation, 3-part JWT format, `adminOnly` guard | 9 / 9 |
| `server/test-events-unit.js` | Event Validation | Future date checking, venue catalog lookup, layout binding, ticket pricing constraints, Multer MIME filters | 20 / 20 |
| `server/test-booking-unit.js` | Booking & Concurrency | Layout column/row bounds, duplicate seat detection, server pricing recalculation, fee computation, reference code format, MongoDB 11000 conflict mapping, customer ownership checks | 21 / 21 |
| `server/test-recommender-unit.js` | Smart Seat Recommender | Left arena blocks, right arena blocks, **critical aisle crossing rejection (seats 5,6,7,8)**, middle booked seat handling, budget limits, all 4 preference modes, multi-section theatre layout | 37 / 37 |
| `server/test-plans-unit.js` | Collaborative Plans | 8-char invite code generation, initial zero vote tallies, voting & leader identification, duplicate vote prevention on vote change, creator ownership | 18 / 18 |
| **TOTAL** | **Entire Platform** | **All core business logic & syllabus concepts** | **105 / 105 (100%)** |

---

## 11.2 How to Run Tests and Servers
1. **Run Full Test Suite:**
   ```bash
   npm test
   ```
2. **Start Backend Server:**
   ```bash
   npm run server
   # Server listens on http://localhost:5000
   ```
3. **Start Frontend Client:**
   ```bash
   npm run client
   # Vite development server runs on http://localhost:3000
   ```
4. **Seed Database with Sample Data:**
   ```bash
   npm run seed
   # Creates admin@bookease.com (admin123) and sample events
   ```
5. **Compile Client for Production:**
   ```bash
   npm run build:client
   # Generates optimized bundle in client/dist/
   ```

---

## 11.3 Common Errors & Debugging Playbook
- **Error: `EADDRINUSE: address already in use :::5000`**
  - *Cause:* A zombie Node.js process is already occupying port 5000.
  - *Fix:* In PowerShell, run `Get-Process -Name node | Stop-Process` or change the port in `server/.env`.
- **Error: `HTTP 503: Database unavailable: MongoDB is not connected`**
  - *Cause:* Local MongoDB service is stopped.
  - *Fix:* Start MongoDB via Windows Services (`net start MongoDB`) or verify connection string in `server/.env`.
- **Error: `HTTP 401: Not authorized. Invalid or expired token.`**
  - *Cause:* The JWT in `localStorage` has expired or the server's `JWT_SECRET` changed upon restart.
  - *Fix:* Log out and log back in to generate a fresh token.
- **Error: `HTTP 409: One or more of your selected seats have just been booked`**
  - *Cause:* Normal concurrency conflict! Another user booked the seat first.
  - *Fix:* Re-fetch seats from the map and pick another available seat.

---

# PART 12 — Comprehensive Viva Preparation & Presentation Scripts

## 12.1 Level 1: Fundamentals (Academic Definitions)

### Q1: What is the MERN stack?
**Answer:** "MERN is an acronym for a full-stack JavaScript architecture consisting of **MongoDB** (document database), **Express.js** (backend web framework), **React.js** (frontend library for reactive user interfaces), and **Node.js** (JavaScript runtime environment). In BookEase, JavaScript is used consistently across both client and server."

### Q2: What is the difference between props and state in React?
**Answer:** "**Props** (properties) are read-only inputs passed from a parent component to a child component to configure it. **State** is an internal, mutable data store managed within a component via the `useState` hook. When state changes, React automatically re-renders the component to update the DOM."

### Q3: What is a REST API?
**Answer:** "A REST (Representational State Transfer) API is an architectural style for client-server communication using standard HTTP methods: `GET` to retrieve data, `POST` to create resources, `PUT`/`PATCH` to update, and `DELETE` to remove. It is stateless, meaning every request must contain all necessary information, such as authentication headers."

### Q4: What does middleware do in Express?
**Answer:** "Middleware functions have access to the `req` (request) object, `res` (response) object, and the `next` function in the application’s request-response cycle. They perform tasks like parsing JSON bodies, validating authentication tokens, checking database connectivity, or halting requests with error status codes."

### Q5: What is a JWT and how does it work?
**Answer:** "A JSON Web Token is a compact, URL-safe token format consisting of three base64url-encoded parts separated by dots: Header, Payload, and Signature. The server signs the payload with a private secret key. The client stores it and sends it in the `Authorization` header, allowing the server to authenticate requests statelessly without database session lookups."

---

## 12.2 Level 2: Project-Specific Implementation Questions

### Q6: Why did you choose Vite over Create React App (CRA)?
**Answer:** "Create React App uses Webpack, which bundles the entire application before starting the dev server, resulting in slow startup and hot reload times. Vite leverages native ES Modules (ESM) in the browser, providing instant server start and lightning-fast Hot Module Replacement (HMR). Furthermore, CRA is officially deprecated by the React team."

### Q7: How does BookEase prevent two users from booking the same seat simultaneously?
**Answer:** "We use a database-level **compound unique index** on the `SeatReservation` collection: `{ event: 1, seatId: 1 }`. When two users submit bookings for the same seat at the same time, MongoDB's storage engine serializes the write operations. The first insert succeeds; the second insert immediately throws a Duplicate Key Exception (Code 11000). Our backend catches this error, triggers an application-level rollback of the pending booking, and returns HTTP 409 Conflict to the client."

### Q8: How does the Smart Seat Picker avoid recommending seats across aisles?
**Answer:** "Our layout configuration explicitly defines physical sections (for example, Left Arena: Columns 1–6, Right Arena: Columns 7–12). The recommendation engine generates candidate blocks strictly bounded between each section's `startCol` and `endCol`. Because candidates cannot exceed `sec.endCol - numCount + 1`, a block can never bridge columns across an aisle."

### Q9: How are ticket prices validated to prevent tampering?
**Answer:** "The frontend ticket prices are treated purely as UI display values. When the booking request arrives at `POST /api/bookings`, the backend looks up the event in MongoDB, validates each seat against the venue's layout configuration (`LAYOUT_CONFIGS`), determines whether it is VIP or Regular, and recalculates the subtotal and 5% fee entirely on the server."

### Q10: How does the 'Plan With Your Gang' feature handle voting without requiring all friends to register?
**Answer:** "The plan creator must be logged in to create a plan. However, to eliminate friction for group members, friends access the plan using a unique 8-character invite code. Each participant enters their name, generating a unique `voterId`. The backend stores votes in a subdocument array and deduplicates votes by checking if the `voterId` already exists, allowing friends to change their vote without inflating vote totals."

---

## 12.3 Level 3: Deep Technical Questions

### Q11: Why is frontend validation alone insufficient for web security?
**Answer:** "Frontend validation (like HTML5 `required` or React state checks) only improves user experience by giving immediate feedback. Anyone can bypass frontend validation by using tools like Postman, curl, or browser developer consoles to send raw HTTP requests directly to the API. Security, data integrity, pricing calculations, and authorization must always be enforced on the backend server."

### Q12: What is the difference between synchronous and asynchronous code in Node.js?
**Answer:** "Node.js runs on a single-threaded event loop. **Synchronous** operations block the thread until they complete, preventing the server from handling other incoming requests. **Asynchronous** operations (like database queries or file reading) delegate work to libuv worker threads and return a Promise. The event loop continues processing other requests, resuming the async function once the Promise resolves."

### Q13: What is the difference between `ObjectId` and a simple string ID in MongoDB?
**Answer:** "A MongoDB `ObjectId` is a 12-byte BSON type comprising a 4-byte timestamp, a 5-byte random value unique to the machine and process, and a 3-byte incrementing counter. It guarantees global uniqueness, is indexable, and encodes its creation time. Mongoose uses `ObjectId` references with `ref` to populate related documents across collections."

### Q14: How does BookEase handle database disconnections gracefully?
**Answer:** "In `server/config/db.js`, we disable Mongoose command buffering (`mongoose.set('bufferCommands', false)`). Without this, Mongoose hangs for 10 seconds attempting to reconnect before failing. We also implement a `requireDB` middleware that checks `mongoose.connection.readyState !== 1` and fast-fails with HTTP 503 Service Unavailable, informing the user immediately that the database is offline."

### Q15: If you had 3 more months to develop BookEase, what would you add?
**Answer:** "I would add:
1. **WebSockets (Socket.io):** For real-time seat reservation locks and live group-plan voting updates without polling.
2. **Payment Gateway Integration:** Integrating Razorpay or Stripe webhook listeners to handle real transactions.
3. **Redis Caching:** Caching published event catalogs and venue layouts in Redis to reduce database read load.
4. **Automated QR Code Scanner:** A mobile scanner route for event organizers to check in attendees at venue gates."

---

## 12.4 Top 30 Most Likely Viva Questions & Quick-Reference Answers

1. **What is JSX?** — JavaScript XML; an extension that allows writing HTML-like markup inside JavaScript files, compiled to `React.createElement()` by Babel/Vite.
2. **What is a Hook in React?** — Functions starting with `use` (e.g. `useState`, `useEffect`) that allow functional components to hook into React state and lifecycle features.
3. **Why use keys in React lists?** — Keys provide a stable identity for list items, helping React's reconciliation algorithm determine which elements were added, changed, or removed.
4. **What is CORS?** — Cross-Origin Resource Sharing; a browser security policy restricting web pages from making requests to a different domain/port than the one that served the page. Handled via Express `cors()`.
5. **What is npm?** — Node Package Manager; a package registry and command-line tool used to install and manage third-party libraries.
6. **What is a single-page application (SPA)?** — A web app that loads a single HTML page and dynamically rewrites the DOM as the user navigates, avoiding full page refreshes.
7. **What is the Virtual DOM?** — An in-memory lightweight representation of the real DOM. React computes differences (diffing) and updates only changed nodes (reconciliation).
8. **What is Bcrypt salt?** — Random data concatenated with the password before hashing to ensure identical passwords do not produce identical hash values.
9. **What does `npm run build` do?** — Bundles, tree-shakes, and minifies JavaScript, CSS, and HTML into an optimized static `dist/` directory for production deployment.
10. **What is `req.params` vs `req.query`?** — `req.params` captures URL path parameters (e.g. `/events/:id`); `req.query` captures URL query string parameters (e.g. `?city=Mumbai`).
11. **What is an index in MongoDB?** — A specialized B-tree data structure that stores a small portion of the collection's data to drastically accelerate search queries from $O(N)$ to $O(\log N)$.
12. **What is a compound index?** — An index that indexes two or more fields together (e.g. `{ event: 1, seatId: 1 }`).
13. **What is the purpose of `.env`?** — To store environment-specific configurations and secrets outside version control, accessed via `process.env`.
14. **What does HTTP 401 mean?** — Unauthorized; user authentication is missing or invalid.
15. **What does HTTP 403 mean?** — Forbidden; the server knows who the user is, but the user lacks permission for the resource.
16. **What does HTTP 404 mean?** — Not Found; requested resource does not exist.
17. **What does HTTP 409 mean?** — Conflict; request cannot be completed due to a conflict with current server state (used for double bookings).
18. **What does HTTP 500 mean?** — Internal Server Error; unexpected server-side exception occurred.
19. **What does HTTP 503 mean?** — Service Unavailable; server is running but temporarily unable to handle requests (e.g. MongoDB disconnected).
20. **What is `FormData`?** — A browser API used to construct key/value pairs representing form fields, required for uploading binary files over `multipart/form-data`.
21. **What is Mongoose Population?** — The process of replacing specified paths in a document with documents from other collections (similar to a SQL `LEFT JOIN`).
22. **What is `useNavigate`?** — A React Router hook that returns an imperative navigation function allowing programmatic route transitions.
23. **What is `useLocation`?** — A React Router hook that returns the current location object representing the active URL and route state.
24. **What is `useParams`?** — A React Router hook that retrieves dynamic parameters defined in the URL route path.
25. **What is `useMemo`?** — A React hook that caches the result of an expensive calculation between re-renders when dependencies have not changed.
26. **What is the difference between `localStorage` and `sessionStorage`?** — `localStorage` persists indefinitely until explicitly cleared; `sessionStorage` is cleared automatically when the browser tab closes.
27. **What is sanitization?** — Cleaning user input (e.g. trimming whitespace, converting to lowercase) to prevent injection attacks or data corruption.
28. **How are images served in Express?** — Using `app.use('/uploads', express.static(path.join(__dirname, 'uploads')))`.
29. **What is role-based access control (RBAC)?** — Restricting system access based on user roles (`customer` vs `admin`).
30. **What does `timestamps: true` do in Mongoose?** — Automatically adds and manages `createdAt` and `updatedAt` Date fields on documents.

---

## 12.5 15 Tricky Follow-Up Questions

1. *"Why did you use `ordered: true` in `insertMany` for seat reservations?"*  
   **Answer:** "With `ordered: true`, MongoDB halts insertion on the very first duplicate key error, preventing subsequent reservations from being written and allowing our rollback handler to cleanly undo the operation."
2. *"Can a user vote multiple times in Plan With Your Gang by clearing localStorage?"*  
   **Answer:** "Yes, if they clear their `voterId` from browser storage, they would be assigned a new voter ID. In a production environment with strict vote auditing, we would require user authentication for all voting participants."
3. *"Why did you store event dates as `YYYY-MM-DD` strings instead of MongoDB Date objects?"*  
   **Answer:** "Storing dates as ISO strings avoids timezone shift bugs where a midnight UTC date shifts to the previous day in local Indian Standard Time (IST, UTC+5:30). For precise comparisons, we construct Date objects on the fly."
4. *"What happens if MongoDB goes down while the Express server is running?"*  
   **Answer:** "Our `requireDB` middleware immediately intercepts all database-dependent routes and returns HTTP 503 Service Unavailable, preventing requests from hanging for 10 seconds."
5. *"Why is `bcryptjs` used instead of native `bcrypt`?"*  
   **Answer:** "`bcryptjs` is written in pure JavaScript, eliminating the need for native C++ build tools (like Python and Visual Studio C++ Build Tools) during `npm install` on Windows environments."
6. *"How do you protect against Cross-Site Scripting (XSS) in React?"*  
   **Answer:** "React automatically escapes all string expressions embedded in JSX (`{expression}`) before rendering them to the DOM, neutralizing malicious script injection by default."
7. *"What is the purpose of `crypto.randomBytes(4)` in invite code generation?"*  
   **Answer:** "It generates cryptographically secure pseudo-random bytes, making invite codes unpredictable and unguessable."
8. *"Why did you use CSS variables instead of Tailwind CSS or Bootstrap?"*  
   **Answer:** "Custom CSS variables provide an authentic, high-fidelity Indian Pop-Culture design identity with zero external CSS library footprint and instant light/dark mode switching."
9. *"What happens to uploaded poster files if event creation fails validation?"*  
   **Answer:** "The file is saved by Multer before validation completes. In a production refactor, we would add an unlinking cleanup step (`fs.unlinkSync`) in the catch block if event document creation fails."
10. *"Why do we use `select('-password')` when fetching the user in auth middleware?"*  
    **Answer:** "To prevent the hashed password from being attached to `req.user` where it might accidentally be serialized into API responses."
11. *"Can an attendee cancel their booking?"*  
    **Answer:** "The `Booking` schema supports `status: ['CONFIRMED', 'CANCELLED']`. Cancellation routes can be enabled by releasing associated `SeatReservation` documents."
12. *"What is the time complexity of the Smart Seat Recommender?"*  
    **Answer:** "$O(R \times S \times C)$ where $R$ is rows, $S$ is sections, and $C$ is columns. Since venue layouts have small, bounded dimensions (e.g. 8 rows $\times$ 12 columns = 96 seats), the algorithm executes in under 2 milliseconds."
13. *"Why didn't you use JSON Web Tokens stored in HTTP-only cookies?"*  
    **Answer:** "Storing the JWT in `localStorage` simplified multi-client API testing and Postman demonstrations for academic evaluation. In enterprise banking, HTTP-only SameSite cookies provide superior XSS protection."
14. *"How do you test routes that require an admin token in Postman?"*  
    **Answer:** "First, send POST `/api/auth/login` with admin credentials (`admin@bookease.com`). Copy the returned `token`, go to the request's Authorization tab, select `Bearer Token`, and paste the token."
15. *"What does the `replace` flag do in `<Navigate to='...' replace />`?"*  
    **Answer:** "It replaces the current entry in the browser's history stack instead of pushing a new one, so clicking the browser's 'Back' button does not trap the user in an infinite redirect loop."

---

## 12.6 10 Common Mistakes Students Make in Full-Stack Vivas
1. **Confusing Client vs Server:** Saying React connects directly to MongoDB. *(Correction: React only talks to Express via HTTP; only Express communicates with MongoDB).*
2. **Claiming ML without ML:** Claiming a seat picker uses Machine Learning when it is a rule-based algorithm.
3. **Ignoring Backend Security:** Claiming the frontend button disabled state stops double bookings.
4. **Not Knowing Status Codes:** Saying 404 means server crashed. *(404 is Not Found; 500 is Server Error).*
5. **Saying Passwords are Encrypted:** Saying passwords are encrypted with bcrypt. *(Passwords are **hashed**, not encrypted; encryption is two-way, hashing is one-way).*
6. **Forgetting How JWTs Work:** Claiming the server stores every JWT in the database. *(JWTs are stateless; only the secret key is kept on the server).*
7. **Not Knowing How to Run the App:** Struggling with terminal commands during live demo.
8. **Claiming Features That Don't Exist:** Claiming payment gateways are live when they are simulated.
9. **Misunderstanding Props vs State:** Thinking props can be modified by the receiving child component.
10. **Inability to Trace Code:** Being unable to locate the file where a route or controller is implemented.

---

## 12.7 Presentation Scripts

### 2-Minute Presentation Script (Elevator Pitch)
> "Good morning, respected professors. Today, I am presenting **BookEase V2**, a full-stack event discovery and seat-booking platform built on the MERN stack.
>
> In existing event platforms, users struggle with decision fatigue, coordinating group plans across chat apps, and navigating dense seating maps that fail to separate physical aisles.
>
> BookEase V2 solves these problems through three signature innovations:
> First, **'Aaj Kya Scene Hai?'** — an interactive guided finder that scores events across city, mood, budget, and timing to match users with their ideal experience.
> Second, **'Plan With Your Gang'** — a collaborative shortlist where friends use a shareable invite code to vote on events with deduplicated tallies.
> Third, our **Smart Seat Picker** — a layout-aware heuristic algorithm that recommends adjacent seats while strictly respecting venue aisles, sightlines, and budget constraints across four preference modes.
>
> On the backend, we implemented strict security: bcrypt password hashing, stateless JWT authentication, and role-based admin controls. Crucially, to prevent concurrency race conditions, we implemented a **MongoDB compound unique index** on event and seat IDs, backed by automatic application-level rollback and HTTP 409 conflict responses.
>
> The application is verified by **105 automated unit tests** with a 100% pass rate. Thank you, and I look forward to your questions."

---

### 5-Minute Detailed Project Defense Script
> "Respected panel members, welcome to the demonstration of **BookEase V2**.
>
> **1. Architecture & Design Decisions:**
> BookEase is designed as a decoupled client-server web application. The frontend is built using **React 18** and **Vite** for rapid development and optimized Rollup production builds. For styling, instead of generic UI libraries, we built a custom design system inspired by vintage Indian pop-culture posters and contemporary gig art, featuring warm cream canvases, deep plum typography, and Marigold accents with full light and dark mode support.
>
> **2. The User Journey:**
> As an attendee, a user can explore live concerts, comedy nights, or sports events. If they are unsure of what to attend, they use **'Aaj Kya Scene Hai?'**, answering four simple questions about city, vibe, budget, and timing. The engine normalizes match scores from 10 to 100% with plain-language explanations.
>
> Once an event is selected, the user accesses our interactive seating map. The venue layout is loaded dynamically from our backend, supporting concert arenas, proscenium theatres, conference halls, and sports stadiums.
>
> When booking for a group, users can run the **Smart Seat Picker**. It implements four preference modes: Sit Together, Best View, Lowest Price, and Closer to Stage. Crucially, candidate seats are generated strictly within physical section boundaries, making it mathematically impossible to recommend seats separated by an aisle.
>
> **3. Booking Integrity & Concurrency Control:**
> At checkout, order summaries include a transparent 5% convenience fee. When the order is placed, our Express backend recalculates all prices independently, ignoring client totals.
>
> To solve the classic double-booking problem, we created a dedicated `SeatReservation` collection with a compound unique index on `{ event: 1, seatId: 1 }`. If two users submit bookings for the same seat at the exact same millisecond, MongoDB's storage engine enforces uniqueness. The first insert succeeds; the second throws a Duplicate Key Error (Code 11000). Our backend catches this, executes an automatic rollback deleting the pending booking, and returns HTTP 409 Conflict.
>
> **4. Social Collaboration:**
> With **'Plan With Your Gang'**, organizers create an event shortlist with an 8-character invite code. Friends join without complex registration, enter their names, and cast votes. The backend uses voter-ID tracking to allow vote changes without duplicate tally inflation.
>
> **5. Verification:**
> We developed a comprehensive test suite of **105 automated unit tests** covering authentication, event validation, concurrency conflict handling, seat recommender aisle separation, and group plan voting.
>
> I am now ready to demonstrate the live application and answer your questions."

---

## 12.8 Final Revision Cheat Sheet

```
┌────────────────────────────────────────────────────────────────────────┐
│                      BOOKEASE V2 QUICK CHEAT SHEET                     │
├──────────────────────────┬─────────────────────────────────────────────┤
│ Frontend Tech            │ React 18, Vite 5, React Router DOM 6        │
│ Backend Tech             │ Node.js, Express.js 4.21, Mongoose 8.9      │
│ Database                 │ MongoDB (Local 27017 or Atlas)              │
│ Auth Tokens              │ JWT (Signed with HS256, expires in 7 days)  │
│ Password Security        │ bcryptjs (10 salt rounds in pre-save hook)  │
│ File Uploads             │ Multer (JPEG/PNG/WebP, 2 MB size limit)     │
│ Concurrency Mechanism    │ Compound unique index: {event: 1, seatId: 1}│
│ Conflict Status Code     │ HTTP 409 Conflict (Mongo Error 11000)       │
│ DB Offline Status Code   │ HTTP 503 Service Unavailable (requireDB)    │
│ Automated Tests          │ 105 unit tests (npm test)                   │
│ Fee Calculation          │ 5% convenience fee added to subtotal        │
│ Layout Types             │ concert (8x12), theatre (6x10),             │
│                          │ conference (5x8), stadium (8x14)            │
│ Recommender Preferences  │ sit_together, best_view, lowest_price,      │
│                          │ closer_to_stage                             │
│ Invite Code Format       │ 8-character uppercase hex (crypto.random)   │
│ Client State Stores      │ Context (Auth/Theme), sessionStorage (Draft)│
└──────────────────────────┴─────────────────────────────────────────────┘
```

---

# PART 13 — System Audit, Limitations & Final Checklist

## 13.1 Documents Created
- **`BookEase_V2_Complete_Project_Guide.md`** (This master technical document saved in the project root directory).

## 13.2 Architecture Summary
BookEase V2 operates as a modern decoupled client-server web architecture:
- **Client:** React 18 single-page application compiled via Vite, consuming REST endpoints with standard JSON requests and bearer tokens.
- **Server:** Express.js API server orchestrating middleware, business controllers, and static file serving.
- **Database:** MongoDB NoSQL database enforcing data types, schema rules, and compound unique constraints via Mongoose 8.

## 13.3 Syllabus Audit Summary
- **Implemented:** HTML5 semantic markup, CSS3 custom properties, CSS Grid/Flexbox, ES6+ features (`const`/`let`, arrow functions, destructuring, spread, array iteration methods, template literals), React functional components, props, `useState`, `useEffect`, `useMemo`, Context API, React Router v6, controlled forms, Fetch API, Node.js, Express.js, REST APIs, HTTP status codes, routing, middleware, controllers, error handling, bcrypt hashing, JWT authentication, role-based authorization, MongoDB documents/collections, Mongoose schemas, document references (`ref`/`populate`), compound unique indexes, Multer file uploads, and environment variables.
- **Deliberately Omitted:** Redux (redundant given React Context), Relational SQL joins (replaced by Mongoose schema population), WebSockets (REST polling provides clean group plan voting without stateful connection overhead).

## 13.4 Important Limitations & Production Recommendations
1. **Vote Fraud Protection:** Plan voting currently tracks participants via client-generated `voterId`. In a high-stakes polling environment, user authentication should be required for voters.
2. **Payment Processing:** Booking creation completes instantly upon user confirmation without a third-party payment gateway (e.g. Razorpay or Stripe).
3. **Seat Hold Timers:** A production expansion would introduce temporary 10-minute seat lock expirations using Redis before final payment capture.

## 13.5 Safety & Non-Destructive Confirmation
- **No application code, database records, environment variables, or server configurations were modified during this inspection and documentation process.**
- All source files, test suites, and database collections remain in their original state.
