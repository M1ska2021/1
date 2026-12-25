class ValidationError extends Error {
  constructor(message = "Validation failed.", details = {}) {
    super(message);
    this.name = "ValidationError";
    this.details = details;
  }
}

class NotFoundError extends Error {
  constructor(message = "Resource not found.") {
    super(message);
    this.name = "NotFoundError";
  }
}

class ConflictError extends Error {
  constructor(message = "Resource conflict.", details = {}) {
    super(message);
    this.name = "ConflictError";
    this.details = details;
  }
}

class BadGatewayError extends Error {
  constructor(message = "Upstream service returned an invalid response.") {
    super(message);
    this.name = "BadGatewayError";
    this.statusCode = 502;
  }
}

class GatewayTimeoutError extends Error {
  constructor(message = "Upstream service timed out.") {
    super(message);
    this.name = "GatewayTimeoutError";
    this.statusCode = 504;
  }
}

module.exports = {
  ValidationError,
  NotFoundError,
  ConflictError,
  BadGatewayError,
  GatewayTimeoutError
};
