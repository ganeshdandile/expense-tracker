# Expense Tracker

A full-stack MERN application for recording daily expenses, filtering by category and month, and viewing total and per-category spending breakdowns.

## Features

- Add, edit, and delete expenses (`title`, `amount`, `category`, `date`, optional `note`)
- Categories: `Food`, `Travel`, `Bills`, `Shopping`, `Other`
- Filter expense list by category and/or month (`YYYY-MM`), with a clear-filters action
- Summary panel showing overall `grandTotal`, total expense count, and per-category totals/counts with proportional progress bars (all time)
- Filtered result count and subtotal in the expense list header
- Client-side validation (`title` required and ≤ 100 chars, `amount` required and `> 0`, `note` ≤ 300 chars) and server-side Mongoose schema validation
- Form clears after successful add or edit, and keeps input intact on error
- Inline confirmation (`Confirm` / `Cancel`) before deleting an expense
- Loading skeletons, empty-state messages (unfiltered and filtered), error banner with Retry/Dismiss, and auto-dismissing success notifications after add, edit, and delete
- Responsive layout with light and dark mode support (`prefers-color-scheme`)
- Server-side input hardening: allow-listed fields (`title`, `amount`, `category`, `date`, `note`), category query validation, and ObjectId validation on `PUT` and `DELETE`

## Tech Stack

- **Frontend (`client/`):** React 19, Vite 8, Axios, plain CSS (`App.css`), Oxlint
- **Backend (`server/`):** Node.js, Express 5, Mongoose 9, MongoDB, `cors`, `dotenv`
- **Testing (`server/`):** Jest 30, Supertest 7

## Architecture

### Folder Structure

```text
expense-tracker/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── api/
│       │   └── expensesApi.js      # Axios calls to the REST API and cancel helper
│       ├── components/
│       │   ├── AppHeader.jsx       # Title bar and Refresh button
│       │   ├── ErrorBanner.jsx     # Error alert with Retry and Dismiss
│       │   ├── ExpenseForm.jsx     # Add/edit form with client-side validation
│       │   ├── ExpenseItem.jsx     # Single expense row with edit and inline delete confirm
│       │   ├── ExpenseList.jsx     # List container, subtotal, skeletons, empty states
│       │   ├── FilterBar.jsx       # Category and month filter controls
│       │   ├── SuccessBanner.jsx   # Success notification with Dismiss
│       │   └── SummaryPanel.jsx    # Grand total and per-category breakdown bars
│       ├── hooks/
│       │   └── useExpenses.js      # Data, filters, loading/error/success state, CRUD actions
│       ├── App.css                 # Responsive styles and light/dark CSS variables
│       ├── App.jsx                 # Top-level layout composition and edit state
│       ├── constants.js            # API_URL, categories, colors, formatters, error helper
│       ├── index.css               # Base Vite stylesheet
│       └── main.jsx                # React entrypoint
└── server/
    ├── app.js                      # Express app setup (no DB connect or listen)
    ├── server.js                   # Connects to MongoDB and starts HTTP server
    ├── jest.config.js              # Jest config (node environment)
    ├── package.json
    ├── src/
    │   ├── controllers/
    │   │   └── expenseController.js # Route handlers and input validation
    │   ├── middleware/
    │   │   └── errorHandler.js      # Centralized ValidationError, CastError, and 500 handler
    │   ├── models/
    │   │   └── Expense.js           # Mongoose schema and model
    │   └── routes/
    │       └── expenseRoutes.js     # /api/expenses router
    └── tests/
        └── expenses.test.js         # Jest + Supertest API integration tests
```

### Request Flow

1. User interacts with a component (e.g., `ExpenseForm`, `FilterBar`, `ExpenseItem`).
2. `App.jsx` delegates the action to the `useExpenses` hook, which calls the corresponding helper in `client/src/api/expensesApi.js`.
3. Axios sends the HTTP request to `http://localhost:5000/api/expenses` (with `AbortController` cancellation on list/summary fetches).
4. `server/app.js` applies `cors()` and `express.json()`, then routes requests through `expenseRoutes.js` to `expenseController.js`.
5. The controller validates inputs (allow-listed fields, category enum, `YYYY-MM` format, ObjectId format), queries MongoDB through the `Expense` Mongoose model, and returns JSON (or forwards errors to `errorHandler.js`).
6. `useExpenses` updates local state, shows a success or error message, and triggers a list + summary refresh after mutations.

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/ganeshdandile/expense-tracker.git
cd expense-tracker
```

### 2. Configure server environment variables

Create `server/.env`:

```env
PORT=5000
MONGO_URI=<your-mongodb-connection-string>
```

> The client currently expects the backend at `http://localhost:5000/api/expenses` (configured in `client/src/constants.js`), so use `PORT=5000` unless you also update `API_URL`.

### 3. Install dependencies

```bash
cd server
npm install

cd ../client
npm install
```

### 4. Run the server and client

In one terminal (backend):

```bash
cd server
npm run dev    # uses node --watch server.js (or: npm start)
```

In a second terminal (frontend):

```bash
cd client
npm run dev    # Vite dev server (default: http://localhost:5173)
```

Other client scripts defined in `client/package.json`:

- `npm run build` — production build with Vite
- `npm run preview` — preview the production build
- `npm run lint` — run Oxlint

## Running Tests

The server test suite (`server/tests/expenses.test.js`) uses Jest and Supertest against a **separate** MongoDB database configured via `MONGO_URI_TEST`. Tests abort immediately if `MONGO_URI_TEST` is unset or equal to `MONGO_URI`, and they delete all documents in the test `Expense` collection after each test.

Add `MONGO_URI_TEST` to `server/.env` (or pass it in your shell):

```env
MONGO_URI_TEST=<your-test-mongodb-connection-string>
```

Then run:

```bash
cd server
npm test
```

`npm test` runs `jest --runInBand` so tests execute serially against the shared test database.

## API Endpoints

Base URL: `/api/expenses`

| Method | Path | Query / Body | Success Response | Error Responses |
| --- | --- | --- | --- | --- |
| `GET` | `/api/expenses` | Optional query: `category` (`Food`, `Travel`, `Bills`, `Shopping`, `Other`), `month` (`YYYY-MM`) | `200` — Array of expense objects sorted by `date` descending | `400` invalid category or `month` format; `500` server error |
| `GET` | `/api/expenses/summary` | None | `200` — `{ grandTotal, byCategory: [{ _id, total, count }] }` sorted by `total` descending | `500` server error |
| `POST` | `/api/expenses` | JSON body (allow-listed): `title` (required, string, ≤ 100 chars), `amount` (required, number, `>= 0.01`), `category` (enum, default `Other`), `date` (date, default now), `note` (string, ≤ 300 chars). Extra fields are ignored. | `201` — Created expense object | `400` validation or cast error; `500` server error |
| `PUT` | `/api/expenses/:id` | JSON body (allow-listed): `title`, `amount`, `category`, `date`, `note`. Extra fields are ignored. | `200` — Updated expense object | `400` invalid ObjectId, validation, or cast error; `404` expense not found; `500` server error |
| `DELETE` | `/api/expenses/:id` | None | `200` — `{ message: "Expense deleted" }` | `400` invalid ObjectId; `404` expense not found; `500` server error |

## Known Limitations

- **No login / authentication:** All API routes are open with no user accounts or authorization.
- **Single user:** All expenses are stored in one shared collection without user scoping.
- **No pagination:** `GET /api/expenses` returns all matching documents in a single response.
- **All-time summary only:** `GET /api/expenses/summary` does not accept `category` or `month` filters.
- **No `GET /api/expenses/:id` route:** Only list, summary, create, update, and delete endpoints exist.
- **Open CORS:** `server/app.js` enables `cors()` with default settings (all origins allowed).
- **Validation & error-handling gaps:**
  - `month` is checked only against `/^\d{4}-\d{2}$/` (so invalid calendar months like `2026-13` trigger a Mongoose `CastError` instead of a month-specific error).
  - `amount` is stored as a JavaScript/BSON floating-point `Number` (no upper bound or fixed decimal rounding for sums).
  - `category` and `date` are not marked `required` in the schema, so explicit `null` values can bypass defaults.
  - Malformed JSON (`SyntaxError`), oversized bodies, and duplicate-key errors (`11000`) fall through to `500 Server error` in `errorHandler.js`.
- **Hardcoded API URL:** `client/src/constants.js` points directly to `http://localhost:5000/api/expenses` rather than reading an environment variable.

## AI Development Experience

_TODO: Fill in your notes on how you used AI during development, what worked well, what needed manual review or fixes, and lessons learned._
