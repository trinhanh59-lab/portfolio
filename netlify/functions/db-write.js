const { isRecord, readObject, reply, validSession } = require("../owner.js");

// The service key bypasses row-level security. Limit the proxy to typed,
// single-row writes with one fixed filter column per table.
const FETCH_TIMEOUT_MS = 15000;
const IMAGEKIT_CLEANUP_TIMEOUT_MS = 2500;
const READ_PAGE_SIZE = 1000;
const MAX_BODY_BYTES = 200000;

const text = value => typeof value === "string" && !value.includes("\0");
const photoId = value => text(value) && /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(value);
const albumName = value => text(value) && value.trim().length > 0;
const TABLES = {
  photos: {
    key: "id",
    order: "order_timestamp.desc,id.asc",
    fields: {
      id: photoId,
      cloudinary_id: value => value === null || text(value),
      title: text, description: text, series: text, date_taken: text, location: text,
      coordinates: text, camera: text, lens: text, aperture: text, shutter_speed: text,
      iso: text, focal_length: text, uploaded_at: text, tags: text,
      order_timestamp: Number.isSafeInteger,
      starred: value => typeof value === "boolean"
    }
  },
  albums: {
    key: "name",
    order: "sort_order.asc,name.asc",
    fields: {
      name: albumName, description: text, cover_cloudinary_id: text,
      sort_order: value => Number.isInteger(value) && value >= 0 && value <= 2147483647
    }
  }
};
const OPERATIONS = {
  select: ["table", "op"],
  publish: ["table", "op", "row"],
  upsert: ["table", "op", "row"],
  patch: ["table", "op", "filterValue", "row"],
  delete: ["table", "op", "filterValue"]
};

function validationError(payload) {
  const { table, op, row, filterValue } = payload;
  if (!text(table) || !Object.hasOwn(TABLES, table)) return "Unknown table.";
  if (!text(op) || !Object.hasOwn(OPERATIONS, op)) return "Unknown operation.";
  const required = OPERATIONS[op];
  if (Object.keys(payload).length !== required.length || !required.every(key => Object.hasOwn(payload, key))) {
    return "Unexpected request fields.";
  }
  const { key, fields } = TABLES[table];
  if (required.includes("filterValue") && !fields[key](filterValue)) return "Invalid record identifier.";
  if (!required.includes("row")) return null;
  if (!isRecord(row) || Object.keys(row).length === 0) return "Expected a single record.";
  if (op === "patch" && Object.hasOwn(row, key)) return "A record identifier cannot be changed.";
  if (op !== "patch" && !Object.hasOwn(row, key)) return "Missing record identifier.";
  if (!Object.entries(row).every(([name, value]) => Object.hasOwn(fields, name) && fields[name](value))) {
    return "Invalid record fields or types.";
  }
  if (op === "publish") {
    if (table !== "photos" || Object.hasOwn(row, "tags")) return "Expected a photograph.";
    const validPath = ["jpg", "jpeg", "webp"].some(ext => row.cloudinary_id === `/portfolio/${row.id}.${ext}`);
    if (!validPath) return "The uploaded file does not match this photograph.";
  }
  return null;
}

function supabaseHeaders(key) {
  const headers = {
    "Content-Type": "application/json",
    "apikey": key
  };
  // Modern sb_secret_ keys authorize through the apikey header and are not
  // JWTs. Legacy service_role keys still need the bearer header.
  if (!key.startsWith("sb_secret_")) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

// Do not expose upstream diagnostics or treat a service-key error as an
// expired owner login. Only this function's own session check returns 401.
function databaseFailure(status) {
  if (status === 429) return reply(429, "The archive is busy. Please try again shortly.");
  if (status === 400 || status === 409 || status === 413 || status === 422) {
    return reply(status, "The archive rejected these details. Check them and try again.");
  }
  return reply(502, "The archive could not confirm this request. Please try again.");
}

async function readRows(url, table, headers, signal) {
  const rows = [];
  const seen = new Set();
  let total;
  while (true) {
    const start = rows.length;
    const range = `${start}-${start + READ_PAGE_SIZE - 1}`;
    const res = await fetch(`${url}?select=*&order=${table.order}`, {
      headers: { ...headers, Range: range, ...(start === 0 ? { Prefer: "count=exact" } : {}) },
      signal
    });
    if (!res.ok) return databaseFailure(res.status);
    const page = await res.json();
    if (!Array.isArray(page) || page.length > READ_PAGE_SIZE) return databaseFailure();
    for (const row of page) {
      const id = row?.[table.key];
      if (!text(id) || !id || seen.has(id)) return databaseFailure();
      seen.add(id);
      rows.push(row);
    }
    // Supabase can cap a page below the requested range. Honour its count
    // when available, including when the total is an exact multiple of 1000.
    const count = /\/(\d+)$/.exec(res.headers.get("content-range") || "");
    if (count) total = Number(count[1]);
    if (total === undefined) {
      if (page.length < READ_PAGE_SIZE) break;
    } else {
      if (rows.length === total) break;
      if (!page.length || rows.length > total) return databaseFailure();
    }
  }
  return reply(200, rows);
}

// Best-effort removal of the stored image when its photo row is deleted. The
// two ImageKit calls share one short deadline so cleanup cannot make the
// browser time out after the database delete has already committed.
async function deleteImageKitFile(filePath) {
  const key = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!key || !filePath) return "skipped";
  if (!/^\/portfolio\/[A-Za-z0-9_-]+\.(?:jpe?g|webp|png)$/i.test(filePath)) return "skipped";
  const auth = "Basic " + Buffer.from(`${key}:`).toString("base64");
  const name = filePath.split("/").pop();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), IMAGEKIT_CLEANUP_TIMEOUT_MS);
  try {
    const search = await fetch(
      `https://api.imagekit.io/v1/files?searchQuery=${encodeURIComponent(`name="${name}"`)}`,
      { headers: { Authorization: auth }, signal: controller.signal }
    );
    if (!search.ok) return "search_failed";
    const files = await search.json();
    if (!Array.isArray(files)) return "invalid_response";
    const match = files.find(file => file?.filePath === filePath);
    if (!match) return "not_found";
    if (!text(match.fileId) || !/^[A-Za-z0-9_-]+$/.test(match.fileId)) return "invalid_response";
    const removal = await fetch(`https://api.imagekit.io/v1/files/${match.fileId}`, {
      method: "DELETE",
      headers: { Authorization: auth },
      signal: controller.signal
    });
    return removal.ok ? "deleted" : "delete_failed";
  } catch (err) {
    if (controller.signal.aborted) return "timed_out";
    return err instanceof SyntaxError ? "invalid_response" : "failed";
  } finally {
    clearTimeout(timer);
  }
}

async function confirmDelete(result) {
  // A successful DELETE may already have committed. Never turn a cleanup
  // problem into a failed database delete or remove an unconfirmed file.
  if (!Array.isArray(result) || result.length > 1 ||
      (result.length && !isRecord(result[0]))) {
    return reply(200, { database: "completed", imageCleanup: "unknown" });
  }
  if (!result.length) return reply(200, { database: "not_found", imageCleanup: "not_needed" });
  const path = result[0].cloudinary_id;
  if (path === null || path === "") return reply(200, { database: "deleted", imageCleanup: "not_needed" });
  const imageCleanup = text(path) ? await deleteImageKitFile(path) : "unknown";
  return reply(200, { database: "deleted", imageCleanup });
}

async function writeRow(url, payload, headers, signal) {
  const { table, op, row, filterValue } = payload;
  const photoDelete = op === "delete" && table === "photos";
  const init = { headers, signal };
  if (op === "publish" || op === "upsert") {
    init.method = "POST";
    headers.Prefer = "resolution=merge-duplicates";
    if (op === "publish") {
      // Repeating an unconfirmed request uses the same primary key and
      // returns only the two fields needed to confirm the link to storage.
      url += "?on_conflict=id&select=id,cloudinary_id";
      headers.Prefer += ",return=representation";
    }
  } else {
    url += `?${TABLES[table].key}=eq.${encodeURIComponent(filterValue)}`;
    init.method = op === "patch" ? "PATCH" : "DELETE";
    headers.Prefer = photoDelete ? "return=representation" : "return=minimal";
    if (photoDelete) url += "&select=cloudinary_id";
  }
  if (row) init.body = JSON.stringify(row);
  const res = await fetch(url, init);
  if (!res.ok || ![200, 201, 204].includes(res.status)) return databaseFailure(res.status);
  const raw = await res.text();
  let result = null;
  if (raw.trim()) {
    try {
      result = JSON.parse(raw);
    } catch {
      if (!photoDelete) return databaseFailure();
    }
  }
  if (photoDelete) return confirmDelete(result);
  if (op === "publish") {
    if (!Array.isArray(result) || result.length !== 1 ||
        result[0]?.id !== row.id || result[0]?.cloudinary_id !== row.cloudinary_id) {
      return reply(502, "The archive could not confirm this photograph. Retry the same upload.");
    }
    return reply(200, { saved: true, id: row.id, cloudinary_id: row.cloudinary_id });
  }
  // Legacy operations request no representation. A blank response is normal.
  if (raw.trim() && (!isRecord(result) || Object.keys(result).length)) return databaseFailure();
  return reply(200, {});
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return reply(405, "Method Not Allowed");

  const sessionSecret = process.env.SESSION_SECRET;
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!sessionSecret || !supabaseUrl || !serviceKey) return reply(500, "Server not configured");
  if (!validSession(event.headers, sessionSecret)) return reply(401, "Unauthorized");

  const { data, error } = readObject(event, MAX_BODY_BYTES);
  if (error) return error;
  const problem = validationError(data);
  if (problem) return reply(400, problem);

  const url = `${supabaseUrl.replace(/\/+$/, "")}/rest/v1/${data.table}`;
  const headers = supabaseHeaders(serviceKey);
  // Keep a single deadline across response bodies and all read pages.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    if (data.op === "select") {
      return await readRows(url, TABLES[data.table], headers, controller.signal);
    }
    return await writeRow(url, data, headers, controller.signal);
  } catch (err) {
    if (controller.signal.aborted || err?.name === "AbortError" || err?.name === "TimeoutError") {
      return reply(504, "The archive took too long to respond. Please retry the same request.");
    }
    return databaseFailure();
  } finally {
    clearTimeout(timer);
  }
};
