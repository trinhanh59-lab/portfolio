// Shared by owner functions. Keep helpers outside netlify/functions so they
// are bundled with their callers and never exposed as their own endpoints.
const crypto = require("crypto");

function reply(statusCode, value) {
  const plain = typeof value === "string";
  return {
    statusCode,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": plain ? "text/plain; charset=utf-8" : "application/json",
      "X-Content-Type-Options": "nosniff"
    },
    body: plain ? value : JSON.stringify(value)
  };
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function readObject(event, maxBytes) {
  if (typeof event.body !== "string" || event.isBase64Encoded) {
    return { error: reply(400, "Expected a JSON object.") };
  }
  if (Buffer.byteLength(event.body, "utf8") > maxBytes) {
    return { error: reply(413, "Payload too large.") };
  }
  try {
    const data = JSON.parse(event.body);
    if (isRecord(data)) return { data };
  } catch {
    // Return the same safe response for malformed JSON and non-object values.
  }
  return { error: reply(400, "Expected a JSON object.") };
}

function validSession(headers, secret) {
  const auth = headers?.authorization || headers?.Authorization;
  if (typeof auth !== "string") return false;
  const match = /^Bearer\s+([1-9]\d{0,15})\.([a-f0-9]{64})$/i.exec(auth);
  if (!match) return false;
  const expiry = Number(match[1]);
  if (!Number.isSafeInteger(expiry) || expiry <= Date.now()) return false;

  const expected = crypto.createHmac("sha256", secret).update(String(expiry)).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(match[2], "hex"), Buffer.from(expected, "hex"));
}

module.exports = { reply, isRecord, readObject, validSession };
