#!/bin/bash
# превью в 4 потока: marsgorod/prev.sh <папка> <ширина> t1 t2 …
export NODE_PATH=$(npm root -g); d=$1; w=$2; shift 2; rm -rf $d; mkdir -p $d; A=("$@"); n=${#A[@]}; q=$(( (n+3)/4 ))
for i in 0 1 2 3; do L=$(IFS=,; echo "${A[*]:$((i*q)):$q}"); [ -n "$L" ] && (timeout 170 node "$(dirname $0)/cap.js" $w preview $d $L 2>&1 | grep -v "GL Driver\|toNonIndexed" | cut -c1-900 | head -20) & done; wait
