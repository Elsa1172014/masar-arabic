#!/bin/sh
# Concatenate the source parts into the single-page app served by Vercel.
set -e
cd "$(dirname "$0")"
cat src/head.html src/c1.js src/c2.js src/c3.js src/c4.js src/c5.js src/app.js src/app2b.js src/cloud.js src/tail.html > index.html
mkdir -p dist && cp index.html dist/index.html
echo "built index.html ($(wc -c < index.html) bytes)"
