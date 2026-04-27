#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'EOF'
Usage: ./scripts/new.sh <target-dir> [package-name]

Copy template/ into a new project directory and rename the npm package.
If package-name is omitted, the target directory name is used.
EOF
}

if [[ $# -lt 1 || $# -gt 2 ]]; then
  usage >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
TEMPLATE_DIR="${REPO_ROOT}/template"
TARGET_DIR="$1"

if [[ ! -d "${TEMPLATE_DIR}" ]]; then
  echo "Template directory not found: ${TEMPLATE_DIR}" >&2
  exit 1
fi

if [[ -e "${TARGET_DIR}" && ! -d "${TARGET_DIR}" ]]; then
  echo "Target path exists and is not a directory: ${TARGET_DIR}" >&2
  exit 1
fi

if [[ -d "${TARGET_DIR}" ]] && find "${TARGET_DIR}" -mindepth 1 -maxdepth 1 -exec printf x \; -quit | grep -q x; then
  echo "Target directory must be empty: ${TARGET_DIR}" >&2
  exit 1
fi

mkdir -p "${TARGET_DIR}"
cp -R "${TEMPLATE_DIR}/." "${TARGET_DIR}/"
rm -rf "${TARGET_DIR}/dist" "${TARGET_DIR}/node_modules" "${TARGET_DIR}/.vite" "${TARGET_DIR}/coverage"

PACKAGE_SEED="${2:-$(basename "${TARGET_DIR}")}"
PACKAGE_NAME="$(
  python3 - "${TARGET_DIR}/package.json" "${TARGET_DIR}/package-lock.json" "${PACKAGE_SEED}" <<'PY'
import json
import pathlib
import re
import sys

package_json = pathlib.Path(sys.argv[1])
package_lock = pathlib.Path(sys.argv[2])
seed = sys.argv[3]

slug = re.sub(r"[^a-z0-9]+", "-", seed.lower()).strip("-") or "visual-project"
name = f"figma-maker-{slug}"

for path in (package_json, package_lock):
    data = json.loads(path.read_text())
    data["name"] = name
    if path.name == "package-lock.json":
        packages = data.get("packages", {})
        if "" in packages:
            packages[""]["name"] = name
    path.write_text(json.dumps(data, indent=2) + "\n")

print(name)
PY
)"

cat <<EOF
Created project at: ${TARGET_DIR}
Package name: ${PACKAGE_NAME}

Next:
  cd ${TARGET_DIR}
  npm install
  npm run dev
EOF
