function isRealDate(value) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(
    `${value}T00:00:00.000Z`
  );

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function validateRental(raw) {
  const values = {};
  const errors = {};

  const dailyRateText =
    String(raw.dailyRate ?? "").trim();

  if (!dailyRateText) {
    errors.dailyRate =
      "Daily rate is required.";
  } else if (
    !Number.isFinite(Number(dailyRateText))
  ) {
    errors.dailyRate =
      "Daily rate must be a number.";
  } else if (
    Number(dailyRateText) < 1 ||
    Number(dailyRateText) > 1000000
  ) {
    errors.dailyRate =
      "Daily rate must be between 1 and 1,000,000 KZT.";
  } else {
    values.dailyRate = Number(dailyRateText);
  }

  const startDate =
    String(raw.startDate ?? "").trim();

  if (!startDate) {
    errors.startDate =
      "Start date is required.";
  } else if (!isRealDate(startDate)) {
    errors.startDate =
      "Enter a valid start date.";
  } else {
    values.startDate = startDate;
  }

  const endDate =
    String(raw.endDate ?? "").trim();

  if (!endDate) {
    errors.endDate =
      "End date is required.";
  } else if (!isRealDate(endDate)) {
    errors.endDate =
      "Enter a valid end date.";
  } else {
    values.endDate = endDate;
  }

  if (
    values.startDate &&
    values.endDate &&
    values.endDate <= values.startDate
  ) {
    errors.endDate =
      "End date must be after start date.";
  }

  const insurance =
    String(raw.insurance ?? "").trim();

  if (!insurance) {
    errors.insurance =
      "Insurance type is required.";
  } else if (
    !["basic", "full"].includes(insurance)
  ) {
    errors.insurance =
      "Insurance must be basic or full.";
  } else {
    values.insurance = insurance;
  }

  const driverAgeText =
    String(raw.driverAge ?? "").trim();

  if (!driverAgeText) {
    errors.driverAge =
      "Driver age is required.";
  } else if (
    !Number.isInteger(Number(driverAgeText))
  ) {
    errors.driverAge =
      "Driver age must be a whole number.";
  } else if (
    Number(driverAgeText) < 18 ||
    Number(driverAgeText) > 100
  ) {
    errors.driverAge =
      "Driver age must be between 18 and 100.";
  } else {
    values.driverAge = Number(driverAgeText);
  }

  return {
    ok: Object.keys(errors).length === 0,
    values,
    errors
  };
}

module.exports = {
  validateRental,
  isRealDate
};