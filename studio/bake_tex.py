#!/usr/bin/env python3
"""Готовые текстуры для живой витрины. python3 studio/bake_tex.py  → studio/tex/ (не коммитится, пересобрать 3–4 минуты).
Запускать после любого нового материала, предмета, человека или места."""
import os, sys, json, hashlib, subprocess, tempfile, shutil
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(H, "tex"); MAX = 512
KINDS = ("people0", "people1", "kitchen", "podezd", "props", "tech", "kit", "builds0", "builds1", "builds2", "builds3", "builds4", "worlds0", "worlds1", "worlds2", "worlds3")
ORDER = ("worlds0", "builds0", "builds1", "builds2", "worlds1", "builds3", "builds4", "kitchen", "worlds2", "props", "podezd", "tech", "worlds3", "kit", "people0", "people1")  # долгие вперёд
raw = tempfile.mkdtemp(prefix="bake_")
import time
ps = []
for k in ORDER:  # не больше четырёх браузеров сразу
    while sum(p.poll() is None for p in ps) >= 4: time.sleep(.2)
    ps.append(subprocess.Popen(["node", os.path.join(H, "bake_tex.js"), os.path.join(raw, k), k]))
if any([p.wait() for p in ps]): sys.exit("сборка не удалась")
if os.path.isdir(OUT): shutil.rmtree(OUT)
os.makedirs(OUT)
def prep(a, kind):
    n = a.shape[0]
    if n > MAX: a = a.reshape(MAX, n//MAX, MAX, n//MAX, 3).mean((1, 3))
    if kind == "n":
        v = a/127.5-1; v /= np.linalg.norm(v, axis=2, keepdims=True)+1e-6; a = (v+1)*127.5
    return np.clip(a+.5, 0, 255).astype(np.uint8)
def one(fn):
    key = json.load(open(fn)); d = np.fromfile(fn[:-5]+".bin", np.uint8); n = int((d.size//12)**.5)
    c, nr, ro = [x.reshape(n, n, 4)[..., :3].astype(np.float32) for x in np.split(d, 3)]
    return key, [prep(c, "c"), prep(nr, "n"), prep(ro, "r")]
# порядок листов = порядок мест, чтобы для одного места хватало пары листов
files, seen = [], set()
for k in KINDS:
    for f in sorted(os.listdir(os.path.join(raw, k))):
        if f.endswith(".json") and f not in seen: seen.add(f); files.append(os.path.join(raw, k, f))
with ThreadPoolExecutor(4) as ex: items = list(ex.map(one, files))
SIDE = 4; sheets = {"c": [], "n": []}; where = {}; L = {}
def place(a, s):  # → [лист, x, y, сторона, средний цвет]; одноцветное хранить не нужно
    av = ",".join(str(int(x)) for x in a.mean((0, 1)))
    if (a.max((0, 1)).astype(int)-a.min((0, 1))).max() <= 2: return [av]
    h = s+hashlib.md5(a.tobytes()).hexdigest()
    if h not in where: S = sheets[s]; where[h] = len(S); S.append(a)
    i = where[h]; q = i % SIDE**2
    return [av, f"{s}{i//SIDE**2}."+("webp" if s == "c" else "jpg"), q % SIDE*MAX, q//SIDE*MAX, a.shape[0]]
for key, (c, n, r) in items: L[key] = [place(c, "c"), place(n, "n"), place(r, "n")]
for s, S in sheets.items():
    for j in range(0, len(S), SIDE**2):
        P = S[j:j+SIDE**2]; im = Image.new("RGB", (SIDE*MAX, -(-len(P)//SIDE)*MAX), (128, 128, 200) if s == "n" else (90, 80, 70))
        for q, a in enumerate(P): im.paste(Image.fromarray(a), (q % SIDE*MAX, q//SIDE*MAX))
        fn = os.path.join(OUT, f"{s}{j//SIDE**2}")
        im.save(fn+".webp", quality=84, method=4) if s == "c" else im.save(fn+".jpg", quality=86, subsampling=0)
json.dump(L, open(os.path.join(OUT, "index.json"), "w"), ensure_ascii=False, separators=(",", ":")); shutil.rmtree(raw)
F = os.listdir(OUT); print(len(L), "материалов,", len(F), "файлов,", round(sum(os.path.getsize(os.path.join(OUT, f)) for f in F)/1e6, 1), "МБ")
