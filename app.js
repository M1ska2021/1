const path = require("node:path");
const express = require("express");

const logger = require("./middlewares/logger");
const notFound = require("./middlewares/not-found");
const errorHandler = require("./middlewares/error-handler");

const pagesRoutes = require("./routes/pages.routes");
const carsRoutes = require("./routes/cars.routes");
const calculatorRoutes = require("./routes/calculator.routes");
const apiRoutes = require("./routes/api.routes");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// 1. Parsers and static assets
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// 2. Request logger
app.use(logger);

// 3. Application routes
app.use("/", pagesRoutes);
app.use("/cars", carsRoutes);
app.use("/calculator", calculatorRoutes);
app.use("/api", apiRoutes);

// 4. 404 handler
app.use(notFound);

// 5. Central error handler
app.use(errorHandler);

module.exports = app;
