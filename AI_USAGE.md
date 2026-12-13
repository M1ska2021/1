# AI Usage Disclosure

## Tools Used
- **Antigravity (AI coding assistant)**

## How AI Was Used
- Reviewed the Assignment 1 specification against the existing codebase (`lib/calculator.js`, `lib/validate.js`, `lib/storage.js`, `lib/http-utils.js`, `server.js`, `public/style.css`, `tests/calculator.test.js`).
- Helped organize the root project structure (moving `package.json` and `server.js` to the repository root and fixing the `lib/calculator.js` filename).
- Assisted with refactoring `server.js` routing to a `Map` table, adding the `GET /api/history.csv` export endpoint, styling category badges by insurance type, and drafting `README.md` and `.env.example`.

## What I Did & Verified Myself
- Implemented the domain logic, validation rules, HTML templates, CSS styling, and unit tests for Variant 11 (Car Rental).
- Checked all formulas against the Variant 11 rules, ran `npm test`, and verified every route and error case (`400`, `404`, `405`, `413`) locally.
