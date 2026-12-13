#!/bin/zsh
set -eu
cd "${0:A:h}/.."
for mode in 0 1 2; do
 name=(Noche Ocaso Dia)
 f=$name[$((mode+1))]
 AMBIENTE=$mode SHOT=$f WIDTH=3200 SAMPLES=20 SAVE=1 blender/render.sh
 cwebp -quiet -q 92 -alpha_q 95 "blender/$f.png" -o "blender/$f.webp"
done
