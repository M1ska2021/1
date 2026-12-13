# Car Rental Calculator (WT2 · Assignment 1)

- **Student:** Maksut Alibi (`251683`)
- **Variant:** 11 — Car Rental
- **Course:** Web Technologies 2 (Back End), WT (B) 1208

## Calculation Rules (Variant 11)

- **Inputs:** `dailyRate` (1–1,000,000 KZT), `startDate` (`YYYY-MM-DD`), `endDate` (`YYYY-MM-DD`, after `startDate`), `insurance` (`basic` 0% / `full` +25%), `driverAge` (18–100).
- **Weekend surcharge:** +10% of `dailyRate` for each Saturday or Sunday in the rental period (`[startDate, endDate)`).
- **Young-driver fee:** 3,000 KZT per day if `driverAge < 23`.
- **Deposit:** 30% of the total rental cost.

## Prerequisites & Installation

- Node.js LTS (24.x or newer) and npm.
- No runtime dependencies are used in Assignment 1 (`dependencies` in `package.json` is empty).

```bash
git clone https://github.com/M1ska2021/1.git
cd 1
cp .env.example .env
npm install
```

## Running the Project

```bash
# Run unit tests (node:test)
npm test

# Start the server
npm start

# Start in watch mode during development
npm run dev
```

Open `http://localhost:3000` in your browser.

## Environment Variables

See `.env.example`:

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | Port on which the HTTP server listens |

## Endpoints

| Method | Path | Input | Success Response | Error Responses |
| --- | --- | --- | --- | --- |
| `GET` | `/` | — | `200` `text/html; charset=utf-8` (calculator form + last 10 calculations) | `500` on corrupted history |
| `GET` | `/style.css` | — | `200` `text/css; charset=utf-8` | `404` / `500` |
| `POST` | `/calculate` | `application/x-www-form-urlencoded` body | `200` `text/html; charset=utf-8` (result page) | `400` HTML with errors & preserved values; `413` if body > 10 KB |
| `GET` | `/api/calculate` | Query string (`dailyRate`, `startDate`, `endDate`, `insurance`, `driverAge`) | `200` `application/json; charset=utf-8` | `400` JSON `{ error: "ValidationError", details }` |
| `GET` | `/api/history` | `?limit=` (`1–100`, default `20`) | `200` `application/json; charset=utf-8` (newest first) | `400` JSON for invalid `limit` |
| `GET` | `/api/history.csv` | — | `200` `text/csv; charset=utf-8` (`attachment; filename="history.csv"`) | `500` on read error |
| `DELETE` | `/api/history` | — | `204` empty body | `500` on write error |
| `GET` | `/about` | — | `200` `text/html; charset=utf-8` (student & variant info) | — |
| Any | Unknown path | — | — | `404` HTML or JSON (`/api/...`) |
| Wrong method | Known path | — | — | `405` with `Allow` header |

## Decisions

1. **Pure calculation module:** `lib/calculator.js` contains only pure functions without any file, console, or HTTP I/O, making it straightforward to test with `node:test` and reuse in later assignments.
2. **Queued async file storage:** `lib/storage.js` uses `fs/promises` with an in-memory promise queue (`writeQueue`) so concurrent `POST /calculate` or `GET /api/calculate` requests cannot overwrite each other in `data/history.json`.
3. **Streamed body parsing with size limit:** `lib/http-utils.js` reads `req` chunks via `for await (const chunk of req)` and aborts with HTTP `413` as soon as the payload exceeds 10 KB, avoiding third-party body parsers.
4. **Map-based route dispatch:** `server.js` registers routes in a `Map` keyed by `"METHOD /path"`, allowing `404` and `405` (with accurate `Allow` headers) to be derived in one place without duplicating route lists.

## Screenshots

> Add screenshots before final submission:
> 1. Calculator form (`GET /`)
> 2. Calculation result page (`POST /calculate`)
> 3. Validation error page (`400` with preserved form inputs)
> 4. Postman / curl request to `GET /api/calculate`
