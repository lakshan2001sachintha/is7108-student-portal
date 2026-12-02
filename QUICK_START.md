# Quick Start Guide

Everything you need to run, log in to and demonstrate the **University Student Service Portal**.

> All accounts and data in this project are **sample data for demonstration only**.

---

## 1. Requirements

- **Node.js 20 or newer** (check with `node -v`)
- npm (comes with Node.js)
- Git

---

## 2. First-time setup

```bash
git clone https://github.com/lakshan2001sachintha/is7108-student-portal.git
cd is7108-student-portal
npm run setup
```

`npm run setup` installs the packages for all three apps (client, server, soap-service) and creates `server/.env` from `server/.env.example`.

---

## 3. Run the project

```bash
npm run dev
```

This starts **all three apps** with one command:

| App | URL | What it is |
|---|---|---|
| Website (React) | http://localhost:5173 | Open this in the browser |
| Portal REST API | http://localhost:3000/api | JSON web services |
| Library SOAP service | http://localhost:8000/soap/library | XML web service |
| WSDL | http://localhost:8000/soap/library?wsdl | SOAP service description |
| Service registry | http://localhost:3000/api/services | Service discovery (JSON) |
| Health check | http://localhost:3000/api/health | Shows if both services are up |

Stop everything with **Ctrl + C**.

---

## 4. Login accounts

### Admin

| Name | Email | Password |
|---|---|---|
| Portal Administrator | `admin@sab.ac.lk` | `admin123` |

### Students

All sample students use the password **`student123`**.

| Name | Email | Password | Reg. No. | Faculty |
|---|---|---|---|---|
| Nimal Perera ⭐ | `nimal@std.sab.ac.lk` | `student123` | 21CIS0012 | Computing |
| Kavindi Silva | `kavindi@std.sab.ac.lk` | `student123` | 21CIS0034 | Computing |
| Tharindu Jayasinghe | `tharindu@std.sab.ac.lk` | `student123` | 22CSE0007 | Computing |
| Sanduni Fernando | `sanduni@std.sab.ac.lk` | `student123` | 20MGT0101 | Management Studies |
| Isuru Bandara | `isuru@std.sab.ac.lk` | `student123` | 23APS0045 | Applied Sciences |
| Hiruni Wickramasinghe | `hiruni@std.sab.ac.lk` | `student123` | 22GEO0019 | Geomatics |

⭐ **Nimal Perera** is the best account for the demo – he already has courses, requests and a book reservation.

### New students

When the admin adds a new student, a login account is created automatically:

- **Email:** the email entered in the form
- **Password:** the student's **registration number** (e.g. `24CIS0100`)

The login page also has **Student** and **Admin** buttons that fill in the demo accounts with one click.

---

## 5. Reset the data

Changes (new students, registrations, reservations...) are saved in `server/storage/` and `soap-service/storage/`. To go back to the original sample data:

```bash
npm run seed
```

✅ **Run this just before the live demo** so every demo starts from the same state.

---

## 6. Useful sample data for the demo

| Scenario | How to show it |
|---|---|
| Course is full (409) | Log in as Nimal → Courses → **IS 3110 Human Computer Interaction** (2/2 seats) |
| Already registered (409) | Nimal is already registered for **IS 7108** and **IS 3102** |
| Book not available – SOAP Fault | Library → book **B005** "Web Services: Concepts, Architectures and Applications" (0 copies) |
| Reservation limit – SOAP Fault | Nimal has 1 reservation → reserve 2 more books → the 4th reservation returns `RESERVATION_LIMIT` |
| Duplicate request (409) | Nimal already has a **pending Student Status Letter** request – submit another one |
| Reject needs a reason (400) | Admin → Requests → Review → click **Reject** without a note |
| Pending requests to approve | Admin → Requests → **Pending** tab (REQ-2026-0003, REQ-2026-0004) |
| Admin audit history | Admin → add a course, update a student, or approve/reject a request → Dashboard → **Recent admin activity** → **View history** |
| Library service down (502) | Stop the SOAP service → Library page shows "Library service offline"; the rest of the site still works |
| Validation errors (400) | Admin → Students → Add student → submit an empty form |

---

## 7. Demo checklist

- [ ] `npm run seed` then `npm run dev`
- [ ] Browser: http://localhost:5173 with **DevTools → Network** tab open
- [ ] Second tab: http://localhost:8000/soap/library?wsdl
- [ ] Postman: import `docs/postman_collection.json`, run **1. Auth** first (saves the tokens)
- [ ] Terminal visible – the SOAP service prints every XML request/response
- [ ] Library page → **SOAP Developer View** (shows the real SOAP request, response and JSON)
- [ ] Admin dashboard → **Recent admin activity** → **View history**, then search or filter by action/resource
- [ ] VS Code open with the key files (see below)

### Key files to show

| Topic | File |
|---|---|
| React sends requests (Axios + JWT) | `client/src/api/client.js`, `client/src/api/library.js` |
| REST routes and HTTP methods | `server/src/routes/students.routes.js` |
| Business logic | `server/src/controllers/students.controller.js` |
| Input validation | `server/src/validators/student.validators.js` |
| Error handling | `server/src/middleware/errorHandler.js` |
| SOAP client (REST → SOAP) | `server/src/services/librarySoapClient.js` |
| REST gateway for the library | `server/src/controllers/library.controller.js` |
| SOAP service operations + Faults | `soap-service/libraryService.js` |
| WSDL | `soap-service/library.wsdl` |
| Service discovery | `server/src/config/serviceRegistry.js` |

---

## 8. Testing with Postman / Newman

```bash
npx newman run docs/postman_collection.json
```

Runs all 46 requests (REST + raw SOAP XML), including error cases.

---

## 9. Troubleshooting

| Problem | Solution |
|---|---|
| `address already in use :::3000` (or 5173 / 8000) | Another copy is still running. Close the other terminal, or free the port – **Linux/macOS:** `lsof -ti:3000 \| xargs kill` · **Windows:** `netstat -ano \| findstr :3000` then `taskkill /PID <pid> /F` |
| Website says "Cannot reach the server" | The REST API is not running – check the `[api]` lines in the terminal |
| "Library service offline" / 502 | The SOAP service is not running – check the `[soap]` lines in the terminal |
| Login says "Invalid email or password" | Check the account table above, or run `npm run seed` to reset passwords |
| `server/.env` missing | Run `npm run setup` (or copy `server/.env.example` to `server/.env`) |
| Data looks wrong / messy after testing | `npm run seed` |
| Packages missing after `git pull` | `npm run install:all` |

---

## 10. Git branches

| Branch | Purpose |
|---|---|
| `main` | Stable, tested code – use this for the demo |
| `dev` | Development – every feature is committed here first |

```bash
git checkout main
git pull
```
