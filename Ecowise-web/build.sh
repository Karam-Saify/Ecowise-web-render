#!/usr/bin/env bash
set -euo pipefail

if [[ -d "frontend" ]]; then
  cd frontend
  npm install
  npm run build
fi
