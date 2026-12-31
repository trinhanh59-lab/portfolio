import { access, readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = new URL("../", import.meta.url);

async function read(path) {
  return readFile(new URL(path, root), "utf8");
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const [html, app, netlifyConfig] = await Promise.all([
  read("index.html"),
  read("app.js"),
  read("netlify.toml")
]);

for (const path of [
  "app.js",
  "photo-files.js",
  "netlify/owner.js",
  "netlify/functions/db-write.js",
  "netlify/functions/imagekit-auth.js",
  "netlify/functions/verify-owner.js"
]) {
  new vm.Script(await read(path), { filename: path });
}

const htmlIdList = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
const htmlIds = new Set(htmlIdList);
const duplicateIds = htmlIdList.filter((id, index) => htmlIdList.indexOf(id) !== index);
assert(duplicateIds.length === 0, `Duplicate HTML ids: ${[...new Set(duplicateIds)].join(", ")}`);

const directIdRefs = new Set(
  [...app.matchAll(/getElementById\("([^"]+)"\)/g)].map(match => match[1])
);
const missingIds = [...directIdRefs].filter(id => !htmlIds.has(id));
assert(missingIds.length === 0, `JavaScript references missing HTML ids: ${missingIds.join(", ")}`);

const localAssets = new Set(
  [...html.matchAll(/\b(?:href|src)="([^"]+)"/g)]
    .map(match => match[1].split(/[?#]/)[0])
    .filter(path => path && !path.startsWith("/") && !/^(?:https?:|mailto:|data:)/.test(path))
);
for (const path of localAssets) {
  await access(new URL(path, root));
}

const [styles, type] = await Promise.all([read("styles.css"), read("fonts/type.css")]);
for (const [filename, checksum] of [
  ["exifr-7.1.3.js", "2bd05117781c12ddd965dee846de3b3f986b5ecb4c7f6a78f2d2ec1db7c65ae7"],
  ["heic2any-0.0.4.js", "0963cfa50e9e1e7e6af929a40a81e3e898a673f1270eafa6917dd137e4968164"]
]) {
  const bytes = await readFile(new URL("vendor/" + filename, root));
  assert(createHash("sha256").update(bytes).digest("hex") === checksum, "Unexpected photo tool version: " + filename);
  assert(!html.includes(filename), "Visitors should not preload owner libraries");
}
const fontFiles = [...type.matchAll(/url\(\.\/(.+?\.woff2)\)/g)].map(match => "fonts/" + match[1]);
assert(fontFiles.length > 0, "Self-hosted fonts are missing");
for (const path of fontFiles) await access(new URL(path, root));
for (const selector of [".hero-photo", ".detail-img-wrap img"]) {
  const rules = styles.split("\n" + selector + " {")[1]?.split("}")[0];
  assert(rules?.includes("object-fit: contain"), selector + " must show the complete photograph");
}
assert(/function renderGallery\([\s\S]*?class="photo-brick" [^>]+>\s*<img [^>]*loading="lazy"/.test(app),
  "Gallery thumbnails no longer load on demand");
assert(netlifyConfig.includes('publish = "dist"'), "Netlify must serve only the built visitor files");
assert(netlifyConfig.includes('functions = "netlify/functions"'), "Owner function directory is missing");

// The source-only check also runs on an unbuilt checkout. Release checks
// compare every published byte with the corresponding visitor asset.
if (process.argv.includes("--dist")) {
  const dist = new URL("dist/", root);
  const expected = new Set([
    "index.html", "styles.css", "app.js", "photo-files.js",
    "vendor/exifr-7.1.3.js", "vendor/heic2any-0.0.4.js", "vendor/exifr-LICENSE.txt", "vendor/heic2any-LICENSE.txt", "social-preview.png", "viewfinder.svg", "fonts/type.css",
    ...fontFiles, ...["dm-sans", "dm-mono", "cormorant", "caveat"].map(name => "fonts/" + name + "-LICENSE.txt")
  ]);
  for (const entry of await readdir(dist, { recursive: true, withFileTypes: true })) {
    if (entry.isDirectory()) continue;
    const name = relative(fileURLToPath(dist), join(entry.parentPath, entry.name)).replaceAll(sep, "/");
    assert(entry.isFile() && expected.delete(name), "Unexpected published file: " + name);
    const source = await readFile(new URL(name, root));
    assert(source.equals(await readFile(new URL(name, dist))), "Stale build asset: " + name);
  }
  assert(!expected.size, "Files missing from release: " + [...expected].join(", "));
}

// A visitor changing the archive sort must never displace a chosen cover.
const albumBuilder = app.match(/function buildAlbumGroups\([\s\S]*?\n}\n/)?.[0];
assert(albumBuilder, "Collection builder is missing");
const albums = vm.createContext({ photoTimestamp: photo => photo.orderTimestamp, fmtDisplay: String });
new vm.Script(albumBuilder, { filename: "app.js#buildAlbumGroups" }).runInContext(albums);
const older = { id: "a", series: "Example", orderTimestamp: 10, cloudinaryId: "older.jpg" };
const newer = { id: "b", series: "Example", orderTimestamp: 20, cloudinaryId: "newer.jpg" };
for (const photos of [[older, newer], [newer, older]]) {
  const first = photos[0];
  const cover = id => albums.buildAlbumGroups(photos, [{ name: "Example", coverCloudinaryId: id }])[0].cover;
  assert(cover("") === "newer.jpg" && cover("removed.jpg") === "newer.jpg", "Collection cover fallback changes on sort");
  assert(cover("older.jpg") === "older.jpg", "Owner-selected cover was displaced");
  assert(photos[0] === first, "Building collections reordered the gallery");
}

assert(app.includes('const SB_PUBLIC_COLS = "'), "Public photo column allowlist is missing");
const publicColumns = app.match(/const SB_PUBLIC_COLS = "([^"]+)"/)?.[1]?.split(",") || [];
assert(!publicColumns.includes("coordinates"), "Public photo query exposes coordinates");
assert(!publicColumns.includes("tags"), "Public photo query exposes private tags");
assert(!app.includes("SUPABASE_SERVICE_ROLE_KEY"), "Service-role variable leaked into browser code");
assert(app.includes("const IMAGEKIT_UPLOAD_TIMEOUT_MS = 120000"), "ImageKit upload timeout is missing");
assert(
  /fetchWithTimeout\(\s*IMAGEKIT_UPLOAD_URL,[\s\S]*?IMAGEKIT_UPLOAD_TIMEOUT_MS\s*\)/.test(app),
  "ImageKit upload does not use its bounded timeout"
);
assert(app.includes('data?.filePath !== "/portfolio/" + ikName'), "ImageKit must confirm the exact path");
assert(app.includes("photo.error = err.message") && app.includes("esc(draft.error)"), "Upload failures lose their actionable reason");
assert(app.includes('hash !== "#upload"') && html.includes('id="ownerBtnLabel">Upload photos'), "Missing upload entry point");
assert(html.includes('id="uploadInput"') && html.includes("multiple hidden"), "Upload selection must allow batches");
assert(netlifyConfig.includes('from = "/api/*"'), "Netlify API redirect is missing");
assert(netlifyConfig.includes("X-Content-Type-Options"), "Baseline security headers are missing");
assert(app.includes('location: "Houston, Texas"'), "Public location is not based in Houston");
assert(app.includes('label:    SITE.location'), "Live location label is not based in Houston");
assert(app.includes("lat:      29.7604"), "Houston weather latitude is missing");
assert(app.includes("lon:      -95.3698"), "Houston weather longitude is missing");
assert(app.includes('timezone: "America/Chicago"'), "Houston timezone is missing");
assert(html.includes('id="heroNowPlace">Houston, Texas'), "Base location is missing without JavaScript");
assert(html.includes('id="footerSecretTrigger">© 2026 Anh Trinh'), "Photograph credit is missing");
for (const target of html.matchAll(/\baria-(?:controls|labelledby|describedby)="([^"]+)"/g)) {
  for (const id of target[1].split(/\s+/)) assert(htmlIds.has(id), "Missing accessible reference: " + id);
}

assert(app.includes('window.addEventListener("popstate"'), "Back/Forward route restoration is missing");
assert(app.includes('portfolioPhotoEntry'), "Photo history entries are not distinguished from direct links");
assert(
  /function navDetail\([\s\S]*?mode: "replace"[\s\S]*?renderDetail\(next\)/.test(app),
  "Previous/Next photo navigation would add history spam"
);
assert(
  /function buildInquiryLink\([\s\S]*?buildPortfolioUrl\(\{ photo: photo\.id \}, \{ share: true \}\)/.test(app),
  "Photo inquiry email is missing its permalink"
);
assert(html.includes('id="siteNotice" role="status" aria-live="polite"'), "Public share/fallback status is missing");
assert(html.includes('id="detailShareActions"'), "Photo share controls have no render target");

const buildPortfolioUrlSource = app.match(
  /function buildPortfolioUrl\([\s\S]*?\n}\n\n(?=function commitPortfolioUrl)/
)?.[0];
assert(buildPortfolioUrlSource, "Portfolio URL builder is missing");
const routeContext = vm.createContext({
  URL,
  SITE: { siteUrl: "https://anhphotography.netlify.app" },
  window: {
    location: {
      href: "http://127.0.0.1:4173/?utm_source=check&photo=old#owner",
      origin: "http://127.0.0.1:4173",
      pathname: "/"
    }
  }
});
new vm.Script(buildPortfolioUrlSource, { filename: "app.js#buildPortfolioUrl" }).runInContext(routeContext);
const navigationUrl = String(routeContext.buildPortfolioUrl({ collection: "The Bay Area" }));
assert(navigationUrl === "http://127.0.0.1:4173/?utm_source=check&collection=The+Bay+Area", "Navigation URL does not preserve unrelated parameters cleanly");
const sharedPhotoUrl = String(routeContext.buildPortfolioUrl({ photo: "photo-123" }, { share: true }));
assert(sharedPhotoUrl === "https://anhphotography.netlify.app/?photo=photo-123", "Shared photo URL is not clean and production-stable");

const resolvePortfolioUrlStateSource = app.match(
  /function resolvePortfolioUrlState\([\s\S]*?\n}\n\n(?=function activePortfolioRoute)/
)?.[0];
assert(resolvePortfolioUrlStateSource, "Portfolio route resolver is missing");
const resolveContext = vm.createContext({
  state: {
    albumGroups: [{ name: "Japan" }, { name: "Vietnam" }],
    photos: [
      { id: "japan-photo", series: "Japan", starred: true },
      { id: "unfeatured-photo", series: "Japan", starred: false }
    ]
  },
  readPortfolioUrl: () => ({ collection: "", photo: "", view: "" })
});
new vm.Script(resolvePortfolioUrlStateSource, { filename: "app.js#resolvePortfolioUrlState" }).runInContext(resolveContext);
const staleCollection = resolveContext.resolvePortfolioUrlState({ collection: "Vietnam", photo: "japan-photo", view: "" });
assert(staleCollection.route.collection === "" && staleCollection.route.photo === "japan-photo", "A valid photo does not override stale collection context");
const missingPhoto = resolveContext.resolvePortfolioUrlState({ collection: "Japan", photo: "missing", view: "" });
assert(missingPhoto.route.collection === "Japan" && missingPhoto.invalidPhoto, "An invalid photo does not retain its valid collection fallback");
const foldedCollection = resolveContext.resolvePortfolioUrlState({ collection: "japan", photo: "", view: "" });
assert(foldedCollection.route.collection === "Japan" && foldedCollection.needsNormalization, "Collection casing is not normalized safely");
const bothMissing = resolveContext.resolvePortfolioUrlState({ collection: "missing", photo: "missing", view: "" });
assert(bothMissing.activeAlbum === "all" && !bothMissing.route.collection && !bothMissing.route.photo, "Fully invalid routes do not fall back to all work");
const staleFeatured = resolveContext.resolvePortfolioUrlState({ collection: "", photo: "unfeatured-photo", view: "featured" });
assert(staleFeatured.featuredMismatch && !staleFeatured.route.view && staleFeatured.route.photo === "unfeatured-photo", "An unfeatured photo does not escape stale Featured context");

const applyPortfolioUrlStateSource = app.match(
  /function applyPortfolioUrlState\([\s\S]*?\n}\n\n(?=function hasBlockingOverlay)/
)?.[0];
assert(applyPortfolioUrlStateSource, "Portfolio route application is missing");
let routeRenderCount = 0;
const applyContext = vm.createContext({
  portfolioRouteReady: true,
  state: { activeAlbum: "Japan", activeId: "photo-1", searchQ: "quiet" },
  resolvePortfolioUrlState: () => ({
    route: { collection: "Japan", photo: "", view: "" },
    activeAlbum: "Japan",
    activeId: null,
    invalidCollection: false,
    invalidPhoto: false,
    mismatch: false,
    needsNormalization: false
  }),
  document: { getElementById: () => ({ value: "quiet" }) },
  renderFilters: () => { routeRenderCount += 1; },
  renderProjectIntro: () => { routeRenderCount += 1; },
  renderGallery: () => { routeRenderCount += 1; },
  syncDetailOverlayFromState: () => {},
  updateViewMeta: () => {},
  showSiteNotice: () => {},
  commitPortfolioUrl: () => {},
  requestAnimationFrame: () => {}
});
new vm.Script(applyPortfolioUrlStateSource, { filename: "app.js#applyPortfolioUrlState" }).runInContext(applyContext);
applyContext.applyPortfolioUrlState({ source: "popstate" });
assert(applyContext.state.searchQ === "quiet" && routeRenderCount === 0, "Closing a same-view photo loses the active search or focus target");

// Check real filtering and viewer behavior, using only local fixture rows.
function applicationFunctions(names) {
  return names.map(name => {
    const pattern = new RegExp(`^(?:async )?function ${name}\\([\\s\\S]*?\\n}\\n`, "m");
    const source = app.match(pattern)?.[0];
    assert(source, `Missing application function ${name}`);
    return source;
  }).join("\n");
}
const filters = vm.createContext({
  state: {
    activeAlbum: "Vietnam",
    searchQ: "da nang",
    photos: [
      { id: "dock", series: "Vietnam", location: "Da Nang" },
      { id: "walk", series: "Vietnam", title: "Hoi An" },
      { id: "tower", series: "Japan", title: "Tokyo Tower" }
    ]
  }
});
const filterFunctions = ["str", "titleize", "publicLocation", "containsCoordinates", "cleanPhotoText", "buildExifLocation",
  "searchTerm", "filtered", "viewerScope", "parseCoordinates", "isArchiveFilter"];
const coordinatesPattern = app.match(/^const COORD_ONLY = .*$/m)?.[0];
assert(coordinatesPattern, "Coordinate filter missing");
new vm.Script(coordinatesPattern + "\n" + applicationFunctions(filterFunctions)).runInContext(filters);
assert(filters.searchTerm(" Đà Nẵng ") === "da nang", "Location search lost its accent handling");
assert(filters.titleize("Chiều-ở-Đà-Nẵng.jpg") === "Chiều ở Đà Nẵng", "Vietnamese photo title changed case");
assert(filters.titleize("münchen.jpg") === "München", "Filename accents changed case");
assert(filters.isArchiveFilter("all") && filters.isArchiveFilter("starred") && !filters.isArchiveFilter("Vietnam"),
  "Archive filter names could collide with collections");
assert(filters.publicLocation("12.345, -67.890") === "", "GPS pair is displayed as a place");
assert(filters.publicLocation("Lookout, 12.5, -45.75, Vietnam") === "", "GPS embedded in a place label");
assert(filters.buildExifLocation({ Location: "12.5, -45.75", City: "Test City", Country: "Test Region" }) === "Test City, Test Region", "Location lost a city or published GPS");
assert(filters.publicLocation("Pier 14, San Francisco") === "Pier 14, San Francisco", "Valid place was rejected");
assert(!filters.parseCoordinates("100, 200") && !filters.parseCoordinates("invalid"), "Invalid coordinates accepted");
assert(filters.filtered(filters.viewerScope("dock")).length === 1, "Matching photo lost the search");
assert(filters.filtered(filters.viewerScope("walk")).length === 2, "Nonmatching photo lost its collection");
assert(filters.filtered(filters.viewerScope("tower")).length === 3, "Featured photo is stuck in another collection");
assert(filters.filtered().length === 1 && filters.state.searchQ === "da nang", "Viewer changed the background gallery");

// Synthetic container tests exercise the file pipeline without accessing
// anyone's photographs. Browser interaction tests use actual image decoders.
const uploads = vm.createContext({ File, Blob, Uint8Array, DataView, setTimeout, clearTimeout });
new vm.Script(await read("photo-files.js"), { filename: "photo-files.js" }).runInContext(uploads);
async function expectFailure(promise, pattern) {
  try {
    await promise;
  } catch (error) {
    assert(pattern.test(error.message), "Unexpected error: " + error.message);
    return;
  }
  throw new Error("Expected a rejected operation.");
}

// Public reads must handle the same per-request cap as the owner view. In
// PostgREST the exact count is typically only present on the first response.
const visitor = vm.createContext({
  SB_TABLE: "photos", SB_ALBUMS_TABLE: "albums", SB_HDR: {}, SB_PAGE_SIZE: 1000,
  SB_PUBLIC_COLS: publicColumns.join(","), SB_ALBUMS_PUBLIC_COLS: "name",
  SUPABASE_URL: "https://local.invalid"
});
new vm.Script(applicationFunctions(["sbReadAll", "sbGetAll", "sbAlbumsGetAll", "fromRow", "fromAlbumRow"])).runInContext(visitor);
for (const [readRows, key, order] of [
  [visitor.sbGetAll, "id", "order_timestamp.desc,id.asc"],
  [visitor.sbAlbumsGetAll, "name", "sort_order.asc,name.asc"]
]) {
  const entries = Array.from({ length: 30 }, (_, i) => ({ [key]: "item-" + i }));
  const starts = [];
  visitor.fetchWithTimeout = async (url, { headers }) => {
    const start = Number(headers.Range.split("-")[0]);
    starts.push(start);
    assert(starts.length <= 5, "Visitor paging did not terminate");
    assert(new URL(url).searchParams.get("order") === order, "Visitor order must break ties consistently");
    assert(start || headers.Prefer === "count=exact", "Missing initial visitor row count");
    const page = entries.slice(start, start + 7);
    const range = start + "-" + (start + page.length - 1) + "/" + (start ? "*" : entries.length);
    return Response.json(page, { status: 206, headers: { "Content-Range": range } });
  };
  const data = await readRows();
  assert(starts.join(",") === "0,7,14,21,28" && data.length === entries.length &&
    data.every((item, i) => item[key] === entries[i][key]), "Public archive is incomplete");
  visitor.fetchWithTimeout = async () => Response.json([], { headers: { "Content-Range": "*/0" } });
  assert(!(await readRows()).length, "Empty archive was rejected");
  let attempts = 0;
  visitor.fetchWithTimeout = async () => {
    assert(++attempts <= 2, "Stopped making progress on a repeated page");
    return Response.json(entries.slice(0, 1), { headers: { "Content-Range": "0-0/2" } });
  };
  await expectFailure(readRows(), /repeated|incomplete/);
  attempts = 0;
  visitor.fetchWithTimeout = async () => {
    assert(++attempts <= 1, "Did not stop after an empty page");
    return Response.json([], { headers: { "Content-Range": "*/2" } });
  };
  await expectFailure(readRows(), /incomplete/);
}
const clean = Buffer.from([255,216,255,218,0,2,13,255,0,255,209,11,255,217]);
const privateSegment = Buffer.from([255,225,0,5,71,80,83]);
const withExif = Buffer.concat([clean.subarray(0,2), privateSegment, clean.subarray(2)]);
const webp = Buffer.from("RIFF\x0c\x00\x00\x00WEBPVP8 \x00\x00\x00\x00","binary");
const jpeg = new File([withExif], "source.unknown");
assert(await uploads.imageFormat(jpeg) === "jpeg", "Wrong JPEG format");
assert(await uploads.imageFormat(new Blob([webp])) === "webp", "Wrong WebP format");
assert(await uploads.imageFormat(new Blob(["\x00\x00\x00\x18ftypheic"])) === "heif", "Wrong HEIC format");
assert(uploads.cleanJpeg(withExif, 6) === null, "Rotated image needs oriented pixels");
assert(uploads.cleanJpeg(withExif, undefined) === null, "Missing reader must use a safe path");
const stripped = uploads.cleanJpeg(withExif, 1);
assert(clean.equals(Buffer.from(await stripped.arrayBuffer())), "GPS retained or image data changed");
assert(uploads.inspectWebp(webp).clean, "Clean WebP unexpectedly transformed");
for (const file of [clean.subarray(0,3), withExif.subarray(0,-2), withExif.subarray(0,-6)]) {
  await expectFailure(uploads.prepareFile(new File([file], "file.jpg"), "jpeg", 6), /incomplete|damaged/);
}
await expectFailure(uploads.prepareFile(new File([webp.subarray(0,-2)], "file.webp"), "webp"), /incomplete|damaged/);
await expectFailure(uploads.imageFormat(new File(["unsupported"], "example.jpg", { type: "image/jpeg" })), /JPEG/);
uploads.decodePhoto = async () => { throw new Error("decode failed"); };
await expectFailure(uploads.prepareFile(jpeg, "jpeg", 1), /decode failed/);
let released = 0;
uploads.decodePhoto = async () => ({ close: () => { released++; } });
for (const [bytes, format, extension] of [[clean,"jpeg","jpg"],[webp,"webp","webp"]]) {
  const prepared = await uploads.prepareFile(new File([bytes], "private-name.jpg"), format);
  assert(prepared.name === `photo.${extension}` && prepared.type === `image/${format}`, "Wrong output name or type");
  assert(bytes.equals(Buffer.from(await prepared.arrayBuffer())), "Clean file was changed");
}
uploads.encodePhoto = async () => ({ size: 20 * 1024 * 1024 + 1 });
await expectFailure(uploads.prepareFile(jpeg, "jpeg", 6), /20 MB/);
assert(released === 3, "Decoded bitmap leaked");
const metadataReader = applicationFunctions(["extractMeta"]);
assert(!/\b(?:fetch|reverseGeocode)\(/.test(metadataReader), "Metadata extraction must stay local");
assert(app.includes("value.toFixed(2)") && html.includes('id="reviewWarning"'),
  "The voluntary place lookup or upload warning has changed");
assert(!app.includes("ensureAlbumExists"), "Saving photos must not overwrite collection covers");
const publish = vm.createContext({
  dbWrite: async payload => {
    assert(payload.op === "publish" && payload.table === "photos", "Missing published record check");
    return publish.result;
  }
});
new vm.Script(applicationFunctions(["toRow","sbUpsert"])).runInContext(publish);
const photo = { id: "proof", cloudinaryId: "/portfolio/proof.jpg" };
for (const invalid of [{}, { saved: false }, { saved: true, id: "proof", cloudinary_id: "/portfolio/wrong.jpg" }]) {
  publish.result = invalid;
  await expectFailure(publish.sbUpsert(photo, true), /confirm/);
}
publish.result = { saved: true, id: photo.id, cloudinary_id: photo.cloudinaryId };
await publish.sbUpsert(photo, true);

console.log(`Validated ${htmlIds.size} HTML ids, ${directIdRefs.size} JavaScript references, and ${localAssets.size} local assets.`);
