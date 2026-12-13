#!/usr/bin/env bash
# Publish to the local Verdaccio registry (http://localhost:4873).
# Verdaccio lives in "$TMPDIR/opencode/verdaccio". See CONTRIBUTING.md.
set -euo pipefail

VERDACCIO_DIR="${TMPDIR}opencode/verdaccio"
NPMRC="$VERDACCIO_DIR/npmrc"
REGISTRY="http://localhost:4873"

if ! curl -sf "$REGISTRY/-/ping" >/dev/null; then
  echo "Local registry is not running. Start it with:"
  echo "  cd \"$VERDACCIO_DIR\" && ./node_modules/.bin/verdaccio --config ./config.yaml"
  exit 1
fi

cd "$(dirname "$0")/.."

# publishConfig points to npmjs.org and would override the local registry.
# Remove it for this publish and restore package.json afterwards.
cp package.json package.json.bak
trap 'mv package.json.bak package.json' EXIT

node -e "
  const fs = require('fs');
  const pkg = JSON.parse(fs.readFileSync('package.json'));
  delete pkg.publishConfig;
  fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n');
"

npm publish --userconfig "$NPMRC"
