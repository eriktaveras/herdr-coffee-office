#!/bin/zsh
set -eu
cd "${0:A:h}"
exec /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 -P crear.py
