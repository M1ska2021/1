const carsService = require("../services/cars.service");
const { currentYear } = require("../lib/car-schema");

const FLASH_MESSAGES = {
  created: "Car created successfully.",
  updated: "Car updated successfully.",
  deleted: "Car deleted successfully."
};

function buildQueryString(filters, overrides = {}) {
  const params = new URLSearchParams();
  const merged = { ...filters, ...overrides };

  for (const [key, value] of Object.entries(merged)) {
    if (value !== undefined && value !== null && String(value) !== "") {
      params.set(key, String(value));
    }
  }

  return params.toString();
}

async function renderHome(_req, res) {
  const result = await carsService.listCars({}, { paginate: false });
  const totalCars = result.totalItems;
  const availableCars = result.items.filter((car) => car.available).length;

  res.render("home", {
    title: "Car Rental Fleet & Calculator",
    totalCars,
    availableCars
  });
}

function renderAbout(_req, res) {
  res.render("about", {
    title: "About Project",
    student: {
      fullName: "Maksut Alibi",
      group: "SE2523",
      studentId: "251683",
      variant: 11,
      domain: "Car Rental"
    }
  });
}

async function listCarsPage(req, res) {
  const result = await carsService.listCars(req.query, {
    paginate: true,
    defaultLimit: 6
  });

  const flash = FLASH_MESSAGES[req.query.msg] || null;
  const baseParams = {
    q: result.filters.q,
    transmission: result.filters.transmission,
    available: result.filters.available,
    sort: result.filters.sort,
    order: result.filters.order,
    limit: result.limit
  };

  const prevUrl =
    result.page > 1
      ? `/cars?${buildQueryString(baseParams, { page: result.page - 1 })}`
      : null;

  const nextUrl =
    result.page < result.totalPages
      ? `/cars?${buildQueryString(baseParams, { page: result.page + 1 })}`
      : null;

  res.render("cars/list", {
    title: "Car Fleet",
    cars: result.items,
    totalItems: result.totalItems,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
    filters: result.filters,
    prevUrl,
    nextUrl,
    flash
  });
}

async function listCarsApi(req, res) {
  const result = await carsService.listCars(req.query, { paginate: false });
  res.json(result.items);
}

function showNewCarForm(_req, res) {
  res.render("cars/form", {
    title: "Add New Car",
    isEdit: false,
    action: "/cars",
    car: {
      make: "",
      model: "",
      year: currentYear,
      plate: "",
      dailyRate: "",
      transmission: "automatic",
      seats: 5,
      available: true,
      notes: ""
    },
    errors: {},
    currentYear
  });
}

async function createCar(req, res) {
  const created = await carsService.createCar(req.validatedBody);
  res.redirect(303, `/cars/${created.id}?msg=created`);
}

function showCarPage(req, res) {
  const flash = FLASH_MESSAGES[req.query.msg] || null;
  res.render("cars/show", {
    title: `${req.car.make} ${req.car.model}`,
    car: req.car,
    flash
  });
}

function showCarApi(req, res) {
  res.json(req.car);
}

function showEditCarForm(req, res) {
  res.render("cars/form", {
    title: `Edit ${req.car.make} ${req.car.model}`,
    isEdit: true,
    action: `/cars/${req.car.id}`,
    car: req.car,
    errors: {},
    currentYear
  });
}

async function updateCar(req, res) {
  const updated = await carsService.updateCar(req.car.id, req.validatedBody);
  res.redirect(303, `/cars/${updated.id}?msg=updated`);
}

async function deleteCar(req, res) {
  await carsService.deleteCar(req.car.id);
  res.redirect(303, "/cars?msg=deleted");
}

module.exports = {
  renderHome,
  renderAbout,
  listCarsPage,
  listCarsApi,
  showNewCarForm,
  createCar,
  showCarPage,
  showCarApi,
  showEditCarForm,
  updateCar,
  deleteCar
};
