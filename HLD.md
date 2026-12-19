# Pennywise — High-Level Design

| Document status | Current implementation |
| --- | --- |
| Last reviewed | 2026-12-19 |
| Product | Pennywise personal finance tracker |
| Scope | Repository frontend and backend modules |

## 1. Purpose

Pennywise helps a person record income and expenses, review balances and spending, and track monthly recurring payments. This document describes the current implementation and its main runtime boundaries.

## 2. Scope and capabilities

### Implemented

- Record, list, edit, and delete income and expense transactions.
- Calculate all-time balance and current-calendar-month income, expenses, and net savings from recorded transactions.
- Display the last six months of cash flow and a current-month spending breakdown by category.
- Create monthly recurring expense schedules; pause, resume, or stop them.
- Choose both a first debit date and a monthly day from 1 through 31. Shorter months use their final day; the selected day resumes in later months.
- Automatically add due recurring payments as expense entries in the tracker. If the backend was offline, it catches up missed occurrences when it runs again.
- Toggle dark mode and save the preference in browser local storage.
- Show loading and API error states in the dashboard.

### Not included

- Moving money or initiating actual bank debits. Recurring schedules only create tracker entries.
- Bank account connections, transaction imports, authentication, or multiple-user isolation.
- User-configurable currency; displayed amounts use Indian Rupees (INR).

## 3. System context and architecture

The application is a browser-based React single-page app backed by a Spring Boot REST API. The API persists data in PostgreSQL through Spring Data JPA.

```mermaid
flowchart LR
    User[User] --> Browser[React + TypeScript dashboard]
    Browser -->|JSON over HTTP| API[Spring Boot REST API]
    API --> Services[Transaction and recurring-payment services]
    Services --> Repositories[Spring Data JPA repositories]
    Repositories --> DB[(PostgreSQL)]
    Scheduler[Recurring payment scheduler] --> Services
    Browser -. theme preference .-> Storage[(Browser localStorage)]
```

### Main components

| Component | Responsibility |
| --- | --- |
| `frontend/src/App.tsx` | Dashboard, summaries, charts, transaction forms, recurring-payment controls, and theme toggle. |
| `frontend/src/api/transactionService.ts` | Axios clients for transaction and recurring-payment endpoints. |
| `frontend/src/types/transaction.ts` | Frontend transaction and recurring-payment types. |
| Backend controllers | Validate and expose the HTTP API. |
| Backend services | Apply transaction updates and generate due recurring entries. |
| JPA entities and repositories | Persist transactions and recurring-payment schedules. |
| `RecurringPaymentScheduler` | Periodically asks the service to process due schedules. |
| PostgreSQL | Durable store for transactions and recurrence schedules. |

## 4. Runtime and data flow

### Dashboard load

1. The frontend requests transactions and recurring schedules.
2. The API reads them through the repositories and returns JSON.
3. The dashboard calculates totals and chart data from the returned transactions.
4. The theme preference is read from and written to browser local storage; financial records are stored in PostgreSQL.

The frontend refreshes transaction and recurring-schedule data periodically while open. API failures are surfaced in the UI for retry or dismissal.

### Transaction changes

1. The user submits a transaction form or chooses an edit/delete action.
2. The frontend calls the transaction API.
3. The controller delegates to `TransactionService`; validated changes are persisted by `TransactionRepository`.
4. The frontend updates its displayed data after a successful response.

### Recurring entry generation

1. The user creates a schedule with a first debit date and monthly day.
2. The scheduler checks due schedules every minute.
3. In a database transaction, the service creates an `EXPENSE` transaction for each due occurrence and advances the schedule.
4. A database row lock serializes processing of due schedules. A unique constraint on the recurrence ID and scheduled date prevents duplicate occurrences.
5. When the selected day does not exist in a month, that occurrence uses the month's final day. The next occurrence is calculated from the original selected day, so dates do not drift.

Recurring schedules only add records to Pennywise; no external payment service is called.

## 5. Data model

### Transaction

| Field | Description |
| --- | --- |
| `id` | UUID primary key. |
| `name`, `category` | User-facing transaction details. |
| `amount` | Positive monetary amount. |
| `type` | `INCOME` or `EXPENSE`. |
| `transactionDate` | Date shown in balances and reports. |
| `recurringPaymentId` | Nullable UUID identifying an auto-generated occurrence. |
| `scheduledFor` | Nullable recurrence occurrence date; paired with `recurringPaymentId` for uniqueness. |

Manual transactions leave the recurrence fields empty.

### Recurring payment

| Field | Description |
| --- | --- |
| `id` | UUID primary key. |
| `name`, `category`, `amount` | Details copied to each generated expense. |
| `dayOfMonth` | User-selected monthly day, 1–31. |
| `nextRunDate` | Next date to create an expense entry. |
| `active` | Whether the scheduler should process the schedule. |

Pausing preserves a schedule and its next date. Stopping removes the schedule; already-created transactions remain.

## 6. API surface

All endpoints are served by the Spring Boot backend. Request and response bodies use JSON.

### Transactions — `/transactions`

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/transactions` | List transactions. |
| `GET` | `/transactions/{id}` | Get one transaction. |
| `POST` | `/transactions` | Create a transaction. |
| `PATCH` | `/transactions/{id}` | Update transaction fields. |
| `DELETE` | `/transactions/{id}` | Delete a transaction. |

### Recurring payments — `/recurring-payments`

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/recurring-payments` | List schedules. |
| `POST` | `/recurring-payments` | Create a monthly schedule. |
| `PATCH` | `/recurring-payments/{id}` | Set its `active` state (pause/resume). |
| `DELETE` | `/recurring-payments/{id}` | Stop and remove the schedule. |

Create requests include `firstDebitDate` and `dayOfMonth`; validation restricts the day to 1–31 and prevents a first debit date in the past.

## 7. Dashboard calculations

- **Balance:** sum of all recorded income minus all recorded expenses.
- **Monthly income / expenses:** totals for the current calendar month.
- **Net savings:** current-month income minus current-month expenses.
- **Cash flow:** income and expenses grouped by month over the latest six months.
- **Spending breakdown:** current-month expenses grouped by category.

These are client-side calculations over the transaction list returned by the API; the backend stores source transactions rather than precomputed dashboard totals.

## 8. Technology and local development

- Frontend: React, TypeScript, Vite, Axios.
- Backend: Java 25, Spring Boot, Spring MVC, Spring Data JPA, Jakarta Validation.
- Database: PostgreSQL.
- Frontend dev server: `http://localhost:5173`.
- Backend API: `http://localhost:8080`.
- CORS currently allows the local frontend origin `http://localhost:5173`.

Run the frontend from `frontend`:

```powershell
npm run dev
npm run build
npm run lint
```

Run the backend from `backend-java`:

```powershell
.\mvnw.cmd spring-boot:run
.\mvnw.cmd test
```

The backend expects PostgreSQL to be available. Connection settings are in `backend-java/src/main/resources/application.properties`; use `DATABASE_URL`, `DATABASE_USERNAME`, and `DATABASE_PASSWORD` environment variables for local or deployment-specific values.

## 9. Reliability, validation, and constraints

- API request DTOs validate required names/categories, positive amounts, transaction types, and dates.
- Errors from transaction operations are returned through the shared exception handler; the frontend displays request failures rather than silently accepting them.
- Recurring occurrences are generated transactionally and locked while due schedules are processed.
- The scheduler catches up every missed monthly occurrence after downtime.
- The application currently has no authentication or per-user data boundary. Do not expose it as a multi-user service without adding identity, authorization, and data isolation.
- Local database credentials and deployment secrets must be managed outside committed documentation and source control.

## 10. Documenting future feature changes

When adding or changing a user-facing capability, update the relevant sections in this document in the same change:

1. Add the capability and any important limits under **Scope and capabilities**.
2. Update the architecture/data-flow or data-model sections if components or persisted fields change.
3. Add or revise API rows when endpoints or request/response fields change.
4. Record scheduling, validation, privacy, and operational implications.
5. Add a dated entry below.

### Change log

- **2026-12-19:** Documented the current architecture and dashboard, transaction CRUD, dark-mode, and monthly recurring-entry capabilities.
