#!/usr/bin/env bash
set -euo pipefail

find_python() {
  local candidates=()

  if [[ -n "${VENV_ROOT:-}" ]]; then
    candidates+=(
      "${VENV_ROOT}/bin/python"
      "${VENV_ROOT}/bin/python3"
    )
  fi

  candidates+=(
    "/opt/render/project/src/.venv/bin/python"
    "/opt/render/project/src/.venv/bin/python3"
    "$(command -v python3 2>/dev/null || true)"
    "$(command -v python 2>/dev/null || true)"
  )

  for candidate in "${candidates[@]}"; do
    if [[ -n "${candidate}" && -x "${candidate}" ]]; then
      printf '%s\n' "${candidate}"
      return 0
    fi
  done

  return 1
}

PYTHON_BIN="$(find_python)" || {
  echo "No Python interpreter found for Render startup. Confirm the service runtime is Python or that the Blueprint sync has been applied." >&2
  exit 127
}

echo "Starting ML API with ${PYTHON_BIN}"
exec "${PYTHON_BIN}" -m uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-10000}"
