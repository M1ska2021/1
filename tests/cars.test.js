const { test, describe, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const request = require("supertest");

const SEED_CARS_PATH = path.join(__dirname, "..", "data", "cars.json");
let tempDir;
let tempCarsFile;
let tempHistoryFile;
let app;

const { validate } = require("../middlewares/validate");
const { carSchema } = require("../lib/car-schema");

describe("Assignment 2 API, Validator, and CRUD", () => {
  before(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "wt2-a2-cars-"));
    tempCarsFile = path.join(tempDir, "cars.json");
    tempHistoryFile = path.join(tempDir, "history.json");

    const seedContent = await fs.readFile(SEED_CARS_PATH, "utf8");
    await fs.writeFile(tempCarsFile, seedContent, "utf8");
    await fs.writeFile(tempHistoryFile, "[]", "utf8");

    process.env.CARS_DATA_FILE = tempCarsFile;
    process.env.HISTORY_DATA_FILE = tempHistoryFile;

    app = require("../app");
  });

  after(async () => {
    delete process.env.CARS_DATA_FILE;
    delete process.env.HISTORY_DATA_FILE;
    if (tempDir) {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });

  test("GET /api/cars returns 200 and JSON array of seeded cars", async () => {
    const res = await request(app).get("/api/cars");
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body));
    assert.equal(res.body.length, 10);
  });

  test("GET /api/cars supports search, filter, and sort", async () => {
    const res = await request(app).get(
      "/api/cars?q=Toyota&transmission=automatic&sort=dailyRate&order=asc"
    );
    assert.equal(res.status, 200);
    assert.equal(res.body.length, 2);
    assert.equal(res.body[0].model, "Camry");
    assert.equal(res.body[1].model, "Land Cruiser Prado");
    assert.ok(res.body[0].dailyRate <= res.body[1].dailyRate);
  });

  test("GET /api/cars rejects invalid sort or order with 400", async () => {
    const badSort = await request(app).get("/api/cars?sort=unknownField");
    assert.equal(badSort.status, 400);
    assert.equal(badSort.body.error, "ValidationError");

    const badOrder = await request(app).get("/api/cars?order=random");
    assert.equal(badOrder.status, 400);
    assert.equal(badOrder.body.error, "ValidationError");
  });

  test("GET /api/cars/:id returns car or 404 NotFound JSON", async () => {
    const found = await request(app).get(
      "/api/cars/a3f1d2e4-11b0-4c9e-8a11-000000000001"
    );
    assert.equal(found.status, 200);
    assert.equal(found.body.plate, "777ALA01");

    const missing = await request(app).get("/api/cars/non-existent-id");
    assert.equal(missing.status, 404);
    assert.equal(missing.body.error, "NotFound");
    assert.ok(missing.body.message);
  });

  test("GET /api/calculate returns 200 JSON for valid input and 400 JSON for invalid input", async () => {
    const okRes = await request(app).get(
      "/api/calculate?dailyRate=10000&startDate=2026-12-14&endDate=2026-12-17&insurance=basic&driverAge=25"
    );
    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.result.total, 30000);

    const badRes = await request(app).get(
      "/api/calculate?dailyRate=-5&startDate=2026-12-17&endDate=2026-12-14&insurance=vip&driverAge=16"
    );
    assert.equal(badRes.status, 400);
    assert.equal(badRes.body.error, "ValidationError");
  });

  test("Unknown /api/ route returns 404 JSON and unknown page returns 404 HTML", async () => {
    const apiRes = await request(app).get("/api/does-not-exist");
    assert.equal(apiRes.status, 404);
    assert.equal(apiRes.body.error, "NotFound");

    const pageRes = await request(app).get("/does-not-exist");
    assert.equal(pageRes.status, 404);
    assert.match(pageRes.headers["content-type"], /text\/html/);
    assert.match(pageRes.text, /404/);
  });

  test("validate(schema) collects all field errors and supports date/integer/enum/number/string", () => {
    const sampleSchema = {
      title: { type: "string", required: true, min: 2, max: 50 },
      year: { type: "integer", required: true, min: 2000, max: 2030 },
      price: { type: "number", required: true, min: 1 },
      releasedAt: { type: "date", required: true },
      status: { type: "enum", required: true, values: ["open", "closed"] }
    };

    const middleware = validate(sampleSchema);
    let capturedError = null;

    middleware(
      {
        body: {
          title: "A",
          year: "1999.5",
          price: "0",
          releasedAt: "2026-02-30",
          status: "invalid"
        }
      },
      {},
      (err) => {
        capturedError = err;
      }
    );

    assert.ok(capturedError);
    assert.equal(capturedError.name, "ValidationError");
    assert.ok(capturedError.details.title);
    assert.ok(capturedError.details.year);
    assert.ok(capturedError.details.price);
    assert.ok(capturedError.details.releasedAt);
    assert.ok(capturedError.details.status);
  });

  test("validate(carSchema) passes valid car payload and normalizes plate", () => {
    const middleware = validate(carSchema);
    const req = {
      body: {
        make: "Volvo",
        model: "XC60",
        year: "2024",
        plate: "111vol01",
        dailyRate: "26000",
        transmission: "automatic",
        seats: "5",
        available: "true",
        notes: "Test vehicle"
      }
    };
    let capturedError = null;

    middleware(req, {}, (err) => {
      capturedError = err || null;
    });

    assert.equal(capturedError, null);
    assert.equal(req.validatedBody.plate, "111VOL01");
    assert.equal(req.validatedBody.year, 2024);
    assert.equal(req.validatedBody.available, true);
  });

  test("POST /cars enforces PRG (303), unique plate (409), XSS escaping, and validation (400)", async () => {
    const invalidRes = await request(app)
      .post("/cars")
      .type("form")
      .send({
        make: "A",
        model: "",
        year: "1990",
        plate: "bad",
        dailyRate: "-10",
        transmission: "rocket",
        seats: "12"
      });
    assert.equal(invalidRes.status, 400);
    assert.match(invalidRes.text, /Please correct the following/);

    const duplicateRes = await request(app)
      .post("/cars")
      .type("form")
      .send({
        make: "Toyota",
        model: "Corolla",
        year: "2023",
        plate: "777ala01",
        dailyRate: "15000",
        transmission: "automatic",
        seats: "5",
        available: "true"
      });
    assert.equal(duplicateRes.status, 409);
    assert.match(duplicateRes.text, /already exists/);

    const xssRes = await request(app)
      .post("/cars")
      .type("form")
      .send({
        make: "Honda",
        model: "<script>alert(1)</script>",
        year: "2023",
        plate: "555XSS01",
        dailyRate: "16000",
        transmission: "cvt",
        seats: "5",
        available: "true",
        notes: "XSS test"
      });
    assert.equal(xssRes.status, 303);
    assert.match(xssRes.headers.location, /^\/cars\/.+\?msg=created$/);

    const detailRes = await request(app).get(xssRes.headers.location);
    assert.equal(detailRes.status, 200);
    assert.ok(!detailRes.text.includes("<script>alert(1)</script>"));
    assert.ok(detailRes.text.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));

    const createdId = xssRes.headers.location.split("/cars/")[1].split("?")[0];
    const deleteRes = await request(app).post(`/cars/${createdId}/delete`);
    assert.equal(deleteRes.status, 303);
    assert.equal(deleteRes.headers.location, "/cars?msg=deleted");
  });

  test("GET /cars supports pagination and preserves active filters in links", async () => {
    const res = await request(app).get("/cars?transmission=automatic&limit=2&page=1");
    assert.equal(res.status, 200);
    assert.match(res.text, /Page 1 of 3/);
    assert.ok(res.text.includes("transmission=automatic"));
    assert.ok(res.text.includes("page=2"));
  });

  test("GET /calculator returns 200 for valid query and 400 for invalid query", async () => {
    const okRes = await request(app).get(
      "/calculator?dailyRate=12000&startDate=2026-12-14&endDate=2026-12-16&insurance=full&driverAge=25"
    );
    assert.equal(okRes.status, 200);
    assert.match(okRes.text, /Calculation Breakdown/);

    const badRes = await request(app).get(
      "/calculator?dailyRate=0&startDate=2026-12-14&endDate=2026-12-14&insurance=basic&driverAge=15"
    );
    assert.equal(badRes.status, 400);
    assert.match(badRes.text, /Please correct the following/);
  });

  test("POST /cars/:id updates existing car and redirects with 303", async () => {
    const targetId = "a3f1d2e4-11b0-4c9e-8a11-000000000002";
    const updateRes = await request(app)
      .post(`/cars/${targetId}`)
      .type("form")
      .send({
        make: "Hyundai",
        model: "Elantra N-Line",
        year: "2024",
        plate: "102AST01",
        dailyRate: "16500",
        transmission: "automatic",
        seats: "5",
        available: "true",
        notes: "Updated via integration test"
      });

    assert.equal(updateRes.status, 303);
    assert.equal(updateRes.headers.location, `/cars/${targetId}?msg=updated`);

    const detailRes = await request(app).get(updateRes.headers.location);
    assert.equal(detailRes.status, 200);
    assert.match(detailRes.text, /Elantra N-Line/);
    assert.match(detailRes.text, /Car updated successfully/);
  });
});
