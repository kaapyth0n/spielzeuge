#!/usr/bin/env bash
# One picture from a written order, drawn with the subscriptions we already have.
#
#   scripts/draw.sh <codex|agy|grok> <order.txt> <picture.png> [reference.png ...]
#
# An existing picture is left alone, so an interrupted queue can simply start
# again. Several at once: start the script several times with & and wait.
# Which tool to take for what: best-practices/pictures.md
set -eu
[ $# -ge 3 ] || { sed -n '2,8p' "$0"; exit 2; }
tool=$1; order=$2; out=$3; shift 3
[ -s "$out" ] && { echo "$out is already there"; exit 0; }
mkdir -p "$(dirname "$out")"
out="$(cd "$(dirname "$out")" && pwd)/$(basename "$out")"
# The tools get a folder of their own and see nothing of the project.
room=$(mktemp -d "${TMPDIR:-/tmp}/draw.XXXXXX")
trap 'rm -rf "$room"' EXIT
names=""
for ref in "$@"; do cp "$ref" "$room/"; names="$names $(basename "$ref")"; done
{
  echo "Draw ONE image with your built-in image generation tool. Do not draw it with code."
  [ -z "$names" ] || echo "Reference images in this directory:$names. Look at them first and pass them to the generator as reference images."
  echo; cat "$order"; echo
  echo "Save the finished picture as out.png in the current directory $room, without changing it. Make no other files. Reply with one line."
} > "$room/order.md"
cd "$room"
began=$(date +%s)
case $tool in
  codex)
    set --
    for ref in $names; do set -- "$@" -i "$ref"; done
    codex exec -s workspace-write --skip-git-repo-check --ephemeral --color never \
      -c 'model_reasoning_effort="low"' -c 'notify=[]' "$@" - < order.md > log.txt 2>&1 & ;;
  agy) agy --mode auto --print-timeout 400s -p "$(cat order.md)" > log.txt 2>&1 < /dev/null & ;;
  grok)
    grok --prompt-file order.md --cwd "$room" --always-approve --no-memory --no-subagents \
      --tools image_gen,image_edit,read_file,run_terminal_cmd > log.txt 2>&1 < /dev/null & ;;
  *) echo "unknown tool: $tool"; exit 2 ;;
esac
job=$!
# Nobody waits longer than eight minutes for one picture.
( sleep 480; kill $job 2> /dev/null ) > /dev/null 2>&1 &
guard=$!
wait $job || true
kill $guard 2> /dev/null || true
if [ ! -s out.png ]; then
  echo "$tool drew nothing, its last words:"; tail -5 log.txt; exit 1
fi
mv out.png "$out"
echo "$tool $(( $(date +%s) - began ))s $(file -b "$out" | cut -d, -f1-3)"
