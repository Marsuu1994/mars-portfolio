#!/usr/bin/env bash
# Builds the mockup viewer (design/README.md › Mockups › Viewing on a phone).
#
# Collects the HTML mockups from the given git refs into <out-dir>, next to the
# viewer page and a manifest it reads, ready to publish as one claude.ai artifact:
#   <out-dir>/index.html            the viewer page (copied from this folder)
#   <out-dir>/mockups.json          the manifest: one entry per mockup
#   <out-dir>/mockups/<hash>/<file> each mockup as in git, with frame-shim.js added to its head,
#                                   under a hash of the copy, so an unchanged mockup keeps its path
#   <out-dir>/files.json            published path → source path, for the publish call
#
# It takes every mockup on origin/main, and every mockup that an open pull request
# changes, from that pull request's branch. Each extra ref adds every mockup on it;
# a commit shows a mockup that is gone from every branch.
#
# With --published, a file listing the paths the artifact already has (one per line),
# files.json holds only what the artifact doesn't have yet, mockups.json, and null for
# each published mockup that is gone, so a republish uploads just the mockups that changed.
# Without it, files.json holds every file, for the first publish.
#
# Usage: design/mockup-viewer/build.sh <out-dir> [--published <list>] [extra-ref ...]
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: $0 <out-dir> [--published <list>] [ref ...]" >&2
  exit 1
fi
out=$(realpath -m "$1")
shift
published=""
if [ "${1:-}" = "--published" ]; then
  published=$(realpath "$2")
  shift 2
fi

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

# main and every open pull request's branch, then any extra refs given.
pr_refs=()
for branch in "${!pr_of_branch[@]}"; do pr_refs+=("origin/$branch"); done
extra_refs=("$@")
refs=(origin/main "${pr_refs[@]}" "${extra_refs[@]}")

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
  # The ref as a word, so each entry's id (its address in the viewer) stays unique across refs.
  slug=$(printf '%s' "$branch" | tr '[:upper:]' '[:lower:]' | tr -c 'a-z0-9' '-' | sed 's/--*/-/g; s/^-//; s/-$//')

  if [[ " ${pr_refs[*]} " == *" $ref "* ]]; then
    # A pull request's branch: only the mockups it changes, so main's don't show twice.
    files=$(git diff --name-only --diff-filter=AM "origin/main...$ref" -- "$mockup_dir" | grep '\.html$' || true)
  else
    files=$(git ls-tree --name-only "$ref" "$mockup_dir/" | grep '\.html$' || true)
  fi

  for path in $files; do
    file=$(basename "$path")
    name=${file%.html}
    # The copy gets frame-shim.js at the top of its head, so its Design tab shows inside the artifact.
    git show "$ref:$path" | python3 -c '
import re, sys
page = sys.stdin.read()
shim = "<script>\n" + open(sys.argv[1]).read() + "</script>\n"
head = re.search(r"<head[^>]*>", page, re.I)
sys.stdout.write(page[:head.end()] + "\n" + shim + page[head.end():] if head else shim + page)
' "$viewer_dir/frame-shim.js" >"$out/copy.html"
    # Stored under a hash of the copy: an unchanged mockup keeps its path, so a republish can skip it.
    hash=$(sha256sum "$out/copy.html" | cut -c1-12)
    src="mockups/$hash/$file"
    mkdir -p "$out/mockups/$hash"
    mv "$out/copy.html" "$out/$src"
    title=$(grep -o -m1 '<title>[^<]*' "$out/$src" | sed 's/<title>//' || true)
    sha=$(git log -1 --format=%H "$ref" -- "$path")
    date=$(git log -1 --format=%cI "$ref" -- "$path")
    pr=null
    $is_commit || pr=${pr_of_branch[$branch]:-null}
    label=$branch
    $is_commit && label="commit ${ref:0:7}"
    entries+=("$(jq -n \
      --arg id "$name--$slug" --arg name "$name" --arg title "$title" \
      --arg src "$src" --arg ref "$label" --arg sha "$sha" --arg date "$date" \
      --argjson pr "$pr" --arg repo "$repo" --arg path "$path" \
      '{id: $id, name: $name, title: $title, src: $src, ref: $ref, pr: $pr, sha: $sha, date: $date,
        github: "https://github.com/\($repo)/blob/\($sha)/\($path)"}')")
  done
done

printf '%s\n' "${entries[@]}" | jq -s --arg now "$(date -u +%Y-%m-%dT%H:%M:%SZ)" --arg repo "$repo" \
  '{repo: $repo, builtAt: $now, mockups: (sort_by(.date) | reverse)}' >"$out/mockups.json"
# What to upload: every copy, or with --published only the copies the artifact doesn't have,
# plus null for each published mockup no longer listed, which removes it.
(cd "$out" && find mockups -type f -name '*.html' | sort) | python3 -c '
import json, sys
copies = sys.stdin.read().split()
files = {}
if sys.argv[1]:
    published = set(open(sys.argv[1]).read().split())
    files.update({path: path for path in copies if path not in published})
    files.update({path: None for path in sorted(published) if path.startswith("mockups/") and path not in copies})
else:
    files.update({path: path for path in copies})
files["mockups.json"] = "mockups.json"
json.dump(files, open(sys.argv[2], "w"), indent=2)
' "$published" "$out/files.json"

uploads=$(jq '[to_entries[] | select(.value != null)] | length' "$out/files.json")
removals=$(jq '[to_entries[] | select(.value == null)] | length' "$out/files.json")
echo "Built $(jq '.mockups | length' "$out/mockups.json") mockup(s) into $out: $uploads file(s) to upload, $removals to remove"
