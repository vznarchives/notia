#!/bin/sh
# Notia dev server with extra memory: the ported template pages are large.
cd "$(dirname "$0")/.." && NODE_OPTIONS=--max-old-space-size=8192 exec npm run dev -- --port 3217
