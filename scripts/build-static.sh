#!/usr/bin/env bash
# Builds the story into a self-contained static website: index.html, assets/ (JS, CSS, images, video).
#
#   scripts/build-static.sh            -> ./site
#   scripts/build-static.sh some/dir   -> ./some/dir
#
# Paths are relative (--base ./), so the folder can be uploaded anywhere: a domain root,
# a subfolder, GitHub Pages, Netlify, S3... It needs to be served over http(s);
# opening index.html straight from disk (file://) won't run the JavaScript.
# To try it locally:  npx vite preview --outDir site   (or: python3 -m http.server -d site)
set -euo pipefail

cd "$(dirname "$0")/.."
OUT="${1:-site}"

[ -d node_modules ] || npm install

npx vite build --base ./ --outDir "$OUT" --emptyOutDir

echo
echo "Static site written to $OUT/ ($(du -sh "$OUT" | cut -f1))"
