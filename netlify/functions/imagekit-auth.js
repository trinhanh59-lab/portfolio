const crypto = require("crypto");
const { reply, validSession } = require("../owner.js");

const SIGNATURE_TTL_SECONDS = 600;

exports.handler = async (event) => {
  if (event.httpMethod !== "GET" && event.httpMethod !== "POST") {
    return reply(405, "Method Not Allowed");
  }

  const sessionSecret = process.env.SESSION_SECRET;
  const ikPrivateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  const ikPublicKey = process.env.IMAGEKIT_PUBLIC_KEY;
  const missingEnv = [
    ["SESSION_SECRET", sessionSecret],
    ["IMAGEKIT_PRIVATE_KEY", ikPrivateKey],
    ["IMAGEKIT_PUBLIC_KEY", ikPublicKey]
  ].filter(([, value]) => !value).map(([name]) => name);
  if (missingEnv.length) {
    console.error(`imagekit-auth missing environment variables: ${missingEnv.join(", ")}`);
    return reply(500, "Server not configured");
  }

  if (!validSession(event.headers, sessionSecret)) {
    return reply(401, "Unauthorized");
  }

  const ikToken = crypto.randomBytes(16).toString("hex");
  const expire = Math.floor(Date.now() / 1000) + SIGNATURE_TTL_SECONDS;
  const signature = crypto
    .createHmac("sha1", ikPrivateKey)
    .update(ikToken + expire)
    .digest("hex");

  return reply(200, { token: ikToken, expire, signature, publicKey: ikPublicKey });
};
