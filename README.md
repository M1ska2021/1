# WT2 Assignment 2 — Car Rental Fleet & Calculator (Express 5 MVC)

## Project Information

- **Assignment:** Assignment 2 — Web Application Architecture with Express
- **Variant:** 11
- **Domain:** Car Rental
- **Student:** Maksut Alibi
- **Group:** SE2523
- **Student ID:** 251683

## 1. Overview

This application migrates the Assignment 1 Car Rental Calculator to **Express 5** with an **MVC + Service + Repository** architecture. It provides server-rendered **EJS** pages for full CRUD management of rental vehicles (`Car`), search/filter/sort/pagination, the A1 rental cost calculator, and read-only JSON endpoints under `/api`.

### Runtime & Dev Dependencies

- **Runtime dependencies:** `express` (`^5.3.0`), `ejs` (`^7.0.2`) — no other runtime packages are used.
- **Dev dependency:** `supertest` (`^7.3.2`) — used exclusively in `tests/cars.test.js` alongside `node:test` to verify HTTP status codes, headers, JSON endpoints, and HTML responses.

## 2. How to Run

### Requirements

- Node.js 24.x (or current LTS)
- npm

### Installation & Startup

```bash
npm install
cp .env.example .env
npm start
```

Development mode with automatic restart:

```bash
npm run dev
```

Open in your browser: `http://localhost:3000`

### Run Tests

Runs both the unchanged Assignment 1 calculator unit tests (`tests/calculator.test.js`) and the Assignment 2 API/validator/CRUD tests (`tests/cars.test.js`):

```bash
npm test
```

## 3. Architecture & Middleware Pipeline

```text
1/
├── app.js                     # Express app configuration & middleware chain (exported)
├── server.js                  # Entrypoint: imports app and calls app.listen(PORT)
├── routes/
│   ├── pages.routes.js        # GET / and GET /about
│   ├── cars.routes.js         # /cars CRUD routes
│   ├── calculator.routes.js   # /calculator routes
│   └── api.routes.js          # /api read-only JSON routes
├── controllers/
│   ├── cars.controller.js     # Shared controller logic for HTML pages and /api/cars
│   └── calculator.controller.js
├── services/
│   └── cars.service.js        # Business rules, filtering, sorting, pagination (no req/res/status)
├── models/
│   └── cars.repository.js     # JSON persistence via fs/promises with serialized writeQueue
├── middlewares/
│   ├── logger.js              # Custom request logger on res.on('finish')
│   ├── validate.js            # Reusable validate(schema) middleware factory
│   ├── load-car.js            # Loads :id into req.car / res.locals.car or throws NotFoundError
│   ├── not-found.js           # 404 handler for unmatched routes
│   └── error-handler.js       # 4-arg central error handler for HTML & JSON
├── views/
│   ├── partials/              # header.ejs, footer.ejs
│   ├── cars/                  # list.ejs, show.ejs, form.ejs
│   ├── home.ejs, about.ejs, calculator.ejs, error.ejs
├── public/
│   ├── css/style.css
│   └── js/main.js
├── lib/
│   ├── calculator.js          # Unchanged A1 calculation engine
│   ├── validate.js            # A1 rental calculator validator
│   ├── storage.js             # A1 calculation history storage
│   ├── car-schema.js          # Shared validation schema for Car create & update
│   └── errors.js              # ValidationError, NotFoundError, ConflictError
├── data/
│   ├── cars.json              # 10 realistic seed car records
│   └── history.json           # A1 calculator history
└── tests/
    ├── calculator.test.js     # A1 unit tests
    └── cars.test.js           # A2 Supertest & validator tests
```

### Middleware Order in `app.js`

1. **Parsers & Static** (`express.urlencoded`, `express.json`, `express.static`): parses form/JSON bodies before route handlers and serves `/css/*` and `/js/*` directly.
2. **Logger** (`middlewares/logger.js`): attaches a `finish` listener early so every request—including 404s and errors—is timed and logged.
3. **Routers** (`pages`, `cars`, `calculator`, `api`): handle matching endpoints; `GET /cars/new` is registered before `GET /cars/:id` so `"new"` is never treated as an ID.
4. **Not Found** (`middlewares/not-found.js`): catches any unmatched URL and forwards a `NotFoundError` to `next(err)`.
5. **Central Error Handler** (`middlewares/error-handler.js`): 4-parameter `(err, req, res, next)` middleware that formats HTML (`cars/form` for 400/409 form submissions, `error.ejs` otherwise) or JSON (`/api/*`).

## 4. Routes & Endpoints

### Server-Rendered Pages (EJS)

| Method | Path | Purpose | Success | Errors |
|---|---|---|---|---|
| `GET` | `/` | Home page with fleet summary and navigation | `200` | — |
| `GET` | `/cars` | Car list with search (`q`), filter (`transmission`, `available`), sort (`sort`, `order`), pagination (`page`, `limit`) | `200` | `400` |
| `GET` | `/cars/new` | Empty create form | `200` | — |
| `POST` | `/cars` | Create car (PRG pattern) | `303` → `/cars/:id?msg=created` | `400`, `409` (re-renders form with values & errors) |
| `GET` | `/cars/:id` | Car details page | `200` | `404` |
| `GET` | `/cars/:id/edit` | Pre-filled edit form | `200` | `404` |
| `POST` | `/cars/:id` | Update car (PRG pattern) | `303` → `/cars/:id?msg=updated` | `400`, `409`, `404` |
| `POST` | `/cars/:id/delete` | Delete car after browser confirmation | `303` → `/cars?msg=deleted` | `404` |
| `GET` | `/calculator` | A1 Car Rental Calculator rendered in EJS | `200` | `400` |
| `GET` | `/about` | Student, group, variant, and domain details | `200` | — |

### Read-Only JSON Endpoints

| Method | Path | Purpose | Success | Errors |
|---|---|---|---|---|
| `GET` | `/api/cars` | JSON array of cars (shares `q`, `transmission`, `available`, `sort`, `order` logic with `/cars`) | `200` | `400` JSON |
| `GET` | `/api/cars/:id` | Single car JSON object | `200` | `404` JSON `{ "error": "NotFound", "message": "…" }` |
| `GET` | `/api/calculate` | A1 rental cost calculation JSON result | `200` | `400` JSON |

## 5. Validation & Business Rule

### Shared Validation Schema (`lib/car-schema.js`)

Used identically by both `POST /cars` and `POST /cars/:id` via `validate(carSchema)`:

- `make`: string, required, 2–60 characters
- `model`: string, required, 1–80 characters
- `year`: integer, required, 2000–current year
- `plate`: string, required, 4–12 uppercase alphanumeric/hyphen characters containing at least one letter and one digit
- `dailyRate`: number, required, 1–1,000,000 KZT
- `transmission`: enum (`automatic`, `manual`, `cvt`), required
- `seats`: integer, required, 2–9
- `available`: boolean
- `notes`: optional string, max 300 characters

### Domain Business Rule (Service Layer)

- **Unique License Plate (`409 Conflict`):** Implemented in `services/cars.service.js` (`createCar` and `updateCar`). Before creating or updating a vehicle, the service normalizes `plate` to uppercase and checks `carsRepository.findByPlate(plate)`. If another vehicle already owns that plate, the service throws a `ConflictError`, which the central error handler translates to **HTTP 409 Conflict** — re-rendering the form with the conflict message and preserved user inputs (for HTML forms) or returning `{ "error": "Conflict", "message": "…" }` (for JSON).

## 6. Screenshots

### Car List with Search, Filter & Sort
![List with filters](screenshots/a2-list-filters.png)

### Create Form with Validation Errors (400)
![Form with errors](screenshots/a2-form-errors.png)

### Car Details Page
![Car details](screenshots/a2-details.png)

### 404 Not Found Page
![404 page](screenshots/a2-404.png)

### XSS Escaping Test (`<script>alert(1)</script>`)
Creating a car with model `<script>alert(1)</script>` renders the string escaped via `<%= %>` without executing any script:
![XSS escaping test](screenshots/a2-xss-test.png)
