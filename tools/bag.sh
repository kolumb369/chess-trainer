#!/usr/bin/env bash
cd ~/chess-trainer || exit 1
OUT="$(cat PROJECT_MAP.md)"
if [ -n "$1" ] && [ -f "$1" ]; then
  OUT="$OUT

## Файл: $1
$(cat "$1")"
fi
if command -v termux-clipboard-set >/dev/null 2>&1; then
  printf "%s
" "$OUT" | termux-clipboard-set
  echo "COPIED TO CLIPBOARD"
else
  printf "%s
" "$OUT"
fi
