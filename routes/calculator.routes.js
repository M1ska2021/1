const express = require("express");
const calculatorController = require("../controllers/calculator.controller");

const router = express.Router();

router.get("/", calculatorController.showCalculatorPage);
router.post("/", calculatorController.calculateFromPost);

module.exports = router;
