# WT2 Assignment 1 - Car Rental Calculator

## Project Information

- **Assignment:** Assignment 1
- **Variant:** 11
- **Domain:** Car Rental
- **Student:** Maksut Alibi (`251683`)

## 1. Project Description

The Car Rental Calculator is a server-side web application built with Node.js.

The application allows users to calculate the estimated cost of renting a car based on the daily rental rate, rental dates, insurance type, and driver's age.

The server validates the submitted information, calculates the rental cost, saves successful calculations in a JSON history file, and displays the result in an HTML page or JSON.

The application uses Node.js built-in modules without Express or external runtime dependencies.

## 2. Technologies Used

- Node.js (current LTS)
- JavaScript (CommonJS)
- HTML5 & CSS3
- Node.js HTTP module (`node:http`)
- Node.js File System Promises (`node:fs/promises`)
- Node.js built-in testing module (`node:test`)

## 3. Installation and Setup

### Requirements

- Node.js LTS (24.x or newer)
- npm
- Visual Studio Code (or similar editor)

### Installation

```bash
git clone https://github.com/M1ska2021/1.git
cd 1
cp .env.example .env
npm install
```

### Start the application

Start the server:

```bash
npm start
```

Or run in watch mode during development:

```bash
npm run dev
```

Open in your browser:

http://localhost:3000

### Run tests

```bash
npm test
```

## 4. Environment Variables

See `.env.example`:

| Variable | Description | Default |
|---|---|---|
| `PORT` | Server port | `3000` |

Example:

```bash
PORT=4000 npm start
```

## 5. Car Rental Calculation Rules

| Parameter | Rule |
|---|---|
| Basic insurance | No additional charge (0%) |
| Full insurance | +25% of the base rental cost |
| Weekend surcharge | +10% of the daily rate for each Saturday or Sunday |
| Young driver fee | 3,000 KZT per rental day for drivers under 23 |
| Security deposit | 30% of the final rental cost |

The rental period includes the start date and excludes the end date (`[startDate, endDate)`).

### Calculation Example

Input:

- Daily rate: 10,000 KZT
- Start date: 2026-12-14
- End date: 2026-12-17
- Insurance: Basic
- Driver age: 25

Calculation:

- Rental days: 3
- Base rental cost: 10,000 × 3 = 30,000 KZT
- Insurance fee: 0 KZT
- Weekend fee: 0 KZT
- Young driver fee: 0 KZT
- Total rental cost: 30,000 KZT
- Security deposit: 9,000 KZT

## 6. API Endpoints

| Method | Endpoint | Description | Success Status |
|---|---|---|---|
| `GET` | `/` | Displays the rental calculator form and last 10 calculations | `200` |
| `GET` | `/style.css` | Returns the CSS stylesheet | `200` |
| `POST` | `/calculate` | Calculates rental cost from form data (`application/x-www-form-urlencoded`) | `200` (`400` / `413` on error) |
| `GET` | `/api/calculate` | Calculates rental cost from query params and returns JSON | `200` (`400` on validation error) |
| `GET` | `/api/history` | Returns saved calculation history (`?limit=1..100`, default `20`) | `200` (`400` on invalid limit) |
| `GET` | `/api/history.csv` | Exports calculation history as downloadable CSV | `200` |
| `DELETE` | `/api/history` | Deletes all calculation history | `204` |
| `GET` | `/about` | Displays project and student information | `200` |

### API Calculation Example

```text
GET /api/calculate?dailyRate=10000&startDate=2026-12-14&endDate=2026-12-17&insurance=basic&driverAge=25
```

### History Examples

```text
GET /api/history
GET /api/history?limit=5
GET /api/history.csv
DELETE /api/history
```

## 7. Validation and Error Handling

- Daily rental rate must be a number between 1 and 1,000,000 KZT.
- Start date and end date must be valid `YYYY-MM-DD` dates, with `endDate > startDate`.
- Insurance must be either `basic` or `full`.
- Driver age must be an integer between 18 and 100.
- Request body larger than 10 KB returns HTTP `413`.

| Status Code | Meaning |
|---|---|
| `200` | Request completed successfully |
| `204` | History deleted successfully |
| `400` | Invalid input or validation error |
| `404` | Requested route not found |
| `405` | HTTP method not allowed (includes `Allow` header) |
| `413` | Request body is larger than 10 KB |
| `500` | Internal server error |

## 8. Project Structure

```text
1/
├── server.js
├── package.json
├── .env.example
├── .gitignore
├── README.md
├── AI_USAGE.md
├── lib/
│   ├── calculator.js
│   ├── validate.js
│   ├── storage.js
│   └── http-utils.js
├── public/
│   ├── index.html
│   └── style.css
├── tests/
│   └── calculator.test.js
├── screenshots/
└── data/
    └── history.json
```

## 9. Decisions

The application uses Node.js built-in HTTP and file system modules (`node:http`, `node:fs/promises`) instead of Express to understand request streaming, headers, status codes, and routing fundamentals. Calculation logic in `lib/calculator.js` is kept pure and isolated from HTTP and file I/O so it can be tested independently with `node:test` and reused in Assignment 2. File writes in `lib/storage.js` are serialized with an in-memory promise queue (`writeQueue`) to prevent race conditions during concurrent requests, while `lib/http-utils.js` enforces the 10 KB payload limit directly while streaming request chunks. Routes are registered in a `Map` keyed by `"METHOD /path"` so `404` and `405` (`Allow` header) responses are handled uniformly in one place.

## 10. Screenshots

### Screenshot 1
![Screenshot 1](screenshots/%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA%20%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0%C2%A0%E2%80%94%202026-12-13%20%D0%B2%C2%A017.55.13.png)

### Screenshot 2
![Screenshot 2](screenshots/%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA%20%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0%C2%A0%E2%80%94%202026-12-13%20%D0%B2%C2%A017.55.59.png)

### Screenshot 3
![Screenshot 3](screenshots/%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA%20%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0%C2%A0%E2%80%94%202026-12-13%20%D0%B2%C2%A017.56.21.png)

### Screenshot 4
![Screenshot 4](screenshots/%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA%20%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0%C2%A0%E2%80%94%202026-12-13%20%D0%B2%C2%A018.03.10.png)

### Screenshot 5
![Screenshot 5](screenshots/%D0%A1%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA%20%D1%8D%D0%BA%D1%80%D0%B0%D0%BD%D0%B0%C2%A0%E2%80%94%202026-12-13%20%D0%B2%C2%A018.05.04.png)

