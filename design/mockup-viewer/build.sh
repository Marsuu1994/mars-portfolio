#!/usr/bin/env bash
# Builds the mockup viewer (design/README.md › Mockups › Viewing on a phone).
#
# Collects the HTML mockups from the given git refs into <out-dir>, next to the
# viewer page and a manifest it reads, ready to publish as one claude.ai artifact:
#   <out-dir>/index.html            the viewer page (copied from this folder)
#   <out-dir>/mockups.json          the manifest: one entry per mockup
#   <out-dir>/mockups/<ref>/<file>  each mockup, byte for byte as in git
#   <out-dir>/files.json            published path → source path, for the publish call
#
# With no refs it takes every mockup on origin/main, and every mockup that an open
# pull request changes, from that pull request's branch. A ref can also be a commit,
# to show a mockup that is gone from every branch.
#
# Usage: design/mockup-viewer/build.sh <out-dir> [ref ...]
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: $0 <out-dir> [ref ...]" >&2
  exit 1
fi
out=$(realpath -m "$1")
shift

viewer_dir=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
cd "$(git rev-parse --show-toplevel)"
repo=$(gh api repos/{owner}/{repo} --jq .full_name 2>/dev/null || echo Marsuu1994/mars-portfolio)
mockup_dir=design/mockup
git fetch -q origin

# Open pull requests: branch → number, so each entry can name its PR.
declare -A pr_of_branch=()
while IFS=$'\t' read -r branch number; do
  [ -n "$branch" ] && pr_of_branch[$branch]=$number
done < <(gh api "repos/$repo/pulls?state=open&per_page=100" --jq '.[] | [.head.ref, .number] | @tsv')

explicit_refs=$#
refs=("$@")
if [ "$explicit_refs" -eq 0 ]; then
  refs=(origin/main)
  for branch in "${!pr_of_branch[@]}"; do refs+=("origin/$branch"); done
fi

rm -rf "$out"
mkdir -p "$out/mockups"
cp "$viewer_dir/index.html" "$out/index.html"
entries=()

for ref in "${refs[@]}"; do
  if ! git rev-parse --verify -q "$ref^{commit}" >/dev/null; then
    echo "skip $ref: not found (a fork's branch can't be fetched here)" >&2
    continue
  fi
  branch=${ref#origin/}
  is_commit=false
  [[ "$ref" =~ ^[0-9a-f]{7,40}$ ]] && is_commit=true
  slug=$(printf '%s' "$branch" | tr '[:upper:]' '[:lower:]' | tr -c 'a-z0-9' '-' | sed 's/--*/-/g; s/^-//; s/-$//')

  if [ "$explicit_refs" -eq 0 ] && [ "$ref" != origin/main ]; then
    # A pull request's branch: only the mockups it changes, so main's don't show twice.
    files=$(git diff --name-only --diff-filter=AM "origin/main...$ref" -- "$mockup_dir" | grep '\.html$' || true)
  else
    files=$(git ls-tree --name-only "$ref" "$mockup_dir/" | grep '\.html$' || true)
  fi

  for path in $files; do
    file=$(basename "$path")
    name=${file%.html}
    mkdir -p "$out/mockups/$slug"
    git show "$ref:$path" >"$out/mockups/$slug/$file"
    title=$(grep -o -m1 '<title>[^<]*' "$out/mockups/$slug/$file" | sed 's/<title>//' || true)
    sha=$(git log -1 --format=%H "$ref" -- "$path")
    date=$(git log -1 --format=%cI "$ref" -- "$path")
    pr=null
    $is_commit || pr=${pr_of_branch[$branch]:-null}
    label=$branch
    $is_commit && label="commit ${ref:0:7}"
    entries+=("$(jq -n \
      --arg id "$name--$slug" --arg name "$name" --arg title "$title" \
      --arg src "mockups/$slug/$file" --arg ref "$label" --arg sha "$sha" --arg date "$date" \
      --argjson pr "$pr" --arg repo "$repo" --arg path "$path" \
      '{id: $id, name: $name, title: $title, src: $src, ref: $ref, pr: $pr, sha: $sha, date: $date,
        github: "https://github.com/\($repo)/blob/\($sha)/\($path)"}')")
  done
done

printf '%s\n' "${entries[@]}" | jq -s --arg now "$(date -u +%Y-%m-%dT%H:%M:%SZ)" --arg repo "$repo" \
  '{repo: $repo, builtAt: $now, mockups: (sort_by(.date) | reverse)}' >"$out/mockups.json"
(cd "$out" && find mockups -type f -name '*.html' | sort | jq -R . | jq -s '[.[] | {key: ., value: .}] | from_entries + {"mockups.json": "mockups.json"}') >"$out/files.json"

echo "Built $(jq '.mockups | length' "$out/mockups.json") mockup(s) into $out"
