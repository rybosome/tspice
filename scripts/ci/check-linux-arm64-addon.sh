#!/usr/bin/env bash
set -euo pipefail

export LC_ALL=C
addon=$1
headers=$(readelf --file-header "$addon")
dynamic=$(readelf --dynamic "$addon")

if ! grep -Eq 'Machine:[[:space:]]+AArch64$' <<< "$headers"; then
  echo "Expected an AArch64 ELF addon: $addon" >&2
  exit 1
fi
if grep -q '/nix/store/' <<< "$dynamic"; then
  echo "Unexpected Nix store reference in the addon's dynamic section: $addon" >&2
  exit 1
fi

versions=$(readelf --version-info "$addon")
glibc=$(sed -nE 's/.*Name: GLIBC_([0-9.]+)[[:space:]].*/\1/p' <<< "$versions" | sort -V | tail -n1)
glibcxx=$(sed -nE 's/.*Name: GLIBCXX_([0-9.]+)[[:space:]].*/\1/p' <<< "$versions" | sort -V | tail -n1)

# Ubuntu 22.04 is the build and test baseline for the published addon.
if [[ -z "$glibc" || $(printf '%s\n' "$glibc" "2.35" | sort -V | tail -n1) != "2.35" ]]; then
  echo "Expected glibc requirements within the Ubuntu 22.04 baseline, found ${glibc:-none}." >&2
  exit 1
fi

echo "Verified AArch64 addon (GLIBC_$glibc, GLIBCXX_${glibcxx:-none})"
