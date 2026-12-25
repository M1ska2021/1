require("dotenv").config({ quiet: true });
const fs = require("node:fs/promises");
const path = require("node:path");
const { Client } = require("pg");

const SCHEMA_PATH = path.join(__dirname, "..", "db", "schema.sql");
const SEED_PATH = path.join(__dirname, "..", "db", "seed.sql");

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("Error: DATABASE_URL is not defined. Copy .env.example to .env and configure it.");
    process.exitCode = 1;
    return;
  }

  const client = new Client({ connectionString });

  try {
    const schemaSql = await fs.readFile(SCHEMA_PATH, "utf8");
    const seedSql = await fs.readFile(SEED_PATH, "utf8");

    await client.connect();
    console.log("Connected to PostgreSQL.");

    console.log("Applying db/schema.sql...");
    await client.query(schemaSql);

    console.log("Applying db/seed.sql...");
    await client.query(seedSql);

    const counts = await client.query(`
      SELECT
        (SELECT COUNT(*)::int FROM customers) AS customers,
        (SELECT COUNT(*)::int FROM cars) AS cars,
        (SELECT COUNT(*)::int FROM rentals) AS rentals
    `);

    const row = counts.rows[0];
    console.log(
      `Database setup complete! Seeded: ${row.customers} customers, ${row.cars} cars, ${row.rentals} rentals.`
    );
  } catch (err) {
    console.error("Database setup failed:", err.message);
    process.exitCode = 1;
  } finally {
    await client.end().catch(() => {});
  }
}

main();
