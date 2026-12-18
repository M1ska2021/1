const express = require("express");
const carsController = require("../controllers/cars.controller");
const calculatorController = require("../controllers/calculator.controller");
const loadCar = require("../middlewares/load-car");

const router = express.Router();

router.get("/cars", carsController.listCarsApi);
router.get("/cars/:id", loadCar, carsController.showCarApi);
router.get("/calculate", calculatorController.calculateApi);

module.exports = router;
