require("dotenv").config({ quiet: true });
const app = require("./app");
const { closePool } = require("./db/pool");

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`Car Rental App is running at http://localhost:${PORT}`);
});

let shuttingDown = false;

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;

  console.log(`Received ${signal}. Closing HTTP server and database pool...`);

  server.close(async () => {
    try {
      await closePool();
      console.log("PostgreSQL pool closed cleanly.");
      process.exit(0);
    } catch (err) {
      console.error("Error while closing PostgreSQL pool:", err.message);
      process.exit(1);
    }
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
