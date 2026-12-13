# WT2 Assignment 1 - Car Rental Calculator

## Project Information

- **Assignment:** Assignment 1 
- **Variant:** 11
- **Domain:** Car Rental
- **Student:** YOUR FULL NAME

## 1. Project Description

The Car Rental Calculator is a server-side web application built with Node.js.

The application allows users to calculate the estimated cost of renting a car based on the daily rental rate, rental dates, insurance type, and driver's age.

The server validates the submitted information, calculates the rental cost, saves successful calculations in a JSON history file, and displays the result in an HTML page.

The application uses Node.js built-in modules without Express or external runtime dependencies.

## 2. Technologies Used

- Node.js
- JavaScript
- HTML5
- CSS3
- Node.js HTTP module
- Node.js File System Promises (`fs/promises`)
- Node.js built-in testing module (`node:test`)

## 3. Installation and Setup

### Requirements

- Node.js
- npm
- Visual Studio Code

### Installation

Clone the repository or download the project files.

Open the project folder in Visual Studio Code and run:

```bash
npm install
```

### Start the application

Run the development server:

```bash
npm run dev
```

Alternatively, start the application using:

```bash
npm start
```

Open the following address in your browser:

http://localhost:3000

### Run tests

Execute the tests with:

```bash
npm test
```

## 4. Environment Variables

The application uses the following environment variable:

| Variable | Description | Default |
|---|---|---|
| PORT | Server port | 3000 |

The server uses `process.env.PORT` and automatically uses port `3000` if no environment variable is provided.

Example:

```bash
PORT=4000 npm start
```

## 5. Car Rental Calculation Rules

The application uses the following calculation rules:

| Parameter | Rule |
|---|---|
| Basic insurance | No additional charge |
| Full insurance | 25% of the base rental cost |
| Weekend surcharge | 10% of the daily rate for each weekend day |
| Young driver fee | 3,000 KZT per rental day for drivers under 23 |
| Security deposit | 30% of the final rental cost |

The rental period includes the start date but excludes the end date.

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
| GET | `/` | Displays the rental calculator form | 200 |
| GET | `/style.css` | Returns the CSS stylesheet | 200 |
| POST | `/calculate` | Calculates rental cost using form data | 200 |
| GET | `/api/calculate` | Calculates rental cost and returns JSON | 200 |
| GET | `/api/history` | Returns saved calculation history | 200 |
| DELETE | `/api/history` | Deletes all calculation history | 204 |
| GET | `/about` | Displays project and student information | 200 |

### API Calculation Example

Request:

```text
GET /api/calculate?dailyRate=10000&startDate=2026-12-14&endDate=2026-12-17&insurance=basic&driverAge=25
```

The API returns a JSON response containing the submitted input and calculation result.

### History Example

Get the latest 20 calculations:

```text
GET /api/history
```

Get the latest 5 calculations:

```text
GET /api/history?limit=5
```

Clear calculation history:

```text
DELETE /api/history
```

## 7. Validation and Error Handling

The server validates all user input before performing calculations.

Validation includes:

- Daily rental rate must be between 1 and 1,000,000 KZT.
- Start date must be a valid date.
- End date must be after the start date.
- Insurance must be either `basic` or `full`.
- Driver age must be an integer between 18 and 100.
- All required fields must be provided.

The application uses the following HTTP status codes:

| Status Code | Meaning |
|---|---|
| 200 | Request completed successfully |
| 204 | History deleted successfully |
| 400 | Invalid input or validation error |
| 404 | Requested route not found |
| 405 | HTTP method not allowed |
| 413 | Request body is larger than 10 KB |
| 500 | Internal server error |

## 8. Project Structure

```text
wt2-11-surname/
│
├── server.js
├── package.json
├── package-lock.json
├── .gitignore
├── README.md
├── AI_USAGE.md
│
├── lib/
│   ├── calculator.js
│   ├── validate.js
│   ├── storage.js
│   └── http-utils.js
│
├── public/
│   ├── index.html
│   └── style.css
│
├── tests/
│   └── calculator.test.js
│
└── data/
    └── history.json
```

### Main Modules

- `server.js` — creates the HTTP server, handles routes, processes requests, and sends responses.
- `calculator.js` — contains the rental cost calculation logic.
- `validate.js` — validates user input.
- `storage.js` — saves, reads, and deletes calculation history.
- `http-utils.js` — contains HTTP helper functions.
- `index.html` — provides the rental calculator form.
- `style.css` — provides the responsive user interface.
- `calculator.test.js` — tests the calculation functions.
- `history.json` — stores successful rental calculations.

## 9. Data Storage

Successful calculations are stored in `data/history.json`.

Each history record contains:

- A unique ID.
- The original input values.
- The calculation result.
- The date and time of calculation.

The application uses asynchronous file operations from `fs/promises` to read and write history data.

## 10. Testing

The project uses Node.js built-in testing tools:

- `node:test`
- `node:assert/strict`

The calculator tests cover:

1. Basic insurance calculation.
2. Full insurance calculation.
3. Saturday weekend surcharge.
4. Sunday weekend surcharge.
5. Additional fee for drivers younger than 23.
6. Boundary case for a driver aged exactly 23.
7. Rental period calculation.
8. Total cost and deposit calculation.

Run all tests using:

```bash
npm test
```

## 11. Screenshots

Add screenshots of the application in the `screenshots` folder.

The following screenshots are required:

1. **Calculator Form** — the main rental calculator page.
2. **Calculation Result** — a successful rental calculation.
4. **Postman API Response** — a successful request to `/api/calculate` showing the JSON response.

Example folder structure:

```text
screenshots/
<img width="1239" height="81" alt="Снимок экрана — 2026-12-13 в 17 55 59" src="https://github.com/user-attachments/assets/5add2bcb-dafe-47c8-850d-8a44c5edc19b" />
<img width="786" height="855" alt="Снимок экрана — 2026-12-13 в 17 56 21" src="https://github.com/user-attachments/assets/71517d81-87aa-47d8-a59d-5b162bbe3182" />
<img width="795" height="853" alt="Снимок экрана — 2026-12-13 в 17 55 13" src="https://github.com/user-attachments/assets/88e1ca47-4297-46aa-9e5e-763223bf1e1a" />
```

## 12. Design Decisions

The application uses Node.js built-in HTTP functionality instead of Express because the purpose of this assignment is to understand server-side fundamentals.

The calculation logic is separated from the HTTP server so that it can be tested independently. Input validation is performed on the server to prevent invalid requests from being processed. Calculation history is stored in a JSON file using asynchronous file operations. The application also uses a responsive HTML and CSS interface so that the calculator can be used on desktop and mobile screens.

## 13. Author

- **Name:** Maksut Alibi
- **Student ID:** 251683
- **Variant:** 11 — Car Rental
