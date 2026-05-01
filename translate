#!/usr/bin/env bash
set -e
set -u
set -o pipefail

exec deno run --allow-net=127.0.0.1:11434 "$(dirname "$0")/main.ts" "$@"
