const express = require("express");
const carsController = require("../controllers/cars.controller");
const { validate } = require("../middlewares/validate");
const loadCar = require("../middlewares/load-car");
const { carSchema } = require("../lib/car-schema");

const router = express.Router();

router.get("/", carsController.listCarsPage);
router.get("/new", carsController.showNewCarForm);
router.post("/", validate(carSchema), carsController.createCar);

router.get("/:id", loadCar, carsController.showCarPage);
router.get("/:id/edit", loadCar, carsController.showEditCarForm);
router.post("/:id", loadCar, validate(carSchema), carsController.updateCar);
router.post("/:id/delete", loadCar, carsController.deleteCar);

module.exports = router;
