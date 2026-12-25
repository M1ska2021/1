const { pool } = require("../db/pool");

function mapCustomerRow(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    driverLicense: row.driver_license,
    driverAge: Number(row.driver_age),
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at
  };
}

async function findAll() {
  const result = await pool.query(
    `SELECT id, full_name, email, phone, driver_license, driver_age, created_at
     FROM customers
     ORDER BY created_at ASC`
  );
  return result.rows.map(mapCustomerRow);
}

async function findById(id) {
  const result = await pool.query(
    `SELECT id, full_name, email, phone, driver_license, driver_age, created_at
     FROM customers
     WHERE id = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapCustomerRow(result.rows[0]);
}

module.exports = {
  findAll,
  findById
};
