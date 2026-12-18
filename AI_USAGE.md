# AI Usage Log — WT2 Assignment 2

- **Student:** Maksut Alibi (Group SE2523, ID 251683)
- **Variant:** 11 — Car Rental
- **Tool Used:** Antigravity AI coding assistant

## Summary of AI Assistance

1. **Architecture & Express 5 Migration:**
   - Designed the MVC + Service + Repository directory layout (`app.js`, `server.js`, `routes/`, `controllers/`, `services/`, `models/`, `middlewares/`, `views/`).
   - Ensured strict layer separation (no `fs` in controllers/routes, no `req`/`res`/HTTP status codes in services).
2. **Custom Middleware Implementation:**
   - Built `logger.js` using `process.hrtime.bigint()` and `res.on('finish')`.
   - Built reusable `validate(schema)` factory supporting `string`, `number`, `integer`, `date`, `enum`, `boolean`, `required`, `min`, `max`, and regex `pattern` checks.
   - Built `load-car.js`, `not-found.js`, and 4-parameter `error-handler.js` for both HTML and `/api/*` JSON responses.
3. **EJS Views & Security:**
   - Created responsive EJS templates using header/footer partials and strictly `<%= %>` escaped interpolation for all user data.
   - Preserved A1 `lib/calculator.js` and `tests/calculator.test.js` without breaking existing tests.
4. **Testing & Documentation:**
   - Added `tests/cars.test.js` using `node:test` and `supertest` covering API endpoints, validator errors, 404/409 handling, PRG redirects, pagination, and XSS escaping.
   - Generated verification screenshots and updated `README.md`.

## Verification Performed

- Executed `npm test` after all changes (20/20 tests passing: 8 A1 tests + 12 A2 tests).
- Verified `<script>alert(1)</script>` rendering in headless Chrome without JavaScript execution.
