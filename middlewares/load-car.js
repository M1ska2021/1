const carsService = require("../services/cars.service");

async function loadCar(req, res, next) {
  const car = await carsService.getCarById(req.params.id);
  req.car = car;
  res.locals.car = car;
  next();
}

module.exports = loadCar;
