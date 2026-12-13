#!/bin/zsh
set -eu
cd "${0:A:h}/.."
node blender/export.cjs
exec /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 -P blender/render.py
