"use strict";

// These are loaded only when an owner selects files. Local, versioned copies
// keep imports independent of third-party scripts and network permissions.
const photoTools = {
  exifr: "vendor/exifr-7.1.3.js",
  heic2any: "vendor/heic2any-0.0.4.js"
};
const loadingTools = new Map();
const MAX_UPLOAD_MB = 20;
const MAX_DIMENSION = 4800;
const COMPRESS_THRESH = 8;
const MiB = 1024 * 1024;

function loadPhotoTool(name) {
  if (window[name]) return Promise.resolve(window[name]);
  if (loadingTools.has(name)) return loadingTools.get(name);
  const pending = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const finish = () => {
      clearTimeout(timer);
      script.onload = script.onerror = null;
      script.remove();
      if (window[name]) resolve(window[name]);
      else reject(new Error("Could not load the photo reader."));
    };
    const timer = setTimeout(finish, 12000);
    script.src = photoTools[name];
    script.onload = script.onerror = finish;
    document.head.appendChild(script);
  }).finally(() => loadingTools.delete(name));
  loadingTools.set(name, pending);
  return pending;
}

async function withDeadline(promise, ms, message) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(message)), ms); })
    ]);
  } finally {
    clearTimeout(timer);
  }
}

// MIME hints can be absent or wrong on camera imports. Verify the header and
// require a successful decode before anything can reach storage.
async function imageFormat(blob) {
  const bytes = new Uint8Array(await blob.slice(0, 32).arrayBuffer());
  const header = String.fromCharCode(...bytes);
  if (header.startsWith("\xff\xd8\xff")) return "jpeg";
  if (header.startsWith("\x89PNG\r\n\x1a\n")) return "png";
  if (header.startsWith("RIFF") && header.slice(8, 12) === "WEBP") return "webp";
  if (header.slice(4, 8) === "ftyp" && /^(?:heic|heix|hevc|hevx|heim|heis|hevm|hevs|mif1|msf1)$/.test(header.slice(8, 12))) return "heif";
  throw new Error("Choose a JPEG, PNG, WebP or HEIC photograph.");
}

async function decodeImage(blob) {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(blob);
    } catch {
      // Some WebKit versions only decode HEIC via an image element.
    }
  }
  const img = new Image();
  const url = URL.createObjectURL(blob);
  try {
    img.src = url;
    await img.decode();
    if (!img.naturalWidth || !img.naturalHeight) throw new Error();
    return img;
  } catch {
    throw new Error("This image could not be read. Try exporting it as a JPEG.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function decodePhoto(file, format) {
  try {
    return await decodeImage(file);
  } catch (error) {
    if (format !== "heif") throw error;
  }
  try {
    const convert = await loadPhotoTool("heic2any");
    const converted = await withDeadline(convert({ blob: file, toType: "image/jpeg", quality: 0.95 }),
      30000, "HEIC conversion timed out.");
    return await decodeImage(Array.isArray(converted) ? converted[0] : converted);
  } catch {
    throw new Error("Could not convert this HEIC file. Export it as JPEG and try again.");
  }
}

// Strip JPEG camera, location, comment and thumbnail metadata without
// recompressing the image. Keep color profiles and compressed scan data.
// Browsers can decode partial photos. Check the entire marker stream through
// the end of the image, even if we need to bake rotation into a new JPEG.
function damagedImage() {
  throw new Error("This file is incomplete or damaged. Choose a fresh copy.");
}

function cleanJpeg(bytes, orientation) {
  const parts = [];
  let start = 0;
  let pos = 2;
  let scan = false;
  let hasImage = false;
  let bakeRotation = false;
  while (pos < bytes.length) {
    if (scan) {
      pos = bytes.indexOf(0xff, pos);
      if (pos < 0) damagedImage();
    }
    const markerStart = pos;
    if (bytes[pos++] !== 0xff) damagedImage();
    while (bytes[pos] === 0xff) pos++;
    const marker = bytes[pos++];
    if (scan && (marker === 0 || (marker >= 0xd0 && marker <= 0xd7))) continue;
    if (marker === 0xd9 && hasImage) {
      if (bakeRotation) return null;
      if (!parts.length && pos === bytes.length) return true;
      parts.push(bytes.subarray(start, pos));
      return new Blob(parts, { type: "image/jpeg" });
    }
    const length = bytes[pos] * 256 + bytes[pos + 1];
    if (!Number.isFinite(length) || length < 2 || pos + length > bytes.length) damagedImage();
    scan = marker === 0xda;
    if (scan) hasImage = true;
    if (marker === 0xfe || (marker >= 0xe0 && marker <= 0xef)) {
      const header = String.fromCharCode(...bytes.subarray(pos + 2, pos + Math.min(length, 14)));
      if (marker === 0xe1 && orientation !== 1) bakeRotation = true;
      const colorData = (marker === 0xe2 && header.startsWith("ICC_PROFILE\0"))
        || (marker === 0xee && header.startsWith("Adobe") && length === 14)
        || (marker === 0xe0 && header.startsWith("JFIF\0") && length === 16);
      if (!colorData) {
        parts.push(bytes.subarray(start, markerStart));
        start = pos + length;
      }
    }
    pos += length;
  }
  damagedImage();
}

// WebP wraps camera data in a RIFF chunk. The metadata reader can decode
// its TIFF payload directly. Never retain the EXIF chunk in the public file.
function inspectWebp(bytes) {
  if (bytes.length < 20) damagedImage();
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  if (data.getUint32(4, true) + 8 !== bytes.length) damagedImage();
  let pos = 12;
  let clean = true;
  let exif;
  while (pos + 8 <= bytes.length) {
    const chunk = String.fromCharCode(...bytes.subarray(pos, pos + 4));
    if (!["VP8 ", "VP8L", "VP8X", "ALPH", "ICCP"].includes(chunk)) clean = false;
    const size = data.getUint32(pos + 4, true);
    if (pos + 8 + size > bytes.length) damagedImage();
    if (chunk === "EXIF") {
      const payload = bytes.subarray(pos + 8, pos + 8 + size);
      exif = String.fromCharCode(...payload.subarray(0, 6)) === "Exif\0\0"
        ? payload.subarray(6) : payload;
    }
    pos += 8 + size + (size & 1);
  }
  if (pos !== bytes.length) damagedImage();
  return { clean, exif };
}

async function inspectContainer(file, format, orientation) {
  if (format === "png") {
    const tail = new Uint8Array(await file.slice(-12).arrayBuffer());
    if (String.fromCharCode(...tail) !== "\0\0\0\0IEND\xaeB\x60\x82") damagedImage();
  }
  if (format !== "jpeg" && format !== "webp") return null;
  const bytes = new Uint8Array(await file.arrayBuffer());
  const clean = format === "jpeg" ? cleanJpeg(bytes, orientation) : inspectWebp(bytes).clean;
  if (file.size > COMPRESS_THRESH * MiB) return null;
  return clean === true ? file : clean;
}

async function encodePhoto(bitmap) {
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  try {
    const ctx = canvas.getContext("2d", { alpha: false });
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.94, 0.88, 0.82, 0.75, 0.65, 0.55]) {
      const result = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", quality));
      if (result?.size && result.size <= MAX_UPLOAD_MB * MiB) return result;
    }
    throw new Error("Export a smaller JPEG and try again.");
  } finally {
    canvas.width = canvas.height = 0;
  }
}

async function prepareFile(file, format, orientation) {
  let blob = await inspectContainer(file, format, orientation);
  const bitmap = await decodePhoto(file, format);
  try {
    if (!blob) blob = await encodePhoto(bitmap);
    if (!blob.size || blob.size > MAX_UPLOAD_MB * MiB) {
      throw new Error(`The processed file exceeds ${MAX_UPLOAD_MB} MB. Try a smaller copy.`);
    }
    const output = await imageFormat(blob);
    if (!["jpeg", "webp"].includes(output)) throw new Error("Could not prepare a JPEG or WebP.");
    // Neither the original filename nor its folder is sent to storage.
    const ext = output === "jpeg" ? "jpg" : "webp";
    return new File([blob], `photo.${ext}`, { type: "image/" + output });
  } finally {
    bitmap.close?.();
  }
}
