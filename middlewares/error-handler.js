const { currentYear } = require("../lib/car-schema");

const PG_ERROR_CODES = new Set(["23505", "23503", "23514", "22P02"]);

function mapDatabaseError(err, req) {
  if (!err || !PG_ERROR_CODES.has(err.code)) {
    return null;
  }

  console.error("[db-error]", {
    code: err.code,
    constraint: err.constraint,
    table: err.table,
    detail: err.detail,
    message: err.message
  });

  if (err.code === "23505") {
    return {
      status: 409,
      message: "A record with this unique value already exists."
    };
  }

  if (err.code === "23503") {
    const isDelete =
      req.method === "DELETE" || /\/delete\/?$/.test(req.path || "");
    if (isDelete) {
      return {
        status: 409,
        message: "Cannot delete this record because related records exist."
      };
    }

    return {
      status: 400,
      message: "Referenced record does not exist."
    };
  }

  if (err.code === "23514") {
    return {
      status: 400,
      message: "Input violates a data integrity constraint."
    };
  }

  if (err.code === "22P02") {
    return {
      status: 400,
      message: "Invalid input identifier or syntax."
    };
  }

  return null;
}

function resolveStatus(err) {
  if (err.name === "ValidationError") return 400;
  if (err.name === "NotFoundError") return 404;
  if (err.name === "ConflictError") return 409;
  if (err.name === "BadGatewayError") return 502;
  if (err.name === "GatewayTimeoutError") return 504;
  return err.statusCode || err.status || 500;
}

function errorLabel(status) {
  if (status === 400) return "ValidationError";
  if (status === 404) return "NotFound";
  if (status === 409) return "Conflict";
  if (status === 502) return "BadGateway";
  if (status === 504) return "GatewayTimeout";
  return "InternalServerError";
}

function isCarFormSubmission(req) {
  return (
    req.method === "POST" &&
    /^\/cars(\/[^/?]+)?\/?$/.test(req.path)
  );
}

function errorHandler(err, req, res, _next) {
  const mappedDbError = mapDatabaseError(err, req);
  const status = mappedDbError ? mappedDbError.status : resolveStatus(err);
  const isApi = req.originalUrl.startsWith("/api/");

  if (status >= 500) {
    console.error(err.stack || err);
  }

  const publicMessage = mappedDbError
    ? mappedDbError.message
    : status >= 500 && status !== 502 && status !== 504
      ? "Something went wrong on the server."
      : err.message || "Request could not be processed.";

  if (isApi) {
    const payload = {
      error: errorLabel(status),
      message: publicMessage
    };

    if (
      !mappedDbError &&
      err.details &&
      Object.keys(err.details).length > 0 &&
      status < 500
    ) {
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
      !mappedDbError && err.details && Object.keys(err.details).length > 0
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
    500: "500 — Server Error",
    502: "502 — Bad Gateway",
    504: "504 — Gateway Timeout"
  };

  return res.status(status).render("error", {
    title: titles[status] || `${status} — Error`,
    status,
    message: publicMessage,
    details: !mappedDbError && status < 500 ? err.details || {} : {}
  });
}

module.exports = errorHandler;
