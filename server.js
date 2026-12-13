const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const {
  calculateRental
} = require("./lib/calculator");

const {
  validateRental
} = require("./lib/validate");

const {
  addHistory,
  getHistory,
  clearHistory
} = require("./lib/storage");

const {
  sendHtml,
  sendJson,
  readBody,
  parseQuery,
  escapeHtml
} = require("./lib/http-utils");

const PORT = process.env.PORT || 3000;

const FULL_NAME = "Maksut Alibi";
const STUDENT_ID = "251683";

const VARIANT = "11";
const DOMAIN = "Car Rental";

function money(value) {
  return `${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })} KZT`;
}

function footer() {
  return `
    <footer class="footer">
      ${escapeHtml(FULL_NAME)} · ${escapeHtml(STUDENT_ID)}
    </footer>
  `;
}

async function renderRecentHistory() {
  const records = await getHistory(10);

  if (records.length === 0) {
    return `
      <p class="muted">
        No calculations yet.
      </p>
    `;
  }

  return `
    <ol class="history">
      ${records.map(record => `
        <li>
          ${escapeHtml(record.input.startDate)}
          –
          ${escapeHtml(record.input.endDate)}:
          ${money(record.result.total)}
        </li>
      `).join("")}
    </ol>
  `;
}

async function renderForm(
  errors = {},
  oldValues = {}
) {
  const historyHtml =
    await renderRecentHistory();

  const errorHtml =
    Object.keys(errors).length
      ? `
        <div class="error-box">
          <strong>Please correct the following:</strong>

          <ul>
            ${Object.values(errors)
              .map(error => `
                <li>${escapeHtml(error)}</li>
              `)
              .join("")}
          </ul>
        </div>
      `
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">

  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  >

  <title>Car Rental Calculator</title>

  <link rel="stylesheet" href="/style.css">
</head>

<body>
  <main class="container">

    <header class="hero">
      <p class="eyebrow">
        WT2 · ASSIGNMENT 1 · VARIANT ${VARIANT}
      </p>

      <h1>Car Rental Calculator</h1>

      <p>
        Estimate your rental cost before booking.
      </p>
    </header>

    <section class="panel">
      <h2>Rental details</h2>

      ${errorHtml}

      <form action="/calculate" method="POST">

        <div class="field">
          <label for="dailyRate">
            Daily rate (KZT)
          </label>

          <input
            id="dailyRate"
            name="dailyRate"
            type="number"
            min="1"
            max="1000000"
            step="1"
            required
            value="${escapeHtml(oldValues.dailyRate || "")}"
          >
        </div>

        <div class="field-grid">

          <div class="field">
            <label for="startDate">
              Start date
            </label>

            <input
              id="startDate"
              name="startDate"
              type="date"
              required
              value="${escapeHtml(oldValues.startDate || "")}"
            >
          </div>

          <div class="field">
            <label for="endDate">
              End date
            </label>

            <input
              id="endDate"
              name="endDate"
              type="date"
              required
              value="${escapeHtml(oldValues.endDate || "")}"
            >
          </div>

        </div>

        <div class="field">
          <label for="insurance">
            Insurance
          </label>

          <select
            id="insurance"
            name="insurance"
            required
          >
            <option
              value="basic"
              ${oldValues.insurance !== "full" ? "selected" : ""}
            >
              Basic — no extra charge
            </option>

            <option
              value="full"
              ${oldValues.insurance === "full" ? "selected" : ""}
            >
              Full — +25%
            </option>
          </select>
        </div>

        <div class="field">
          <label for="driverAge">
            Driver age
          </label>

          <input
            id="driverAge"
            name="driverAge"
            type="number"
            min="18"
            max="100"
            step="1"
            required
            value="${escapeHtml(oldValues.driverAge || "")}"
          >

          <small>
            Drivers under 23 pay an additional
            3,000 KZT per day.
          </small>
        </div>

        <button type="submit">
          Calculate rental cost
        </button>

      </form>
    </section>

    <section
      class="panel"
      style="margin-top:18px"
    >
      <h2>Last 10 calculations</h2>

      ${historyHtml}
    </section>

    ${footer()}

  </main>
</body>
</html>`;
}

async function renderResult(input, result) {
  const historyHtml =
    await renderRecentHistory();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">

  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  >

  <title>Rental calculation result</title>

  <link rel="stylesheet" href="/style.css">
</head>

<body>
  <main class="container">

    <header class="hero">
      <p class="eyebrow">
        YOUR ESTIMATE
      </p>

      <h1>Rental cost result</h1>

      <p>
        Review the details of your rental calculation.
      </p>
    </header>

    <section class="result-card">

      <p>
        <span class="category category--${escapeHtml(result.category)}">
          ${escapeHtml(result.categoryLabel)}
        </span>
      </p>

      <div class="result-grid">

        <div class="result-item">
          <span>Daily rate</span>
          <strong>${money(input.dailyRate)}</strong>
        </div>

        <div class="result-item">
          <span>Driver age</span>
          <strong>${input.driverAge}</strong>
        </div>

        <div class="result-item">
          <span>Rental dates</span>
          <strong>
            ${escapeHtml(input.startDate)}
            –
            ${escapeHtml(input.endDate)}
          </strong>
        </div>

        <div class="result-item">
          <span>Rental days</span>
          <strong>${result.days}</strong>
        </div>

        <div class="result-item">
          <span>Weekend days</span>
          <strong>${result.weekendDays}</strong>
        </div>

        <div class="result-item">
          <span>Base subtotal</span>
          <strong>${money(result.subtotal)}</strong>
        </div>

        <div class="result-item">
          <span>Insurance fee</span>
          <strong>${money(result.insuranceFee)}</strong>
        </div>

        <div class="result-item">
          <span>Weekend fee</span>
          <strong>${money(result.weekendFee)}</strong>
        </div>

        <div class="result-item">
          <span>Young-driver fee</span>
          <strong>${money(result.youngDriverFee)}</strong>
        </div>

        <div class="result-item">
          <span>Total fees</span>
          <strong>${money(result.fees)}</strong>
        </div>

        <div class="result-item">
          <span>Deposit (30%)</span>
          <strong>${money(result.deposit)}</strong>
        </div>

        <div class="result-item">
          <span>Total rental cost</span>
          <strong>${money(result.total)}</strong>
        </div>

      </div>

      <div class="actions">

        <a class="button-link" href="/">
          Calculate again
        </a>

        <a
          class="button-link"
          href="/api/history"
        >
          View history (JSON)
        </a>

        <a
          class="button-link"
          href="/api/history.csv"
        >
          Export history (CSV)
        </a>

      </div>

    </section>

    <section
      class="panel"
      style="margin-top:18px"
    >
      <h2>Last 10 calculations</h2>

      ${historyHtml}
    </section>

    ${footer()}

  </main>
</body>
</html>`;
}

async function handleCalculate(
  raw,
  res,
  outputType
) {
  const validation = validateRental(raw);

  if (!validation.ok) {
    if (outputType === "json") {
      return sendJson(res, 400, {
        error: "ValidationError",
        details: validation.errors
      });
    }

    const html = await renderForm(
      validation.errors,
      raw
    );

    return sendHtml(res, 400, html);
  }

  const input = validation.values;

  const result = calculateRental(input);

  await addHistory(input, result);

  if (outputType === "json") {
    return sendJson(res, 200, {
      input,
      result,
      calculatedAt: new Date().toISOString()
    });
  }

  const html = await renderResult(
    input,
    result
  );

  return sendHtml(res, 200, html);
}

function escapeCsv(value) {
  const text = String(value ?? "");

  if (/[",\r\n]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }

  return text;
}

const routes = new Map([
  [
    "GET /",
    async (_req, res) => {
      return sendHtml(res, 200, await renderForm());
    }
  ],
  [
    "GET /style.css",
    async (_req, res) => {
      const css = await fs.readFile(
        path.join(__dirname, "public", "style.css"),
        "utf8"
      );

      res.writeHead(200, {
        "Content-Type": "text/css; charset=utf-8"
      });

      return res.end(css);
    }
  ],
  [
    "GET /about",
    async (_req, res) => {
      return sendHtml(
        res,
        200,
        `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>About</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <main class="container">
    <section class="panel">
      <h1>About this project</h1>

      <p>
        <strong>Full name:</strong>
        ${escapeHtml(FULL_NAME)}
      </p>

      <p>
        <strong>Student ID:</strong>
        ${escapeHtml(STUDENT_ID)}
      </p>

      <p>
        <strong>Variant:</strong>
        ${VARIANT}
      </p>

      <p>
        <strong>Domain:</strong>
        ${DOMAIN}
      </p>

      <a class="button-link" href="/">
        Back to calculator
      </a>
    </section>

    ${footer()}
  </main>
</body>
</html>`
      );
    }
  ],
  [
    "POST /calculate",
    async (req, res) => {
      const contentType = req.headers["content-type"] || "";

      if (!contentType.includes("application/x-www-form-urlencoded")) {
        return sendHtml(
          res,
          400,
          await renderForm({
            body: "Content-Type must be application/x-www-form-urlencoded."
          })
        );
      }

      const body = await readBody(req);
      const raw = Object.fromEntries(new URLSearchParams(body).entries());

      return await handleCalculate(raw, res, "html");
    }
  ],
  [
    "GET /api/calculate",
    async (_req, res, url) => {
      return await handleCalculate(parseQuery(url), res, "json");
    }
  ],
  [
    "GET /api/history",
    async (_req, res, url) => {
      const limitText = url.searchParams.get("limit");
      let limit = 20;

      if (limitText !== null) {
        if (
          !/^\d+$/.test(limitText) ||
          Number(limitText) < 1 ||
          Number(limitText) > 100
        ) {
          return sendJson(res, 400, {
            error: "ValidationError",
            details: {
              limit: "Limit must be an integer from 1 to 100."
            }
          });
        }

        limit = Number(limitText);
      }

      return sendJson(res, 200, await getHistory(limit));
    }
  ],
  [
    "GET /api/history.csv",
    async (_req, res) => {
      const records = await getHistory(100);
      const header = [
        "id",
        "createdAt",
        "dailyRate",
        "startDate",
        "endDate",
        "insurance",
        "driverAge",
        "days",
        "weekendDays",
        "subtotal",
        "insuranceFee",
        "weekendFee",
        "youngDriverFee",
        "fees",
        "deposit",
        "total"
      ];

      const rows = records.map(record => [
        record.id,
        record.createdAt,
        record.input.dailyRate,
        record.input.startDate,
        record.input.endDate,
        record.input.insurance,
        record.input.driverAge,
        record.result.days,
        record.result.weekendDays,
        record.result.subtotal,
        record.result.insuranceFee,
        record.result.weekendFee,
        record.result.youngDriverFee,
        record.result.fees,
        record.result.deposit,
        record.result.total
      ]);

      const csv = [header, ...rows]
        .map(row => row.map(escapeCsv).join(","))
        .join("\n");

      res.writeHead(200, {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="history.csv"'
      });

      return res.end(csv);
    }
  ],
  [
    "DELETE /api/history",
    async (_req, res) => {
      await clearHistory();
      res.writeHead(204);
      return res.end();
    }
  ]
]);

function getAllowedMethods(pathname) {
  const allowed = [];

  for (const key of routes.keys()) {
    const [method, routePath] = key.split(" ");

    if (routePath === pathname) {
      allowed.push(method);
    }
  }

  return allowed;
}

const server = http.createServer(
  async (req, res) => {
    const startedAt = process.hrtime.bigint();

    const url = new URL(
      req.url,
      "http://localhost"
    );

    const pathname = url.pathname;

    res.on("finish", () => {
      const elapsedMs =
        Number(
          process.hrtime.bigint() - startedAt
        ) / 1e6;

      console.log(
        `${new Date().toISOString()} ` +
        `${req.method} ` +
        `${pathname} ` +
        `${res.statusCode} ` +
        `${elapsedMs.toFixed(1)}ms`
      );
    });

    try {
      const handler = routes.get(`${req.method} ${pathname}`);

      if (handler) {
        return await handler(req, res, url);
      }

      const allowed = getAllowedMethods(pathname);

      if (allowed.length > 0) {
        res.writeHead(405, {
          "Allow": allowed.join(", "),
          "Content-Type":
            pathname.startsWith("/api/")
              ? "application/json; charset=utf-8"
              : "text/html; charset=utf-8"
        });

        return res.end(
          pathname.startsWith("/api/")
            ? JSON.stringify({
                error: "MethodNotAllowed",
                allowed
              })
            : "<h1>405 - Method not allowed</h1>"
        );
      }

      if (pathname.startsWith("/api/")) {
        return sendJson(res, 404, {
          error: "NotFound",
          message: "API route not found."
        });
      }

      return sendHtml(
        res,
        404,
        "<h1>404 - Page not found</h1><a href='/'>Home</a>"
      );

    } catch (error) {
      if (error.statusCode === 413) {
        return sendHtml(
          res,
          413,
          "<h1>413 - Request body is too large</h1>"
        );
      }

      console.error(
        "Request error:",
        error.message
      );

      if (pathname.startsWith("/api/")) {
        return sendJson(res, 500, {
          error: "InternalServerError",
          message:
            "Something went wrong on the server."
        });
      }

      return sendHtml(
        res,
        500,
        "<h1>500 - Something went wrong on the server.</h1>"
      );
    }
  }
);

server.listen(PORT, () => {
  console.log(
    `Car Rental Calculator is running at http://localhost:${PORT}`
  );
});