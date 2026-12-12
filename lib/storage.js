const fs = require("node:fs/promises");
const path = require("node:path");
const { randomUUID } = require("node:crypto");

const dataDirectory = path.join(
  __dirname,
  "..",
  "data"
);

const historyFile = path.join(
  dataDirectory,
  "history.json"
);

let writeQueue = Promise.resolve();

async function ensureHistoryFile() {
  await fs.mkdir(dataDirectory, {
    recursive: true
  });

  try {
    await fs.access(historyFile);
  } catch {
    await fs.writeFile(
      historyFile,
      "[]",
      "utf8"
    );
  }
}

async function readHistory() {
  await ensureHistoryFile();

  const content = await fs.readFile(
    historyFile,
    "utf8"
  );

  const history = JSON.parse(content);

  if (!Array.isArray(history)) {
    throw new Error(
      "History file must contain a JSON array."
    );
  }

  return history;
}

function addHistory(input, result) {
  const operation = writeQueue.then(async () => {
    const history = await readHistory();

    const record = {
      id: randomUUID(),
      input,
      result,
      createdAt: new Date().toISOString()
    };

    history.push(record);

    await fs.writeFile(
      historyFile,
      JSON.stringify(history, null, 2),
      "utf8"
    );

    return record;
  });

  writeQueue = operation.catch(() => {});

  return operation;
}

async function getHistory(limit = 20) {
  const history = await readHistory();

  return history
    .slice()
    .reverse()
    .slice(0, limit);
}

async function clearHistory() {
  const operation = writeQueue.then(async () => {
    await ensureHistoryFile();

    await fs.writeFile(
      historyFile,
      "[]",
      "utf8"
    );
  });

  writeQueue = operation.catch(() => {});

  return operation;
}

module.exports = {
  addHistory,
  getHistory,
  clearHistory
};