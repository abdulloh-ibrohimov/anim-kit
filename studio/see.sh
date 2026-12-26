#!/bin/bash
# показать машину с пяти сторон и в движении + замечания движка: bash studio/see.sh имя [куда.png]
cd "$(dirname "$0")/.." && export NODE_PATH=${NODE_PATH:-$(npm root -g)}; D=$(mktemp -d); O=${2:-/tmp/see_$1.png}
QS="&s=kit&m=$1" timeout 110 node studio/cap.js 540 preview "$D" 0,1,2,3,4,5.35 2>&1 | grep -v "GL Driver"
python3 - "$D" "$O" <<'P' && echo "картинка: $O"; rm -r "$D"
import sys,glob
from PIL import Image
f=sorted(glob.glob(sys.argv[1]+'/t*.png'));M=Image.new('RGB',(1620,1080))
for i,x in enumerate(f): M.paste(Image.open(x).convert('RGB').crop((0,210,540,750)),(540*(i%3),540*(i//3)))
M.save(sys.argv[2])
P
