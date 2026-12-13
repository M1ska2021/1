function countRentalDays(startDate, endDate) {
  const start = new Date(`${startDate}T00:00:00.000Z`);
  const end = new Date(`${endDate}T00:00:00.000Z`);

  return Math.round((end - start) / 86400000);
}

function countWeekendDays(startDate, endDate) {
  const current = new Date(`${startDate}T00:00:00.000Z`);
  const end = new Date(`${endDate}T00:00:00.000Z`);

  let weekendDays = 0;

  while (current < end) {
    const day = current.getUTCDay();

    if (day === 0 || day === 6) {
      weekendDays++;
    }

    current.setUTCDate(current.getUTCDate() + 1);
  }

  return weekendDays;
}

function calculateRental(input) {
  const {
    dailyRate,
    startDate,
    endDate,
    insurance,
    driverAge
  } = input;

  const days = countRentalDays(startDate, endDate);

  const weekendDays = countWeekendDays(
    startDate,
    endDate
  );

  const subtotal = dailyRate * days;

  const insuranceFee =
    insurance === "full"
      ? subtotal * 0.25
      : 0;

  const weekendFee =
    weekendDays * dailyRate * 0.10;

  const youngDriverFee =
    driverAge < 23
      ? days * 3000
      : 0;

  const fees =
    insuranceFee +
    weekendFee +
    youngDriverFee;

  const total = subtotal + fees;

  const deposit = total * 0.30;

  return {
    days,
    weekendDays,
    subtotal,
    insuranceFee,
    weekendFee,
    youngDriverFee,
    fees,
    deposit,
    total,
    category: insurance,
    categoryLabel:
      insurance === "full"
        ? "Full insurance"
        : "Basic insurance"
  };
}

module.exports = {
  calculateRental,
  countRentalDays,
  countWeekendDays
};