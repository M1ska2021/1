const { ValidationError } = require("../lib/errors");

function isRealDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function isEmpty(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

function validateObject(schema, rawBody = {}) {
  const values = {};
  const errors = {};

  for (const [field, rules] of Object.entries(schema)) {
    const label = rules.label || field;
    const raw = rawBody[field];

    if (rules.type === "boolean") {
      if (raw === undefined || raw === null || raw === "") {
        if (rules.required) {
          errors[field] = `${label} is required.`;
        } else {
          values[field] = false;
        }
        continue;
      }

      if (typeof raw === "boolean") {
        values[field] = raw;
        continue;
      }

      const lowered = String(raw).trim().toLowerCase();
      if (["true", "on", "1", "yes"].includes(lowered)) {
        values[field] = true;
      } else if (["false", "off", "0", "no"].includes(lowered)) {
        values[field] = false;
      } else {
        errors[field] = `${label} must be a valid boolean.`;
      }
      continue;
    }

    if (isEmpty(raw)) {
      if (rules.required) {
        errors[field] = `${label} is required.`;
      } else {
        values[field] = rules.type === "string" ? "" : undefined;
      }
      continue;
    }

    const text = String(raw).trim();

    if (rules.type === "string") {
      const normalized = rules.uppercase ? text.toUpperCase() : text;

      if (rules.min !== undefined && normalized.length < rules.min) {
        errors[field] = `${label} must be at least ${rules.min} characters.`;
        continue;
      }

      if (rules.max !== undefined && normalized.length > rules.max) {
        errors[field] = `${label} must be at most ${rules.max} characters.`;
        continue;
      }

      if (rules.pattern && !rules.pattern.test(normalized)) {
        errors[field] = rules.patternMessage || `${label} format is invalid.`;
        continue;
      }

      values[field] = normalized;
      continue;
    }

    if (rules.type === "number" || rules.type === "integer") {
      const num = Number(text);

      if (!Number.isFinite(num)) {
        errors[field] = `${label} must be a valid number.`;
        continue;
      }

      if (rules.type === "integer" && !Number.isInteger(num)) {
        errors[field] = `${label} must be a whole number.`;
        continue;
      }

      if (rules.min !== undefined && num < rules.min) {
        errors[field] = `${label} must be at least ${rules.min}.`;
        continue;
      }

      if (rules.max !== undefined && num > rules.max) {
        errors[field] = `${label} must be at most ${rules.max}.`;
        continue;
      }

      values[field] = num;
      continue;
    }

    if (rules.type === "date") {
      if (!isRealDate(text)) {
        errors[field] = `${label} must be a valid YYYY-MM-DD date.`;
        continue;
      }

      if (rules.min !== undefined && text < rules.min) {
        errors[field] = `${label} must be on or after ${rules.min}.`;
        continue;
      }

      if (rules.max !== undefined && text > rules.max) {
        errors[field] = `${label} must be on or before ${rules.max}.`;
        continue;
      }

      values[field] = text;
      continue;
    }

    if (rules.type === "enum") {
      const allowed = Array.isArray(rules.values) ? rules.values : [];
      if (!allowed.includes(text)) {
        errors[field] = `${label} must be one of: ${allowed.join(", ")}.`;
        continue;
      }

      values[field] = text;
      continue;
    }

    values[field] = text;
  }

  return {
    ok: Object.keys(errors).length === 0,
    values,
    errors
  };
}

function validate(schema) {
  return (req, _res, next) => {
    const result = validateObject(schema, req.body || {});

    if (!result.ok) {
      const err = new ValidationError(
        "Please fix the validation errors below.",
        result.errors
      );
      err.rawValues = req.body || {};
      return next(err);
    }

    req.validatedBody = result.values;
    return next();
  };
}

module.exports = {
  validate,
  validateObject,
  isRealDate
};
