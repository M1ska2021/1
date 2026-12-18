const { currentYear } = require("../lib/car-schema");

function resolveStatus(err) {
  if (err.name === "ValidationError") return 400;
  if (err.name === "NotFoundError") return 404;
  if (err.name === "ConflictError") return 409;
  return err.statusCode || err.status || 500;
}

function errorLabel(status) {
  if (status === 400) return "ValidationError";
  if (status === 404) return "NotFound";
  if (status === 409) return "Conflict";
  return "InternalServerError";
}

function isCarFormSubmission(req) {
  return (
    req.method === "POST" &&
    /^\/cars(\/[^/?]+)?\/?$/.test(req.path)
  );
}

function errorHandler(err, req, res, _next) {
  const status = resolveStatus(err);
  const isApi = req.originalUrl.startsWith("/api/");

  if (status >= 500) {
    console.error(err.stack || err);
  }

  const publicMessage =
    status >= 500
      ? "Something went wrong on the server."
      : err.message || "Request could not be processed.";

  if (isApi) {
    const payload = {
      error: errorLabel(status),
      message: publicMessage
    };

    if (err.details && Object.keys(err.details).length > 0 && status < 500) {
      payload.details = err.details;
    }

    return res.status(status).json(payload);
  }

  if ((status === 400 || status === 409) && isCarFormSubmission(req)) {
    const isEdit = Boolean(req.car);
    const body = req.body || {};

    const carFormValues = {
      id: req.car?.id,
      make: body.make ?? "",
      model: body.model ?? "",
      year: body.year ?? "",
      plate: body.plate ?? "",
      dailyRate: body.dailyRate ?? "",
      transmission: body.transmission ?? "automatic",
      seats: body.seats ?? "",
      available:
        body.available === true ||
        body.available === "true" ||
        body.available === "on",
      notes: body.notes ?? ""
    };

    const errors =
      err.details && Object.keys(err.details).length > 0
        ? err.details
        : { form: publicMessage };

    return res.status(status).render("cars/form", {
      title: isEdit ? "Edit Car" : "Add New Car",
      isEdit,
      action: isEdit ? `/cars/${req.car.id}` : "/cars",
      car: carFormValues,
      errors,
      currentYear
    });
  }

  const titles = {
    400: "400 — Bad Request",
    404: "404 — Page Not Found",
    409: "409 — Conflict",
    500: "500 — Server Error"
  };

  return res.status(status).render("error", {
    title: titles[status] || `${status} — Error`,
    status,
    message: publicMessage,
    details: status < 500 ? err.details || {} : {}
  });
}

module.exports = errorHandler;
