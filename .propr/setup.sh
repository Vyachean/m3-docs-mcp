#!/usr/bin/env bash
set -euo pipefail

npm ci

# Playwright can download Chromium as the unprivileged executor user. System
# dependencies are supplied by the executor image; this command does not use
# install-deps (which requires root).
npx playwright install chromium
