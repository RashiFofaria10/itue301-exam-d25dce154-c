# MediSlot – Clinic Appointment Booking System

**ITUE301 – Open Book Practical Examination | Set B**

## Project Overview

MediSlot is a full-stack clinic appointment booking system that allows patients to book and manage doctor appointments. Doctors can manage appointment availability and update appointment statuses.

## Technologies Used

- **Frontend:** React, Vite, JavaScript, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** JWT, bcryptjs
- **Caching:** NodeCache
- **API Testing:** Postman

## Project Structure

```text
itue301-exam-d25dce154-c/
├── frontend/
├── backend/
├── README.md
└── .gitignore
```

## Setup and Run Instructions

### Prerequisites

- Node.js and npm
- MongoDB running locally
- Git

### 1. Clone the repository

```bash
git clone https://github.com/RashiFofaria10/itue301-exam-d25dce154-c.git
cd itue301-exam-d25dce154-c
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file using `backend/.env.example` and configure:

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

Backend runs at `http://localhost:5000`.

### 3. Frontend setup

Open another terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend URL displayed by Vite, normally `http://localhost:5173`.

## Main Features

- Patient registration and login with JWT authentication.
- Doctor listing and availability management.
- Appointment booking with server-side fee calculation.
- Prevention of duplicate active bookings for the same doctor, date and time slot.
- View and filter patient appointments.
- Appointment cancellation.
- Doctor appointment status management.
- API response caching.
- Asynchronous appointment reminder event handling.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/register` | Register a patient |
| POST | `/api/v1/auth/login` | Login |
| GET | `/api/v1/doctors` | Get doctors |
| PATCH | `/api/v1/doctors/:id` | Update doctor |
| POST | `/api/v1/appointments` | Book appointment |
| GET | `/api/v1/appointments/my` | Get patient appointments |
| PATCH | `/api/v1/appointments/:id/cancel` | Cancel appointment |
| PATCH | `/api/v1/appointments/:id/status` | Update appointment status |

## Richardson Maturity Model

The MediSlot REST API follows **Richardson Maturity Model Level 2**.

- Resources are identified through meaningful URLs.
- HTTP methods such as GET, POST and PATCH represent operations.
- HTTP status codes communicate outcomes.
- JSON is used for request and response data.

### HTTP Status Codes

| Status Code | Meaning | Usage |
|---|---|---|
| 200 | OK | Successful GET or update request |
| 201 | Created | Appointment successfully booked |
| 400 | Bad Request | Invalid request data |
| 401 | Unauthorized | Authentication required |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Requested resource not found |
| 409 | Conflict | Duplicate active appointment slot |
| 500 | Internal Server Error | Unexpected server error |

The API does not implement HATEOAS links, so it does not reach Level 3.

## Lazy Loading and Bundle Size

DoctorPanel is loaded using React lazy loading and Suspense. This creates a separate JavaScript chunk that is downloaded when the DoctorPanel route is accessed.

### Production Build Measurements

| Build Output | Size | Gzip Size |
|---|---:|---:|
| Main JavaScript bundle | 343.31 kB | 111.19 kB |
| DoctorPanel chunk | 2.37 kB | 0.86 kB |
| CSS bundle | 12.86 kB | 3.48 kB |
| HTML file | 0.45 kB | 0.29 kB |

**Build command:**

```bash
npm run build
```

The build completed successfully, transforming 2,287 modules in 4.48 seconds.

## API Response Caching

NodeCache is used to cache doctor-list responses for **60 seconds (TTL)**. This reduces repeated database queries and improves response performance.

### Cache Configuration

| Property | Value |
|---|---|
| Caching library | NodeCache |
| Cached resource | Doctor list |
| Cache TTL | 60 seconds |
| Cache status header | `X-Cache` |
| Cache MISS value | `MISS` |
| Cache HIT value | `HIT` |
| Cache invalidation | When doctor information is updated |

### 1. Cache MISS

A **Cache MISS** occurs when the requested data is not available in the cache.

**Working process:**

1. Client sends a GET request to `/api/v1/doctors`.
2. Server checks NodeCache for the requested data.
3. The requested data is not found in the cache.
4. Server fetches doctor information from MongoDB.
5. Retrieved data is stored in NodeCache.
6. Server returns the response with the header `X-Cache: MISS`.

| Parameter | Cache MISS |
|---|---|
| Request | First request when cache is empty or expired |
| Data source | MongoDB |
| Database query | Required |
| Cache operation | Fetch and store data |
| Response header | `X-Cache: MISS` |
| HTTP status | 200 OK |

**Example response header:**

```http
X-Cache: MISS
```

### 2. Cache HIT

A **Cache HIT** occurs when the requested data is already available in the cache and has not expired.

**Working process:**

1. Client sends the same GET request to `/api/v1/doctors`.
2. Server checks NodeCache.
3. The requested data is found in the cache.
4. Server retrieves the data directly from NodeCache.
5. No additional database query is required for the cached response.
6. Server returns the response with the header `X-Cache: HIT`.

| Parameter | Cache HIT |
|---|---|
| Request | Repeated request within the TTL |
| Data source | NodeCache |
| Database query | Not required for the cached response |
| Cache operation | Retrieve existing cached data |
| Response header | `X-Cache: HIT` |
| HTTP status | 200 OK |

**Example response header:**

```http
X-Cache: HIT
```

### 3. Cache MISS vs Cache HIT Comparison

| Comparison | Cache MISS | Cache HIT |
|---|---|---|
| Data available in cache | No | Yes |
| Data retrieved from | MongoDB | NodeCache |
| Database query | Required | Not required |
| Cache operation | Fetch and store | Retrieve cached data |
| Response header | `X-Cache: MISS` | `X-Cache: HIT` |
| Expected response time | Relatively higher | Relatively lower |
| Performance | Requires database access | Avoids repeated database access |

### 4. Cache Response Timing Table

Response times are measured using the response-time display in Postman.

| Request | Cache Status | Response Time |
|---|---|---|
| First GET request | MISS | Enter actual value (ms) |
| Second GET request | HIT | Enter actual value (ms) |
| Third GET request | HIT | Enter actual value (ms) |

**Observation:** A cache HIT is generally faster than a cache MISS because the response is served from memory rather than requiring a database query. Actual response times depend on the system and network conditions.

### 5. Cache Expiration and Invalidation

| Scenario | Cache Behaviour |
|---|---|
| First request with empty cache | MISS |
| Repeated request within 60 seconds | HIT |
| Request after 60-second expiration | MISS |
| Doctor information updated | Related doctor cache is invalidated |
| Request after cache invalidation | MISS, followed by fresh data being cached |

### Cache Testing Using Postman

The cache implementation can be verified using the following steps:

1. Send `GET http://localhost:5000/api/v1/doctors`.
2. Check the response headers and verify `X-Cache: MISS`.
3. Send the same GET request again within 60 seconds.
4. Verify that the response header changes to `X-Cache: HIT`.
5. Compare the response times displayed by Postman.
6. Verify cache invalidation after updating doctor information.

**Conclusion:** NodeCache improves API performance by reducing repeated database access. The `X-Cache` response header makes cache behaviour observable and testable through Postman.

## Event-Driven Processing

Node.js EventEmitter is used to handle appointment reminder processing asynchronously.

After an appointment is successfully saved, the appointment event is emitted. A listener handles the reminder process separately, allowing the API response to be returned without waiting for reminder processing to finish.

The terminal output demonstrates that the appointment response is logged before the reminder completion message:

```text
[REMINDER] done
```

This demonstrates non-blocking event-driven processing.

## Scaling Analysis

For three backend instances:

| Component | Scaling Approach |
|---|---|
| Backend | Deploy three independent Node.js/Express instances |
| Load Balancing | Distribute incoming requests among instances |
| Database | Use a shared MongoDB database |
| Caching | Replace instance-local NodeCache with shared Redis |
| Database Performance | Use indexes for frequently queried fields |
| Appointment Conflicts | Use database-level constraints and atomic operations |
| Event Processing | Use a shared message queue for reliable processing |

### Scaling Benefits

- Each backend instance can process incoming API requests independently.
- A load balancer distributes traffic among instances.
- A shared MongoDB database maintains consistent appointment data.
- Shared Redis maintains consistent cached data across instances.
- Database indexes improve query performance.
- Atomic database operations help prevent duplicate bookings across instances.
- A message queue improves reliability of asynchronous processing.

## Environment Variables and Security

- The repository includes `backend/.env.example` as a configuration template.
- Actual `.env` files containing secrets are excluded from Git using `.gitignore`.
- Passwords are hashed using bcryptjs.
- JWT is used for authentication and protected API access.
- Backend validation and authorization middleware protect API operations.

## Conclusion

MediSlot demonstrates a full-stack appointment booking system with React-based frontend development, REST API integration, JWT authentication, MongoDB data management, lazy loading, caching and asynchronous event processing.

The project demonstrates practical implementation of web development concepts, database management, API design, performance optimization and application scalability.
