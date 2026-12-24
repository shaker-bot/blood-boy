#!/bin/sh
# Builds platelet/dist/platelet.html: the simulation, the page and nothing else, in one file.
set -eu
cd "$(dirname "$0")/.."
mkdir -p build platelet/dist
blood build platelet.page_step --emit cdylib --target wasm32-unknown-unknown -o build/platelet.wasm
blood run platelet.main
