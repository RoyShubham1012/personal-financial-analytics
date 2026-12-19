# Pennywise

A personal finance tracker for recording income and expenses, understanding spending, and keeping track of recurring monthly payments.

> Recurring schedules automatically add entries to Pennywise. They do not initiate bank transfers or debit a bank account.

## Features

- **Dashboard:** all-time balance, current-month income, expenses, and net savings.
- **Cash flow and spending insights:** six-month income/expense chart and current-month spending by category.
- **Transactions:** create, view, edit, and delete income and expense entries.
- **Monthly recurring payments:** choose the first debit date and a monthly day from 1–31; pause, resume, or stop schedules. Short months use their final day, then return to the selected day.
- **Dark mode:** toggle the dashboard theme; the preference is saved in browser local storage.
- **Responsive interface:** dashboard and transaction controls adapt to smaller screens.

## Technology

- Frontend: React, TypeScript, Vite, Axios
- Backend: Java 25, Spring Boot, Spring MVC, Spring Data JPA
- Database: PostgreSQL

## Requirements

- Node.js and npm
- Java 25
- PostgreSQL

Configure PostgreSQL before starting the API. The URL and username can be set with `DATABASE_URL` and `DATABASE_USERNAME`; provide the local database password through `DATABASE_PASSWORD`. Do not commit credentials.

## Run locally

Start the backend from `backend-java`:

```powershell
.\mvnw.cmd spring-boot:run
```

Start the frontend from `frontend`:

```powershell
npm install
npm run dev
```

Open the frontend at [http://localhost:5173](http://localhost:5173). The backend API runs at [http://localhost:8080](http://localhost:8080).

## Test and build

From `frontend`:

```powershell
npm run build
npm run lint
```

From `backend-java`:

```powershell
.\mvnw.cmd test
```

## API overview

| Resource | Available operations |
| --- | --- |
| `/transactions` | List, retrieve, create, update, and delete transactions. |
| `/recurring-payments` | List and create schedules, pause/resume schedules, and stop schedules. |

## Architecture

The React single-page app calls the Spring Boot JSON API. Spring Data JPA persists transactions and recurring schedules in PostgreSQL. A backend scheduler checks for due recurring payments every minute and records due entries; missed dates are caught up when the backend runs again.

See [HLD.md](./HLD.md) for the architecture diagram, data model, API details, dashboard calculations, scheduling behavior, constraints, and guidance for documenting future features.
