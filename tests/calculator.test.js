const test = require("node:test");
const assert = require("node:assert/strict");

const {
  calculateRental
} = require("../lib/calculator");

test("basic insurance for three weekdays", () => {
  const result = calculateRental({
    dailyRate: 10000,
    startDate: "2026-12-14",
    endDate: "2026-12-17",
    insurance: "basic",
    driverAge: 25
  });

  assert.equal(result.days, 3);
  assert.equal(result.weekendDays, 0);
  assert.equal(result.subtotal, 30000);
  assert.equal(result.total, 30000);
  assert.equal(result.deposit, 9000);
});

test("full insurance adds 25 percent of subtotal", () => {
  const result = calculateRental({
    dailyRate: 10000,
    startDate: "2026-12-14",
    endDate: "2026-12-17",
    insurance: "full",
    driverAge: 25
  });

  assert.equal(result.insuranceFee, 7500);
  assert.equal(result.total, 37500);
});

test("Saturday is counted as a weekend day", () => {
  const result = calculateRental({
    dailyRate: 10000,
    startDate: "2026-12-12",
    endDate: "2026-12-13",
    insurance: "basic",
    driverAge: 25
  });

  assert.equal(result.days, 1);
  assert.equal(result.weekendDays, 1);
  assert.equal(result.weekendFee, 1000);
  assert.equal(result.total, 11000);
});

test("Sunday is counted as a weekend day", () => {
  const result = calculateRental({
    dailyRate: 10000,
    startDate: "2026-12-13",
    endDate: "2026-12-14",
    insurance: "basic",
    driverAge: 25
  });

  assert.equal(result.weekendDays, 1);
  assert.equal(result.weekendFee, 1000);
});

test("driver younger than 23 pays 3000 KZT per rental day", () => {
  const result = calculateRental({
    dailyRate: 10000,
    startDate: "2026-12-14",
    endDate: "2026-12-17",
    insurance: "basic",
    driverAge: 22
  });

  assert.equal(result.youngDriverFee, 9000);
  assert.equal(result.total, 39000);
});

test("driver aged exactly 23 does not pay young-driver fee", () => {
  const result = calculateRental({
    dailyRate: 10000,
    startDate: "2026-12-14",
    endDate: "2026-12-17",
    insurance: "basic",
    driverAge: 23
  });

  assert.equal(result.youngDriverFee, 0);
});

test("end date is not counted as a rental day", () => {
  const result = calculateRental({
    dailyRate: 5000,
    startDate: "2026-12-14",
    endDate: "2026-12-15",
    insurance: "basic",
    driverAge: 30
  });

  assert.equal(result.days, 1);
  assert.equal(result.subtotal, 5000);
});

test("all fees are included before calculating the deposit", () => {
  const result = calculateRental({
    dailyRate: 10000,
    startDate: "2026-12-12",
    endDate: "2026-12-14",
    insurance: "full",
    driverAge: 22
  });

  assert.equal(result.days, 2);
  assert.equal(result.weekendDays, 2);
  assert.equal(result.subtotal, 20000);
  assert.equal(result.insuranceFee, 5000);
  assert.equal(result.weekendFee, 2000);
  assert.equal(result.youngDriverFee, 6000);
  assert.equal(result.total, 33000);
  assert.equal(result.deposit, 9900);
});