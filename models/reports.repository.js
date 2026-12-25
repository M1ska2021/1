const { pool } = require("../db/pool");

async function getRevenueByCar({ from = null, to = null } = {}) {
  const result = await pool.query(
    `SELECT
       c.id AS car_id,
       c.make,
       c.model,
       c.plate,
       c.transmission,
       COUNT(r.id)::integer AS rental_count,
       COALESCE(SUM(r.total_amount), 0)::numeric(12, 2) AS total_revenue,
       COALESCE(ROUND(AVG(r.total_amount), 2), 0)::numeric(12, 2) AS avg_rental_amount
     FROM cars c
     LEFT JOIN rentals r
       ON r.car_id = c.id
       AND r.status <> 'cancelled'
       AND ($1::date IS NULL OR r.start_date >= $1::date)
       AND ($2::date IS NULL OR r.end_date <= $2::date)
     GROUP BY c.id, c.make, c.model, c.plate, c.transmission
     ORDER BY total_revenue DESC, rental_count DESC, c.make ASC`,
    [from, to]
  );

  return result.rows.map((row) => ({
    carId: row.car_id,
    make: row.make,
    model: row.model,
    plate: row.plate,
    transmission: row.transmission,
    rentalCount: Number(row.rental_count),
    totalRevenue: Number(row.total_revenue),
    avgRentalAmount: Number(row.avg_rental_amount)
  }));
}

module.exports = {
  getRevenueByCar
};
