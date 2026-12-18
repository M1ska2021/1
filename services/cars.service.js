const carsRepository = require("../models/cars.repository");
const {
  ValidationError,
  NotFoundError,
  ConflictError
} = require("../lib/errors");

const ALLOWED_TRANSMISSIONS = ["automatic", "manual", "cvt"];
const ALLOWED_SORT_FIELDS = ["year", "dailyRate", "make", "seats", "createdAt"];
const ALLOWED_ORDERS = ["asc", "desc"];

function parsePositiveInt(value, fieldName, min, max) {
  const text = String(value).trim();
  if (!/^\d+$/.test(text)) {
    return {
      error: `${fieldName} must be an integer between ${min} and ${max}.`
    };
  }

  const num = Number(text);
  if (num < min || num > max) {
    return {
      error: `${fieldName} must be between ${min} and ${max}.`
    };
  }

  return { value: num };
}

async function listCars(query = {}, options = {}) {
  const errors = {};

  const q = typeof query.q === "string" ? query.q.trim() : "";
  const transmission =
    typeof query.transmission === "string" ? query.transmission.trim() : "";
  const availableRaw =
    typeof query.available === "string" ? query.available.trim() : "";
  const sortRaw = typeof query.sort === "string" ? query.sort.trim() : "";
  const orderRaw = typeof query.order === "string" ? query.order.trim() : "";

  if (transmission && !ALLOWED_TRANSMISSIONS.includes(transmission)) {
    errors.transmission = `Transmission must be one of: ${ALLOWED_TRANSMISSIONS.join(", ")}.`;
  }

  if (availableRaw && availableRaw !== "true" && availableRaw !== "false") {
    errors.available = "Availability filter must be true or false.";
  }

  const sort = sortRaw || "createdAt";
  if (!ALLOWED_SORT_FIELDS.includes(sort)) {
    errors.sort = `Sort field must be one of: ${ALLOWED_SORT_FIELDS.join(", ")}.`;
  }

  const order = orderRaw || (sort === "createdAt" ? "desc" : "asc");
  if (!ALLOWED_ORDERS.includes(order)) {
    errors.order = "Order must be asc or desc.";
  }

  const hasPageParam = query.page !== undefined && String(query.page).trim() !== "";
  const hasLimitParam = query.limit !== undefined && String(query.limit).trim() !== "";

  let page = 1;
  let limit = options.defaultLimit ?? 6;

  if (hasPageParam) {
    const parsedPage = parsePositiveInt(query.page, "page", 1, 10000);
    if (parsedPage.error) {
      errors.page = parsedPage.error;
    } else {
      page = parsedPage.value;
    }
  }

  if (hasLimitParam) {
    const parsedLimit = parsePositiveInt(query.limit, "limit", 1, 50);
    if (parsedLimit.error) {
      errors.limit = parsedLimit.error;
    } else {
      limit = parsedLimit.value;
    }
  }

  if (Object.keys(errors).length > 0) {
    throw new ValidationError("Invalid query parameters.", errors);
  }

  let cars = await carsRepository.findAll();

  if (q) {
    const needle = q.toLowerCase();
    cars = cars.filter((car) =>
      [car.make, car.model, car.plate, car.notes || ""]
        .some((field) => String(field).toLowerCase().includes(needle))
    );
  }

  if (transmission) {
    cars = cars.filter((car) => car.transmission === transmission);
  }

  if (availableRaw) {
    const targetAvailable = availableRaw === "true";
    cars = cars.filter((car) => Boolean(car.available) === targetAvailable);
  }

  const direction = order === "asc" ? 1 : -1;
  cars = cars.slice().sort((a, b) => {
    const valA = a[sort];
    const valB = b[sort];

    if (typeof valA === "number" && typeof valB === "number") {
      return (valA - valB) * direction;
    }

    return String(valA).localeCompare(String(valB)) * direction;
  });

  const totalItems = cars.length;
  const shouldPaginate = options.paginate || hasPageParam || hasLimitParam;
  const totalPages = shouldPaginate ? Math.max(1, Math.ceil(totalItems / limit)) : 1;
  const currentPage = shouldPaginate ? Math.min(page, totalPages) : 1;

  const items = shouldPaginate
    ? cars.slice((currentPage - 1) * limit, currentPage * limit)
    : cars;

  return {
    items,
    totalItems,
    page: currentPage,
    limit,
    totalPages,
    filters: {
      q,
      transmission,
      available: availableRaw,
      sort,
      order
    }
  };
}

async function getCarById(id) {
  const car = await carsRepository.findById(id);
  if (!car) {
    throw new NotFoundError("Car not found.");
  }
  return car;
}

function normalizeCarPayload(data) {
  return {
    make: String(data.make).trim(),
    model: String(data.model).trim(),
    year: Number(data.year),
    plate: String(data.plate).trim().toUpperCase(),
    dailyRate: Number(data.dailyRate),
    transmission: String(data.transmission).trim(),
    seats: Number(data.seats),
    available: Boolean(data.available),
    notes: data.notes ? String(data.notes).trim() : ""
  };
}

async function createCar(data) {
  const normalized = normalizeCarPayload(data);
  const existing = await carsRepository.findByPlate(normalized.plate);

  if (existing) {
    const message = `A car with license plate "${normalized.plate}" already exists.`;
    throw new ConflictError(message, { plate: message });
  }

  return carsRepository.create(normalized);
}

async function updateCar(id, data) {
  const current = await carsRepository.findById(id);
  if (!current) {
    throw new NotFoundError("Car not found.");
  }

  const normalized = normalizeCarPayload(data);
  const existingWithPlate = await carsRepository.findByPlate(normalized.plate);

  if (existingWithPlate && existingWithPlate.id !== id) {
    const message = `Another car already uses license plate "${normalized.plate}".`;
    throw new ConflictError(message, { plate: message });
  }

  return carsRepository.update(id, normalized);
}

async function deleteCar(id) {
  const deleted = await carsRepository.remove(id);
  if (!deleted) {
    throw new NotFoundError("Car not found.");
  }
}

module.exports = {
  ALLOWED_TRANSMISSIONS,
  ALLOWED_SORT_FIELDS,
  ALLOWED_ORDERS,
  listCars,
  getCarById,
  createCar,
  updateCar,
  deleteCar
};
