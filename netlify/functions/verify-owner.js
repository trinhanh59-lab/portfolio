const crypto = require("crypto");
const { reply, readObject } = require("../owner.js");

const SESSION_TTL_SECONDS = 8 * 3600;

function createSessionToken(secret) {
  const expiry = Date.now() + SESSION_TTL_SECONDS * 1000;
  const sig = crypto.createHmac("sha256", secret).update(String(expiry)).digest("hex");
  return `${expiry}.${sig}`;
}

function timingSafeStringEqual(a, b) {
  const ab = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return reply(405, "Method Not Allowed");
  }

  const ownerPassword = process.env.OWNER_PASSWORD;
  const sessionSecret = process.env.SESSION_SECRET;
  const missingEnv = [
    ["OWNER_PASSWORD", ownerPassword],
    ["SESSION_SECRET", sessionSecret]
  ].filter(([, value]) => !value).map(([name]) => name);
  if (missingEnv.length) {
    console.error(`verify-owner missing environment variables: ${missingEnv.join(", ")}`);
    return reply(500, "Server not configured");
  }

  const { data, error } = readObject(event, 8192);
  if (error) return error;
  if (typeof data.password !== "string" || Object.keys(data).length !== 1) {
    return reply(400, "Expected an owner password.");
  }
  const submitted = data.password;
  if (!submitted || !timingSafeStringEqual(submitted, ownerPassword)) {
    // Slow down brute-force attempts; a real owner never notices one second.
    await new Promise(resolve => setTimeout(resolve, 1000));
    return reply(401, { error: "Incorrect password." });
  }

  const token = createSessionToken(sessionSecret);
  return reply(200, { token, expiresInSeconds: SESSION_TTL_SECONDS });
};
