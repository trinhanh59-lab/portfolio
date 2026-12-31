#!/bin/sh
set -eu

cd "$(dirname "$0")/.."

# Netlify bundles the owner functions separately. Keep the public directory
# limited to browser assets, even when building from a working checkout.
rm -rf dist
mkdir -p dist/fonts dist/vendor
cp index.html app.js photo-files.js styles.css viewfinder.svg social-preview.png dist/
cp vendor/exifr-7.1.3.js vendor/heic2any-0.0.4.js vendor/exifr-LICENSE.txt vendor/heic2any-LICENSE.txt dist/vendor/
cp fonts/type.css fonts/*.woff2 fonts/*-LICENSE.txt dist/fonts/
