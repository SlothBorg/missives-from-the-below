#!/usr/bin/env bash

dir="./src/content/blog/drafts"
cd "$dir"

shopt -s nullglob
files=( *.md *.mdx )
if (( ${#files[@]} == 0 )); then
    echo "No .md or .mdx files found in $PWD"
    exit 1
fi

echo "Publish:"
select f in "${files[@]}"; do
    [[ -n "$f" ]] && break
    echo "Invalid choice, try again."
done

# set draft to false
sed -i 's/^draft: true$/draft: false/' "$f"

# set updatedDate to today
today=$(date +%F)
sed -i "s/^updatedDate: .*$/updatedDate: $today/" "$f"

# File paths need to be moves up one folder,
# - markdown images:  ](../../../assets/blog/...)
# - mdx imports:      from "../../../components/Gallery.astro" (or assets)
sed -i -E \
    -e 's|]\(\.\./\.\./\.\./assets/blog/|](../../assets/blog/|g' \
    -e "s#^(import .* from ['\"])\.\./\.\./\.\./#\1../../#" \
    "$f"

mv "$f" ../
echo "Published: $f -> $(cd .. && pwd)/$f"
