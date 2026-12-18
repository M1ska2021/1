const { calculateRental } = require("../lib/calculator");
const { validateRental } = require("../lib/validate");
const { addHistory, getHistory } = require("../lib/storage");
const { ValidationError } = require("../lib/errors");

const CALCULATOR_FIELDS = [
  "dailyRate",
  "startDate",
  "endDate",
  "insurance",
  "driverAge"
];

function hasCalculatorInput(source = {}) {
  return CALCULATOR_FIELDS.some((field) => source[field] !== undefined);
}

async function runCalculation(raw) {
  const validation = validateRental(raw);
  if (!validation.ok) {
    throw new ValidationError("Invalid calculator inputs.", validation.errors);
  }

  const input = validation.values;
  const result = calculateRental(input);
  await addHistory(input, result);

  return {
    input,
    result,
    calculatedAt: new Date().toISOString()
  };
}

async function renderCalculator(req, res, rawInput, shouldCompute) {
  const history = await getHistory(10);

  if (!shouldCompute) {
    return res.render("calculator", {
      title: "Rental Cost Calculator",
      values: {
        dailyRate: "",
        startDate: "",
        endDate: "",
        insurance: "basic",
        driverAge: ""
      },
      errors: {},
      calculation: null,
      history
    });
  }

  const validation = validateRental(rawInput);

  if (!validation.ok) {
    return res.status(400).render("calculator", {
      title: "Rental Cost Calculator",
      values: rawInput,
      errors: validation.errors,
      calculation: null,
      history
    });
  }

  const input = validation.values;
  const result = calculateRental(input);
  await addHistory(input, result);
  const updatedHistory = await getHistory(10);

  return res.render("calculator", {
    title: "Rental Cost Calculator",
    values: input,
    errors: {},
    calculation: { input, result },
    history: updatedHistory
  });
}

async function showCalculatorPage(req, res) {
  const shouldCompute = hasCalculatorInput(req.query);
  return renderCalculator(req, res, req.query, shouldCompute);
}

async function calculateFromPost(req, res) {
  return renderCalculator(req, res, req.body || {}, true);
}

async function calculateApi(req, res) {
  const output = await runCalculation(req.query);
  res.json(output);
}

module.exports = {
  showCalculatorPage,
  calculateFromPost,
  calculateApi
};
