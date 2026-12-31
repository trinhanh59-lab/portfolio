import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const verifyOwner = require("../netlify/functions/verify-owner.js").handler;
const imageKitAuth = require("../netlify/functions/imagekit-auth.js").handler;
const dbWrite = require("../netlify/functions/db-write.js").handler;

const testEnv = {
  OWNER_PASSWORD: "test-owner-password",
  SESSION_SECRET: "test-session-secret-with-enough-entropy",
  SUPABASE_URL: "https://example.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "test-service-role-key",
  IMAGEKIT_PRIVATE_KEY: "test-imagekit-private-key",
  IMAGEKIT_PUBLIC_KEY: "test-imagekit-public-key"
};
const previousEnv = Object.fromEntries(
  Object.keys(testEnv).map(key => [key, process.env[key]])
);
const originalFetch = globalThis.fetch;

// All requests stay in-process. Replace fetch before the very first handler
// runs so an unexpected upstream call cannot leave the test environment.
let unexpectedRequests = 0;
function forbidFetch() {
  unexpectedRequests += 1;
  throw new Error("Unexpected upstream request");
}

function assertStatus(response, expected) {
  assert.equal(response.statusCode, expected);
  assert.equal(response.headers["Cache-Control"], "no-store");
}

function request(token, payload) {
  return dbWrite({
    httpMethod: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: typeof payload === "string" ? payload : JSON.stringify(payload)
  });
}

const photo = {
  id: "1771360000000-camera",
  cloudinary_id: "/portfolio/1771360000000-camera.jpg",
  title: "Đà Nẵng",
  description: "Along the river",
  series: "Việt Nam", date_taken: "2026-02-18",
  location: "Đà Nẵng", coordinates: "1.23456, -2.34567",
  camera: "Camera", lens: "Prime lens", aperture: "f/2.8",
  shutter_speed: "1/250 sec", iso: "400", focal_length: "35mm",
  uploaded_at: "2026-02-19T00:00:00.000Z", order_timestamp: 1771372800000,
  starred: false
};
const publish = row => ({ table: "photos", op: "publish", row });

async function checkValidation(token) {
  globalThis.fetch = forbidFetch;
  for (const auth of ["invalid", token + ".extra", token + "0"]) {
    assertStatus(await request(auth, publish(photo)), 401);
    assertStatus(await imageKitAuth({ httpMethod: "GET", headers: { authorization: `Bearer ${auth}` } }), 401);
  }
  assertStatus(await dbWrite({ httpMethod: "GET" }), 405);
  assertStatus(await imageKitAuth({ httpMethod: "PATCH" }), 405);
  assertStatus(await verifyOwner({ httpMethod: "GET" }), 405);
  for (const body of ["null", "[]", '{"password":42}', '{"password":"ignored","extra":true}']) {
    assertStatus(await verifyOwner({ httpMethod: "POST", body }), 400);
  }
  assertStatus(await verifyOwner({ httpMethod: "POST", body: " ".repeat(8193) }), 413);
  assertStatus(await verifyOwner({ httpMethod: "POST", body: JSON.stringify({ password: "incorrect" }) }), 401);
  const now = Date.now;
  try {
    Date.now = () => now() + 9 * 3600 * 1000;
    assertStatus(await request(token, publish(photo)), 401);
    assertStatus(await imageKitAuth({ httpMethod: "GET", headers: { authorization: `Bearer ${token}` } }), 401);
  } finally {
    Date.now = now;
  }

  for (const payload of [
    "{", "null", [], false, {}, { table: "unknown", op: "select" },
    { table: "photos", op: "unknown" }, { table: ["photos"], op: "select" },
    { table: "albums", op: "publish", row: { name: "Archive" } },
    { table: "photos", op: "delete", filterValue: "" },
    { table: "albums", op: "delete", filterValue: " " },
    { table: "photos", op: "patch", filterValue: "one", row: { id: "two" } },
    { table: "photos", op: "upsert", row: [{ id: "one" }, { id: "two" }] },
    { table: "albums", op: "upsert", row: { name: "Trips", sort_order: 0.5 } },
    { table: "photos", op: "select", row: photo },
    { ...publish(photo), filterValue: photo.id },
    publish(null), publish([]), publish({}), publish({ id: photo.id }),
    ...[
      { id: "" }, { id: "a".repeat(129) }, { id: "bad id", cloudinary_id: "/portfolio/bad id.jpg" },
      { cloudinary_id: "/portfolio/other.jpg" }, { cloudinary_id: null },
      { cloudinary_id: "/portfolio/" + photo.id + ".png" },
      { cloudinary_id: "/private/" + photo.id + ".jpg" },
      { title: {} }, { coordinates: [1, 2] }, { description: "bad\0caption" },
      { order_timestamp: 1.5 }, { order_timestamp: Number.MAX_SAFE_INTEGER + 1 },
      { starred: "true" }, { tags: "private" }, { file: "unexpected bytes" }
    ].map(change => publish({ ...photo, ...change }))
  ]) {
    assertStatus(await request(token, payload), 400);
  }
  // Count the transmitted UTF-8 bytes, including multi-byte captions.
  const exact = { ...photo, description: "河".repeat(60000) };
  exact.description += "a".repeat(200000 - Buffer.byteLength(JSON.stringify(publish(exact))));
  assertStatus(await request(token, publish({ ...exact, description: exact.description + "a" })), 413);
  assert.equal(unexpectedRequests, 0);
  globalThis.fetch = async () => Response.json([{ id: exact.id, cloudinary_id: exact.cloudinary_id }]);
  assertStatus(await request(token, publish(exact)), 200);
}

async function checkPublishing(token) {
  const saved = new Map();
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url: new URL(url), init });
    const row = JSON.parse(init.body);
    saved.set(row.id, row);
    // Simulate a lost response after the database already committed the row.
    if (calls.length === 1) throw new Error("Internal diagnostic");
    return Response.json([{ ...row, tags: "private" }], { status: 201 });
  };
  const first = await request(token, publish(photo));
  assertStatus(first, 502);
  assert.doesNotMatch(first.body, /Internal diagnostic/);
  for (const [id, extension] of [[photo.id, "jpg"], ["other", "jpeg"], ["third", "webp"]]) {
    const cloudinary_id = `/portfolio/${id}.${extension}`;
    const row = { ...photo, id, cloudinary_id };
    const ack = await request(token, publish(row));
    assertStatus(ack, 200);
    assert.deepEqual(JSON.parse(ack.body), { saved: true, id, cloudinary_id });
    const { url, init } = calls.at(-1);
    assert.equal(url.pathname, "/rest/v1/photos");
    assert.equal(url.searchParams.get("on_conflict"), "id");
    assert.equal(url.searchParams.get("select"), "id,cloudinary_id");
    assert.equal(init.method, "POST");
    assert.equal(init.headers.Authorization, `Bearer ${testEnv.SUPABASE_SERVICE_ROLE_KEY}`);
    assert.equal(init.headers.Prefer, "resolution=merge-duplicates,return=representation");
    assert.deepEqual(JSON.parse(init.body), row);
  }
  assert.equal(calls.length, 4);
  assert.equal(calls[0].init.body, calls[1].init.body);
  assert.equal(saved.size, 3);
  assert.deepEqual(saved.get(photo.id), photo);

  for (const body of [
    "", "<html>error</html>", "null", "[]", "{}", JSON.stringify([null]),
    JSON.stringify([photo, photo]), JSON.stringify([{ ...photo, id: "different" }]),
    JSON.stringify([{ ...photo, cloudinary_id: "/portfolio/other.jpg" }])
  ]) {
    globalThis.fetch = async () => new Response(body, { status: 200 });
    assertStatus(await request(token, publish(photo)), 502);
  }
  for (const [status, expected] of [[401, 502], [409, 409], [429, 429], [500, 502]]) {
    globalThis.fetch = async () => new Response("Internal diagnostic", { status });
    const result = await request(token, publish(photo));
    assertStatus(result, expected);
    assert.doesNotMatch(result.body, /Internal diagnostic/);
  }
  for (const status of [202, 204]) {
    globalThis.fetch = async () => new Response(null, { status });
    assertStatus(await request(token, publish(photo)), 502);
  }

  // Force a real abort after the response headers while its body is pending.
  // Shorten only the database timer so this test does not take 15 seconds.
  const originalTimeout = globalThis.setTimeout;
  let deadline;
  try {
    globalThis.setTimeout = (callback, ms) => {
      deadline = ms;
      return originalTimeout(callback, 5);
    };
    globalThis.fetch = async (_url, { signal }) => new Response(new ReadableStream({
      start(controller) {
        signal.addEventListener("abort", () => controller.error(signal.reason), { once: true });
      }
    }));
    assertStatus(await request(token, publish(photo)), 504);
    assert.equal(deadline, 15000);
  } finally {
    globalThis.setTimeout = originalTimeout;
  }
}

async function checkOwnerReadsAndEdits(token) {
  const select = { table: "photos", op: "select" };
  const ranges = [];
  globalThis.fetch = async (url, { headers }) => {
    ranges.push(headers.Range);
    assert.equal(new URL(url).searchParams.get("order"), "order_timestamp.desc,id.asc");
    const secondPage = ranges.length === 2;
    return Response.json(secondPage ? [{ id: "third" }] : [photo, { id: "other" }], {
      status: 206, headers: { "Content-Range": secondPage ? "2-2/*" : "0-1/3" }
    });
  };
  const read = await request(token, select);
  assertStatus(read, 200);
  assert.deepEqual(ranges, ["0-999", "2-1001"]);
  assert.equal(JSON.parse(read.body)[0].coordinates, photo.coordinates);
  assert.equal(JSON.parse(read.body).length, 3);
  for (const invalid of ["", "null", "bad JSON", "[null]", "[{}]", JSON.stringify([photo, photo])]) {
    globalThis.fetch = async () => new Response(invalid);
    assertStatus(await request(token, select), 502);
  }

  const album = { name: "Việt Nam & Japan", description: "Trips", cover_cloudinary_id: "old.jpeg", sort_order: 1 };
  const edits = [];
  globalThis.fetch = async (url, init) => {
    edits.push({ url: new URL(url), init });
    return new Response(null, { status: 204 });
  };
  assertStatus(await request(token, { table: "photos", op: "upsert", row: { ...photo, cloudinary_id: "old.jpeg" } }), 200);
  assertStatus(await request(token, { table: "albums", op: "upsert", row: album }), 200);
  assertStatus(await request(token, { table: "photos", op: "patch", filterValue: photo.id, row: { starred: true } }), 200);
  assertStatus(await request(token, { table: "albums", op: "delete", filterValue: album.name }), 200);
  assert.deepEqual(edits.map(edit => edit.init.method), ["POST", "POST", "PATCH", "DELETE"]);
  assert.deepEqual(JSON.parse(edits[1].init.body), album);
  assert.equal(edits[2].url.searchParams.get("id"), "eq." + photo.id);
  assert.equal(edits[3].url.searchParams.get("name"), "eq." + album.name);
  globalThis.fetch = async () => new Response("<html>error</html>");
  assertStatus(await request(token, { table: "photos", op: "upsert", row: photo }), 502);
}

try {
  globalThis.fetch = forbidFetch;
  Object.assign(process.env, testEnv);

  const malformedLogin = await verifyOwner({ httpMethod: "POST", body: "{" });
  assert.equal(malformedLogin.statusCode, 400);

  const login = await verifyOwner({
    httpMethod: "POST",
    body: JSON.stringify({ password: testEnv.OWNER_PASSWORD })
  });
  assert.equal(login.statusCode, 200);
  assert.equal(login.headers["Cache-Control"], "no-store");
  const { token } = JSON.parse(login.body);
  assert.match(token, /^\d+\.[a-f0-9]{64}$/);

  const imageAuth = await imageKitAuth({
    httpMethod: "GET",
    headers: { authorization: `Bearer ${token}` }
  });
  assertStatus(imageAuth, 200);
  assert.equal(JSON.parse(imageAuth.body).publicKey, testEnv.IMAGEKIT_PUBLIC_KEY);
  const nextImageAuth = await imageKitAuth({
    httpMethod: "POST",
    headers: { Authorization: `Bearer ${token}` }
  });
  assertStatus(nextImageAuth, 200);
  assert.notEqual(JSON.parse(nextImageAuth.body).token, JSON.parse(imageAuth.body).token);
  assert.deepEqual(Object.keys(JSON.parse(imageAuth.body)).sort(), ["expire", "publicKey", "signature", "token"]);

  await checkValidation(token);
  await checkPublishing(token);
  await checkOwnerReadsAndEdits(token);

  let fetchCount = 0;
  globalThis.fetch = async () => {
    fetchCount += 1;
    throw new Error("Unauthorized requests must not reach an upstream service");
  };
  const unauthorized = await dbWrite({
    httpMethod: "POST",
    headers: { authorization: "Bearer invalid" },
    body: JSON.stringify({ table: "photos", op: "select" })
  });
  assert.equal(unauthorized.statusCode, 401);
  assert.equal(fetchCount, 0);

  const ranges = [];
  globalThis.fetch = async (_url, init) => {
    ranges.push(init.headers.Range);
    const start = Number(init.headers.Range.split("-")[0]);
    const count = start === 0 ? 1000 : 1;
    const rows = Array.from({ length: count }, (_, index) => ({ id: String(start + index) }));
    return new Response(JSON.stringify(rows), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  };
  const selected = await dbWrite({
    httpMethod: "POST",
    headers: { authorization: `Bearer ${token}` },
    body: JSON.stringify({ table: "photos", op: "select" })
  });
  assert.equal(selected.statusCode, 200);
  assert.equal(selected.headers["Cache-Control"], "no-store");
  assert.equal(JSON.parse(selected.body).length, 1001);
  assert.deepEqual(ranges, ["0-999", "1000-1999"]);

  let modernHeaders;
  process.env.SUPABASE_SERVICE_ROLE_KEY = "sb_secret_test-server-key";
  globalThis.fetch = async (_url, init) => {
    modernHeaders = init.headers;
    return new Response("[]", {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  };
  const modernSelected = await dbWrite({
    httpMethod: "POST",
    headers: { authorization: `Bearer ${token}` },
    body: JSON.stringify({ table: "photos", op: "select" })
  });
  assert.equal(modernSelected.statusCode, 200);
  assert.equal(modernHeaders.apikey, "sb_secret_test-server-key");
  assert.ok(!Object.hasOwn(modernHeaders, "Authorization"));
  process.env.SUPABASE_SERVICE_ROLE_KEY = testEnv.SUPABASE_SERVICE_ROLE_KEY;

  let writeRequest;
  globalThis.fetch = async (url, init) => {
    writeRequest = { url, init };
    return new Response("", { status: 201 });
  };
  const written = await dbWrite({
    httpMethod: "POST",
    headers: { authorization: `Bearer ${token}` },
    body: JSON.stringify({
      table: "photos",
      op: "upsert",
      row: { id: "photo-1", title: "Smoke test" }
    })
  });
  assert.equal(written.statusCode, 200);
  assert.equal(writeRequest.init.method, "POST");
  assert.equal(writeRequest.init.headers.Prefer, "resolution=merge-duplicates");
  assert.ok(!Object.hasOwn(JSON.parse(writeRequest.init.body), "coordinates"));

  const deleteCalls = [];
  globalThis.fetch = async (url, init) => {
    deleteCalls.push({ url: String(url), init });
    if (String(url).startsWith(`${testEnv.SUPABASE_URL}/rest/v1/photos`)) {
      return new Response(JSON.stringify([{ cloudinary_id: "/portfolio/photo-delete.jpg" }]), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }
    if (String(url).includes("/v1/files?")) {
      return new Response(JSON.stringify([{
        fileId: "imagekit-file-1",
        filePath: "/portfolio/photo-delete.jpg"
      }]), { status: 200, headers: { "Content-Type": "application/json" } });
    }
    if (String(url).endsWith("/v1/files/imagekit-file-1")) {
      return new Response(null, { status: 204 });
    }
    throw new Error(`Unexpected delete URL: ${url}`);
  };
  const deleted = await dbWrite({
    httpMethod: "POST",
    headers: { authorization: `Bearer ${token}` },
    body: JSON.stringify({ table: "photos", op: "delete", filterValue: "photo-delete" })
  });
  assert.equal(deleted.statusCode, 200);
  assert.deepEqual(JSON.parse(deleted.body), { database: "deleted", imageCleanup: "deleted" });
  assert.match(deleteCalls[0].url, /[?&]select=cloudinary_id(?:&|$)/);
  assert.equal(deleteCalls[0].init.method, "DELETE");
  assert.equal(deleteCalls[0].init.headers.Prefer, "return=representation");
  assert.equal(deleteCalls[2].init.method, "DELETE");

  globalThis.fetch = async url => {
    if (String(url).startsWith(`${testEnv.SUPABASE_URL}/rest/v1/photos`)) {
      return new Response("not-json", { status: 200, headers: { "Content-Type": "text/plain" } });
    }
    throw new Error(`ImageKit cleanup should not run without a parsed delete representation: ${url}`);
  };
  const malformedDelete = await dbWrite({
    httpMethod: "POST",
    headers: { authorization: `Bearer ${token}` },
    body: JSON.stringify({ table: "photos", op: "delete", filterValue: "photo-malformed" })
  });
  assert.equal(malformedDelete.statusCode, 200);
  assert.deepEqual(JSON.parse(malformedDelete.body), { database: "completed", imageCleanup: "unknown" });

  globalThis.fetch = async (url, init) => {
    if (String(url).startsWith(`${testEnv.SUPABASE_URL}/rest/v1/photos`)) {
      return new Response(JSON.stringify([{ cloudinary_id: "/portfolio/photo-timeout.jpg" }]), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }
    if (String(url).includes("/v1/files?")) {
      return new Promise((_, reject) => {
        init.signal.addEventListener("abort", () => {
          const error = new Error("aborted");
          error.name = "AbortError";
          reject(error);
        }, { once: true });
      });
    }
    throw new Error(`Unexpected timeout-test URL: ${url}`);
  };
  const cleanupStarted = Date.now();
  const cleanupTimedOut = await dbWrite({
    httpMethod: "POST",
    headers: { authorization: `Bearer ${token}` },
    body: JSON.stringify({ table: "photos", op: "delete", filterValue: "photo-timeout" })
  });
  const cleanupElapsed = Date.now() - cleanupStarted;
  assert.equal(cleanupTimedOut.statusCode, 200);
  assert.deepEqual(JSON.parse(cleanupTimedOut.body), { database: "deleted", imageCleanup: "timed_out" });
  assert.ok(cleanupElapsed >= 2000 && cleanupElapsed < 6000, `Cleanup deadline was ${cleanupElapsed} ms`);

  console.log("Netlify function smoke checks passed.");
} finally {
  globalThis.fetch = originalFetch;
  for (const [key, value] of Object.entries(previousEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}
