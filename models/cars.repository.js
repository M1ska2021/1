const fs = require("node:fs/promises");
const path = require("node:path");
const { randomUUID } = require("node:crypto");

const DEFAULT_DATA_FILE = path.join(__dirname, "..", "data", "cars.json");

let writeQueue = Promise.resolve();

function getDataFile() {
  return process.env.CARS_DATA_FILE || DEFAULT_DATA_FILE;
}

async function ensureDataFile() {
  const filePath = getDataFile();
  await fs.mkdir(path.dirname(filePath), { recursive: true });

  try {
    await fs.access(filePath);
  } catch {
    await fs.writeFile(filePath, "[]", "utf8");
  }

  return filePath;
}

async function readCars() {
  const filePath = await ensureDataFile();
  const content = await fs.readFile(filePath, "utf8");
  const cars = JSON.parse(content);

  if (!Array.isArray(cars)) {
    throw new Error("Cars data file must contain a JSON array.");
  }

  return cars;
}

async function writeCars(cars) {
  const filePath = await ensureDataFile();
  await fs.writeFile(filePath, JSON.stringify(cars, null, 2), "utf8");
}

function enqueueWrite(task) {
  const operation = writeQueue.then(task);
  writeQueue = operation.catch(() => {});
  return operation;
}

async function findAll() {
  return readCars();
}

async function findById(id) {
  const cars = await readCars();
  return cars.find((car) => car.id === id) || null;
}

async function findByPlate(plate) {
  const normalized = String(plate ?? "").trim().toUpperCase();
  const cars = await readCars();
  return cars.find((car) => String(car.plate).toUpperCase() === normalized) || null;
}

function create(carData) {
  return enqueueWrite(async () => {
    const cars = await readCars();
    const now = new Date().toISOString();

    const car = {
      id: randomUUID(),
      ...carData,
      createdAt: now,
      updatedAt: now
    };

    cars.push(car);
    await writeCars(cars);

    return car;
  });
}

function update(id, carData) {
  return enqueueWrite(async () => {
    const cars = await readCars();
    const index = cars.findIndex((car) => car.id === id);

    if (index === -1) {
      return null;
    }

    const updated = {
      ...cars[index],
      ...carData,
      id: cars[index].id,
      createdAt: cars[index].createdAt,
      updatedAt: new Date().toISOString()
    };

    cars[index] = updated;
    await writeCars(cars);

    return updated;
  });
}

function remove(id) {
  return enqueueWrite(async () => {
    const cars = await readCars();
    const index = cars.findIndex((car) => car.id === id);

    if (index === -1) {
      return false;
    }

    cars.splice(index, 1);
    await writeCars(cars);

    return true;
  });
}

module.exports = {
  findAll,
  findById,
  findByPlate,
  create,
  update,
  remove
};
