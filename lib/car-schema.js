const currentYear = new Date().getFullYear();

const carSchema = {
  make: {
    label: "Make",
    type: "string",
    required: true,
    min: 2,
    max: 60
  },
  model: {
    label: "Model",
    type: "string",
    required: true,
    min: 1,
    max: 80
  },
  year: {
    label: "Year",
    type: "integer",
    required: true,
    min: 2000,
    max: currentYear
  },
  plate: {
    label: "License plate",
    type: "string",
    required: true,
    min: 4,
    max: 12,
    uppercase: true,
    pattern: /^(?=.*[A-Z])(?=.*\d)[A-Z0-9-]{4,12}$/,
    patternMessage:
      "License plate must be 4-12 characters (A-Z, 0-9, -) with at least one letter and one digit (e.g. 777ALA01)."
  },
  dailyRate: {
    label: "Daily rate (KZT)",
    type: "number",
    required: true,
    min: 1,
    max: 1000000
  },
  transmission: {
    label: "Transmission",
    type: "enum",
    required: true,
    values: ["automatic", "manual", "cvt"]
  },
  seats: {
    label: "Seats",
    type: "integer",
    required: true,
    min: 2,
    max: 9
  },
  available: {
    label: "Available",
    type: "boolean",
    required: false
  },
  notes: {
    label: "Notes",
    type: "string",
    required: false,
    min: 0,
    max: 300
  }
};

module.exports = {
  carSchema,
  currentYear
};
