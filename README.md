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

## Branches
- `main` – stable, tested code
- `dev` – active development
