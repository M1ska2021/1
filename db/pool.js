require("dotenv").config({ quiet: true });
const { Pool } = require("pg");

if (!process.env.DATABASE_URL) {
  console.warn(
    "[db/pool] DATABASE_URL is not set. Please create a .env file from .env.example."
  );
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

pool.on("error", (err) => {
  console.error("[db/pool] Unexpected idle PostgreSQL client error:", err.message);
});

async function closePool() {
  await pool.end();
}

module.exports = {
  pool,
  closePool
};
