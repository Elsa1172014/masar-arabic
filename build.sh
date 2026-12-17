#!/bin/sh
# Build one page per ready grade: dist/g<N>.html (grade 10 is also dist/index.html and ./index.html).
# Grade data lives in src/g<N>/ (meta.js c1.js c2.js c3.js c4.js mock.js).
set -e
cd "$(dirname "$0")"
READY=$(ls -d src/g*/ | sed 's#src/g##;s#/##' | sort -n | tr '\n' ',' | sed 's/,$//')
mkdir -p dist
for g in $(echo "$READY" | tr ',' ' '); do
  { cat src/head.html
    echo "const READY=[$READY];"
    cat src/core0.js src/g$g/meta.js src/g$g/c1.js src/g$g/c2.js src/g$g/c3.js src/g$g/c4.js $(ls src/g$g/t*.js 2>/dev/null) $(ls src/g$g/lx*.js 2>/dev/null) src/g$g/mock.js src/exs.js src/app.js src/lesson.js src/app2b.js src/cloud.js src/tail.html
  } > dist/g$g.html
  echo "built dist/g$g.html ($(wc -c < dist/g$g.html) bytes)"
done
cp dist/g10.html dist/index.html
cp dist/g10.html index.html
