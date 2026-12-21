#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
SETTING_DIR="src/content/setting"

mapfile -t folders < <(cd "$SETTING_DIR" && find . -mindepth 1 -maxdepth 1 -type d -printf '%P\n' | sort)
if (( ${#folders[@]} == 0 )); then
    echo "No folders found in $SETTING_DIR" >&2
    exit 1
fi

echo "Folder:"
select folder in "${folders[@]}"; do
    [[ -n "$folder" ]] && break
    echo "Invalid choice, try again."
done

read -rp "Title: " title
[ -n "$title" ] || { echo "Title is required." >&2; exit 1; }

read -rp "Tags (comma separated, optional): " tag_input

# "The Old Mill" -> "the-old-mill"
slug=$(echo "${title,,}" | sed -E "s/[^a-z0-9 -]//g; s/ +/-/g; s/-+/-/g; s/^-|-$//g")
[ -n "$slug" ] || { echo "Title needs at least one letter or number." >&2; exit 1; }

file="$SETTING_DIR/$folder/$slug.md"
[ -e "$file" ] && { echo "$file already exists." >&2; exit 1; }

today=$(date +%F)
title=${title//\'/\'\'}

# "game design, ideas" -> "tags:\n- 'game design'\n- 'ideas'"
tags="tags:"
IFS=',' read -ra tag_list <<< "$tag_input"
for tag in "${tag_list[@]}"; do
    tag="${tag#"${tag%%[![:space:]]*}"}" # trim leading spaces
    tag="${tag%"${tag##*[![:space:]]}"}" # trim trailing spaces
    if [ -n "$tag" ]; then
        tags+=$'\n'"- '${tag//\'/\'\'}'"
    fi
done
[ "$tags" = "tags:" ] && tags="tags: []"

cat > "$file" <<EOF
---
title: '$title'
description: '$today - $title'
pubDate: $today
$tags
---

EOF

echo "Created $file"
