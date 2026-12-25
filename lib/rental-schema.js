const rentalSchema = {
  customerId: {
    label: "Customer ID",
    type: "string",
    required: true,
    min: 1,
    max: 64
  },
  startDate: {
    label: "Start date",
    type: "date",
    required: true
  },
  endDate: {
    label: "End date",
    type: "date",
    required: true
  },
  insurance: {
    label: "Insurance",
    type: "enum",
    required: false,
    values: ["basic", "full"]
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
  rentalSchema
};
