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

module.exports = {
  ValidationError,
  NotFoundError,
  ConflictError
};
