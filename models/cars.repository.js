const { pool } = require("../db/pool");

// Whitelist mapping API sort fields to SQL column identifiers.
// ORDER BY cannot use query parameters ($1) for identifiers.
const SORT_COLUMN_MAP = {
  year: "c.year",
  dailyRate: "c.daily_rate",
  make: "c.make",
  seats: "c.seats",
  createdAt: "c.created_at"
};

const ORDER_MAP = {
  asc: "ASC",
  desc: "DESC"
};

function mapCarRow(row) {
  return {
    id: row.id,
    make: row.make,
    model: row.model,
    year: Number(row.year),
    plate: row.plate,
    dailyRate: Number(row.daily_rate),
    transmission: row.transmission,
    seats: Number(row.seats),
    available: Boolean(row.available),
    notes: row.notes ?? "",
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at
  };
}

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

function buildFilterClause({ q = "", transmission = "", available = "" } = {}) {
  const conditions = [];
  const params = [];

  if (q) {
    params.push(`%${q}%`);
    const idx = params.length;
    conditions.push(
      `(c.make ILIKE $${idx} OR c.model ILIKE $${idx} OR c.plate ILIKE $${idx} OR c.notes ILIKE $${idx})`
    );
  }

  if (transmission) {
    params.push(transmission);
    conditions.push(`c.transmission = $${params.length}`);
  }

  if (available === "true" || available === "false") {
    params.push(available === "true");
    conditions.push(`c.available = $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  return { whereClause, params };
}

async function findAll() {
  const result = await pool.query(
    `SELECT c.*
     FROM cars c
     ORDER BY c.created_at DESC`
  );
  return result.rows.map(mapCarRow);
}

async function findFiltered({
  q = "",
  transmission = "",
  available = "",
  sort = "createdAt",
  order = "desc",
  paginate = false,
  page = 1,
  limit = 6
} = {}) {
  const sortColumn = SORT_COLUMN_MAP[sort] || SORT_COLUMN_MAP.createdAt;
  const sortOrder = ORDER_MAP[order] || ORDER_MAP.desc;

  const { whereClause, params } = buildFilterClause({ q, transmission, available });

  const countResult = await pool.query(
    `SELECT COUNT(*)::int AS total
     FROM cars c
     ${whereClause}`,
    params
  );
  const total = countResult.rows[0].total;

  const queryParams = params.slice();
  let paginationSql = "";
  let currentPage = 1;
  let totalPages = 1;

  if (paginate) {
    totalPages = Math.max(1, Math.ceil(total / limit));
    currentPage = Math.min(page, totalPages);
    const offset = (currentPage - 1) * limit;
    queryParams.push(limit, offset);
    paginationSql = `LIMIT $${queryParams.length - 1} OFFSET $${queryParams.length}`;
  }

  const dataResult = await pool.query(
    `SELECT c.*
     FROM cars c
     ${whereClause}
     ORDER BY ${sortColumn} ${sortOrder}, c.id ASC
     ${paginationSql}`,
    queryParams
  );

  return {
    items: dataResult.rows.map(mapCarRow),
    total,
    page: currentPage,
    limit,
    totalPages
  };
}

async function findById(id) {
  const result = await pool.query(
    `SELECT c.*
     FROM cars c
     WHERE c.id = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapCarRow(result.rows[0]);
}

// Single JOIN query (avoids N+1) returning the car with all related rentals and customer info.
async function findByIdWithRentals(id) {
  const result = await pool.query(
    `SELECT
       c.id,
       c.make,
       c.model,
       c.year,
       c.plate,
       c.daily_rate,
       c.transmission,
       c.seats,
       c.available,
       c.notes,
       c.created_at,
       c.updated_at,
       r.id AS rental_id,
       r.customer_id,
       r.start_date,
       r.end_date,
       r.total_amount,
       r.status AS rental_status,
       r.notes AS rental_notes,
       r.created_at AS rental_created_at,
       cu.full_name AS customer_name,
       cu.email AS customer_email,
       cu.driver_age AS customer_driver_age
     FROM cars c
     LEFT JOIN rentals r ON r.car_id = c.id
     LEFT JOIN customers cu ON cu.id = r.customer_id
     WHERE c.id = $1
     ORDER BY r.start_date DESC NULLS LAST, r.created_at DESC NULLS LAST`,
    [id]
  );

  if (result.rows.length === 0) {
    return null;
  }

  const car = mapCarRow(result.rows[0]);
  const rentals = [];

  for (const row of result.rows) {
    if (!row.rental_id) continue;
    rentals.push({
      id: row.rental_id,
      carId: row.id,
      customerId: row.customer_id,
      customerName: row.customer_name,
      customerEmail: row.customer_email,
      customerDriverAge: Number(row.customer_driver_age),
      startDate: formatDate(row.start_date),
      endDate: formatDate(row.end_date),
      totalAmount: Number(row.total_amount),
      status: row.rental_status,
      notes: row.rental_notes ?? "",
      createdAt:
        row.rental_created_at instanceof Date
          ? row.rental_created_at.toISOString()
          : row.rental_created_at
    });
  }

  return {
    ...car,
    rentals
  };
}

async function findByPlate(plate) {
  const normalized = String(plate ?? "").trim().toUpperCase();
  const result = await pool.query(
    `SELECT c.*
     FROM cars c
     WHERE UPPER(c.plate) = $1`,
    [normalized]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapCarRow(result.rows[0]);
}

async function create(carData) {
  const result = await pool.query(
    `INSERT INTO cars (make, model, year, plate, daily_rate, transmission, seats, available, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      carData.make,
      carData.model,
      carData.year,
      carData.plate,
      carData.dailyRate,
      carData.transmission,
      carData.seats,
      carData.available,
      carData.notes ?? ""
    ]
  );

  return mapCarRow(result.rows[0]);
}

async function update(id, carData) {
  const result = await pool.query(
    `UPDATE cars
     SET make = $1,
         model = $2,
         year = $3,
         plate = $4,
         daily_rate = $5,
         transmission = $6,
         seats = $7,
         available = $8,
         notes = $9,
         updated_at = now()
     WHERE id = $10
     RETURNING *`,
    [
      carData.make,
      carData.model,
      carData.year,
      carData.plate,
      carData.dailyRate,
      carData.transmission,
      carData.seats,
      carData.available,
      carData.notes ?? "",
      id
    ]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapCarRow(result.rows[0]);
}

async function remove(id) {
  const result = await pool.query(
    `DELETE FROM cars
     WHERE id = $1
     RETURNING id`,
    [id]
  );

  return result.rows.length > 0;
}

module.exports = {
  SORT_COLUMN_MAP,
  findAll,
  findFiltered,
  findById,
  findByIdWithRentals,
  findByPlate,
  create,
  update,
  remove
};
