#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 1 || ! ${1:-} =~ ^v?[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "Usage: $0 <version> (for example, 1.2.3)" >&2
  exit 1
fi

cd "$(dirname "$0")/.."
shared_release="$HOME/.claude/scripts/release.sh"
if [[ ! -x "$shared_release" ]]; then
  echo "Shared release script is missing or not executable: $shared_release" >&2
  exit 1
fi

branch=$(git branch --show-current)
status=$(git status --porcelain)
if [[ "$branch" != main || -n "$status" ]]; then
  echo 'Release Project Hub from a clean checkout of main.' >&2
  exit 1
fi

git fetch --tags origin main
tag="v${1#v}"
if git show-ref --verify --quiet "refs/tags/$tag"; then
  echo "Release tag $tag already exists." >&2
  exit 1
fi
git merge --ff-only FETCH_HEAD

npm run versions:sync
manifest=src/config/project-versions.json
if ! git diff --quiet -- "$manifest"; then
  make verify
  git commit -m 'chore(catalog): refresh project release versions' -- "$manifest"
fi

exec "$shared_release" "$1"
