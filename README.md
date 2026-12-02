# University Student Service Portal

**IS 7108 – Web Service Technology** · Faculty of Computing · Sabaragamuwa University of Sri Lanka

A web-based system that lets university students use university services from **one website**: course registration, library book search and reservation, announcements and document requests. Admins manage students, courses, announcements and requests.

The project demonstrates **RESTful web services (JSON)**, a **SOAP web service (XML + WSDL)**, **service integration** (REST → SOAP gateway) and **service discovery** (service registry).

---

## Features

| Feature | Student | Admin |
|---|---|---|
| **Dashboard** | Summary of courses, credits, requests, book reservations and latest announcements | Totals, charts (requests by status, students by faculty, popular courses), recent requests |
| **Student Management** | View own profile, change password | Add, view, search, edit and delete students |
| **Course Management** | Browse/search courses, register, drop, see seats left | Add, edit, delete courses, view registered students |
| **Library Service** (SOAP) | Search books, reserve, cancel reservations, live SOAP Developer View | – |
| **Announcements** | View, filter by category, search | Publish, edit, delete (normal / important) |
| **Student Requests** | Request letters, transcripts, certificates; track progress; cancel pending | Review, approve, reject (with reason), complete |
| **Admin Audit History** | – | Review course, student, and request approval/rejection actions; search and filter the history |
| **Service Registry** | View every web service, endpoint and SOAP operation | Same |

---

## Web Service Technologies – where they are used

| Concept | Where | Source code |
|---|---|---|
| **RESTful services + HTTP methods** (GET, POST, PUT, DELETE) | Students, Courses, Announcements, Requests, Dashboard, Auth APIs | `server/src/routes/*.routes.js`, `server/src/controllers/*.controller.js` |
| **JSON** data exchange | Every request/response between React and the REST API | `client/src/api/*.js`, `server/src/utils/response.js` |
| **SOAP web service + XML** | Library service (separate system on port 8000) | `soap-service/libraryService.js`, `soap-service/index.js` |
| **WSDL** | Describes the Library service (types, messages, portType, binding, service) | `soap-service/library.wsdl` → http://localhost:8000/soap/library?wsdl |
| **SOAP client / service integration** | The REST API consumes the SOAP service and converts XML ↔ JSON | `server/src/services/librarySoapClient.js`, `server/src/controllers/library.controller.js` |
| **SOAP Faults** | Business errors (book not available, reservation limit, ...) mapped to HTTP 400/404/409 | `soap-service/libraryService.js` (`soapFault`), `librarySoapClient.js` (`FAULT_STATUS`) |
| **Service discovery** | Service registry listing all services, endpoints, operations and live status | `server/src/config/serviceRegistry.js`, `GET /api/services` |
| **Authentication** | JWT sent in the `Authorization: Bearer` header, role-based access | `server/src/middleware/auth.js`, `client/src/api/client.js` |
| **Validation & error handling** | `express-validator` rules, standard JSON errors, React form validation | `server/src/validators/`, `server/src/middleware/` |

---

## Architecture

```mermaid
flowchart LR
    subgraph Browser
        R[React + Tailwind<br/>localhost:5173]
    end
    subgraph Portal["Portal REST API – Express :3000"]
        A[REST routes<br/>/api/students /api/courses<br/>/api/announcements /api/requests<br/>/api/dashboard /api/services]
        G[Library REST gateway<br/>/api/library]
        C[SOAP client<br/>node-soap]
        D[(JSON data files)]
    end
    subgraph Library["Library SOAP Service :8000"]
        S[SearchBooks · ReserveBook<br/>GetReservations · CancelReservation]
        W[[library.wsdl]]
        L[(books.json<br/>reservations.json)]
    end
    R -- "HTTP + JSON (Axios, JWT)" --> A
    R -- "HTTP + JSON" --> G
    A --> D
    G --> C
    C -- "reads" --> W
    C -- "SOAP 1.1 + XML" --> S
    S --> L
```

**Example flow – reserving a book**

1. Student clicks **Reserve** → React calls `reserveBook()` → Axios sends `POST /api/library/reservations` with JSON `{ "bookId": "B003" }` and the JWT.
2. Express checks the token (`authenticate`, `authorize('student')`) and validates the body (`express-validator`).
3. `librarySoapClient` (built from the **WSDL**) sends a **SOAP envelope** for the `ReserveBook` operation.
4. The SOAP service checks the book, saves the reservation and replies with XML – or a **SOAP Fault**.
5. The gateway converts the XML result to JSON and responds `201 Created` (or `404`/`409` for a fault).
6. React updates the page, shows a toast, and the **SOAP Developer View** shows the real XML request and response.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS v4, React Router, Axios, lucide-react icons, sonner toasts |
| REST API | Node.js, Express 5, express-validator, jsonwebtoken, bcryptjs, dotenv |
| SOAP service | Node.js, Express, `soap` (node-soap) |
| Data | JSON files (sample data in `*/data/seed`, runtime data in `*/storage`) |
| Tooling | concurrently, nodemon, oxlint, Postman / Newman |

---

## Getting Started

> 📘 See **[QUICK_START.md](QUICK_START.md)** for all login accounts, demo scenarios and troubleshooting.

Requirements: **Node.js 20+** and npm.

```bash
git clone https://github.com/lakshan2001sachintha/is7108-student-portal.git
cd is7108-student-portal
npm run setup      # installs all packages and creates server/.env
npm run dev        # starts the React app, REST API and SOAP service together
```

| Service | URL |
|---|---|
| Website | http://localhost:5173 |
| REST API | http://localhost:3000/api (health: `/api/health`) |
| Service registry | http://localhost:3000/api/services |
| SOAP endpoint | http://localhost:8000/soap/library |
| WSDL | http://localhost:8000/soap/library?wsdl |

Reset all data to the sample data at any time:

```bash
npm run seed
```

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@sab.ac.lk | admin123 |
| Student | nimal@std.sab.ac.lk | student123 |
| Student | kavindi@std.sab.ac.lk | student123 |

Students added by the admin can log in with their **registration number** as the password.

---

## Project Structure

```
is7108-student-portal/
├── client/                     React frontend
│   └── src/
│       ├── api/                REST calls (one file per service) + Axios client
│       ├── components/         layout, UI kit, feature components (SoapDebugPanel, ...)
│       ├── context/            AuthContext (login state, JWT)
│       ├── hooks/              useFetch, useDebounce
│       └── pages/              student/, admin/, Login, ServiceRegistry
├── server/                     Portal REST API
│   └── src/
│       ├── routes/             URL + HTTP method → middleware → controller
│       ├── controllers/        business logic
│       ├── validators/         express-validator rules
│       ├── middleware/         auth (JWT, roles), validate, errorHandler
│       ├── services/           librarySoapClient (SOAP consumer)
│       ├── config/             service registry
│       └── data/               JSON store + seed data
├── soap-service/               Library SOAP web service
│   ├── library.wsdl            service description
│   ├── libraryService.js       operation implementations + SOAP Faults
│   └── index.js                publishes the service with soap.listen()
└── docs/
    └── postman_collection.json 46 requests (REST + raw SOAP)
```

---

## REST API Reference

Base URL: `http://localhost:3000/api` · Auth: `Authorization: Bearer <token>` (except login, services, health)

**Response format**

```json
{ "success": true, "message": "Student updated successfully", "data": { } }
{ "success": false, "message": "Validation failed", "errors": [{ "field": "email", "message": "Email is not valid" }] }
```

| Status | Meaning |
|---|---|
| 200 / 201 | OK / Created |
| 400 | Validation failed or invalid JSON |
| 401 / 403 | Not logged in or token expired / wrong role |
| 404 | Resource not found |
| 409 | Conflict – duplicate, course full, book unavailable, invalid status change |
| 502 | Library SOAP service unavailable |

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/login` | Public | Log in, returns JWT |
| GET | `/auth/me` | Logged in | Current user |
| PUT | `/auth/password` | Logged in | Change password |
| GET | `/students?search=&faculty=&year=` | Admin | List / search students |
| GET | `/students/:id` | Admin / owner | Get a student |
| POST | `/students` | Admin | Create a student (+ login account) |
| PUT | `/students/:id` | Admin | Update a student |
| DELETE | `/students/:id` | Admin | Delete a student |
| GET | `/courses?search=` | Logged in | List courses with seats |
| GET | `/courses/my` | Student | My registered courses |
| GET | `/courses/:id` | Logged in | Course details |
| GET | `/courses/:id/students` | Admin | Registered students |
| POST / PUT / DELETE | `/courses`, `/courses/:id` | Admin | Manage courses |
| POST / DELETE | `/courses/:id/register` | Student | Register / drop |
| GET | `/library/books?keyword=&category=` | Logged in | → SOAP `SearchBooks` |
| POST | `/library/reservations` | Student | → SOAP `ReserveBook` |
| GET | `/library/reservations/my` | Student | → SOAP `GetReservations` |
| DELETE | `/library/reservations/:reservationId` | Student | → SOAP `CancelReservation` |
| GET | `/announcements?category=&limit=` | Logged in | List announcements |
| POST / PUT / DELETE | `/announcements`, `/announcements/:id` | Admin | Manage announcements |
| POST | `/requests` | Student | Submit a document request |
| GET | `/requests/my` | Student | My requests |
| DELETE | `/requests/:id` | Student | Cancel a pending request |
| GET | `/requests?status=` | Admin | All requests |
| PUT | `/requests/:id/status` | Admin | Approve / reject / complete |
| GET | `/dashboard/student`, `/dashboard/admin` | Role | Dashboard summaries |
| GET | `/audit-logs?search=&action=&resource=` | Admin | Search and filter administrative audit history |
| GET | `/services`, `/services/:id` | Public | Service registry (discovery) |
| GET | `/health` | Public | API + SOAP service status |

---

## Library SOAP Service

- **Style:** SOAP 1.1, document/literal · **Namespace:** `http://sab.ac.lk/library`
- **Endpoint:** `http://localhost:8000/soap/library` · **WSDL:** `?wsdl`

| Operation | Input | Output |
|---|---|---|
| `SearchBooks` | `keyword?`, `category?` | `totalResults`, `books/book[]` |
| `ReserveBook` | `studentId`, `bookId` | `message`, `reservation` |
| `GetReservations` | `studentId` | `totalResults`, `reservations/reservation[]` |
| `CancelReservation` | `studentId`, `reservationId` | `message`, `reservation` |

**Request**

```xml
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:lib="http://sab.ac.lk/library">
  <soap:Body>
    <lib:ReserveBookRequest>
      <lib:studentId>1</lib:studentId>
      <lib:bookId>B003</lib:bookId>
    </lib:ReserveBookRequest>
  </soap:Body>
</soap:Envelope>
```

**Response**

```xml
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <ReserveBookResponse xmlns="http://sab.ac.lk/library">
      <message>"RESTful Web APIs" reserved. Please collect it from shelf B-07 before 2026-12-04.</message>
      <reservation>
        <reservationId>R1003</reservationId>
        <studentId>1</studentId>
        <bookId>B003</bookId>
        <title>RESTful Web APIs</title>
        <author>Leonard Richardson, Mike Amundsen</author>
        <reservedAt>2026-12-01T17:16:45.006Z</reservedAt>
        <collectBy>2026-12-04</collectBy>
        <status>Reserved</status>
      </reservation>
    </ReserveBookResponse>
  </soap:Body>
</soap:Envelope>
```

**SOAP Faults** (`<detail><LibraryFault><errorCode>`) and the HTTP status returned by the REST gateway:

| errorCode | When | HTTP |
|---|---|---|
| `INVALID_INPUT` | Bad keyword / studentId / bookId | 400 |
| `BOOK_NOT_FOUND` / `RESERVATION_NOT_FOUND` | Unknown id | 404 |
| `BOOK_NOT_AVAILABLE` | No copies left | 409 |
| `ALREADY_RESERVED` | Same book reserved twice | 409 |
| `RESERVATION_LIMIT` | More than 3 active reservations | 409 |
| `INVALID_STATE` | Cancelling a cancelled reservation | 409 |

The SOAP service prints every received request and sent response XML in the terminal.

---

## Testing

Import `docs/postman_collection.json` into Postman and run **1. Auth** first (it stores the tokens). The collection covers success and error cases for every service, plus raw SOAP XML requests.

Command line:

```bash
npx newman run docs/postman_collection.json
```

---

## Git Workflow

| Branch | Purpose |
|---|---|
| `main` | Stable, tested code (merged from `dev` at the end of each phase) |
| `dev` | Active development – one commit per feature |

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat`, `fix`, `docs`, `chore`).

---

## Acknowledgements

This project was developed for IS 7108 using the following open-source software:

- [React](https://react.dev), [Vite](https://vite.dev), [Tailwind CSS](https://tailwindcss.com), [React Router](https://reactrouter.com)
- [Axios](https://axios-http.com), [lucide-react](https://lucide.dev) (icons), [sonner](https://sonner.emilkowal.ski) (toasts), [Inter](https://rsms.me/inter/) font via Fontsource
- [Node.js](https://nodejs.org), [Express](https://expressjs.com), [express-validator](https://express-validator.github.io), [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken), [bcryptjs](https://github.com/dcodeIO/bcrypt.js), [dotenv](https://github.com/motdotla/dotenv)
- [node-soap](https://github.com/vpulim/node-soap) – SOAP server and client
- [concurrently](https://github.com/open-cli-tools/concurrently), [nodemon](https://nodemon.io), [oxlint](https://oxc.rs), [Postman](https://www.postman.com) / [Newman](https://github.com/postmanlabs/newman)

Book titles in the sample library catalogue refer to real published books and are used only as sample data. All student, staff and course data is fictional.

---

**Author:** Sachintha Lakshan
