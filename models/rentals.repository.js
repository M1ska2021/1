const { pool } = require("../db/pool");
const {
  NotFoundError,
  ConflictError,
  ValidationError
} = require("../lib/errors");

function formatDate(value) {
  if (!value) return null;
  if (value instanceof Date) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  return String(value).slice(0, 10);
}

function mapRentalRow(row) {
  return {
    id: row.id,
    carId: row.car_id,
    customerId: row.customer_id,
    customerName: row.customer_name || undefined,
    customerEmail: row.customer_email || undefined,
    customerDriverAge:
      row.customer_driver_age !== undefined && row.customer_driver_age !== null
        ? Number(row.customer_driver_age)
        : undefined,
    startDate: formatDate(row.start_date),
    endDate: formatDate(row.end_date),
    totalAmount: Number(row.total_amount),
    status: row.status,
    notes: row.notes ?? "",
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at
  };
}

async function findByCarId(carId, { status = "" } = {}) {
  const params = [carId];
  let statusFilter = "";

  if (status) {
    params.push(status);
    statusFilter = `AND r.status = $${params.length}`;
  }

  const result = await pool.query(
    `SELECT
       r.id,
       r.car_id,
       r.customer_id,
       r.start_date,
       r.end_date,
       r.total_amount,
       r.status,
       r.notes,
       r.created_at,
       cu.full_name AS customer_name,
       cu.email AS customer_email,
       cu.driver_age AS customer_driver_age
     FROM rentals r
     INNER JOIN customers cu ON cu.id = r.customer_id
     WHERE r.car_id = $1
     ${statusFilter}
     ORDER BY r.start_date DESC, r.created_at DESC`,
    params
  );

  return result.rows.map(mapRentalRow);
}

// Transaction: locks the car row with SELECT ... FOR UPDATE, checks overlapping active rentals,
// inserts into rentals, and marks the car unavailable in cars atomically.
async function createRentalTransaction({
  carId,
  customerId,
  startDate,
  endDate,
  insurance = "basic",
  notes = "",
  computeTotal,
  simulateSecondStepFailure = false
}) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Lock the parent car row to prevent concurrent double-booking
    const carResult = await client.query(
      `SELECT id, make, model, plate, daily_rate, available
       FROM cars
       WHERE id = $1
       FOR UPDATE`,
      [carId]
    );

    if (carResult.rows.length === 0) {
      throw new NotFoundError("Car not found.");
    }

    const car = carResult.rows[0];

    // 2. Verify referenced customer exists
    const customerResult = await client.query(
      `SELECT id, full_name, email, driver_age
       FROM customers
       WHERE id = $1`,
      [customerId]
    );

    if (customerResult.rows.length === 0) {
      throw new ValidationError("Referenced customer does not exist.", {
        customerId: "No customer found with the provided customerId."
      });
    }

    const customer = customerResult.rows[0];

    // 3. Reject overlapping active rentals for the same car
    const overlapResult = await client.query(
      `SELECT id, start_date, end_date
       FROM rentals
       WHERE car_id = $1
         AND status = 'active'
         AND start_date <= $3::date
         AND end_date >= $2::date
       LIMIT 1`,
      [carId, startDate, endDate]
    );

    if (overlapResult.rows.length > 0) {
      const existing = overlapResult.rows[0];
      throw new ConflictError(
        `Car ${car.plate} is already booked from ${formatDate(existing.start_date)} to ${formatDate(existing.end_date)}.`,
        {
          dates: "Selected date range overlaps with an existing active rental."
        }
      );
    }

    // 4. Calculate total amount on the server
    const totalAmount = computeTotal({
      dailyRate: Number(car.daily_rate),
      startDate,
      endDate,
      insurance,
      driverAge: Number(customer.driver_age)
    });

    // 5. First write: insert into rentals
    const insertResult = await client.query(
      `INSERT INTO rentals (car_id, customer_id, start_date, end_date, total_amount, status, notes)
       VALUES ($1, $2, $3::date, $4::date, $5, 'active', $6)
       RETURNING *`,
      [carId, customerId, startDate, endDate, totalAmount, notes]
    );

    // Optional fault-injection hook for automated rollback tests only
    if (simulateSecondStepFailure) {
      throw new Error("Simulated failure before updating cars table.");
    }

    // 6. Second write: update cars table in the same transaction
    await client.query(
      `UPDATE cars
       SET available = false,
           updated_at = now()
       WHERE id = $1`,
      [carId]
    );

    await client.query("COMMIT");

    const rentalRow = insertResult.rows[0];
    return mapRentalRow({
      ...rentalRow,
      customer_name: customer.full_name,
      customer_email: customer.email,
      customer_driver_age: customer.driver_age
    });
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

module.exports = {
  findByCarId,
  createRentalTransaction
};
