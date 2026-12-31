const SITE = {
  name: "Anh Trinh",
  pageTitle: "Anh Trinh | Photography",
  metaDescription: "Street and travel photographs by Anh Trinh: Vietnam, Japan, New York, Houston, and the San Francisco Bay Area.",
  // Lead with Shinjuku while it remains featured. Unstarring it returns
  // the opening selection to the newest featured photograph.
  openingPhotoId: "b80643a9-bebc-4242-94c2-86278988be6a",
  // The closing photograph is from Anh's home city. If it is withdrawn,
  // let the text stand on its own instead of substituting another location.
  aboutPhotoId: "7ef40913-287a-4fc7-b044-a150333062f5",
  location: "Houston, Texas",
  email: "Trinhanh59@gmail.com",
  siteUrl: "https://anhphotography.netlify.app"
};

// Local time and weather in About. Open-Meteo doesn't require an API key.
// To re-base the site, change lat/lon/timezone/label. unit: "fahrenheit" or "celsius".
const PLACE = {
  label:    SITE.location,
  lat:      29.7604,
  lon:      -95.3698,
  timezone: "America/Chicago",
  unit:     "fahrenheit"
};

// The public catalogue has titles but no alt-text or dimensions columns.
// Match the photographs by permanent ID, independent of titles, filters and order.
const PHOTO_NOTES = {
  "9b4ffa7c-8f90-4f66-bc72-5d603467bb06": [3/4, "A motorcycle stands beside fishing boats flying red flags across from the city skyline."],
  "87d9e843-92b0-4f5f-b734-2c9183355704": [3/4, "Crowds walk beneath rows of glowing red lanterns at night."],
  "2990d432-b33d-4116-9cb7-45f48ee2a637": [3/2, "Warm light spills from an upstairs room lined with plants and red lanterns."],
  "ae33dd02-16e4-4735-ada0-61055cf7e78e": [3/2, "A person stands in a narrow blue boat alongside a larger wooden vessel."],
  "091b458a-0b49-4bd8-9349-19b8a2e69b49": [3/4, "Bare branches frame the rooftops of Kyoto, with a white tower and mountains in the distance."],
  "b3a577a9-9bb5-41a0-8bff-5b89ba380f96": [2/3, "A narrow lane descends beside a long wooden wall towards a pagoda."],
  "2e6503a4-71c6-4008-b6e7-1e75890d0192": [4/3, "A wooden pavilion and autumn trees reflect in a pond."],
  "7777aff0-944b-49ae-a7ec-70934a997dbd": [3/4, "A white car passes illuminated storefronts on a city street at night."],
  "c9e0a5a0-dd3c-4863-b45e-63fa577a921b": [2/3, "Red steel latticework rises into a deep blue sky beneath a canopy of leaves."],
  "5c1eebd1-3699-4b05-a4b6-5a72bd5034db": [2/3, "A sunlit red pagoda stands above the dark curved roofs of the temple."],
  "b80643a9-bebc-4242-94c2-86278988be6a": [3/2, "An almost empty avenue runs between tall buildings, with white arrows painted on the sunlit road."],
  "e9667465-fc88-4f68-96eb-ec74ce514b34": [2/3, "Rail tracks divide two crowded platforms under a gold-lit vaulted ceiling."],
  "d460a38f-2de6-4b0f-b76f-b8d773b8a692": [2/3, "The Golden Gate Bridge crosses blue water beyond a hillside of shrubs."],
  "732172bd-d302-43db-95cb-cbe6010f5189": [3/4, "People look out over the city from a hillside path beside a low white wall."],
  "3f27ac23-e65c-4cd8-a0bb-76e29c5da1a3": [3/4, "A statue on a stone pedestal lines up with the gold-trimmed dome of City Hall."],
  "1890d69c-a0ed-474d-b49b-84ec711f52d6": [3/4, "A steep street slopes past trees, buildings and parked motorcycles towards distant mountains."],
  "14730b49-953f-48c4-a25e-d06ac1f1c1cb": [4/3, "A red-roofed building crowns a green hill against hazy blue mountains."],
  "67c9ea39-d420-4717-890c-d67112ae45bc": [4/3, "Trees and rooftops frame layers of mountain ridges beneath bright clouds."],
  "6dbe8ddd-741a-4174-8eb1-010803925e0c": [4/3, "Two red flags flank the clock on the façade of Bến Thành Market."],
  "6d9a2ed8-c9c9-4bae-9b2a-4349e90925e8": [3/4, "The Brooklyn Bridge crosses the foreground beneath One World Trade Center."],
  "fd95c485-ac4a-42ee-8c1e-8fdc4fe96e4d": [3/4, "An aerial view of Manhattan’s street grid, waterways and bridges through blue haze."],
  "7ef40913-287a-4fc7-b044-a150333062f5": [3/4, "A dark tower catches a strip of sunlight under pink and orange clouds over Houston."],
  "76499c3d-4efa-4bec-ace4-f2e245fc5d0b": [3/2, "City lights trace the shore beneath an aircraft wing, with a brightly lit vessel on the water."]
};

function photoDescription(photo) {
  return PHOTO_NOTES[photo.id]?.[1] || photo.description || photo.title || "Untitled photograph";
}

// Owner auth and all writes go through Netlify functions (/api/*).
// No passwords or private keys live in this file. See netlify/functions/.
const API_BASE = "/api";

const IMAGEKIT_ID          = "sphopalr1";
const IMAGEKIT_UPLOAD_URL  = "https://upload.imagekit.io/api/v1/files/upload";
const IMAGEKIT_BASE_URL    = `https://ik.imagekit.io/${IMAGEKIT_ID}`;

const SUPABASE_URL    = "https://beanpxolozlggbwdoqjl.supabase.co";
const SUPABASE_KEY    = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJlYW5weG9sb3psZ2did2RvcWpsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ3Mjk5ODgsImV4cCI6MjA5MDMwNTk4OH0.isvxqR-lIk8nchcGdBBXq9OQ2COIyr4AnDO6hOxzLHc";
const SB_TABLE        = "photos";
const SB_ALBUMS_TABLE = "albums";
const SB_HDR          = {
  "Content-Type": "application/json",
  "apikey": SUPABASE_KEY,
  "Authorization": `Bearer ${SUPABASE_KEY}`
};

const DATA_FETCH_TIMEOUT_MS = 12000;
const API_FETCH_TIMEOUT_MS = 25000;
const IMAGEKIT_UPLOAD_TIMEOUT_MS = 120000;
const SB_PAGE_SIZE = 1000;
const PORTFOLIO_HISTORY_KEY = "portfolioRoute";

function getSessionValue(key) {
  try {
    return sessionStorage.getItem(key) || "";
  } catch (_) {
    return "";
  }
}

function setSessionValue(key, value) {
  try {
    sessionStorage.setItem(key, value);
  } catch (_) {
    // Owner mode still works for this page load when storage is blocked.
  }
}

function removeSessionValue(key) {
  try {
    sessionStorage.removeItem(key);
  } catch (_) {
    // Nothing else to clear when storage is unavailable.
  }
}

function storedOwnerToken() {
  const token = getSessionValue("ownerToken");
  if (!token.includes(".")) return "";
  const expiry = Number(token.split(".")[0]);
  if (!Number.isFinite(expiry) || expiry < Date.now()) {
    removeSessionValue("ownerToken");
    return "";
  }
  return token;
}

const state = {
  ownerToken:      storedOwnerToken(),
  get ownerMode() { return Boolean(this.ownerToken); },
  photos:          [],
  albums:          [],
  albumGroups:     [],
  activeAlbum:     "all",
  searchQ:         "",
  sortOrder:       "newest",
  activeId:        null,
  heroPhotoId:     null,
  viewerScope:     null,
  reviewMode:      "create",
  reviewQueue:     [],
  reviewSkipped:   [],
  pendingDeleteId: null,
  editingAlbum:    null,
  uploading:       false,
  loadFailed:      false,
  secretTapCount:  0,
  secretTapTimer:  null
};

let loginAttempt = 0;
let resumeDrafts = null;
let preparation = null;
let refreshGeneration = 0;
let portfolioRouteReady = false;
let initialPortfolioRouteApplied = false;
let siteNoticeTimer = null;
let detailRenderKey = "";

const OVERLAYS = ["loginOverlay", "reviewOverlay", "detailOverlay", "confirmOverlay", "albumOverlay", "prepareOverlay"];
const overlayReturnFocus = new Map();
const RAW_EXTENSIONS  = /\.(raf|cr2|cr3|nef|nrw|arw|srw|srf|orf|rw2|pef|dng|3fr|mef|mrw|rwl|x3f|iiq)$/i;

document.addEventListener("DOMContentLoaded", async () => {
  applySiteContent();
  initSectionNavigation();
  initRightNow();
  bindEvents();
  initPortfolioHistory();
  // A saved session only unlocks the uploader after a successful owner read.
  const hadSession = state.ownerMode;
  if (!hadSession) syncOwnerUI();
  const uploadRequested = handleOwnerHash();
  await refresh();
  if (hadSession) {
    syncOwnerUI();
    if (uploadRequested && state.ownerMode) goToUpload();
    else if (uploadRequested) openOwnerAccess();
  }
});

function applySiteContent() {
  document.title = SITE.pageTitle;
  setText("navBrand", SITE.name);
  setText("footerSecretTrigger", `© ${new Date().getFullYear()} ${SITE.name}`);
  setAttr("contactEmailLink", "href", `mailto:${SITE.email}`);
  setText("contactEmailLink", SITE.email);

  setAttr("metaDescription", "content", SITE.metaDescription);
  setAttr("ogTitle", "content", SITE.pageTitle);
  setAttr("ogDescription", "content", SITE.metaDescription);
  setAttr("twitterTitle", "content", SITE.pageTitle);
  setAttr("twitterDescription", "content", SITE.metaDescription);
  updateSocialImage(defaultSocialImageUrl());
  updateCanonicalMeta();
}

function defaultSocialImageUrl() {
  return new URL("/social-preview.png", SITE.siteUrl).href;
}

function updateCanonicalMeta() {
  const canonical = buildPortfolioUrl({}, { share: true }).href;
  setAttr("canonicalLink", "href", canonical);
  setAttr("ogUrl", "content", canonical);
}

function updateSocialImage(src, alt = "Street and travel photography by Anh Trinh") {
  setAttr("ogImage", "content", src || "");
  setAttr("twitterImage", "content", src || "");
  setAttr("ogImageAlt", "content", alt);
  setAttr("twitterImageAlt", "content", alt);
}

function initPortfolioHistory() {
  if (history.state?.[PORTFOLIO_HISTORY_KEY]) return;
  history.replaceState({
    ...(history.state || {}),
    [PORTFOLIO_HISTORY_KEY]: true,
    portfolioPhotoEntry: false
  }, "", window.location.href);
}

function readPortfolioUrl() {
  const params = new URLSearchParams(window.location.search);
  return {
    collection: str(params.get("collection")),
    photo: str(params.get("photo")),
    view: str(params.get("view"))
  };
}

function resolvePortfolioUrlState(requested = readPortfolioUrl()) {
  const exactGroup = state.albumGroups.find(group => group.name === requested.collection);
  const foldedCollection = requested.collection.toLocaleLowerCase();
  const group = exactGroup || state.albumGroups.find(item => item.name.toLocaleLowerCase() === foldedCollection);
  const photo = state.photos.find(item => item.id === requested.photo);
  let collection = group?.name || "";
  let view = requested.view === "featured" ? "featured" : "";
  let collectionMismatch = false;
  let featuredMismatch = false;

  if (collection) view = "";
  if (photo && collection && photo.series !== collection) {
    collection = "";
    collectionMismatch = true;
  }
  if (photo && view === "featured" && !photo.starred) {
    view = "";
    featuredMismatch = true;
  }

  const mismatch = collectionMismatch || featuredMismatch;

  const route = { collection, photo: photo?.id || "", view };
  const invalidCollection = Boolean(requested.collection && !group);
  const invalidPhoto = Boolean(requested.photo && !photo);
  const invalidView = Boolean(requested.view && requested.view !== "featured");
  const needsNormalization = invalidCollection
    || invalidPhoto
    || invalidView
    || mismatch
    || requested.collection !== route.collection
    || requested.photo !== route.photo
    || requested.view !== route.view;

  return {
    route,
    activeAlbum: collection || (view === "featured" ? "starred" : "all"),
    activeId: route.photo || null,
    invalidCollection,
    invalidPhoto,
    invalidView,
    mismatch,
    collectionMismatch,
    featuredMismatch,
    needsNormalization
  };
}

function activePortfolioRoute(photoId = state.activeId || "") {
  const album = photoId && state.viewerScope ? state.viewerScope.activeAlbum : state.activeAlbum;
  return {
    collection: album !== "all" && album !== "starred" ? album : "",
    view: album === "starred" ? "featured" : "",
    photo: photoId
  };
}

function buildPortfolioUrl(route = {}, { share = false } = {}) {
  let url;
  if (share) {
    try {
      url = new URL(SITE.siteUrl || window.location.origin);
    } catch (_) {
      url = new URL(window.location.origin);
    }
    // Local review paths must never appear in public sharing or inquiry URLs.
    url.pathname = "/";
    url.search = "";
  } else {
    url = new URL(window.location.href);
  }

  url.hash = "";
  ["collection", "photo", "view"].forEach(param => url.searchParams.delete(param));
  if (route.collection) url.searchParams.set("collection", route.collection);
  if (route.photo) url.searchParams.set("photo", route.photo);
  if (route.view === "featured") url.searchParams.set("view", "featured");
  return url;
}

function commitPortfolioUrl(route, { mode = "push", photoEntry = false } = {}) {
  const target = buildPortfolioUrl(route);
  const nextPath = target.pathname + target.search;
  const currentPath = window.location.pathname + window.location.search;
  const nextState = {
    ...(history.state || {}),
    [PORTFOLIO_HISTORY_KEY]: true,
    portfolioPhotoEntry: Boolean(route.photo && photoEntry)
  };

  if (nextPath === currentPath) {
    if (mode === "replace" && (
      !history.state?.[PORTFOLIO_HISTORY_KEY]
      || Boolean(history.state?.portfolioPhotoEntry) !== nextState.portfolioPhotoEntry
    )) {
      history.replaceState(nextState, "", nextPath);
    }
    updateViewMeta();
    return false;
  }

  const method = mode === "replace" ? "replaceState" : "pushState";
  history[method](nextState, "", nextPath);
  updateViewMeta();
  return true;
}

function applyPortfolioUrlState({ render = true, announce = true, source = "refresh" } = {}) {
  if (!portfolioRouteReady) return false;

  const resolved = resolvePortfolioUrlState();
  // Forward can reopen a photograph outside the current search or collection.
  const fromGallery = resolved.activeId && history.state?.portfolioPhotoEntry &&
    (source === "popstate" || initialPortfolioRouteApplied);
  const sameView = fromGallery || state.activeAlbum === resolved.activeAlbum;
  const preserveSearch = sameView
    && Boolean(state.searchQ)
    && (source === "popstate" || (source === "refresh" && initialPortfolioRouteApplied));
  const viewChanged = !sameView || (!preserveSearch && Boolean(state.searchQ));
  if (!fromGallery) state.activeAlbum = resolved.activeAlbum;
  state.activeId = resolved.activeId;
  if (!preserveSearch) {
    state.searchQ = "";
    const search = document.getElementById("searchInput");
    if (search) search.value = "";
  }

  state.viewerScope = resolved.activeId ? viewerScope(resolved.activeId, resolved.activeAlbum) : null;

  if (resolved.needsNormalization) {
    commitPortfolioUrl(resolved.route, {
      mode: "replace",
      photoEntry: Boolean(resolved.route.photo && history.state?.portfolioPhotoEntry)
    });
  }

  if (render && viewChanged) {
    renderFilters();
    renderProjectIntro();
    renderGallery();
  }
  syncDetailOverlayFromState();
  updateViewMeta();

  if (announce && (resolved.invalidPhoto || resolved.invalidCollection || resolved.mismatch)) {
    if (resolved.invalidPhoto && resolved.route.collection) {
      showSiteNotice("That photograph is no longer available. Showing the collection.");
    } else if (resolved.invalidPhoto) {
      showSiteNotice("That photograph is no longer available. Showing the gallery.");
    } else if (resolved.invalidCollection && resolved.route.photo) {
      showSiteNotice("That collection is no longer available. Showing the photograph.");
    } else if (resolved.featuredMismatch) {
      showSiteNotice("This photograph is no longer featured. Showing the photograph.");
    } else if (resolved.collectionMismatch) {
      showSiteNotice("This photograph moved to another collection. Showing the photograph.");
    } else {
      showSiteNotice("That collection is no longer available. Showing all work.");
    }
  }
  return true;
}

function hasBlockingOverlay() {
  return ["loginOverlay", "reviewOverlay", "confirmOverlay", "albumOverlay", "prepareOverlay"]
    .some(id => document.getElementById(id)?.classList.contains("open"));
}

function syncDetailOverlayFromState() {
  const overlay = document.getElementById("detailOverlay");
  const photo = state.activeId && state.photos.find(item => item.id === state.activeId);
  if (!photo) {
    state.activeId = null;
    if (overlay?.classList.contains("open")) closeOverlay("detailOverlay");
    return;
  }
  if (hasBlockingOverlay()) return;
  const nextRenderKey = buildDetailRenderKey(photo);
  if (overlay?.classList.contains("open") && detailRenderKey === nextRenderKey) return;
  renderDetail(photo);
  if (!overlay?.classList.contains("open")) openOverlay("detailOverlay");
}

function buildDetailRenderKey(photo) {
  return JSON.stringify({
    ownerMode: state.ownerMode,
    activeAlbum: state.activeAlbum,
    searchQ: state.searchQ,
    sortOrder: state.sortOrder,
    photo,
    photoOrder: filtered(state.viewerScope || state).map(item => item.id)
  });
}

function closeDetailFromUser() {
  const closingId = state.activeId || readPortfolioUrl().photo;
  if (closingId && history.state?.[PORTFOLIO_HISTORY_KEY] && history.state?.portfolioPhotoEntry) {
    // Let popstate close the viewer, just as it does for the browser Back button.
    history.back();
    return;
  }

  state.activeId = null;
  closeOverlay("detailOverlay");
  if (!closingId) return;
  commitPortfolioUrl(activePortfolioRoute(""), { mode: "replace", photoEntry: false });
  // A direct link has no originating thumbnail to return focus to.
  const match = Array.from(document.querySelectorAll(".photo-brick")).find(el => el.dataset.photoId === closingId);
  if (match) {
    match.focus({ preventScroll: true });
    match.scrollIntoView({ block: "center", behavior: "instant" });
  }
}

function closeDetailProgrammatically() {
  state.activeId = null;
  closeOverlay("detailOverlay");
  if (readPortfolioUrl().photo) {
    commitPortfolioUrl(activePortfolioRoute(""), { mode: "replace", photoEntry: false });
  } else {
    updateViewMeta();
  }
}

function updateViewMeta() {
  const photo = state.activeId && state.photos.find(item => item.id === state.activeId);
  const group = state.activeAlbum !== "all" && state.activeAlbum !== "starred"
    ? state.albumGroups.find(item => item.name === state.activeAlbum)
    : null;
  let title = SITE.pageTitle;
  let description = SITE.metaDescription;
  let previewPhoto;
  let canonicalRoute = {};

  if (photo) {
    title = `${photo.title || "Untitled"} | ${SITE.name} Photography`;
    description = photo.description || compact(uniq([photo.series, publicLocation(photo.location)])) || SITE.metaDescription;
    previewPhoto = photo;
    canonicalRoute = { photo: photo.id };
  } else if (group) {
    title = `${group.name} | ${SITE.name} Photography`;
    description = group.description || `${group.count} photograph${group.count === 1 ? "" : "s"} from the ${group.name} collection.`;
    previewPhoto = state.photos.find(item => item.cloudinaryId && item.cloudinaryId === group.cover);
    canonicalRoute = { collection: group.name };
  } else if (state.activeAlbum === "starred") {
    title = `Featured | ${SITE.name} Photography`;
    description = `Street and travel photographs selected by ${SITE.name}.`;
    previewPhoto = state.photos.find(item => item.starred && item.cloudinaryId);
    canonicalRoute = { view: "featured" };
  } else {
    previewPhoto = state.photos.find(item => item.id === state.heroPhotoId);
  }

  const canonical = buildPortfolioUrl(canonicalRoute, { share: true }).href;
  document.title = title;
  setAttr("metaDescription", "content", description);
  setAttr("ogTitle", "content", title);
  setAttr("ogDescription", "content", description);
  setAttr("ogUrl", "content", canonical);
  setAttr("canonicalLink", "href", canonical);
  setAttr("twitterTitle", "content", title);
  setAttr("twitterDescription", "content", description);
  if (previewPhoto?.cloudinaryId) {
    const label = compact(uniq([previewPhoto.title, publicLocation(previewPhoto.location), previewPhoto.series]));
    updateSocialImage(cloudinaryUrl(previewPhoto.cloudinaryId, "w_1200,q_80,f_auto"), label || undefined);
  } else {
    updateSocialImage(defaultSocialImageUrl());
  }
}

function showSiteNotice(message) {
  const notice = document.getElementById("siteNotice");
  if (!notice) return;
  clearTimeout(siteNoticeTimer);
  notice.textContent = "";
  requestAnimationFrame(() => {
    notice.textContent = message;
    notice.classList.add("visible");
  });
  siteNoticeTimer = setTimeout(() => {
    notice.classList.remove("visible");
    notice.textContent = "";
  }, 3200);
}

function shareDetails(kind, value) {
  if (kind === "photo") {
    const photo = state.photos.find(item => item.id === value);
    if (!photo) return null;
    const title = photo.title || "Untitled photograph";
    return {
      title: `${title} | ${SITE.name} Photography`,
      text: `View \"${title}\" by ${SITE.name}.`,
      url: buildPortfolioUrl({ photo: photo.id }, { share: true }).href
    };
  }

  if (kind === "collection") {
    const group = state.albumGroups.find(item => item.name === value);
    if (!group) return null;
    return {
      title: `${group.name} | ${SITE.name} Photography`,
      text: `View the ${group.name} photography collection by ${SITE.name}.`,
      url: buildPortfolioUrl({ collection: group.name }, { share: true }).href
    };
  }
  return null;
}

function shareActionsMarkup(kind, value, label) {
  const safeKind = escA(kind);
  const safeValue = escA(value);
  const safeLabel = escA(label);
  const nativeShare = typeof navigator.share === "function"
    ? `<button type="button" class="btn-ghost share-btn" data-action="share" data-share-kind="${safeKind}" data-share-value="${safeValue}" aria-label="Share ${safeLabel}">Share</button>`
    : "";
  return `<div class="share-actions ${kind === "photo" ? "detail-share-actions" : ""}">
    ${nativeShare}
    <button type="button" class="btn-quiet share-btn" data-action="copy-link" data-share-kind="${safeKind}" data-share-value="${safeValue}" aria-label="Copy link to ${safeLabel}">Copy link</button>
  </div>`;
}

async function copyText(value) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return;
    } catch (_) {
      // Fall back for browsers that expose the API but block permission.
    }
  }

  const active = document.activeElement;
  const input = document.createElement("textarea");
  input.value = value;
  input.setAttribute("readonly", "");
  input.style.position = "fixed";
  input.style.opacity = "0";
  document.body.appendChild(input);
  let copied = false;
  try {
    input.select();
    copied = typeof document.execCommand === "function" && document.execCommand("copy");
  } finally {
    input.remove();
    if (active?.isConnected) active.focus();
  }
  if (!copied) throw new Error("Clipboard unavailable");
}

async function handleShareAction(button) {
  const details = shareDetails(button.dataset.shareKind, button.dataset.shareValue);
  if (!details) {
    showSiteNotice("That link is no longer available.");
    return;
  }

  if (button.dataset.action === "share") {
    if (typeof navigator.share !== "function") return;
    try {
      await navigator.share(details);
    } catch (err) {
      if (err?.name !== "AbortError") showSiteNotice("Could not open sharing. Copy the link instead.");
    }
    return;
  }

  try {
    await copyText(details.url);
    showSiteNotice("Link copied.");
  } catch (_) {
    showSiteNotice("Could not copy the link.");
  }
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function setAttr(id, attr, value) {
  const el = document.getElementById(id);
  if (el) el.setAttribute(attr, value);
}

async function fetchWithTimeout(url, init = {}, timeoutMs = DATA_FETCH_TIMEOUT_MS) {
  const bufferResponse = async response => {
    const body = await response.arrayBuffer();
    return new Response(body.byteLength ? body : null, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers
    });
  };

  if (typeof AbortController !== "function") {
    let timer;
    try {
      return await Promise.race([
        fetch(url, init).then(bufferResponse),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error("Request timed out")), timeoutMs);
        })
      ]);
    } finally {
      clearTimeout(timer);
    }
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    return await bufferResponse(response);
  } finally {
    clearTimeout(timer);
  }
}

function initSectionNavigation() {
  const nav = document.getElementById("mainNav");
  const sections = ["collections", "gallery", "about", "contact"].map(id => document.getElementById(id));
  const about = document.getElementById("about");
  const links = document.querySelectorAll(".nav-links > a, .nav-dropdown-btn, .mobile-menu-panel > a");
  let queued = false;
  let current;
  function update() {
    queued = false;
    const boundary = nav.getBoundingClientRect().bottom + Math.min(140, innerHeight * 0.2);
    let section = sections.filter(el => el.getBoundingClientRect().top <= boundary).at(-1)?.id;
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
      // About and Contact can both be visible at the bottom on wide screens.
      const aboutVisible = about.getBoundingClientRect().bottom > nav.getBoundingClientRect().bottom;
      section = location.hash === "#about" && aboutVisible ? "about" : "contact";
    }
    if (section === current) return;
    current = section;
    for (const link of links) {
      if ((link.hash || "#collections") === "#" + section) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }
  const schedule = () => {
    if (!queued) requestAnimationFrame(update);
    queued = true;
  };
  for (const event of ["scroll", "resize", "hashchange"]) window.addEventListener(event, schedule, { passive: true });
  // A text-size change can switch navigation layouts without a width breakpoint.
  const toggle = document.getElementById("navToggle");
  const ownerBar = document.getElementById("ownerBar");
  const observer = new ResizeObserver(() => {
    if (!toggle.getClientRects().length && !document.getElementById("mobileMenu").hidden) setMobileMenu(false);
    document.documentElement.style.setProperty("--nav-offset", nav.offsetHeight + "px");
    document.documentElement.style.setProperty("--owner-offset", ownerBar.offsetHeight + "px");
    schedule();
  });
  observer.observe(nav);
  observer.observe(ownerBar);
  update();
}

function bindEvents() {
  document.getElementById("copyEmail").addEventListener("click", async () => {
    try {
      await copyText(SITE.email);
      showSiteNotice("Email address copied.");
    } catch {
      showSiteNotice("Select the email address to copy it.");
    }
  });
  document.getElementById("heroFigure").addEventListener("click", event => {
    if (state.heroPhotoId) openDetail(state.heroPhotoId, { opener: event.currentTarget });
  });
  document.getElementById("heroPrev").addEventListener("click", () => stepHero(-1));
  document.getElementById("heroNext").addEventListener("click", () => stepHero(1));
  document.getElementById("heroStrip").addEventListener("click", event => {
    const choice = event.target.closest("[data-feature]");
    if (choice) {
      state.heroPhotoId = choice.dataset.feature;
      stepHero(0);
    }
  });
  document.getElementById("top").addEventListener("keydown", event => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key) || event.altKey || event.metaKey || event.ctrlKey) return;
    if (document.getElementById("heroControls").hidden) return;
    event.preventDefault();
    stepHero(event.key === "ArrowRight" ? 1 : -1);
    if (event.target.closest("#heroStrip")) {
      document.querySelector('#heroStrip [aria-pressed="true"]')?.focus({ preventScroll: true });
    }
  });
  const layoutControls = document.getElementById("viewControls");
  const applyLayout = mode => {
    const layout = mode === "list" ? "list" : "grid";
    document.getElementById("galleryWrap").dataset.layout = layout;
    layoutControls.querySelectorAll("button").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.layout === layout));
    });
  };
  applyLayout(getSessionValue("galleryLayout"));
  layoutControls.addEventListener("click", event => {
    const choice = event.target.closest("button[data-layout]");
    if (!choice) return;
    applyLayout(choice.dataset.layout);
    setSessionValue("galleryLayout", choice.dataset.layout);
  });
  document.getElementById("seriesPrev").addEventListener("click", () => stepSeries(-1));
  document.getElementById("seriesNext").addEventListener("click", () => stepSeries(1));
  window.addEventListener("resize", syncSeriesControls);
  document.getElementById("mainContent").addEventListener("error", handleArchiveImageError, true);
  document.getElementById("galleryWrap").addEventListener("load", event => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || !image.naturalHeight) return;
    const frame = image.closest(".photo-brick");
    if (!frame) return;
    // Newly uploaded images have no recorded dimensions. Use their actual
    // ratio once loaded and keep that ratio when reordering this session.
    const ratio = image.naturalWidth / image.naturalHeight;
    if (Math.abs(ratio - Number(frame.style.getPropertyValue("--ratio"))) > 0.005) {
      frame.style.setProperty("--ratio", ratio);
      const photo = state.photos.find(item => item.id === frame.dataset.photoId);
      if (photo) photo.previewRatio = ratio;
    }
  }, true);
  document.getElementById("detailRetry").addEventListener("click", () => {
    const photo = state.photos.find(item => item.id === state.activeId);
    if (photo) {
      document.querySelector(".detail-close").focus();
      renderDetail(photo, { retryImage: true });
    }
  });
  const ownerBtn = document.getElementById("ownerBtn");
  if (ownerBtn) {
    ownerBtn.addEventListener("click", () => {
      if (state.ownerMode) signOut();
      else openOwnerAccess(ownerBtn);
    });
  }

  document.getElementById("loginForm").addEventListener("submit", handleLogin);
  document.getElementById("signOutBtn").addEventListener("click", signOut);

  document.getElementById("uploadInput").addEventListener("change", e => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length) processFiles(files);
  });

  for (const id of ["heroUploadBtn", "chooseUpload"]) {
    document.getElementById(id).addEventListener("click", () => {
      if (state.ownerMode && !state.uploading) document.getElementById("uploadInput").click();
    });
  }

  document.getElementById("viewUpload").addEventListener("click", e => {
    const target = e.currentTarget;
    if (state.ownerMode && !state.uploading) openDetail(target.dataset.id, { opener: target });
  });
  const reviewList = document.getElementById("reviewList");
  reviewList.addEventListener("submit", e => e.preventDefault());
  reviewList.addEventListener("click", event => {
    const button = event.target.closest("[data-lookup-place]");
    if (button) lookUpPlace(button);
    const remove = event.target.closest("[data-remove-draft]");
    const copy = event.target.closest("[data-copy-series]");
    if (remove) removeDraft(remove);
    if (copy) applyCollection(copy);
  });
  reviewList.addEventListener("input", event => {
    if (event.target.name === "series") event.target.setCustomValidity("");
    if (event.target.name === "coordinates" || event.target.name === "location") {
      const form = event.target.form;
      form.elements.location.setCustomValidity("");
      form.elements.coordinates.setCustomValidity("");
      placeLookups.get(form)?.abort();
      form.querySelector("[data-place-status]").textContent = "";
      form.querySelector(".place-lookup").hidden = !parseCoordinates(form.elements.coordinates.value);
    }
  });
  window.addEventListener("beforeunload", event => {
    if (!state.uploading && !state.reviewQueue.length && !resumeDrafts) return;
    event.preventDefault();
    event.returnValue = true;
  });
  document.getElementById("reviewCancelBtn").addEventListener("click", closeReview);
  document.getElementById("reviewSaveBtn").addEventListener("click", saveReview);

  document.getElementById("prevBtn").addEventListener("click", () => navDetail(-1));
  document.getElementById("nextBtn").addEventListener("click", () => navDetail(1));
  document.getElementById("detailExpand").addEventListener("click", () => {
    setPhotoOnly(!document.getElementById("detailInfo").hidden);
  });

  // A single horizontal swipe changes frames. Leave vertical scrolling and
  // the browser's native pinch zoom alone.
  const viewer = document.getElementById("detailImgWrap");
  let touchStart = null;
  viewer.addEventListener("touchstart", event => {
    touchStart = event.touches.length === 1 && !event.target.closest("button") ? event.touches[0] : null;
  }, { passive: true });
  viewer.addEventListener("touchcancel", () => { touchStart = null; });
  viewer.addEventListener("touchend", event => {
    const start = touchStart;
    touchStart = null;
    if (!start || event.touches.length || window.visualViewport?.scale > 1) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 2)) navDetail(dx < 0 ? 1 : -1);
  }, { passive: true });

  document.getElementById("confirmDeleteBtn").addEventListener("click", async () => {
    const id = state.pendingDeleteId;
    state.pendingDeleteId = null;
    closeOverlay("confirmOverlay");
    if (!id) return;
    try {
      const outcome = await sbDelete(id);
      if (state.activeId === id) {
        closeDetailProgrammatically();
      }
      await refresh();
      const cleanupIncomplete = outcome && !["deleted", "not_found", "not_needed"].includes(outcome.imageCleanup);
      if (outcome?.database === "not_found") {
        setStatus("Photo was already absent from the portfolio.");
      } else if (cleanupIncomplete) {
        setStatus("Deleted from the portfolio. Image storage cleanup did not finish.");
      } else {
        setStatus("Deleted.");
      }
    } catch (err) {
      console.error(err);
      if (err?.deleteIndeterminate) {
        try {
          await refresh();
        } catch (refreshErr) {
          console.error("Refresh after an unconfirmed delete failed", refreshErr);
        }
        setStatus("Delete result was not confirmed. Check the refreshed portfolio before retrying.");
      } else {
        setStatus(`Delete failed: ${err.message}`);
      }
    }
  });

  const search = document.getElementById("searchInput");
  const clear = document.getElementById("clearSearch");
  let searchTimer;
  search.addEventListener("input", () => {
    clear.hidden = !search.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      // A collection change may have cleared the field since typing.
      const q = searchTerm(search.value);
      if (q === state.searchQ) return;
      state.searchQ = q;
      renderGallery();
    }, 150);
  });
  const clearSearch = () => {
    clearTimeout(searchTimer);
    search.value = state.searchQ = "";
    clear.hidden = true;
    renderGallery();
    search.focus();
  };
  clear.addEventListener("click", clearSearch);
  search.addEventListener("keydown", event => {
    if (event.key === "Escape" && search.value) {
      event.preventDefault();
      clearSearch();
    }
  });

  document.getElementById("collectionSelect").addEventListener("change", event => {
    setActiveAlbum(event.target.value);
  });

  document.getElementById("sortSel").addEventListener("change", e => {
    state.sortOrder = e.target.value;
    sortPhotos();
    renderGallery();
  });

  // A drop that misses a drop zone would otherwise navigate the whole page
  // to the dropped file, losing the site (and any in-progress review).
  window.addEventListener("dragover", e => e.preventDefault());
  window.addEventListener("drop", e => e.preventDefault());

  const dz = document.getElementById("dropZone");
  const openUploadPicker = () => {
    if (state.ownerMode && !state.uploading) document.getElementById("uploadInput").click();
  };
  dz.addEventListener("click", openUploadPicker);
  dz.addEventListener("dragover", e => {
    if (!state.ownerMode) return;
    e.preventDefault();
    dz.classList.add("over");
  });
  dz.addEventListener("dragleave", () => dz.classList.remove("over"));
  dz.addEventListener("drop", e => {
    if (!state.ownerMode) return;
    e.preventDefault();
    e.stopPropagation();
    dz.classList.remove("over");
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length) processFiles(files);
  });

  const gallery = document.getElementById("gallery");
  gallery.addEventListener("dragover", e => {
    if (!state.ownerMode) return;
    e.preventDefault();
    dz.classList.add("over");
  });
  gallery.addEventListener("dragleave", e => {
    if (!e.currentTarget.contains(e.relatedTarget)) dz.classList.remove("over");
  });
  gallery.addEventListener("drop", e => {
    if (!state.ownerMode) return;
    e.preventDefault();
    dz.classList.remove("over");
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length) processFiles(files);
  });

  document.getElementById("newAlbumBtn").addEventListener("click", () => openAlbumEditor(null));
  document.getElementById("albumForm").addEventListener("submit", saveAlbum);
  document.getElementById("albumDeleteBtn").addEventListener("click", deleteAlbum);

  // A single disclosure state controls both visibility and the accessible label.
  const dropdown = document.querySelector(".nav-dropdown");
  const dropdownBtn = dropdown.querySelector(".nav-dropdown-btn");
  let openedByHover = false;
  const syncDropdown = (open, hover = false) => {
    openedByHover = hover;
    dropdown.classList.toggle("open", open);
    dropdownBtn.setAttribute("aria-expanded", String(open));
  };
  dropdownBtn.addEventListener("click", e => {
    // The first click after hovering keeps the menu open. A second closes it.
    syncDropdown((openedByHover && e.detail > 0) || !dropdown.classList.contains("open"));
  });
  dropdown.addEventListener("pointerenter", e => {
    if (e.pointerType === "mouse") syncDropdown(true, true);
  });
  dropdown.addEventListener("pointerleave", e => {
    if (e.pointerType === "mouse" && !dropdown.querySelector("a:focus-visible")) syncDropdown(false);
  });
  dropdown.addEventListener("focusout", e => {
    if (!dropdown.contains(e.relatedTarget)) syncDropdown(false);
  });
  dropdown.addEventListener("keydown", e => {
    if (e.key === "ArrowDown" && e.target === dropdownBtn) {
      e.preventDefault();
      syncDropdown(true);
      dropdown.querySelector("a")?.focus();
    }
  });
  document.addEventListener("click", e => {
    if (!dropdownBtn.contains(e.target)) syncDropdown(false);
  });
  window.matchMedia?.("(min-width: 761px)").addEventListener?.("change", () => {
    syncDropdown(false);
    setMobileMenu(false);
  });

  document.getElementById("navToggle").addEventListener("click", () => {
    const menu = document.getElementById("mobileMenu");
    setMobileMenu(menu.hidden);
  });

  document.getElementById("mobileMenu").addEventListener("click", e => {
    if (e.target.id === "mobileMenu") setMobileMenu(false);
  });

  ["footerSecretTrigger", "navBrand"].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("click", registerSecretTap);
  });

  window.addEventListener("hashchange", handleOwnerHash);
  window.addEventListener("popstate", () => {
    const opener = overlayReturnFocus.get("detailOverlay");
    applyPortfolioUrlState({ render: true, announce: true, source: "popstate" });
    // Navigating back to an in-page anchor can steal focus after the dialog
    // closes. Restore the original trigger once fragment navigation finishes.
    if (opener && !state.activeId && window.location.hash) {
      requestAnimationFrame(() => {
        if (opener.isConnected && !document.body.classList.contains("overlay-open")) {
          opener.focus({ preventScroll: true });
        }
      });
    }
  });

  document.addEventListener("click", e => {
    const navClose = e.target.closest("[data-nav-close], .nav-brand");
    if (navClose) {
      setMobileMenu(false);
    }

    const closer = e.target.closest("[data-close]");
    if (closer) {
      const overlayId = closer.dataset.close;
      if (overlayId === "detailOverlay") closeDetailFromUser();
      else if (overlayId === "reviewOverlay") closeReview();
      else {
        closeOverlay(overlayId);
        syncDetailOverlayFromState();
      }
      return;
    }

    if (e.target.classList.contains("modal-overlay")) {
      const id = e.target.id;
      if (id === "reviewOverlay") closeReview();
      else if (id === "detailOverlay") closeDetailFromUser();
      else {
        closeOverlay(id);
        syncDetailOverlayFromState();
      }
      return;
    }

    const reset = e.target.closest("[data-reset-gallery]");
    if (reset) {
      resetGallery();
      return;
    }

    const retry = e.target.closest("[data-retry-load]");
    if (retry) {
      if (retry.id === "heroRetry" && state.heroPhotoId) {
        renderHero(0, { retryImage: true });
        document.getElementById("heroFigure").focus({ preventScroll: true });
        return;
      }
      document.querySelectorAll("[data-retry-load]").forEach(button => {
        button.disabled = true;
        button.textContent = "Loading…";
      });
      refresh().then(() => {
        if (document.body.classList.contains("overlay-open")) return;
        const target = retry.id === "heroRetry"
          ? document.getElementById(state.heroPhotoId ? "heroFigure" : "heroRetry")
          : document.querySelector("#gallery [data-retry-load]") || document.getElementById("gallery");
        target?.focus({ preventScroll: true });
      });
      return;
    }

    const uploadTrigger = e.target.closest("[data-open-upload]");
    if (uploadTrigger) {
      document.getElementById("uploadInput").click();
      return;
    }

    const editAlbum = e.target.closest("[data-album-edit]");
    if (editAlbum) {
      e.stopPropagation();
      openAlbumEditor(editAlbum.dataset.albumEdit);
      return;
    }

    const brick = e.target.closest("[data-photo-id]");
    if (brick && !e.target.closest("[data-action]")) {
      openDetail(brick.dataset.photoId, { opener: brick });
      return;
    }

    const action = e.target.closest("[data-action]");
    if (action) {
      const { action: type, photoId } = action.dataset;
      if (type === "share" || type === "copy-link") {
        handleShareAction(action).catch(err => {
          console.error(err);
          showSiteNotice("Sharing is temporarily unavailable.");
        });
        return;
      }
      if (type === "edit") startEdit(photoId);
      if (type === "delete") confirmDelete(photoId);
      if (type === "download") downloadPhoto(photoId);
      if (type === "star") toggleStar(photoId);
      if (type === "set-cover") setAlbumCover(photoId);
      if (type === "close") closeDetailFromUser();
      return;
    }

    const seriesFilter = e.target.closest("[data-series]");
    if (seriesFilter) {
      if (seriesFilter.matches("a")) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
      }
      const series = seriesFilter.dataset.series;
      if (seriesFilter.classList.contains("chip")) seriesFilter.focus({ preventScroll: true });
      const hrefTarget = seriesFilter.matches("a") ? seriesFilter.getAttribute("href") : "";
      setActiveAlbum(series, {
        scrollIntoView: !!seriesFilter.closest(".series-tile, #projectIntro, .hero-enter, #mobileAlbumsList") ||
          (series !== "all" && !!seriesFilter.closest("#navAlbumsDropdown"))
      });
      if (hrefTarget === "#collections") {
        const target = document.getElementById("collections");
        target.focus({ preventScroll: true });
        target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
      }
      return;
    }

    const starred = e.target.closest("[data-starred-filter]");
    if (starred) {
      starred.focus({ preventScroll: true });
      setActiveAlbum(state.activeAlbum === "starred" ? "all" : "starred");
    }
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Tab" && trapOverlayFocus(e)) return;
    if (e.key === "Tab" && !document.getElementById("mobileMenu").hidden) {
      const toggle = document.getElementById("navToggle");
      const last = document.querySelector(".mobile-menu-panel > a:last-child");
      if (e.shiftKey && document.activeElement === toggle) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        toggle.focus();
      }
      return;
    }

    if (!document.body.classList.contains("overlay-open") &&
        (e.altKey || (e.ctrlKey && e.shiftKey)) && e.key.toLowerCase() === "o") {
      openOwnerAccess();
      return;
    }

    if (e.key === "Escape") {
      if (preparation) {
        closeOverlay("prepareOverlay");
        syncDetailOverlayFromState();
        return;
      }
      if (dropdown.classList.contains("open") && !document.body.classList.contains("overlay-open")) {
        syncDropdown(false);
        dropdownBtn.focus();
        return;
      }
      if (!document.getElementById("mobileMenu").hidden) {
        setMobileMenu(false);
        document.getElementById("navToggle").focus();
        return;
      }
      if (document.getElementById("reviewOverlay").classList.contains("open")) {
        closeReview();
        return;
      }
      if (document.getElementById("confirmOverlay").classList.contains("open")) {
        closeOverlay("confirmOverlay");
        syncDetailOverlayFromState();
        return;
      }
      if (document.getElementById("detailOverlay").classList.contains("open")) {
        closeDetailFromUser();
        return;
      }
      if (document.getElementById("albumOverlay").classList.contains("open")) {
        closeOverlay("albumOverlay");
        syncDetailOverlayFromState();
        return;
      }
      if (document.getElementById("loginOverlay").classList.contains("open")) {
        closeOverlay("loginOverlay");
        syncDetailOverlayFromState();
      }
    }

    if (!hasBlockingOverlay() && !e.altKey && !e.ctrlKey && !e.metaKey &&
        document.getElementById("detailOverlay").classList.contains("open") &&
        (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      e.preventDefault();
      navDetail(e.key === "ArrowLeft" ? -1 : 1);
    }
  });
}

function registerSecretTap() {
  clearTimeout(state.secretTapTimer);
  state.secretTapCount += 1;
  if (state.secretTapCount >= 3) {
    state.secretTapCount = 0;
    openOwnerAccess();
    return;
  }
  state.secretTapTimer = setTimeout(() => {
    state.secretTapCount = 0;
  }, 1200);
}

function handleOwnerHash() {
  const hash = window.location.hash.toLowerCase();
  if (hash !== "#owner" && hash !== "#upload") return false;
  history.replaceState(history.state, "", window.location.pathname + window.location.search);
  if (!document.body.classList.contains("overlay-open")) {
    if (!state.ownerMode) openOwnerAccess();
    else if (portfolioRouteReady) goToUpload();
  }
  return true;
}

function setMobileMenu(open) {
  const menu = document.getElementById("mobileMenu");
  const toggle = document.getElementById("navToggle");
  menu.hidden = !open;
  toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
  if (open) {
    menu.scrollTop = 0;
    toggle.focus({ preventScroll: true });
  }
  toggle.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("menu-open", open);
  syncBackground();
}

// Keep hidden content out of the tab order and the accessibility tree
// while a menu, modal, or confirmation is on top.
function syncBackground() {
  const active = OVERLAYS.map(id => document.getElementById(id))
    .filter(overlay => overlay.classList.contains("open")).at(-1);
  const menuOpen = !document.getElementById("mobileMenu").hidden;
  for (const el of document.querySelectorAll("body > main, body > footer, .owner-bar, .skip-link")) {
    el.inert = Boolean(active || menuOpen);
  }
  document.getElementById("mainNav").inert = Boolean(active);
  document.querySelector(".nav-brand").inert = menuOpen;
  for (const id of OVERLAYS) {
    const el = document.getElementById(id);
    el.inert = Boolean(active && active !== el);
  }
}

function openOverlay(id, opener = document.activeElement) {
  setMobileMenu(false);
  const el = document.getElementById(id);
  if (!el) return;
  if (!el.classList.contains("open")) {
    el.scrollTop = 0;
    if (id === "detailOverlay") setPhotoOnly(false);
    // A pointer click does not always focus the triggering button in WebKit.
    overlayReturnFocus.set(id, opener);
  }
  el.classList.add("open");
  document.body.classList.add("overlay-open");
  syncBackground();
  requestAnimationFrame(() => {
    if (!el.classList.contains("open") || el.inert) return;
    const target = getFocusableElements(el)[0];
    if (target) target.focus();
  });
}

function closeOverlay(id, { signedIn = false } = {}) {
  const el = document.getElementById(id);
  if (id === "prepareOverlay") {
    if (preparation) releaseDrafts(preparation);
    preparation = null;
    state.uploading = false;
  }
  if (id === "detailOverlay") state.viewerScope = null;
  if (id === "loginOverlay") {
    loginAttempt++;
    releaseDrafts(resumeDrafts);
    resumeDrafts = null;
    if (!signedIn && state.ownerMode) signOut({ preservePortfolioRoute: true });
    document.getElementById("loginSubmit").disabled = false;
    setText("loginSubmit", "Sign in");
    document.getElementById("loginForm").reset();
    setText("loginErr", "");
  }
  if (!el) return;
  el.classList.remove("open");
  const anyOpen = OVERLAYS.some(name => document.getElementById(name).classList.contains("open"));
  if (!anyOpen) document.body.classList.remove("overlay-open");
  syncBackground();
  const returnTarget = overlayReturnFocus.get(id);
  overlayReturnFocus.delete(id);
  if (returnTarget && returnTarget.isConnected) returnTarget.focus();
}

function getFocusableElements(root) {
  return Array.from(root.querySelectorAll(
    'a[href], summary, button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )).filter(el => !el.hidden && !el.closest("[inert]") && el.getClientRects().length > 0);
}

function trapOverlayFocus(event) {
  const openOverlays = OVERLAYS
    .map(id => document.getElementById(id))
    .filter(el => el && el.classList.contains("open"));
  const overlay = openOverlays[openOverlays.length - 1];
  if (!overlay) return false;

  const focusable = getFocusableElements(overlay);
  if (!focusable.length) {
    event.preventDefault();
    return true;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && (document.activeElement === first || !overlay.contains(document.activeElement))) {
    event.preventDefault();
    last.focus();
    return true;
  }
  if (!event.shiftKey && (document.activeElement === last || !overlay.contains(document.activeElement))) {
    event.preventDefault();
    first.focus();
    return true;
  }
  return false;
}

function openOwnerAccess(opener) {
  if (state.ownerMode || state.uploading) return;
  setText("loginNote", resumeDrafts
    ? "Your session expired. Sign in to resume your changes. Closing this window discards the drafts."
    : "Sign in to add photos to your archive.");
  setText("loginTitle", resumeDrafts ? "Continue editing" : "Upload photos");
  openOverlay("loginOverlay", opener);
  requestAnimationFrame(() => document.getElementById("pwField").focus());
}

function goToUpload() {
  if (!state.ownerMode || state.uploading || hasBlockingOverlay()) return;
  const target = document.getElementById("dropZone");
  target.focus({ preventScroll: true });
  document.getElementById("gallery").scrollIntoView({ behavior: "instant", block: "start" });
}

function syncOwnerUI() {
  document.getElementById("ownerBar").classList.toggle("visible", state.ownerMode);
  document.getElementById("heroUploadBtn").classList.toggle("hidden", !state.ownerMode);
  document.getElementById("dropZone").classList.toggle("visible", state.ownerMode);
  document.getElementById("newAlbumBtn").classList.toggle("hidden", !state.ownerMode);
  document.getElementById("ownerBtn").title = state.ownerMode ? "Sign out" : "Owner sign-in";
  setText("ownerBtnLabel", state.ownerMode ? "Sign out" : "Upload photos");
  if (!state.ownerMode) {
    document.getElementById("viewUpload").hidden = true;
    setStatus("");
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const form = e.currentTarget;
  const submit = document.getElementById("loginSubmit");
  if (submit.disabled) return;
  const attempt = ++loginAttempt;
  const password = String(new FormData(form).get("pw") || "");
  const errEl = document.getElementById("loginErr");
  errEl.textContent = "";
  submit.disabled = true;
  submit.textContent = "Signing in…";
  try {
    const res = await fetchWithTimeout(`${API_BASE}/verify-owner`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password })
    });
    if (attempt !== loginAttempt) return;
    if (!res.ok) {
      errEl.textContent = res.status === 401 ? "Incorrect password. Try again."
        : res.status === 500 ? "Owner tools are unavailable. Please try again later."
        : "Sign-in failed. Try again.";
      return;
    }
    const data = await res.json();
    if (attempt !== loginAttempt) return;
    if (typeof data?.token !== "string" || !data.token) throw new Error();
    state.ownerToken = data.token;
    setSessionValue("ownerToken", data.token);
    // Check authenticated reads before exposing edit controls, including
    // on resuming an upload. Public rows lack the private location field.
    await refresh();
    if (attempt !== loginAttempt) return;
    if (!state.ownerMode || state.loadFailed) {
      errEl.textContent = "Could not open the archive. Sign in to try again.";
      return;
    }
    const resume = resumeDrafts;
    resumeDrafts = null;
    closeOverlay("loginOverlay", { signedIn: true });
    syncOwnerUI();
    setStatus("");
    if (resume) {
      state.reviewQueue = resume;
      state.reviewMode = resume[0].existing ? "edit" : "create";
      renderReview();
      setText("reviewFootNote", resume[0].existing ? "Signed in. Review your changes." : "Signed in. Review the remaining photos.");
      openOverlay("reviewOverlay", document.getElementById("chooseUpload"));
    } else {
      goToUpload();
    }
  } catch {
    if (attempt === loginAttempt) errEl.textContent = "Could not reach the archive. Try again.";
  } finally {
    if (attempt === loginAttempt) {
      submit.disabled = false;
      submit.textContent = "Sign in";
    }
  }
}

function signOut({ preservePortfolioRoute = false } = {}) {
  if (preparation) closeOverlay("prepareOverlay");
  state.ownerToken = "";
  removeSessionValue("ownerToken");
  for (const photo of state.photos) delete photo.coordinates;
  detailRenderKey = "";
  document.getElementById("detailMeta").replaceChildren();
  document.getElementById("detailActions").replaceChildren();
  syncOwnerUI();
  closeReview();
  if (preservePortfolioRoute) closeOverlay("detailOverlay");
  else closeDetailProgrammatically();
  document.getElementById("galleryWrap")?.setAttribute("aria-busy", "false");
  document.getElementById("seriesWrap")?.setAttribute("aria-busy", "false");
  renderSeries();
  renderProjectIntro();
  renderGallery();
  if (preservePortfolioRoute) syncDetailOverlayFromState();
}

function setStatus(msg) {
  const el = document.getElementById("statusTxt");
  if (el) el.textContent = msg;
}

async function processFiles(files) {
  if (!state.ownerMode || !files.length || state.uploading || hasBlockingOverlay()) return;
  const owner = state.ownerToken;
  const drafts = [];
  const skipped = [];
  const series = isArchiveFilter(state.activeAlbum) ? "" : state.activeAlbum;
  const opener = document.activeElement?.matches("button")
    ? document.activeElement : document.getElementById("chooseUpload");
  // A canceled decoder can finish after a new selection. Only the active
  // batch may update the interface, release its URLs or transfer to review.
  preparation = drafts;
  state.uploading = true;
  setStatus("");
  document.getElementById("viewUpload").hidden = true;
  const progress = document.getElementById("prepareProgress");
  progress.max = files.length;
  progress.removeAttribute("value");
  setText("prepareNote", "Reading files on this device…");
  openOverlay("prepareOverlay", opener);
  try {
    // Only hold one decoded bitmap at a time, even for a multi-photo import.
    let reader;
    try {
      reader = await loadPhotoTool("exifr");
    } catch {
      // Publishing remains possible without camera details. The independent
      // byte scrubber never relies on the metadata parser to remove GPS.
    }
    const seen = new Map();
    for (const [i, file] of files.entries()) {
      if (preparation !== drafts || owner !== state.ownerToken) return;
      setText("prepareNote", `Reading photo ${i + 1} of ${files.length} on this device…`);
      try {
        if (RAW_EXTENSIONS.test(file.name)) throw new Error("Export the raw photograph as a JPEG first.");
        const key = JSON.stringify([file.name, file.lastModified, file.size]);
        const matching = seen.get(key) || [];
        if (matching.length) {
          const bytes = new Uint8Array(await file.arrayBuffer());
          for (const previous of matching) {
            const original = new Uint8Array(await previous.arrayBuffer());
            if (bytes.every((byte, offset) => byte === original[offset])) throw new Error("Already in this selection.");
          }
        }
        const format = await imageFormat(file);
        const meta = await extractMeta(file, reader, format);
        if (preparation !== drafts) return;
        const preparedFile = await withDeadline(prepareFile(file, format, meta.orientation),
          65000, "Processing timed out. Try exporting a JPEG.");
        if (preparation !== drafts || owner !== state.ownerToken) return;
        drafts.push({
          ...meta, draftId: genId(), existing: false, file: preparedFile,
          previewUrl: URL.createObjectURL(preparedFile),
          series
        });
        matching.push(file);
        seen.set(key, matching);
      } catch (err) {
        skipped.push(`${file.name} — ${err.message || "Could not read this photo."}`);
      }
      if (preparation !== drafts) return;
      progress.value = i + 1;
    }

    if (!drafts.length || state.ownerToken !== owner) {
      if (owner === state.ownerToken) {
        const message = skipped.length > 1 ? `${skipped.length} files skipped. ${skipped[0]}` : skipped[0];
        setStatus(message || "Choose a readable photograph.");
      }
      return;
    }
    state.reviewMode = "create";
    state.reviewQueue = drafts;
    state.reviewSkipped = skipped;
    if (!reader) state.reviewSkipped.push("Camera details were unavailable. You can add them below.");
    preparation = null;
    closeOverlay("prepareOverlay");
    renderReview();
    openOverlay("reviewOverlay", opener);
  } finally {
    if (preparation === drafts) closeOverlay("prepareOverlay");
  }
}

async function extractMeta(file, reader, format) {
  let exif = {};
  let source = file;
  if (reader && (format || await imageFormat(file)) === "webp") {
    source = inspectWebp(new Uint8Array(await file.arrayBuffer())).exif;
  }
  try {
    if (reader && source) exif = await withDeadline(reader.parse(source, {
      tiff: true,
      exif: true,
      gps: true,
      iptc: true,
      xmp: true,
      translateKeys: true,
      translateValues: false,
      reviveValues: true
    }), 6000, "Could not read camera details.") || {};
  } catch (_) {
    exif = {};
  }

  let lat = exif.latitude;
  let lon = exif.longitude;
  if ((lat == null || lon == null) && reader?.gps && source) {
    try {
      const gps = await withDeadline(reader.gps(source), 4000, "Could not read the location.");
      if (gps) {
        lat = gps.latitude;
        lon = gps.longitude;
      }
    } catch (_) {
      /* ignore */
    }
  }

  const latStr = lat != null && Number.isFinite(Number(lat)) ? Number(lat).toFixed(5) : "";
  const lonStr = lon != null && Number.isFinite(Number(lon)) ? Number(lon).toFixed(5) : "";
  const rawDate = exif.DateTimeOriginal || exif.CreateDate || exif.DateTime || exif.DateTimeDigitized;
  const dateTaken = fmtDateInput(rawDate);

  const clean = cleanPhotoText;
  const make = clean(exif.Make || "");
  const model = clean(exif.Model || "");
  const camera = model.toLowerCase().startsWith(make.toLowerCase()) ? model : compact([make, model]);
  const lens = clean(exif.LensModel || exif.Lens || exif.LensInfo || "");
  const isoRaw = exif.ISO ?? exif.ISOSpeedRatings ?? exif.PhotographicSensitivity;
  const embeddedTitle = clean(exif.ObjectName || exif.Headline || exif.Title || "");
  const embeddedDesc = clean(exif.ImageDescription || exif.Description || exif["Caption-Abstract"] || exif.Caption || "");
  // Reading a file is local. Only the owner's explicit lookup sends a position.
  const location = publicLocation(buildExifLocation(exif));

  return {
    id: genId(),
    cloudinaryId: null,
    orientation: exif.Orientation,
    title: embeddedTitle || (containsCoordinates(file.name) ? "Untitled" : titleize(file.name)),
    description: embeddedDesc,
    series: "",
    dateTaken,
    location,
    coordinates: latStr && lonStr ? `${latStr}, ${lonStr}` : "",
    camera,
    lens,
    aperture: fmtAperture(exif.FNumber),
    shutterSpeed: fmtShutter(exif.ExposureTime),
    iso: isoRaw != null ? String(isoRaw) : "",
    focalLength: fmtFocal(exif.FocalLength),
    uploadedAt: new Date().toISOString(),
    orderTimestamp: dateTaken ? parseDate(dateTaken).getTime() : Date.now(),
    starred: false
  };
}

function parseCoordinates(value) {
  const pair = str(value);
  if (!COORD_ONLY.test(pair)) return null;
  const [lat, lon] = pair.split(",").map(Number);
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  return [lat, lon];
}

const placeLookups = new Map();

function cancelPlaceLookups() {
  placeLookups.forEach(controller => controller.abort());
  placeLookups.clear();
}

async function lookUpPlace(button) {
  const form = button.form;
  if (!state.ownerMode || state.uploading || placeLookups.has(form)) return;
  const status = form.querySelector("[data-place-status]");
  const coords = parseCoordinates(form.elements.coordinates.value);
  const location = form.elements.location;
  if (!coords) return;
  if (location.value.trim()) {
    status.textContent = "Clear the current location before looking up a new one.";
    return;
  }
  const controller = new AbortController();
  placeLookups.set(form, controller);
  button.setAttribute("aria-disabled", "true");
  status.textContent = "Looking up the nearest city…";
  try {
    const [lat, lon] = coords.map(value => value.toFixed(2));
    const place = await reverseGeocode(lat, lon, controller.signal);
    if (!form.isConnected || controller.signal.aborted || location.value.trim()) return;
    location.value = place;
    const details = location.closest("details");
    if (place && details) details.open = true;
    status.textContent = place
      ? `Suggested location is ${place}. Check it before saving.`
      : "No city was found. You can enter the location yourself.";
  } finally {
    if (placeLookups.get(form) === controller) {
      placeLookups.delete(form);
      button.removeAttribute("aria-disabled");
    }
  }
}

// Stop when the owner closes the draft, changes the coordinates, or starts typing.
async function reverseGeocode(lat, lon, signal) {
  const read = async url => {
    const request = new AbortController();
    const abort = () => request.abort();
    signal.addEventListener("abort", abort, { once: true });
    const timer = setTimeout(abort, 6000);
    try {
      const response = await fetch(url, {
        signal: request.signal, credentials: "omit", referrerPolicy: "no-referrer"
      });
      return response.ok ? await response.json() : null;
    } finally {
      clearTimeout(timer);
      signal.removeEventListener("abort", abort);
    }
  };
  const tidyCountry = value => str(value)
    .replace(/\s*\(the\)$/i, "")
    .replace(/^Viet Nam$/i, "Vietnam")
    .replace(/^United States of America$/i, "United States");

  try {
    const url = "https://api.bigdatacloud.net/data/reverse-geocode-client"
      + `?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
    const data = await read(url);
    if (data) {
      const city = str(data.city) || str(data.locality);
      const region = data.countryCode === "US" ? str(data.principalSubdivision) : tidyCountry(data.countryName);
      const name = [city, region].filter(Boolean).join(", ");
      if (name) return name;
    }
  } catch (_) {
    /* fall through to the next service */
  }

  if (signal.aborted) return "";
  try {
    const url = "https://nominatim.openstreetmap.org/reverse"
      + `?format=jsonv2&lat=${lat}&lon=${lon}&zoom=12&accept-language=en`;
    const data = await read(url);
    if (data) {
      const addr = data.address || {};
      const city = str(addr.city || addr.town || addr.village || addr.municipality || addr.county);
      const region = addr.country_code === "us" ? str(addr.state) : tidyCountry(addr.country);
      const name = [city, region].filter(Boolean).join(", ");
      if (name) return name;
    }
  } catch (_) {
    /* give up quietly; the owner can fill it in during review */
  }

  return "";
}

function cleanPhotoText(value) {
  if (value && typeof value === "object") return "";
  return publicLocation(str(value).replace(/[\0-\x1F\x7F-\x9F]/g, " ").trim());
}

function buildExifLocation(exif) {
  const clean = cleanPhotoText;
  const place = clean(exif.SubLocation || exif.Location || exif.LocationShown || exif.LocationCreated || "");
  const city = clean(exif.City || exif.CreatorCity || "");
  const region = clean(exif.State || exif.ProvinceState || exif["Province-State"] || exif.StateProvince || exif.RegionName || "");
  const country = clean(exif.Country || exif.CountryName || "");

  const parts = [];
  if (place) parts.push(place);
  const locality = [city, region].filter(Boolean).join(", ");
  if (locality) parts.push(locality);
  if (country) parts.push(country);
  return parts.join(", ");
}

function makeDraft(photo) {
  return {
    draftId: genId(),
    existing: true,
    id: photo.id,
    file: null,
    previewUrl: photo.cloudinaryId ? cloudinaryUrl(photo.cloudinaryId, "w_600,q_auto,f_auto") : "",
    cloudinaryId: photo.cloudinaryId,
    title: photo.title || "",
    description: photo.description || "",
    series: photo.series || "",
    dateTaken: photo.dateTaken || "",
    location: photo.location || "",
    // Undefined means this draft came from a public row that never contained
    // private metadata. Keep that distinction all the way through saving.
    coordinates: typeof photo.coordinates === "string" ? photo.coordinates : undefined,
    camera: photo.camera || "",
    lens: photo.lens || "",
    aperture: photo.aperture || "",
    shutterSpeed: photo.shutterSpeed || "",
    iso: photo.iso || "",
    focalLength: photo.focalLength || "",
    uploadedAt: photo.uploadedAt || new Date().toISOString(),
    orderTimestamp: photo.orderTimestamp || Date.now(),
    starred: photo.starred || false
  };
}

function releaseDrafts(drafts) {
  for (const draft of drafts || []) {
    if (draft.previewUrl?.startsWith("blob:")) URL.revokeObjectURL(draft.previewUrl);
  }
}

function updateReviewCount() {
  const count = state.reviewQueue.length;
  const editing = state.reviewMode === "edit";
  setText("reviewLabel", editing ? "Archive" : "Upload photos");
  setText("reviewTitle", editing ? "Edit photo" : count === 1 ? "Review photo" : `Review ${count} photos`);
  setText("reviewSaveBtn", editing ? "Save changes" : count === 1 ? "Publish photo" : `Publish ${count} photos`);
  document.querySelectorAll("[data-remove-draft], [data-copy-series]").forEach(button => {
    button.hidden = count < 2;
  });
}

function removeDraft(button) {
  if (state.uploading || state.reviewQueue.length <= 1) return;
  const item = button.closest(".review-item");
  const index = state.reviewQueue.findIndex(draft => draft.draftId === button.form.dataset.draftId);
  if (index === -1) return;
  releaseDrafts(state.reviewQueue.splice(index, 1));
  placeLookups.get(button.form)?.abort();
  const next = item.nextElementSibling || item.previousElementSibling;
  item.remove();
  updateReviewCount();
  next?.querySelector("[name=title]").focus();
  setText("reviewFootNote", "Removed from this selection.");
}

function applyCollection(button) {
  if (state.uploading) return;
  const value = button.form.elements.series.value.trim();
  document.querySelectorAll("#reviewList [name=series]").forEach(field => {
    field.value = value;
    field.setCustomValidity("");
  });
  setText("reviewFootNote", value
    ? `Collection set for all ${state.reviewQueue.length} photos.`
    : "Collection cleared for all photos.");
}

function renderReview() {
  cancelPlaceLookups();
  const editing = state.reviewMode === "edit";
  const skipped = document.getElementById("reviewSkipped");
  skipped.hidden = !state.reviewSkipped.length;
  skipped.textContent = state.reviewSkipped.join("\n");
  const warning = document.getElementById("reviewWarning");
  warning.hidden = true;
  warning.textContent = "";
  setText("reviewFootNote", editing ? "Changes will update this photograph." : "Photos will appear in the public archive.");
  document.getElementById("collectionOptions").replaceChildren(
    ...state.albumGroups.map(group => new Option(group.name, group.name))
  );
  document.getElementById("reviewList").innerHTML = state.reviewQueue.map((draft, index) => {
    const name = draft.title || `photo ${index + 1}`;
    const field = (key, label, placeholder = "", type = "text", attrs = "") => `
      <div class="field">
        <label for="review-${index}-${key}">${label}</label>
        <input id="review-${index}-${key}" name="${key}" type="${type}" value="${escA(draft[key] || "")}" ${placeholder ? `placeholder="${placeholder}"` : ""} ${attrs} />
      </div>`;
    return `
      <div class="review-item">
        <div class="review-preview">
          <img src="${escA(draft.previewUrl)}" alt="Preview of ${escA(name)}" />
        </div>
        <form class="review-form" data-draft-id="${escA(draft.draftId)}" aria-label="Details for ${escA(name)}">
          ${!editing ? `<div class="review-file">
            <span>${draft.file.type === "image/webp" ? "WebP" : "JPEG"} · ${fileSize(draft.file.size)}</span>
            <button type="button" data-remove-draft aria-label="Remove ${escA(name)} from selection">Remove</button>
          </div>` : ""}
          ${draft.error ? `<p class="error-msg">${esc(draft.error)}</p>` : ""}
          <div class="f-row">
            ${field("title", "Title", "Untitled")}
            ${field("series", "Collection", "Optional", "text", 'list="collectionOptions" autocomplete="off"')}
          </div>
          ${!editing ? `<button type="button" class="copy-series" data-copy-series>Use this collection for all</button>` : ""}
          <details class="review-details" ${editing || draft.description || draft.location ? "open" : ""}>
            <summary>Caption, date and location</summary>
            <div class="field"><label for="review-${index}-description">Caption</label><textarea id="review-${index}-description" name="description">${esc(draft.description)}</textarea></div>
            <div class="f-row">
              ${field("dateTaken", "Date taken", "", "date")}
              ${field("location", "Public location", "City or region")}
            </div>
          </details>
          <details class="review-details" ${editing ? "open" : ""}>
            <summary>Camera and archive details</summary>
            <div class="f-row">
              ${field("camera", "Camera")}
              ${field("lens", "Lens")}
            </div>
            <div class="f-row three">
              ${field("aperture", "Aperture")}
              ${field("shutterSpeed", "Shutter")}
              ${field("iso", "ISO")}
            </div>
            <div class="f-row">
              ${field("focalLength", "Focal length")}
              ${field("coordinates", "Coordinates (owner only)", "Latitude, longitude", "text",
                typeof draft.coordinates === "string" ? "" : "disabled")}
            </div>
            <div class="place-lookup" ${parseCoordinates(draft.coordinates) ? "" : "hidden"}>
              <p class="field-note" id="lookup-note-${index}">City lookup sends coordinates rounded to 0.01° to BigDataCloud and, if needed, OpenStreetMap’s Nominatim. You can also enter a location by hand.</p>
              <button class="btn-ghost" type="button" data-lookup-place aria-describedby="lookup-note-${index}">Look up city</button>
              <p class="field-note" role="status" data-place-status></p>
            </div>
          </details>
          ${!editing && draft.coordinates ? '<p class="field-note">GPS removed from the image. Coordinates are private in your archive.</p>' : ""}
          <label class="featured-toggle">
            <input type="checkbox" name="starred" ${draft.starred ? "checked" : ""} />
            <span>Feature on the home page</span>
          </label>
        </form>
      </div>`;
  }).join("");
  updateReviewCount();
  document.getElementById("reviewBody").scrollTop = 0;
}

function fileSize(bytes) {
  return bytes < MiB ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / MiB).toFixed(1)} MB`;
}

function readReviewForms() {
  const entries = [];
  for (const form of document.querySelectorAll("#reviewList .review-form")) {
    const draft = state.reviewQueue.find(item => item.draftId === form.dataset.draftId);
    if (!draft) return [];
    const fields = form.elements;
    fields.series.setCustomValidity(isArchiveFilter(fields.series.value.trim())
      ? "Choose a different collection name. This one is used by an archive filter." : "");
    const location = fields.location;
    const invalid = containsCoordinates(location.value) ? location
      : fields.coordinates.value.trim() && !parseCoordinates(fields.coordinates.value) ? fields.coordinates : null;
    if (invalid) {
      invalid.closest("details").open = true;
      invalid.setCustomValidity(invalid === location
        ? "Use a place name here. Put GPS coordinates in the owner-only field."
        : "Enter latitude and longitude in decimal degrees, separated by a comma.");
      invalid.focus();
      invalid.reportValidity();
      return [];
    }
    if (!form.reportValidity()) return [];
    const fd = new FormData(form);
    const dateTaken = str(fd.get("dateTaken"));
    const next = {
      ...draft, error: "", dateTaken,
      orderTimestamp: dateTaken ? parseDate(dateTaken).getTime() : draft.orderTimestamp || Date.now(),
      title: str(fd.get("title")) || "Untitled",
      coordinates: typeof draft.coordinates === "string" ? str(fd.get("coordinates")) : undefined,
      starred: fd.get("starred") === "on"
    };
    for (const key of ["series", "description", "location", "camera", "lens", "aperture", "shutterSpeed", "iso", "focalLength"]) {
      next[key] = str(fd.get(key));
    }
    // Match the function's byte limit before the first file goes to storage.
    const row = toRow(next);
    if (!next.existing) row.cloudinary_id = "/portfolio/" + storageName(next.id, next.file);
    const payload = JSON.stringify({ table: "photos", op: next.existing ? "upsert" : "publish", row });
    if (new TextEncoder().encode(payload).length > 200000) {
      const warning = document.getElementById("reviewWarning");
      warning.hidden = false;
      warning.textContent = "Photo " + (entries.length + 1) + " has too much text. Shorten its details and try again.";
      form.querySelectorAll("details").forEach(section => { section.open = true; });
      const longest = [...form.elements].filter(el => el.name).sort((a, b) => b.value.length - a.value.length)[0];
      longest.focus();
      return [];
    }
    entries.push(next);
  }
  return entries;
}

function setReviewBusy(busy, count = 0) {
  state.uploading = busy;
  const overlay = document.getElementById("reviewOverlay");
  const body = document.getElementById("reviewBody");
  body.inert = busy;
  body.setAttribute("aria-busy", String(busy));
  for (const el of overlay.querySelectorAll(".modal-head button, .modal-foot button")) el.disabled = busy;
  const progress = document.getElementById("reviewProgress");
  progress.hidden = !busy;
  if (busy) {
    document.getElementById("reviewWarning").hidden = true;
    progress.max = count;
    progress.value = 0;
    overlay.querySelector(".review-status").focus({ preventScroll: true });
  }
}

// Reconcile only confirmed records. Partial success must be visible even
// if the owner closes the review or the next gallery request is offline.
function displaySavedPhotos(confirmed) {
  const saved = new Map(confirmed.map(item => [item.id, fromRow(toRow(item))]));
  state.photos = [...saved.values(), ...state.photos.filter(item => !saved.has(item.id))];
  sortPhotos();
  state.albumGroups = buildAlbumGroups(state.photos, state.albums);
  if (state.activeAlbum !== "all" && state.activeAlbum !== "starred" &&
      !state.albumGroups.some(group => group.name === state.activeAlbum)) {
    state.activeAlbum = "all";
    commitPortfolioUrl({}, { mode: "replace" });
  }
  renderHero();
  renderAboutPhoto();
  renderSeries();
  renderNavAlbums();
  renderFilters();
  renderProjectIntro();
  renderGallery();
  updateViewMeta();
}

async function saveReview() {
  if (!state.ownerMode || state.uploading) return;
  const entries = readReviewForms();
  if (!entries.length) return;
  cancelPlaceLookups();
  const owner = state.ownerToken;
  const creating = state.reviewMode === "create";
  const confirmed = [];
  const outstanding = [];
  let expired = false;
  setReviewBusy(true, entries.length);
  const progress = document.getElementById("reviewProgress");
  try {
    for (const [i, photo] of entries.entries()) {
      if (owner !== state.ownerToken) return;
      const step = `photo ${i + 1} of ${entries.length}`;
      try {
        if (creating && !photo.cloudinaryId) {
          setText("reviewFootNote", `Uploading ${step}…`);
          photo.cloudinaryId = await uploadPreparedFile(photo.file, photo.id);
        }
        if (owner !== state.ownerToken) return;
        setText("reviewFootNote", creating ? `Saving ${step}…` : "Saving changes…");
        // Collections are derived from confirmed photo rows. Writing an
        // album first can replace a chosen cover or create an empty album.
        await sbUpsert(photo, creating);
        confirmed.push(photo);
      } catch (err) {
        if (err.httpStatus === 401) {
          expired = true;
          outstanding.push(...entries.slice(i));
          break;
        }
        photo.error = err.message || "Could not save this photograph.";
        outstanding.push(photo);
      }
      progress.value = i + 1;
    }
  } finally {
    setReviewBusy(false);
  }
  if (owner !== state.ownerToken) return;
  releaseDrafts(confirmed);
  state.reviewQueue = outstanding;
  if (confirmed.length) {
    displaySavedPhotos(confirmed);
    if (creating) {
      const view = document.getElementById("viewUpload");
      view.dataset.id = confirmed[0].id;
      view.hidden = false;
      view.textContent = confirmed.length === 1 ? "View photo" : "View first photo";
    }
  }
  const count = confirmed.length;
  const done = creating ? `${count} photo${count === 1 ? "" : "s"} published.` : "Changes saved.";
  if (expired) {
    // The signed-out page must not retain forms, previews or owner fields.
    // Hold local drafts only until this sign-in is completed or dismissed.
    resumeDrafts = outstanding;
    state.reviewQueue = [];
    signOut({ preservePortfolioRoute: true });
    openOwnerAccess(document.getElementById("ownerBtn"));
    return;
  }
  if (outstanding.length) {
    renderReview();
    const summary = `${count ? done + " " : ""}${outstanding.length} ${outstanding.length === 1 ? "photo needs" : "photos need"} attention.`;
    setText("reviewFootNote", summary);
    setText("reviewSaveBtn", creating ? "Retry upload" : "Retry save");
    setStatus(count ? done : summary);
    const first = document.querySelector("#reviewList .error-msg");
    first.tabIndex = -1;
    first.focus();
    return;
  }
  closeReview();
  setStatus(done);
}

function closeReview() {
  if (state.uploading) return;
  cancelPlaceLookups();
  releaseDrafts(state.reviewQueue);
  state.reviewQueue = [];
  state.reviewSkipped = [];
  state.reviewMode = "create";
  document.getElementById("reviewList").replaceChildren();
  document.getElementById("collectionOptions").replaceChildren();
  setText("reviewSkipped", "");
  closeOverlay("reviewOverlay");
  syncDetailOverlayFromState();
}

function handleSessionExpired() {
  signOut({ preservePortfolioRoute: true });
  showSiteNotice("Session expired. Sign in again.");
}

async function authedFetch(path, init = {}) {
  if (!state.ownerToken) throw new Error("Not signed in.");
  const session = state.ownerToken;
  const headers = { ...(init.headers || {}), "Authorization": `Bearer ${state.ownerToken}` };
  // The proxy caps its database request and any storage cleanup separately.
  // This outer deadline stays longer than both combined so a committed write
  // is not reported as a browser timeout.
  const res = await fetchWithTimeout(`${API_BASE}/${path}`, { ...init, headers }, API_FETCH_TIMEOUT_MS);
  if (state.ownerToken !== session) throw new Error("Owner session changed.");
  if (res.status === 401) {
    // Uploads keep their local files for a fresh owner sign-in.
    if (!state.uploading || !state.reviewQueue.length) handleSessionExpired();
    throw Object.assign(new Error("Session expired."), { httpStatus: 401 });
  }
  return res;
}

function storageName(photoId, file) {
  return photoId + (file.type === "image/webp" ? ".webp" : ".jpg");
}

async function uploadPreparedFile(file, photoId) {
  if (!file) throw new Error("Missing file for upload.");

  // Fresh one-time signature per upload; the private key never leaves the server.
  const authRes = await authedFetch("imagekit-auth");
  if (!authRes.ok) throw new Error("Could not start this upload. Try again.");
  const sig = await authRes.json().catch(() => null);
  if (!sig?.publicKey || !sig.token || !sig.signature || !Number.isFinite(Number(sig.expire))) {
    throw new Error("Upload permission could not be confirmed. Try again.");
  }

  const ikName = storageName(photoId, file);
  const form = new FormData();
  form.append("file", file, ikName);
  form.append("fileName", ikName);
  form.append("useUniqueFileName", "false");
  form.append("folder", "/portfolio");
  form.append("publicKey", sig.publicKey);
  form.append("signature", sig.signature);
  form.append("expire", String(sig.expire));
  form.append("token", sig.token);

  let res;
  try {
    res = await fetchWithTimeout(
      IMAGEKIT_UPLOAD_URL,
      { method: "POST", body: form },
      IMAGEKIT_UPLOAD_TIMEOUT_MS
    );
  } catch (err) {
    if (err?.name === "AbortError" || err?.message === "Request timed out") {
      throw new Error("Storage did not confirm the upload in time. Retry this photo.");
    }
    throw new Error("Connection interrupted. Check your network and retry this photo.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 413) throw new Error("Storage rejected the file size. Choose a smaller copy.");
    if (res.status === 429) throw new Error("Too many uploads at once. Wait a moment and retry.");
    throw new Error("Storage could not accept this photo. Check your connection and retry.");
  }
  if (data?.filePath !== "/portfolio/" + ikName) {
    throw new Error("Storage did not confirm the expected file. Retry this photo.");
  }
  return data.filePath;
}

// Leave thumbnail buttons mounted while stepping so keyboard focus survives.
function renderFeatureStrip(pool, activeId) {
  const strip = document.getElementById("heroStrip");
  strip.hidden = pool.length < 2;
  if (strip.hidden) {
    strip.replaceChildren();
    return;
  }
  const choices = pool.map(photo => ({
    id: photo.id,
    src: cloudinaryUrl(photo.cloudinaryId, "w_180,h_144,q_75,f_auto"),
    label: "Show " + (photo.title || "untitled photograph")
  }));
  const changed = choices.length !== strip.children.length || choices.some((photo, i) => {
    const button = strip.children[i];
    return button.dataset.feature !== photo.id || button.getAttribute("aria-label") !== photo.label ||
      button.querySelector("img").getAttribute("src") !== photo.src;
  });
  if (changed) {
    strip.innerHTML = choices.map((photo, index) => `
      <button type="button" data-feature="${escA(photo.id)}" aria-label="${escA(photo.label)}" title="${escA(photo.label)}">
        <img src="${escA(photo.src)}" alt="" loading="${index < 4 ? "eager" : "lazy"}" />
      </button>`).join("");
  }
  for (const button of strip.children) {
    const current = button.dataset.feature === activeId;
    button.setAttribute("aria-pressed", String(current));
    if (current) {
      const offset = button.offsetLeft - strip.offsetLeft;
      if (offset < strip.scrollLeft || offset + button.offsetWidth > strip.scrollLeft + strip.clientWidth) {
        strip.scrollLeft = offset;
      }
    }
  }
}

function renderHero(step = 0, { retryImage = false } = {}) {
  const withImage = state.photos.filter(photo => photo.cloudinaryId)
    .sort((a, b) => (b.orderTimestamp || 0) - (a.orderTimestamp || 0));
  const starred = withImage.filter(photo => photo.starred);
  const pool = starred.length ? starred : withImage;
  const opening = starred.findIndex(photo => photo.id === SITE.openingPhotoId);
  if (opening > 0) pool.unshift(...pool.splice(opening, 1));

  const figure = document.getElementById("heroFigure");
  const img = document.getElementById("heroCoverImg");
  const hero = document.getElementById("top");
  const controls = document.getElementById("heroControls");
  const retry = document.getElementById("heroRetry");
  const enter = document.querySelector(".hero-enter");
  const unavailable = state.loadFailed && !state.photos.length;

  function showPlaceholder(message, canRetry) {
    figure.classList.add("hidden");
    figure.classList.remove("is-loaded");
    hero.classList.add("unavailable");
    setText("heroCaptionTitle", message);
    setText("heroCaptionLoc", "");
    setText("heroDate", "");
    retry.hidden = !canRetry;
    retry.disabled = false;
    retry.textContent = "Try again";
  }

  controls.hidden = pool.length < 2;
  if (!pool.length) {
    state.heroPhotoId = null;
    img.onload = img.onerror = null;
    img.removeAttribute("src");
    enter.href = "#about";
    delete enter.dataset.series;
    enter.querySelector("span").textContent = "About Anh";
    setText("heroCount", "");
    renderFeatureStrip([], null);
    showPlaceholder(unavailable ? "Photographs couldn’t load." : "No photographs yet.", unavailable);
    return;
  }

  let index = pool.findIndex(photo => photo.id === state.heroPhotoId);
  index = (Math.max(0, index) + step + pool.length) % pool.length;
  const cover = pool[index];
  state.heroPhotoId = cover.id;
  const title = cover.title || "Untitled";
  const place = publicLocation(cover.location);
  const locality = place && !place.toLowerCase().includes((cover.series || "").toLowerCase())
    ? [place, cover.series].filter(Boolean).join(", ") : place || cover.series;
  const selection = starred.length ? "Featured" : "Slideshow";
  hero.setAttribute("aria-label", starred.length ? "Featured photographs" : "Photographs");
  setText("heroCount", pool.length > 1 ? `${selection} · ${index + 1} of ${pool.length}` : "");
  setText("heroCaptionTitle", title);
  setText("heroCaptionLoc", locality || "");
  setText("heroDate", fmtDisplay(cover.dateTaken));
  if (cover.series) {
    enter.dataset.series = cover.series;
    enter.href = buildPortfolioUrl({ collection: cover.series });
    enter.querySelector("span").textContent = `View ${cover.series} collection`;
  } else {
    delete enter.dataset.series;
    enter.href = "#collections";
    enter.querySelector("span").textContent = "View collections";
  }
  retry.hidden = true;
  hero.classList.remove("unavailable");
  figure.classList.remove("hidden", "is-loaded");
  figure.setAttribute("aria-description", photoDescription(cover));
  figure.setAttribute("aria-label", `Open ${title}, ${selection}, ${index + 1} of ${pool.length}`);
  img.onload = () => figure.classList.add("is-loaded");
  img.onerror = () => showPlaceholder("This photograph couldn’t load.", true);
  img.alt = photoDescription(cover);
  img.src = viewerImageUrl(cover, matchMedia("(max-width: 700px)").matches ? "w_900,q_80,f_auto" : "w_1800,q_80,f_auto", retryImage);
  if (img.complete && img.naturalWidth) figure.classList.add("is-loaded");
  renderFeatureStrip(pool, cover.id);
}

function stepHero(step) {
  renderHero(step);
  updateViewMeta();
}

function renderAboutPhoto() {
  const photo = state.photos.find(item => item.id === SITE.aboutPhotoId && item.cloudinaryId);
  const figure = document.getElementById("aboutFigure");
  figure.hidden = !photo;
  if (!photo) return;
  const link = document.getElementById("aboutPhotoLink");
  const image = document.getElementById("aboutPhoto");
  link.dataset.photoId = photo.id;
  link.setAttribute("aria-label", "Open " + (photo.title || "photograph"));
  link.setAttribute("aria-description", photoDescription(photo));
  image.alt = photoDescription(photo);
  image.src = cloudinaryUrl(photo.cloudinaryId, "w_900,q_auto,f_auto");
  setText("aboutPhotoTitle", compact([photo.title, fmtDisplay(photo.dateTaken)]));
}

function initRightNow() {
  setText("heroNowPlace", PLACE.label);
  startHeroClock();
  loadHeroWeather();
}

function startHeroClock() {
  const el = document.getElementById("heroClock");
  if (!el) return;
  const tick = () => {
    try {
      el.textContent = new Intl.DateTimeFormat("en-US", {
        timeZone: PLACE.timezone,
        hour: "numeric",
        minute: "2-digit"
      }).format(new Date()).toLowerCase();
    } catch (_) {
      el.textContent = "";
    }
  };
  tick();
  setInterval(tick, 30000);
}

async function loadHeroWeather() {
  const wrap = document.getElementById("heroWeather");
  const text = document.getElementById("heroWeatherText");
  const icon = document.getElementById("heroWeatherIcon");
  if (!wrap || !text) return;
  try {
    const url = "https://api.open-meteo.com/v1/forecast"
      + `?latitude=${PLACE.lat}&longitude=${PLACE.lon}`
      + "&current=temperature_2m,weather_code"
      + `&temperature_unit=${PLACE.unit}`
      + `&timezone=${encodeURIComponent(PLACE.timezone)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`weather HTTP ${res.status}`);
    const data = await res.json();
    const current = data && data.current;
    if (!current || current.temperature_2m == null) throw new Error("no weather data");
    const temp = Math.round(current.temperature_2m);
    const info = weatherFromCode(current.weather_code);
    text.textContent = `${temp}°${PLACE.unit === "celsius" ? "C" : "F"} ${info.label}`.trim();
    if (icon) icon.innerHTML = info.icon;
    wrap.removeAttribute("hidden");
  } catch (err) {
    // Weather is a nice-to-have; the clock still shows. Fail quietly.
    console.warn("Weather unavailable:", err.message || err);
  }
}

// Map Open-Meteo WMO weather codes to a short label + a small inline icon.
function weatherFromCode(code) {
  const I = {
    sun:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/></svg>',
    cloud:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18h9.5a3.5 3.5 0 0 0 .4-6.98 5 5 0 0 0-9.65-1.2A4 4 0 0 0 7 18z"/></svg>',
    partly: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="3"/><path d="M8 2.5v1.4M3.4 8H2M13.6 3.4l-1 1M3.4 3.4l1 1"/><path d="M9 18h7.5a3.3 3.3 0 0 0 .3-6.6 4.6 4.6 0 0 0-8.7-1A3.6 3.6 0 0 0 9 18z"/></svg>',
    fog:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 8h18M5 12h14M3 16h18M6 20h12"/></svg>',
    rain:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 15h9.5a3.5 3.5 0 0 0 .4-6.98 5 5 0 0 0-9.65-1.2A4 4 0 0 0 7 15z"/><path d="M8 18.5l-1 2M12 18.5l-1 2M16 18.5l-1 2"/></svg>',
    snow:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 15h9.5a3.5 3.5 0 0 0 .4-6.98 5 5 0 0 0-9.65-1.2A4 4 0 0 0 7 15z"/><path d="M9 19h.01M12 20.5h.01M15 19h.01"/></svg>',
    storm:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 14h9.5a3.5 3.5 0 0 0 .4-6.98 5 5 0 0 0-9.65-1.2A4 4 0 0 0 7 14z"/><path d="M12 14l-2 3.5h3L11 21"/></svg>'
  };
  const map = {
    0:["clear",I.sun], 1:["mainly clear",I.sun],
    2:["partly cloudy",I.partly], 3:["overcast",I.cloud],
    45:["fog",I.fog], 48:["fog",I.fog],
    51:["drizzle",I.rain], 53:["drizzle",I.rain], 55:["drizzle",I.rain],
    56:["freezing drizzle",I.rain], 57:["freezing drizzle",I.rain],
    61:["light rain",I.rain], 63:["rain",I.rain], 65:["heavy rain",I.rain],
    66:["freezing rain",I.rain], 67:["freezing rain",I.rain],
    71:["light snow",I.snow], 73:["snow",I.snow], 75:["heavy snow",I.snow], 77:["snow grains",I.snow],
    80:["showers",I.rain], 81:["showers",I.rain], 82:["heavy showers",I.rain],
    85:["snow showers",I.snow], 86:["snow showers",I.snow],
    95:["thunderstorm",I.storm], 96:["thunderstorm",I.storm], 99:["thunderstorm",I.storm]
  };
  const entry = map[code] || ["", I.cloud];
  return { label: entry[0], icon: entry[1] };
}

async function refresh() {
  const generation = ++refreshGeneration;
  const ownerTokenAtStart = state.ownerToken;
  const galleryWrap = document.getElementById("galleryWrap");
  const seriesWrap = document.getElementById("seriesWrap");
  galleryWrap?.setAttribute("aria-busy", "true");
  seriesWrap?.setAttribute("aria-busy", "true");

  let ownerReadError = null;
  const photosRequest = (async () => {
    if (!ownerTokenAtStart) return sbGetAll();
    try {
      return await sbGetAllOwner();
    } catch (err) {
      ownerReadError = err;
      console.warn("Owner read failed; falling back to public portfolio data", err);
      return sbGetAll();
    }
  })();

  const [photosResult, albumsResult] = await Promise.allSettled([
    photosRequest,
    sbAlbumsGetAll()
  ]);

  // A newer refresh owns the UI now. In particular, an old public request
  // must never replace a newer authenticated response with partial rows.
  if (generation !== refreshGeneration) return;
  // A rejected owner session falls back to public rows. Discard a late
  // successful owner read if the owner has since signed out.
  if (ownerTokenAtStart !== state.ownerToken && !ownerReadError) return;

  if (ownerReadError && state.ownerToken === ownerTokenAtStart) {
    // Public rows deliberately omit private coordinates. Disable every owner
    // mutation before rendering those partial rows, or an unrelated edit could
    // overwrite stored coordinates with an empty value.
    signOut({ preservePortfolioRoute: true });
  }

  if (photosResult.status === "fulfilled") {
    state.photos = photosResult.value;
    state.loadFailed = false;
    portfolioRouteReady = true;
  } else {
    console.error("Could not load portfolio photos", photosResult.reason);
    state.photos = state.photos || [];
    state.loadFailed = true;
    setStatus("Photographs could not be loaded. Try again in the gallery.");
  }

  if (albumsResult.status === "fulfilled") {
    state.albums = albumsResult.value;
  } else {
    console.warn("Collection details unavailable; deriving collections from photos", albumsResult.reason);
    state.albums = state.albums || [];
    if (!state.loadFailed) setStatus("Photos loaded. Collection details are temporarily unavailable.");
  }

  if (ownerReadError && !state.loadFailed) {
    setStatus("Owner tools are unavailable. Signed out and showing the public portfolio.");
  }
  sortPhotos();
  state.albumGroups = buildAlbumGroups(state.photos, state.albums);

  let scrollToSharedView = false;
  if (photosResult.status === "fulfilled") {
    applyPortfolioUrlState({ render: false, announce: true });
    scrollToSharedView = !initialPortfolioRouteApplied && state.activeAlbum !== "all" && !state.activeId;
    initialPortfolioRouteApplied = true;
  } else {
    const albumNames = new Set(state.albumGroups.map(group => group.name));
    if (state.activeAlbum !== "all" && state.activeAlbum !== "starred" && !albumNames.has(state.activeAlbum)) {
      state.activeAlbum = "all";
    }
  }

  renderHero();
  renderAboutPhoto();
  renderSeries();
  renderNavAlbums();
  renderFilters();
  renderProjectIntro();
  renderGallery();
  syncDetailOverlayFromState();
  updateViewMeta();
  if (scrollToSharedView) {
    requestAnimationFrame(() => document.getElementById("gallery")?.scrollIntoView({ behavior: "auto" }));
  }
  galleryWrap?.setAttribute("aria-busy", "false");
  seriesWrap?.setAttribute("aria-busy", "false");
}

function sortPhotos() {
  if (state.sortOrder === "newest") {
    state.photos.sort((a, b) => (b.orderTimestamp || 0) - (a.orderTimestamp || 0));
  } else if (state.sortOrder === "oldest") {
    state.photos.sort((a, b) => (a.orderTimestamp || 0) - (b.orderTimestamp || 0));
  } else if (state.sortOrder === "title") {
    state.photos.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
  }
}

function searchTerm(value) {
  return str(value).toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d");
}

function filtered({ activeAlbum, searchQ } = state) {
  let photos = state.photos;
  if (activeAlbum === "starred") {
    photos = photos.filter(photo => photo.starred);
  } else if (activeAlbum !== "all") {
    photos = photos.filter(photo => photo.series === activeAlbum);
  }
  if (searchQ) {
    photos = photos.filter(photo => [
      photo.title, photo.series, publicLocation(photo.location), photo.description, photo.camera
    ].some(value => searchTerm(value).includes(searchQ)));
  }
  return photos;
}

// Reuse a search only if it includes the photograph. The navigation sequence
// then stays fixed as Next and Previous move through it.
function viewerScope(id, activeAlbum = state.activeAlbum) {
  const searchQ = activeAlbum === state.activeAlbum ? state.searchQ : "";
  for (const scope of [{ activeAlbum, searchQ }, { activeAlbum, searchQ: "" }]) {
    if (filtered(scope).some(photo => photo.id === id)) return scope;
  }
  return { activeAlbum: "all", searchQ: "" };
}

function buildAlbumGroups(photos, albums) {
  const map = new Map();

  albums.forEach(album => {
    map.set(album.name, {
      name: album.name,
      count: 0,
      latestDate: "",
      latestTimestamp: 0,
      earliestTimestamp: 0,
      description: album.description || "",
      cover: album.coverCloudinaryId || "",
      availableCovers: [],
      sortOrder: Number(album.sortOrder) || 0,
      hasCustomSort: Number(album.sortOrder) > 0,
      createdAt: album.createdAt || ""
    });
  });

  // The default cover stays consistent when visitors sort the archive.
  const byDate = [...photos].sort((a, b) =>
    (b.orderTimestamp || 0) - (a.orderTimestamp || 0) || a.id.localeCompare(b.id));
  byDate.forEach(photo => {
    if (!photo.series) return;
    const existing = map.get(photo.series) || {
      name: photo.series,
      count: 0,
      latestDate: "",
      latestTimestamp: 0,
      earliestTimestamp: 0,
      description: "",
      cover: "",
      availableCovers: [],
      sortOrder: 0,
      hasCustomSort: false,
      createdAt: ""
    };

    existing.count += 1;
    const ts = photoTimestamp(photo);
    if (!existing.latestTimestamp || ts >= existing.latestTimestamp) {
      existing.latestTimestamp = ts;
      existing.latestDate = fmtDisplay(photo.dateTaken || photo.uploadedAt) || "Recently added";
    }
    if (!existing.earliestTimestamp || ts < existing.earliestTimestamp) {
      existing.earliestTimestamp = ts;
    }
    if (photo.cloudinaryId) {
      existing.availableCovers.push(photo.cloudinaryId);
    }
    map.set(photo.series, existing);
  });

  return Array.from(map.values())
    .map(group => {
      if (!group.availableCovers.includes(group.cover)) {
        group.cover = group.availableCovers[0] || "";
      }
      delete group.availableCovers;
      return group;
    })
    .filter(group => group.name && (group.count > 0 || albums.some(album => album.name === group.name)))
    .sort((a, b) => {
      if (a.hasCustomSort !== b.hasCustomSort) return a.hasCustomSort ? -1 : 1;
      if (a.hasCustomSort && b.hasCustomSort) {
        return a.sortOrder - b.sortOrder || (b.latestTimestamp || 0) - (a.latestTimestamp || 0) || a.name.localeCompare(b.name);
      }
      return (b.latestTimestamp || 0) - (a.latestTimestamp || 0) || a.name.localeCompare(b.name);
    });
}

// Disabling a focused control otherwise sends keyboard focus back to the page.
function syncNavigationPair(previous, next, atStart, atEnd) {
  const focused = document.activeElement;
  previous.disabled = atStart;
  next.disabled = atEnd;
  if (focused === previous && atStart && !atEnd) next.focus({ preventScroll: true });
  if (focused === next && atEnd && !atStart) previous.focus({ preventScroll: true });
}

// Use the actual scroll limits so the controls also work after touch scrolling.
function syncSeriesControls() {
  const strip = document.querySelector("#seriesWrap .series-grid");
  const controls = document.getElementById("seriesControls");
  const limit = strip ? strip.scrollWidth - strip.clientWidth : 0;
  controls.hidden = limit < 2;
  if (controls.hidden) return;
  syncNavigationPair(document.getElementById("seriesPrev"), document.getElementById("seriesNext"),
    strip.scrollLeft < 1, strip.scrollLeft >= limit - 1);
}

function stepSeries(direction) {
  const strip = document.querySelector("#seriesWrap .series-grid");
  if (!strip || strip.children.length < 2) return;
  const step = strip.children[1].offsetLeft - strip.children[0].offsetLeft;
  strip.scrollBy({ left: direction * step, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

function handleArchiveImageError(event) {
  const img = event.target;
  if (!(img instanceof HTMLImageElement)) return;
  const brick = img.closest(".photo-brick");
  if (brick) {
    brick.classList.add("unavailable");
    brick.setAttribute("aria-description", "Preview unavailable. " + img.alt);
  }
  const feature = img.closest("[data-feature]");
  if (feature) {
    feature.classList.add("thumbnail-error");
    feature.dataset.number = String(Array.from(feature.parentNode.children).indexOf(feature) + 1);
  }
  const tile = img.closest(".series-tile");
  if (tile) tile.classList.add("no-cover");
  if (img.id === "aboutPhoto") document.getElementById("aboutFigure").hidden = true;
}

function renderSeries() {
  const groups = state.albumGroups;
  const wrap = document.getElementById("seriesWrap");

  const unavailable = state.loadFailed && !state.photos.length;
  const combined = unavailable && !state.ownerMode;
  document.getElementById("collections").classList.toggle("unavailable", combined);
  if (unavailable) {
    wrap.replaceChildren();
    syncSeriesControls();
    return;
  }
  if (!groups.length) {
    wrap.innerHTML = `<div class="empty-placeholder">No collections yet.</div>`;
    syncSeriesControls();
    return;
  }

  wrap.innerHTML = `<div class="series-grid">${groups.map(group => {
    const bgLayer = group.cover
      ? `<img class="series-tile-bg" src="${escA(cloudinaryUrl(group.cover, "w_700,q_auto,f_auto"))}" alt="" loading="lazy" decoding="async" />`
      : "";
    const editBtn = state.ownerMode
      ? `<button type="button" class="btn-quiet album-edit-btn" aria-label="Edit ${escA(group.name)}" data-album-edit="${escA(group.name)}">Edit</button>`
      : "";
    const countText = group.count > 0
      ? `${group.count} photograph${group.count === 1 ? "" : "s"}`
      : "Collection in progress";
    return `
      <div class="series-tile${group.cover ? "" : " no-cover"}">
        <a class="series-link" href="${escA(String(buildPortfolioUrl({ collection: group.name })))}" data-series="${escA(group.name)}">
          <div class="series-image">${bgLayer}</div>
          <div class="series-tile-name">${esc(group.name)}</div>
          <div class="series-tile-count">${esc(countText)}</div>
        </a>
        ${editBtn}
      </div>`;
  }).join("")}</div>`;
  wrap.firstElementChild.addEventListener("scroll", syncSeriesControls, { passive: true });
  syncSeriesControls();
}

function renderNavAlbums() {
  const albumsContainer = document.getElementById("navAlbumsDropdown");
  const mobileAlbumsContainer = document.getElementById("mobileAlbumsList");

  if (albumsContainer) {
    let html = `<a href="#collections" class="nav-dropdown-item" data-series="all">View all collections</a>`;
    state.albumGroups.forEach(group => {
      html += `<a href="${escA(String(buildPortfolioUrl({ collection: group.name })))}" class="nav-dropdown-item" data-series="${escA(group.name)}">${esc(group.name)}</a>`;
    });
    albumsContainer.innerHTML = html;
  }

  if (mobileAlbumsContainer) {
    let mobileHtml = "";
    state.albumGroups.forEach(group => {
      mobileHtml += `<a href="${escA(String(buildPortfolioUrl({ collection: group.name })))}" data-nav-close data-series="${escA(group.name)}">${esc(group.name)}</a>`;
    });
    mobileAlbumsContainer.innerHTML = mobileHtml;
  }
}

function renderFilters() {
  const albums = state.albumGroups.map(group => group.name);
  const isStarred = state.activeAlbum === "starred";
  const starredCount = state.photos.filter(photo => photo.starred).length;
  // Keep the phone's native selector and the desktop buttons in sync, even
  // when the collection changes via a shared URL or browser history.
  const selector = document.getElementById("collectionSelect");
  const options = [new Option("All photos", "all")];
  if (starredCount || isStarred) options.push(new Option("Featured (" + starredCount + ")", "starred"));
  albums.forEach(name => options.push(new Option(name, name)));
  selector.replaceChildren(...options);
  selector.value = state.activeAlbum;

  const albumButtons = [{ value: "all", label: "All" }, ...albums.map(name => ({ value: name, label: name }))]
    .map(filter => {
      const active = !isStarred && state.activeAlbum === filter.value;
      return `<button type="button" class="chip ${active ? "active" : ""}" data-series="${escA(filter.value)}" aria-pressed="${active ? "true" : "false"}">${esc(filter.label)}</button>`;
    }).join("");

  const featuredButton = starredCount > 0
    ? `<button type="button" class="chip starred-chip ${isStarred ? "active" : ""}" data-starred-filter="1" aria-pressed="${isStarred ? "true" : "false"}">Featured</button>`
    : "";

  for (const link of document.querySelectorAll("#navAlbumsDropdown [data-series], #mobileAlbumsList [data-series], .series-link")) {
    if (link.dataset.series === state.activeAlbum && state.activeAlbum !== "all") link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  const buttons = document.getElementById("filterPills");
  const hadFocus = buttons.contains(document.activeElement);
  buttons.innerHTML = albumButtons + featuredButton;
  if (hadFocus) buttons.querySelector(".active")?.focus({ preventScroll: true });
}

function renderProjectIntro() {
  const heading = document.getElementById("galleryHeading");
  const actions = document.getElementById("collectionActions");
  const summary = document.getElementById("collectionSummary");
  const featured = state.activeAlbum === "starred";
  const group = state.albumGroups.find(item => item.name === state.activeAlbum);
  const unavailable = state.loadFailed && !state.photos.length;
  const name = featured ? "Featured" : group?.name;
  const next = group && state.albumGroups.length > 1
    ? state.albumGroups[(state.albumGroups.indexOf(group) + 1) % state.albumGroups.length] : null;

  heading.textContent = unavailable ? "Collections and archive" : name || "Archive";
  heading.classList.toggle("project-title", Boolean(name));
  document.querySelector(".archive-back").hidden = !name;
  setText("dateRange", group ? formatAlbumDateSpan(group) : "");
  summary.textContent = group?.description || "";
  summary.hidden = !summary.textContent;
  const ownerActions = state.ownerMode && group
    ? `<button type="button" class="btn-ghost" data-album-edit="${escA(name)}">Edit collection</button>` : "";
  actions.innerHTML = [
    ownerActions,
    group ? shareActionsMarkup("collection", name, name + " collection") : "",
    next ? `<a class="btn-quiet" href="${escA(String(buildPortfolioUrl({ collection: next.name })))}" data-series="${escA(next.name)}" aria-label="Next collection, ${escA(next.name)}">Next collection →</a>` : ""
  ].join("");
}

function renderGallery() {
  const photos = filtered();
  const wrap = document.getElementById("galleryWrap");
  document.getElementById("galleryControls").hidden = !state.photos.length;
  document.getElementById("clearSearch").hidden = !document.getElementById("searchInput").value;
  setText("resultCount", state.photos.length
    ? photos.length + (photos.length === 1 ? " photograph" : " photographs") : "");

  if (!photos.length) {
    const noPhotos = state.photos.length === 0;

    if (noPhotos && state.loadFailed) {
      wrap.innerHTML = `
        <div class="empty">
          <h3>The archive didn't load.</h3>
          <p>Try again or get in touch with Anh.</p>
          <div class="empty-actions"><button type="button" class="btn" data-retry-load="1">Try again</button><a class="btn-ghost" href="#contact">Contact</a></div>
        </div>`;
      return;
    }

    const viewingCollection = !state.searchQ && state.activeAlbum !== "all" && state.activeAlbum !== "starred";
    const title = noPhotos
      ? "No photographs yet."
      : viewingCollection
        ? "This collection is still in progress."
        : "No photographs found.";
    const message = noPhotos
      ? ""
      : viewingCollection
        ? "Choose another collection to see photographs."
        : "Try a title, place or camera name.";

    wrap.innerHTML = `
      <div class="empty">
        <h3>${esc(title)}</h3>
        ${message ? `<p>${esc(message)}</p>` : ""}
        <div class="empty-actions">${emptyActions(noPhotos)}</div>
      </div>`;
    return;
  }

  wrap.innerHTML = `<div class="photo-grid">${photos.map(photo => {
    const src = cloudinaryUrl(photo.cloudinaryId, "w_900,q_auto,f_auto");
    const title = photo.title || "Untitled";
    const place = publicLocation(photo.location);
    const meta = place && place.toLowerCase().includes((photo.series || "").toLowerCase())
      ? place : compact(uniq([place, photo.series]));
    const date = fmtDisplay(photo.dateTaken);
    const label = compact([title, meta, date]);
    const description = escA(photoDescription(photo));
    const ratio = photo.previewRatio || PHOTO_NOTES[photo.id]?.[0] || 0.75;
    return `
      <button type="button" class="photo-brick" style="--ratio:${ratio}" data-photo-id="${escA(photo.id)}" aria-label="Open ${escA(label)}" aria-description="${description}">
        <img src="${escA(src)}" alt="${description}" loading="lazy" decoding="async" fetchpriority="low" />
        <span class="photo-caption">
          <span class="photo-brick-title">${esc(title)}</span>
          <span class="photo-brick-meta">${esc(meta)}</span>
          <span class="photo-brick-date">${esc(date)}</span>
        </span>
      </button>`;
  }).join("")}</div>`;
}

function emptyActions(noPhotos) {
  if (noPhotos && state.ownerMode) {
    return `<button type="button" class="btn" data-open-upload="1">Upload photographs</button>`;
  }
  if (noPhotos) {
    return `<a class="btn" href="mailto:${escA(SITE.email)}">Get in touch</a>`;
  }
  return `<button type="button" class="btn-quiet" data-reset-gallery="1">Clear filters</button>`;
}

function setActiveAlbum(albumName, { scrollIntoView = false, historyMode = "push" } = {}) {
  state.activeAlbum = albumName;
  state.activeId = null;
  state.searchQ = "";
  document.getElementById("searchInput").value = "";
  closeOverlay("detailOverlay");
  commitPortfolioUrl(activePortfolioRoute(""), { mode: historyMode, photoEntry: false });
  renderFilters();
  renderProjectIntro();
  renderGallery();
  updateViewMeta();
  if (scrollIntoView) {
    document.getElementById("gallery").focus({ preventScroll: true });
    document.getElementById("gallery").scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }
}

function resetGallery() {
  setActiveAlbum("all");
  document.getElementById("searchInput").focus();
}

function openDetail(id, { historyMode = "push", opener } = {}) {
  const photo = state.photos.find(item => item.id === id);
  if (!photo) return;
  state.viewerScope = viewerScope(id);
  state.activeId = id;
  commitPortfolioUrl(activePortfolioRoute(id), {
    mode: historyMode,
    photoEntry: historyMode === "push" || Boolean(history.state?.portfolioPhotoEntry)
  });
  renderDetail(photo);
  openOverlay("detailOverlay", opener);
  updateViewMeta();
}

function setPhotoOnly(enabled) {
  const button = document.getElementById("detailExpand");
  const overlay = document.getElementById("detailOverlay");
  overlay.classList.toggle("photo-only", enabled);
  button.setAttribute("aria-expanded", String(!enabled));
  document.getElementById("detailInfo").hidden = enabled;
  button.title = enabled ? "Show details" : "Hide details";
  button.setAttribute("aria-label", button.title);
  button.querySelector("span").textContent = button.title;
  overlay.scrollTop = 0;
}

function renderDetail(photo, { retryImage = false } = {}) {
  const photos = filtered(state.viewerScope || state);
  const focused = document.activeElement;
  const replacesFocus = Boolean(focused?.closest("#detailShareActions, #detailActions, #detailError"));
  const index = photos.findIndex(item => item.id === photo.id);
  const image = document.getElementById("detailImg");
  detailRenderKey = buildDetailRenderKey(photo);

  const { activeAlbum, searchQ } = state.viewerScope || state;
  const album = activeAlbum === "all" ? "Archive" : activeAlbum === "starred" ? "Featured" : activeAlbum;
  const scope = searchQ ? "Search results" : album.length > 20 ? "Collection" : album;
  const status = index >= 0 ? `${index + 1} of ${photos.length}` : "1 of 1";
  setText("detailScope", scope);
  setText("detailCounter", status);
  document.getElementById("detailTitle").textContent = photo.title || "Untitled";
  const descEl = document.getElementById("detailDesc");
  descEl.textContent = photo.description || "";
  descEl.hidden = !photo.description;
  document.getElementById("detailCounter").dataset.compact = status.replace(" of ", "/");
  setText("viewerStatus", compact([photo.title || "Untitled", searchQ ? "Search results in " + album : album, status]));

  const detailSrc = viewerImageUrl(photo, "w_2000,q_auto,f_auto", retryImage);
  image.alt = photoDescription(photo);
  const imageError = document.getElementById("detailError");
  imageError.hidden = true;
  image.style.opacity = "0";
  image.onload = () => { image.style.opacity = "1"; };
  image.onerror = () => { imageError.hidden = false; };
  if (detailSrc) {
    image.src = detailSrc;
    if (image.complete && image.naturalWidth) image.style.opacity = "1";
  } else {
    image.removeAttribute("src");
    imageError.hidden = false;
  }

  document.getElementById("detailShareActions").innerHTML = shareActionsMarkup(
    "photo",
    photo.id,
    `photograph: ${photo.title || "Untitled"}`
  );

  const publicMeta = [
    ["Location", publicLocation(photo.location)],
    ["Collection", photo.series],
    ["Date", fmtDisplay(photo.dateTaken)],
    ["Camera", state.ownerMode ? photo.camera : str(photo.camera).replace(/^Apple\s*(?:·\s*)?(?=iPhone\b)/i, "")]
  ];

  const ownerMeta = [
    ["Lens", photo.lens || "-"],
    ["Aperture", photo.aperture || "-"],
    ["Shutter", photo.shutterSpeed || "-"],
    ["ISO", photo.iso || "-"],
    ["Focal length", photo.focalLength || "-"],
    ["Coordinates", photo.coordinates || "-"],
    ["Added", fmtDateTime(photo.uploadedAt) || "-"]
  ];

  const meta = state.ownerMode ? [...publicMeta, ...ownerMeta] : publicMeta.filter(([, value]) => value);
  document.getElementById("detailMeta").innerHTML = meta.map(([key, value]) => `
    <div class="meta-cell"><dt>${esc(key)}</dt><dd>${esc(value || "—")}</dd></div>`).join("");

  syncNavigationPair(document.getElementById("prevBtn"), document.getElementById("nextBtn"),
    index <= 0, index < 0 || index >= photos.length - 1);

  if (state.ownerMode) {
    const starred = photo.starred;
    const coverAction = photo.series && photo.cloudinaryId
      ? `<button class="btn-quiet" data-action="set-cover" data-photo-id="${escA(photo.id)}">Set as collection cover</button>`
      : "";
    document.getElementById("detailActions").innerHTML = `
      <button class="star-toggle-btn ${starred ? "starred" : ""}" data-action="star" data-photo-id="${escA(photo.id)}" aria-pressed="${starred}" title="${starred ? "Unfeature" : "Mark as featured"}" aria-label="${starred ? "Unfeature photograph" : "Mark photograph as featured"}">
        ${starred ? "★" : "☆"}
      </button>
      <button class="btn-ghost" data-action="edit" data-photo-id="${escA(photo.id)}">Edit</button>
      ${coverAction}
      <button class="btn-quiet" data-action="download" data-photo-id="${escA(photo.id)}">Download</button>
      <button class="btn-danger" data-action="delete" data-photo-id="${escA(photo.id)}">Delete</button>
      <button class="btn-quiet" data-action="close">Close</button>`;
  } else {
    document.getElementById("detailActions").innerHTML = `
      <a class="btn" href="${escA(buildInquiryLink(photo))}">Inquire about this photograph</a>`;
  }
  // Arrow navigation can replace a focused share or inquiry control.
  // Keep keyboard focus inside the dialog on a persistent, visible button.
  if (replacesFocus) document.querySelector(".detail-close").focus({ preventScroll: true });
}

function navDetail(direction) {
  const photos = filtered(state.viewerScope || state);
  const index = photos.findIndex(photo => photo.id === state.activeId);
  if (index === -1) return;
  const next = photos[index + direction];
  if (!next) return;
  state.activeId = next.id;
  commitPortfolioUrl(activePortfolioRoute(next.id), {
    mode: "replace",
    photoEntry: Boolean(history.state?.portfolioPhotoEntry)
  });
  renderDetail(next);
  document.getElementById("detailOverlay").scrollTop = 0;
  document.getElementById("detailInfo").scrollTop = 0;
  updateViewMeta();
}

async function toggleStar(id) {
  const photo = state.photos.find(item => item.id === id);
  if (!photo || !state.ownerMode) return;

  const previous = photo.starred;
  photo.starred = !photo.starred;
  renderDetail(photo);
  renderGallery();
  renderFilters();
  renderHero();

  try {
    await sbToggleStar(id, photo.starred);
    if (state.viewerScope?.activeAlbum === "starred" && !photo.starred) {
      state.activeAlbum = "all";
      state.viewerScope = viewerScope(id);
      commitPortfolioUrl(activePortfolioRoute(photo.id), {
        mode: "replace",
        photoEntry: Boolean(history.state?.portfolioPhotoEntry)
      });
      renderFilters();
      renderProjectIntro();
      renderGallery();
      renderDetail(photo);
    }
    setStatus(photo.starred ? "Marked as featured." : "Removed from featured.");
  } catch (err) {
    console.error(err);
    photo.starred = previous;
    renderDetail(photo);
    renderGallery();
    renderFilters();
    renderHero();
    setStatus(`Feature update failed: ${err.message}`);
  }
}

async function setAlbumCover(id) {
  const photo = state.photos.find(item => item.id === id);
  if (!photo || !state.ownerMode || !photo.series || !photo.cloudinaryId) return;

  try {
    const existing = state.albums.find(album => album.name === photo.series);
    await sbAlbumUpsert({
      name: photo.series,
      description: existing?.description || "",
      coverCloudinaryId: photo.cloudinaryId,
      sortOrder: existing?.sortOrder || 0
    });
    await refresh();
    setStatus("Collection cover updated.");
  } catch (err) {
    console.error(err);
    setStatus(`Could not update collection cover: ${err.message}`);
  }
}

function downloadPhoto(id) {
  const photo = state.photos.find(item => item.id === id);
  if (!photo?.cloudinaryId) return;
  const path = photo.cloudinaryId.startsWith("/") ? photo.cloudinaryId : `/${photo.cloudinaryId}`;
  const url = `${IMAGEKIT_BASE_URL}${path}?ik-attachment=true`;
  const link = Object.assign(document.createElement("a"), {
    href: url,
    download: (photo.title || "photo") + (path.match(/\.(?:webp|jpe?g|png)$/i)?.[0] || ".jpg"),
    target: "_blank"
  });
  link.click();
}

function buildInquiryLink(photo) {
  const subject = `Inquiry about ${photo.title || "a photograph"}`;
  const body = [
    `Hi ${SITE.name.split(" ")[0]},`,
    "",
    `I'm interested in \"${photo.title || "this photograph"}\"${photo.series ? ` from ${photo.series}` : ""}.`,
    "",
    `Photograph: ${buildPortfolioUrl({ photo: photo.id }, { share: true }).href}`,
    "",
    "Could you share pricing or print details?",
    ""
  ].join("\n");
  return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function startEdit(id) {
  const photo = state.photos.find(item => item.id === id);
  if (!photo || !state.ownerMode) return;
  state.reviewMode = "edit";
  state.reviewQueue = [makeDraft(photo)];
  closeDetailProgrammatically();
  renderReview();
  openOverlay("reviewOverlay");
  setStatus("Editing photograph.");
}

function confirmDelete(id) {
  const photo = state.photos.find(item => item.id === id);
  if (!photo || !state.ownerMode) return;
  state.pendingDeleteId = id;
  document.getElementById("confirmMsg").textContent = `Delete \"${photo.title || "Untitled"}\" permanently? This cannot be undone.`;
  openOverlay("confirmOverlay");
}

function openAlbumEditor(name) {
  const isNew = !name;
  const album = state.albums.find(item => item.name === name);

  document.getElementById("albumModalLabel").textContent = isNew ? "Create collection" : "Edit collection";
  document.getElementById("albumModalTitle").textContent = isNew ? "New collection" : name;
  document.getElementById("albumNameField").value = name || "";
  document.getElementById("albumNameField").readOnly = !isNew;
  document.getElementById("albumNameNote").textContent = isNew ? "" : "Collection name cannot be changed here.";
  document.getElementById("albumDescField").value = album?.description || "";
  document.getElementById("albumSortField").value = album?.sortOrder > 0 ? String(album.sortOrder) : "";
  document.getElementById("albumErr").textContent = "";
  document.getElementById("albumDeleteBtn").classList.toggle("hidden", isNew);

  state.editingAlbum = isNew ? null : name;
  openOverlay("albumOverlay");
  if (isNew) requestAnimationFrame(() => document.getElementById("albumNameField").focus());
}

function isArchiveFilter(name) {
  return name === "all" || name === "starred";
}

async function saveAlbum(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const name = str(fd.get("name"));
  const description = str(fd.get("description"));
  const sortRaw = str(fd.get("sortOrder"));
  const sortOrder = sortRaw === "" ? 0 : Number(sortRaw);

  if (!name) {
    document.getElementById("albumErr").textContent = "Collection name is required.";
    return;
  }

  if (isArchiveFilter(name)) {
    setText("albumErr", "Choose a different collection name. This one is used by an archive filter.");
    return;
  }

  if (!state.editingAlbum && state.albums.some(album => album.name === name)) {
    document.getElementById("albumErr").textContent = "A collection with this name already exists.";
    return;
  }

  if (sortRaw !== "" && (!Number.isInteger(sortOrder) || sortOrder < 1)) {
    document.getElementById("albumErr").textContent = "Collection order must be a whole number greater than 0.";
    return;
  }

  const existing = state.albums.find(album => album.name === (state.editingAlbum || name));
  const album = {
    name: state.editingAlbum || name,
    description,
    coverCloudinaryId: existing?.coverCloudinaryId || "",
    sortOrder
  };

  try {
    await sbAlbumUpsert(album);
    closeOverlay("albumOverlay");
    const wasEditing = !!state.editingAlbum;
    state.editingAlbum = null;
    await refresh();
    setStatus(wasEditing ? "Collection updated." : "Collection saved.");
  } catch (err) {
    console.error(err);
    document.getElementById("albumErr").textContent = err.message || "Could not save collection.";
  }
}

async function deleteAlbum() {
  if (!state.editingAlbum) return;
  const name = state.editingAlbum;
  const hasPhotos = state.photos.some(photo => photo.series === name);
  if (hasPhotos) {
    document.getElementById("albumErr").textContent = "This collection still has photographs. Retag or remove them before deleting the collection.";
    return;
  }

  try {
    await sbAlbumDelete(name);
    closeOverlay("albumOverlay");
    state.editingAlbum = null;
    await refresh();
    setStatus("Collection deleted.");
  } catch (err) {
    console.error(err);
    document.getElementById("albumErr").textContent = err.message || "Could not delete collection.";
  }
}

function photoTimestamp(photo) {
  const source = photo.dateTaken || photo.uploadedAt;
  const time = parseDate(source).getTime();
  return Number.isFinite(time) ? time : Date.now();
}

function formatAlbumDateSpan(group) {
  if (!group.latestTimestamp) return "Recently added";
  const latest = fmtMonthYear(group.latestTimestamp);
  const earliest = group.earliestTimestamp && fmtMonthYear(group.earliestTimestamp);
  return earliest && earliest !== latest ? `${earliest} – ${latest}` : latest;
}

function fmtMonthYear(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently added";
  return new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short" }).format(date);
}

function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

function compact(values) {
  return values.map(str).filter(Boolean).join(" · ");
}

// Check each imported component and the combined field. Camera software
// sometimes prefixes a place with its coordinates.
const COORD_ONLY = /^-?\d{1,3}(?:\.\d+)?\s*,\s*-?\d{1,3}(?:\.\d+)?$/;
function containsCoordinates(value) {
  const text = str(value);
  return COORD_ONLY.test(text)
    || /(?:^|[^\d.])[+-]?\d{1,3}(?:\.\d+)?\s*°?\s*[NS]?\s*[,;]\s*[+-]?\d{1,3}(?:\.\d+)?(?:\s*°?\s*[EW])?(?=$|[^\d\w])/i.test(text)
    || /\d{1,3}\s*°\s*\d{1,2}\s*['′]/.test(text);
}

function publicLocation(value) {
  const v = str(value);
  return containsCoordinates(v) ? "" : v;
}

function uniq(values) {
  return [...new Set(values.map(str).filter(Boolean))];
}

function str(value) {
  return typeof value === "string" ? value.trim() : (value == null ? "" : String(value).trim());
}

function genId() {
  return window.crypto?.randomUUID?.() ?? (Date.now() + "-" + Math.random().toString(36).slice(2));
}

function esc(value) {
  return str(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escA(value) {
  return esc(value);
}

function fmtDateInput(value) {
  if (!value) return "";
  let cleanValue = value;
  if (typeof value === "string" && /^\d{4}:\d{2}:\d{2}/.test(value)) {
    cleanValue = value.replace(/^(\d{4}):(\d{2}):(\d{2})/, "$1-$2-$3");
  }
  const date = cleanValue instanceof Date ? cleanValue : new Date(cleanValue);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

// Date-only strings ("2026-02-19") parse as UTC midnight, which is the
// previous day anywhere west of UTC. Parse them as local dates instead.
function parseDate(value) {
  if (value instanceof Date) return value;
  const s = str(value);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return new Date(s || NaN);
}

function fmtDisplay(value) {
  if (!value) return "";
  const date = parseDate(value);
  if (Number.isNaN(date.getTime())) return str(value);
  return new Intl.DateTimeFormat(undefined, { year: "numeric", month: "long", day: "numeric" }).format(date);
}

function fmtDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return str(value);
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
}

function fmtAperture(value) {
  if (value == null || value === "") return "";
  const num = Number(value);
  if (!Number.isFinite(num)) return str(value);
  return `f/${num % 1 === 0 ? num.toFixed(0) : num.toFixed(1).replace(/\.0$/, "")}`;
}

function fmtShutter(value) {
  if (value == null || value === "") return "";
  const num = Number(value);
  if (!Number.isFinite(num)) return str(value);
  if (num >= 1) return `${num % 1 === 0 ? num.toFixed(0) : num.toFixed(1).replace(/\.0$/, "")} sec`;
  const denominator = Math.round(1 / num);
  return denominator > 0 ? `1/${denominator} sec` : `${num.toFixed(3)} sec`;
}

function fmtFocal(value) {
  if (value == null || value === "") return "";
  const num = Number(value);
  if (!Number.isFinite(num)) return str(value);
  return `${num % 1 === 0 ? num.toFixed(0) : num.toFixed(1).replace(/\.0$/, "")}mm`;
}

function titleize(name) {
  if (!name) return "Untitled";
  const source = String(name).normalize("NFC").replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  return source ? source.replace(/^\p{Ll}/u, match => match.toUpperCase()) : "Untitled";
}

function viewerImageUrl(photo, transforms, retryImage) {
  const src = cloudinaryUrl(photo.cloudinaryId, transforms);
  if (!retryImage || !src) return src;
  // WebKit can reuse a failed image response when the exact URL is reassigned.
  const url = new URL(src);
  url.searchParams.set("retry", String(Date.now()));
  return url.href;
}

function cloudinaryUrl(filePath, transforms) {
  if (!filePath) return "";
  const path = filePath.startsWith("/") ? filePath : `/${filePath}`;
  if (!transforms) return `${IMAGEKIT_BASE_URL}${path}`;
  const ikTransforms = transforms
    .replace(/fl_attachment[^,]*/g, "")
    .replace(/c_fill,?/g, "")
    .replace(/([a-z]{1,2})_/g, "$1-")
    .replace(/^,|,$/g, "")
    .replace(/,,+/g, ",");
  return ikTransforms
    ? `${IMAGEKIT_BASE_URL}/tr:${ikTransforms}${path}`
    : `${IMAGEKIT_BASE_URL}${path}`;
}

function toRow(photo) {
  const row = {
    id: photo.id,
    cloudinary_id: photo.cloudinaryId || null,
    title: photo.title || "",
    description: photo.description || "",
    series: photo.series || "",
    date_taken: photo.dateTaken || "",
    location: photo.location || "",
    camera: photo.camera || "",
    lens: photo.lens || "",
    aperture: photo.aperture || "",
    shutter_speed: photo.shutterSpeed || "",
    iso: photo.iso || "",
    focal_length: photo.focalLength || "",
    uploaded_at: photo.uploadedAt || new Date().toISOString(),
    order_timestamp: photo.orderTimestamp || Date.now(),
    starred: photo.starred || false
  };
  // Only write coordinates when we actually hold a value; an upsert that
  // omits the column leaves whatever is stored untouched.
  if (typeof photo.coordinates === "string") row.coordinates = photo.coordinates;
  return row;
}

function fromRow(row) {
  return {
    id: row.id,
    cloudinaryId: row.cloudinary_id,
    title: row.title,
    description: row.description,
    series: row.series,
    dateTaken: row.date_taken,
    location: row.location,
    coordinates: Object.prototype.hasOwnProperty.call(row, "coordinates")
      ? (row.coordinates || "")
      : undefined,
    camera: row.camera,
    lens: row.lens,
    aperture: row.aperture,
    shutterSpeed: row.shutter_speed,
    iso: row.iso,
    focalLength: row.focal_length,
    uploadedAt: row.uploaded_at,
    orderTimestamp: row.order_timestamp,
    starred: row.starred || false
  };
}

// Public fields mirror the database column grant and exclude private coordinates and tags.
const SB_PUBLIC_COLS = "id,cloudinary_id,title,description,series,date_taken,location,camera,lens,aperture,shutter_speed,iso,focal_length,uploaded_at,order_timestamp,starred";
const SB_ALBUMS_PUBLIC_COLS = "name,description,cover_cloudinary_id,sort_order,created_at";

async function sbReadAll(table, columns, order, label) {
  const rows = [];
  const key = table === SB_TABLE ? "id" : "name";
  const seen = new Set();
  let total;

  while (true) {
    const start = rows.length;
    const end = start + SB_PAGE_SIZE - 1;
    const res = await fetchWithTimeout(
      `${SUPABASE_URL}/rest/v1/${table}?select=${columns}&order=${order}`,
      { headers: { ...SB_HDR, Range: `${start}-${end}`, ...(start === 0 ? { Prefer: "count=exact" } : {}) } }
    );
    if (!res.ok) {
      throw new Error(`${label} fetch failed (HTTP ${res.status})`);
    }

    const page = await res.json();
    if (!Array.isArray(page) || page.length > SB_PAGE_SIZE) throw new Error(`${label} fetch returned invalid data`);
    for (const entry of page) {
      const id = entry?.[key];
      if (typeof id !== "string" || !id || seen.has(id)) throw new Error(`${label} fetch returned incomplete or repeated data`);
      seen.add(id);
      rows.push(entry);
    }
    // A Supabase page can be shorter than the requested range. Keep the
    // first exact count when later responses omit the total.
    const count = /\/(\d+)$/.exec(res.headers.get("content-range") || "");
    if (count) total = Number(count[1]);
    if (total === undefined) {
      if (page.length < SB_PAGE_SIZE) return rows;
    } else {
      if (rows.length === total) return rows;
      if (!page.length || rows.length > total) throw new Error(`${label} fetch was incomplete`);
    }
  }
}

async function sbGetAll() {
  return (await sbReadAll(SB_TABLE, SB_PUBLIC_COLS, "order_timestamp.desc,id.asc", "Photos")).map(fromRow);
}

// Owner mode needs the private columns too; those come through the
// session-authenticated function, never the anon key.
async function sbGetAllOwner() {
  const res = await authedFetch("db-write", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ table: "photos", op: "select" })
  });
  if (!res.ok) throw new Error(`Photos fetch failed (HTTP ${res.status})`);
  return (await res.json()).map(fromRow);
}

async function dbWrite(payload, label) {
  const res = await authedFetch("db-write", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const responseText = await res.text();
  if (!res.ok) {
    const message = res.headers.get("content-type")?.includes("text/plain") && responseText.length < 260
      ? responseText : label + " failed. Check your connection and retry.";
    const error = new Error(message || `HTTP ${res.status}`);
    error.httpStatus = res.status;
    throw error;
  }
  try {
    const result = JSON.parse(responseText);
    if (result && typeof result === "object" && !Array.isArray(result)) return result;
  } catch {
    // An HTML error page or an empty response is never a confirmed write.
  }
  throw new Error("The archive did not confirm this save. Please retry.");
}

async function sbUpsert(photo, creating = false) {
  const result = await dbWrite({ table: "photos", op: creating ? "publish" : "upsert", row: toRow(photo) }, "Photo save");
  if (creating && (result.saved !== true || result.id !== photo.id || result.cloudinary_id !== photo.cloudinaryId)) {
    throw new Error("The archive did not confirm this photograph. Retry the same upload.");
  }
}

async function sbDelete(id) {
  try {
    const outcome = await dbWrite(
      { table: "photos", op: "delete", filterValue: String(id) },
      "Photo delete"
    );
    const validDatabase = ["deleted", "not_found", "completed"].includes(outcome?.database);
    const validCleanup = typeof outcome?.imageCleanup === "string" && outcome.imageCleanup.length > 0;
    if (!validDatabase || !validCleanup) {
      throw new Error("The server returned an invalid delete result.");
    }
    return outcome;
  } catch (err) {
    if (err?.httpStatus < 500 || err?.message === "Session expired.") throw err;
    const deleteError = new Error(err?.message || "The delete result could not be confirmed.");
    deleteError.deleteIndeterminate = true;
    throw deleteError;
  }
}

async function sbToggleStar(id, starred) {
  await dbWrite({ table: "photos", op: "patch", filterValue: String(id), row: { starred } }, "Star update");
}

function fromAlbumRow(row) {
  return {
    name: row.name,
    description: row.description || "",
    coverCloudinaryId: row.cover_cloudinary_id || "",
    sortOrder: row.sort_order || 0,
    createdAt: row.created_at
  };
}

function toAlbumRow(album) {
  return {
    name: album.name,
    description: album.description || "",
    cover_cloudinary_id: album.coverCloudinaryId || "",
    sort_order: album.sortOrder || 0
  };
}

async function sbAlbumsGetAll() {
  return (await sbReadAll(SB_ALBUMS_TABLE, SB_ALBUMS_PUBLIC_COLS, "sort_order.asc,name.asc", "Albums")).map(fromAlbumRow);
}

async function sbAlbumUpsert(album) {
  await dbWrite({ table: "albums", op: "upsert", row: toAlbumRow(album) }, "Album save");
}

async function sbAlbumDelete(name) {
  await dbWrite({ table: "albums", op: "delete", filterValue: String(name) }, "Album delete");
}
