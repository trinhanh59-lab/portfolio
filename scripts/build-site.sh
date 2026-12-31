#!/bin/sh
set -eu

cd "$(dirname "$0")/.."

# Netlify bundles the owner functions separately. Keep the public directory
# limited to browser assets, even when building from a working checkout.
rm -rf dist
mkdir -p dist/fonts
cp index.html app.js styles.css viewfinder.svg social-preview.png dist/
cp fonts/type.css fonts/*.woff2 fonts/*-LICENSE.txt dist/fonts/
