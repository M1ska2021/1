const { pool } = require("../db/pool");

async function getFresh(key, ttlMs) {
  const result = await pool.query(
    `SELECT payload, fetched_at
     FROM api_cache
     WHERE key = $1`,
    [key]
  );

  if (result.rows.length === 0) {
    return null;
  }

  const row = result.rows[0];
  const fetchedAtMs = new Date(row.fetched_at).getTime();
  if (Date.now() - fetchedAtMs > ttlMs) {
    return null;
  }

  return {
    payload: row.payload,
    fetchedAt: fetchedAtMs
  };
}

async function set(key, payload) {
  await pool.query(
    `INSERT INTO api_cache (key, payload, fetched_at)
     VALUES ($1, $2::jsonb, now())
     ON CONFLICT (key)
     DO UPDATE SET payload = EXCLUDED.payload, fetched_at = now()`,
    [key, JSON.stringify(payload)]
  );
}

async function clear() {
  await pool.query("DELETE FROM api_cache");
}

module.exports = {
  getFresh,
  set,
  clear
};
