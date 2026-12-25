const {
  ValidationError,
  NotFoundError,
  BadGatewayError,
  GatewayTimeoutError
} = require("../lib/errors");
const apiCacheRepository = require("../models/api-cache.repository");

const DEFAULT_BASE_URL = "https://vpic.nhtsa.dot.gov/api/vehicles";
const DEFAULT_TIMEOUT_MS = 5000;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

// In-memory cache tier: key -> { payload, fetchedAt }
const memoryCache = new Map();

function getBaseUrl() {
  return (process.env.EXTERNAL_API_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, "");
}

function getTimeoutMs() {
  const parsed = Number(process.env.EXTERNAL_API_TIMEOUT_MS);
  if (Number.isFinite(parsed) && parsed > 0) {
    return parsed;
  }
  return DEFAULT_TIMEOUT_MS;
}

function buildUrl(endpointPath) {
  const url = new URL(`${getBaseUrl()}${endpointPath}`);
  url.searchParams.set("format", "json");
  if (process.env.EXTERNAL_API_KEY) {
    url.searchParams.set("api_key", process.env.EXTERNAL_API_KEY);
  }
  return url.toString();
}

async function readCache(key) {
  const inMemory = memoryCache.get(key);
  if (inMemory && Date.now() - inMemory.fetchedAt <= CACHE_TTL_MS) {
    return { ...inMemory.payload, cached: true, cacheLayer: "memory" };
  }

  try {
    const persisted = await apiCacheRepository.getFresh(key, CACHE_TTL_MS);
    if (persisted) {
      memoryCache.set(key, {
        payload: persisted.payload,
        fetchedAt: persisted.fetchedAt
      });
      return { ...persisted.payload, cached: true, cacheLayer: "postgres" };
    }
  } catch (err) {
    console.error("[nhtsa-client] Persistent cache read failed:", err.message);
  }

  return null;
}

async function writeCache(key, payload) {
  const now = Date.now();
  memoryCache.set(key, { payload, fetchedAt: now });

  try {
    await apiCacheRepository.set(key, payload);
  } catch (err) {
    console.error("[nhtsa-client] Persistent cache write failed:", err.message);
  }
}

async function clearCache({ includeDb = false } = {}) {
  memoryCache.clear();
  if (includeDb) {
    await apiCacheRepository.clear();
  }
}

async function fetchJson(endpointPath) {
  const url = buildUrl(endpointPath);
  const timeoutMs = getTimeoutMs();

  let response;
  try {
    response = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(timeoutMs)
    });
  } catch (err) {
    if (err?.name === "TimeoutError" || err?.name === "AbortError") {
      throw new GatewayTimeoutError(
        `NHTSA vPIC API timed out after ${timeoutMs} ms.`
      );
    }

    console.error("[nhtsa-client] Upstream network error:", err.message);
    throw new BadGatewayError("Could not reach the NHTSA vPIC API.");
  }

  if (!response.ok) {
    console.error("[nhtsa-client] Upstream HTTP error:", response.status);
    throw new BadGatewayError(
      `NHTSA vPIC API returned an error (HTTP ${response.status}).`
    );
  }

  let data;
  try {
    data = await response.json();
  } catch (err) {
    console.error("[nhtsa-client] Invalid JSON from upstream:", err.message);
    throw new BadGatewayError("NHTSA vPIC API returned invalid JSON.");
  }

  if (!data || !Array.isArray(data.Results)) {
    throw new BadGatewayError("NHTSA vPIC API returned an unexpected payload shape.");
  }

  return data;
}

async function getModelsByMake(rawMake) {
  const make = typeof rawMake === "string" ? rawMake.trim() : "";

  if (!make || make.length < 2 || make.length > 40 || !/^[A-Za-z0-9 -]+$/.test(make)) {
    throw new ValidationError("Invalid vehicle make query parameter.", {
      q: "Query parameter 'q' must be 2–40 characters (letters, digits, spaces, or hyphens)."
    });
  }

  const normalizedKey = `models:${make.toLowerCase()}`;
  const cached = await readCache(normalizedKey);
  if (cached) {
    return cached;
  }

  const data = await fetchJson(`/GetModelsForMake/${encodeURIComponent(make)}`);
  if (data.Results.length === 0) {
    throw new NotFoundError(`No vehicle models found for make "${make}".`);
  }

  const uniqueModels = Array.from(
    new Set(
      data.Results
        .map((item) => item.Model_Name)
        .filter((name) => typeof name === "string" && name.trim().length > 0)
    )
  ).sort((a, b) => a.localeCompare(b));

  if (uniqueModels.length === 0) {
    throw new NotFoundError(`No vehicle models found for make "${make}".`);
  }

  // Cleaned response (≤ 10 fields) with server-computed modelCount
  const payload = {
    make: data.Results[0].Make_Name || make,
    makeId: data.Results[0].Make_ID ?? null,
    modelCount: uniqueModels.length,
    sampleModels: uniqueModels.slice(0, 10),
    source: "NHTSA vPIC",
    cached: false
  };

  await writeCache(normalizedKey, payload);
  return payload;
}

async function decodeVin(rawVin) {
  const vin = typeof rawVin === "string" ? rawVin.trim().toUpperCase() : "";

  if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) {
    throw new ValidationError("Invalid VIN format.", {
      vin: "VIN must be exactly 17 characters (A–Z, 0–9, excluding I, O, and Q)."
    });
  }

  const normalizedKey = `vin:${vin}`;
  const cached = await readCache(normalizedKey);
  if (cached) {
    return cached;
  }

  const data = await fetchJson(`/DecodeVinValues/${encodeURIComponent(vin)}`);
  const row = data.Results[0];

  if (!row || !row.Make || !String(row.Make).trim()) {
    throw new NotFoundError(`No vehicle record found for VIN "${vin}".`);
  }

  const parsedYear = Number(row.ModelYear);
  const modelYear =
    Number.isInteger(parsedYear) && parsedYear >= 1900 && parsedYear <= new Date().getFullYear() + 1
      ? parsedYear
      : null;

  // Cleaned response (≤ 10 fields) with server-computed vehicleAge
  const payload = {
    vin,
    make: String(row.Make).trim(),
    model: row.Model ? String(row.Model).trim() : null,
    modelYear,
    vehicleAge: modelYear ? new Date().getFullYear() - modelYear : null,
    bodyClass: row.BodyClass ? String(row.BodyClass).trim() : null,
    fuelType: row.FuelTypePrimary ? String(row.FuelTypePrimary).trim() : null,
    driveType: row.DriveType ? String(row.DriveType).trim() : null,
    source: "NHTSA vPIC",
    cached: false
  };

  await writeCache(normalizedKey, payload);
  return payload;
}

module.exports = {
  CACHE_TTL_MS,
  getModelsByMake,
  decodeVin,
  clearCache
};
