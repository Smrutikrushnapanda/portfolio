#!/bin/sh
# Run from the portfolio root after editing the JavaScript modules.
set -eu
cd "$(dirname "$0")"
if [ -x .preview-tools/node_modules/.bin/esbuild ]; then
  set -- .preview-tools/node_modules/.bin/esbuild
else
  set -- npx --yes esbuild@0.28.2
fi
"$@" assets/studio/main.js --bundle --format=iife --minify --target=es2020 --outfile=assets/studio/portfolio.min.js
