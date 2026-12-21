#!/usr/bin/env bash
# Build the SiYuan bazaar release package.
# - Includes the required root manifest, stylesheet, README files and theme assets.
# - Excludes theme.js (not allowed for new bazaar themes), dotfiles and temp files.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$ROOT/package.zip"

cd "$ROOT"
rm -f "$OUT"

zip -r -q -X "$OUT" \
    theme.json theme.css theme.less \
    README.md README.zh-CN.md LICENSE CHANGELOG.md \
    icon.png preview.png \
    app fonts icon image script static style \
    -x "theme.js" "*/.*" "*.tmp" "*/__MACOSX/*"

echo "Built: $OUT"
unzip -l "$OUT" | sed -n '1,25p'
