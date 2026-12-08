# MediSlot – Clinic Appointment Booking System

**ITUE301 | Open-Book Practical Examination | Set B**  
**CHARUSAT – DEPSTAR**

## 1. Project Overview

MediSlot is a full-stack clinic appointment booking system developed using React, Express.js, Node.js and MongoDB.

It allows patients to register, log in, view available doctors, book appointments and track or cancel their bookings. Doctors can manage their availability and update appointment statuses.

### Key Features

- Patient registration and JWT-based login.
- Role-based access for patients and doctors.
- Doctor listing with in-memory caching.
- Appointment booking with automatic fee calculation.
- Prevention of duplicate bookings for the same doctor, date and time slot.
- Appointment cancellation and status management.
- Lazy-loaded Doctor Panel.
- Asynchronous appointment reminder using Node.js EventEmitter.

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| API requests | Axios |
| Caching | node-cache |
| Background processing | Node.js EventEmitter |

## 3. Project Structure

```text
medIslot/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── events/
│   ├── listeners/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── seedDoctors.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
│
├── .gitignore
└── README.md
```

## 4. Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Community Server or MongoDB Atlas
- Git

### Step 1: Clone the repository

```bash
git clone https://github.com/RashiFofaria10/itue301-exam-d25dce154-c.git
cd itue301-exam-d25dce154-c
```

### Step 2: Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a reference.

Configure:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1h
```

Start the backend:

```bash
node server.js
```

The backend runs at:

`http://localhost:5000`

### Step 3: Database setup

1. Start MongoDB locally or configure a MongoDB Atlas connection.
2. Set the correct connection string in `backend/.env`.
3. Run the doctor seed script:

```bash
node seedDoctors.js
```

This inserts the sample doctors into the database.

### Step 4: Frontend setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173` in the browser.

## 5. Database Design

The application uses three MongoDB collections.

### User

- name – required
- email – required, unique and lowercase
- password – hashed using bcrypt
- phone – 10-digit validation
- role – patient, doctor or admin

### Doctor

- name – required
- specialization – required
- consultationFee – minimum ₹100 and maximum ₹5000
- isAvailable – Boolean, default true

### Appointment

- appointmentNo – unique appointment identifier
- patientId – reference to User
- doctorId – reference to Doctor
- date – appointment date
- timeSlot – allowed appointment slot
- visitType – in-person or video
- fee – calculated by the backend
- status – booked, checked-in, in-consultation, completed or cancelled

All schemas use Mongoose timestamps.

### Indexes

- `{ doctorId: 1, date: 1, timeSlot: 1 }`
- `{ patientId: 1, date: -1 }`

## 6. Appointment Business Rules

Allowed appointment slots:

`09:00, 09:30, 10:00, 10:30, 11:00, 11:30, 12:00, 12:30`

### Fee calculation

- In-person visit: 100% of the doctor's consultation fee.
- Video visit: 80% of the doctor's consultation fee, rounded to the nearest rupee.

Example: If the consultation fee is ₹500, the video consultation fee is ₹400.

The backend calculates the fee and does not trust the fee submitted by the client.

### Booking validation

- A doctor must exist and be available.
- A doctor cannot have two active appointments in the same date and time slot.
- Cancelled appointments do not block a slot.
- Only appointments with status `booked` can be cancelled.
- Appointment status transitions must follow:

`booked → checked-in → in-consultation → completed`

## 7. REST API Endpoints

Base URL: `/api/v1`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register patient |
| POST | `/auth/login` | Public | Login and generate JWT |
| GET | `/doctors` | Public | Get all doctors |
| PATCH | `/doctors/:id` | Doctor | Update doctor availability |
| POST | `/appointments` | Patient | Book appointment |
| GET | `/appointments/my` | Patient | Get patient's appointments |
| PATCH | `/appointments/:id/cancel` | Owner | Cancel appointment |
| PATCH | `/appointments/:id/status` | Doctor | Update appointment status |

## 8. Authentication and Middleware

The backend uses JWT authentication and bcrypt password hashing.

- **requestLogger:** Logs HTTP method, route, response status and response time for every request.
- **authGuard:** Verifies the Bearer JWT and attaches the authenticated user's ID and role.
- **authorize:** Restricts routes based on user roles.
- **validateAppointment:** Validates appointment data before database operations.
- **404 handler:** Handles unknown routes.
- **Global error handler:** Returns structured JSON error responses.

Password hashes are never included in API responses.

### Richardson Maturity Model

The API reaches **Level 2** of the Richardson Maturity Model because it uses resource-based URLs, HTTP methods such as GET, POST and PATCH, and appropriate HTTP status codes. It does not implement hypermedia controls required for Level 3.

## 9. Lazy Loading and Bundle Performance

The Doctor Panel is loaded using React `lazy()` and `Suspense`. This creates a separate JavaScript chunk that is downloaded when the Doctor Panel route is accessed.

### Bundle size comparison

| Build | Main JavaScript bundle size |
|---|---|
| Before lazy loading | [Enter actual size] |
| After lazy loading | [Enter actual size] |

The separate Doctor Panel chunk is visible in the Vite production build output.

The Network tab was used with Slow 3G throttling to observe the lazy-loaded chunk.

## 10. In-Memory Caching

The application uses `node-cache` to cache the doctor list.

- Cache key: `doctors:all`
- TTL: 60 seconds
- `X-Cache: MISS` – data retrieved from MongoDB.
- `X-Cache: HIT` – data retrieved from cache.

When a doctor updates availability, the cached doctor list is invalidated so that the next request retrieves updated data.

### Response-time measurements

Record the actual Postman response times in milliseconds.

| Request | Cache status | Response time (ms) |
|---|---|---|
| 1 | MISS | [Enter] |
| 2 | MISS | [Enter] |
| 3 | MISS | [Enter] |
| 4 | HIT | [Enter] |
| 5 | HIT | [Enter] |
| 6 | HIT | [Enter] |

**Average MISS time:** [Enter average] ms

**Average HIT time:** [Enter average] ms

**Interpretation:** Cached requests reduce database access and generally return faster than requests that retrieve the doctor list directly from MongoDB.

## 11. Event-Driven Asynchronous Processing

MediSlot uses a custom class extending Node.js `EventEmitter`.

After an appointment is successfully saved, the backend emits the `appointment-booked` event with appointment details.

The reminder listener:

1. Receives the appointment event.
2. Logs `[REMINDER] start` with a timestamp.
3. Simulates an SMS reminder using a 2-second delay.
4. Logs `[REMINDER] done` with a timestamp.
5. Catches and logs listener errors.

The API sends its HTTP 201 response without waiting for the background reminder to finish.

## 12. Scaling Analysis

If MediSlot runs on three backend instances behind a load balancer, each instance has its own in-memory cache. Cache updates on one instance will not automatically invalidate the other instances, so Redis can be used as a shared cache.

An in-process EventEmitter only works within its own instance. A shared message broker such as RabbitMQ or Redis-based messaging can distribute events across instances.

Two instances may simultaneously pass the slot-clash check before either saves an appointment. A database-level atomic reservation mechanism, transaction or appropriate unique constraint is needed to prevent this race condition.

The backend should remain stateless, with shared external services for caching, events and coordinated booking operations.

## 13. Error Handling and Testing

The API handles common database and request errors:

- Validation errors return HTTP 400.
- Duplicate key errors return HTTP 409.
- Invalid ObjectId errors return HTTP 400.
- Missing or invalid JWT returns HTTP 401.
- Unauthorized role or ownership returns HTTP 403.
- Unknown routes return HTTP 404.
- Unexpected server errors return HTTP 500.

API functionality was tested using Thunder Client/Postman.

## 14. Conclusion

MediSlot provides a full-stack appointment management solution using React, Express.js and MongoDB. It implements role-based authentication, appointment validation, duplicate booking prevention, lazy loading, in-memory caching and asynchronous event-driven reminders.

The project demonstrates frontend architecture, REST API development, database design, authentication, performance optimization and backend scalability concepts.

## 15. Repository

**GitHub:** https://github.com/RashiFofaria10/ITUE301-EXAM-D25DCE154-C

**Branch:** `main`

**Final commit SHA:** Update this with the latest commit SHA after all final changes are pushed.
