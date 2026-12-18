const express = require("express");
const carsController = require("../controllers/cars.controller");

const router = express.Router();

router.get("/", carsController.renderHome);
router.get("/about", carsController.renderAbout);

module.exports = router;
