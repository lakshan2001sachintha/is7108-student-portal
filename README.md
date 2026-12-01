# University Student Service Portal

IS 7108 – Web Service Technology | Sabaragamuwa University of Sri Lanka

A web-based system that allows university students to access university services (courses, library, announcements and document requests) from a single website, and allows admins to manage them.

## Web Service Technologies
- **RESTful web services + JSON** – main portal API (Node.js + Express)
- **SOAP + XML + WSDL** – Library service (separate SOAP web service)
- **Service integration** – the portal API consumes the Library SOAP service
- **Service discovery** – service registry endpoint

## Tech Stack
React (Vite), Tailwind CSS, Node.js, Express, `soap`

## Project Structure
```
client/        React + Vite + Tailwind CSS frontend   (http://localhost:5173)
server/        Portal REST API – Node.js + Express     (http://localhost:3000)
soap-service/  Library SOAP web service                (http://localhost:8000)
```

## Getting Started
Requirements: Node.js 20+

```bash
git clone https://github.com/lakshan2001sachintha/is7108-student-portal.git
cd is7108-student-portal
npm run install:all
cp server/.env.example server/.env
npm run dev
```

- Website: http://localhost:5173
- REST API health check: http://localhost:3000/api/health

## Branches
- `main` – stable, tested code
- `dev` – active development
