#!/usr/bin/env bash
set -euo pipefail

find_render_python() {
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

PYTHON_BIN="$(find_render_python)" || {
  echo "Unable to locate a Python interpreter during Render build." >&2
  exit 1
}

for bin_name in python python3; do
  ln -sf "${PYTHON_BIN}" "/usr/local/bin/${bin_name}" 2>/dev/null || true
done

echo "Configured Render Python compatibility using ${PYTHON_BIN}"
echo "python  -> $(command -v python 2>/dev/null || echo unavailable)"
echo "python3 -> $(command -v python3 2>/dev/null || echo unavailable)"
