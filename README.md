# Bookwise Library Management

A responsive React dashboard backed by a Spring Boot 4 REST API and MySQL. The application reads and writes live database records; it does not use bundled sample data.

## Requirements

- Node.js 20+
- Java 17+
- Maven 3.9+
- MySQL 8+

## Database

Create the schema manually with `mysql -u root -p < backend/database/schema.sql`, or let Spring create the database using the default connection URL. Set the database credentials with `DATABASE_USERNAME` and `DATABASE_PASSWORD` before starting the API.

## Start the API

From `backend` run:

```powershell
mvn spring-boot:run
```

The API listens on `http://localhost:8080/api`. The first run creates an administrator using `LIBRARY_ADMIN_USERNAME` and `LIBRARY_ADMIN_PASSWORD`. For local development only, the defaults are `admin` / `admin`; set a strong password before exposing the service.

Other supported settings: `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `PORT`, and `LIBRARY_FINE_PER_DAY` (default `0.50` per overdue day).

## Start the frontend

From `frontend` run:

```powershell
npm install
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`). The frontend API base URL defaults to `http://localhost:8080/api`; override it with `VITE_API_BASE_URL`.

## API overview

All endpoints except login require `Authorization: Bearer <token>`. Login credentials are sent to `POST /api/auth/login`; logout is `POST /api/auth/logout`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET, POST | `/api/books` | List and create books |
| PUT, DELETE | `/api/books/{id}` | Update or remove a book |
| GET, POST | `/api/students` | List and register students |
| PUT, DELETE | `/api/students/{id}` | Update or remove a student |
| GET, POST | `/api/issues` | List active issues and issue a book |
| GET, POST | `/api/returns` | Return history and record a return |
| GET | `/api/dashboard` | Dashboard metrics and recent activity |
| GET | `/api/reports` | Library totals for reports |

Deleting a book or student with circulation history is rejected to preserve the audit trail. A return fine is calculated from overdue days and the configured daily rate.
