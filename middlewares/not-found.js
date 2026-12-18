const { NotFoundError } = require("../lib/errors");

function notFound(req, _res, next) {
  const message = req.originalUrl.startsWith("/api/")
    ? "API route not found."
    : "The requested page could not be found.";

  next(new NotFoundError(message));
}

module.exports = notFound;
