#!/usr/bin/env python3
"""Собрать каталог заготовок: CATALOG.md и картинки catalog/*.jpg. Запускать после добавления деталей: python3 studio/catalog.py [сколько всего кадров]"""
import subprocess, json, os, sys, tempfile, shutil
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont
R = os.path.dirname(os.path.abspath(__file__)); D = tempfile.mkdtemp(); OUT = R+"/catalog"; os.makedirs(OUT, exist_ok=True)
env = dict(os.environ, QS="&s=catalog"); env.setdefault("NODE_PATH", subprocess.run(["npm", "root", "-g"], capture_output=True, text=True).stdout.strip())
def keys(f, a):  # имена ключей верхнего уровня: их сообщает сама страница
    return subprocess.run(["node", "--input-type=module", "-e", f"import {{{a}}} from '{R}/{f}';console.log(Object.keys({a}).length)"], capture_output=True, text=True, cwd=R)
N = sum(int(x.stdout) for x in (keys("parts.js", "PARTS"), keys("builds.js", "BUILDS"), keys("beasts.js", "KINDS")))+1 if len(sys.argv) < 2 else int(sys.argv[1])
def run(k):
    L = ",".join(str(i) for i in range(k, N, 4))
    r = subprocess.run(["node", R+"/cap.js", "300", "preview", D, L], capture_output=True, text=True, env=env, timeout=170)
    if "ERR" in r.stdout or r.returncode: raise SystemExit(r.stdout[-800:]+r.stderr[-500:])
    return [json.loads(l.split("CAT", 1)[1]) for l in r.stdout.splitlines() if "CAT{" in l]
with ThreadPoolExecutor(4) as p: A = sorted(sum(p.map(run, range(4)), []), key=lambda a: a["i"])
assert len(A) == N, (len(A), N)
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 17); f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12)
def sheet(name, L, cols=7, s=230):
    M = Image.new("RGB", (cols*s, -(-len(L)//cols)*(s+44)), (18, 24, 36)); d = ImageDraw.Draw(M)
    for j, a in enumerate(L):
        im = Image.open(f"{D}/t{a['i']:.2f}.png").convert("RGB"); w, h = im.size; im = im.crop((0, (h-w)//2, w, (h+w)//2)).resize((s-4, s-4)); x, y = j % cols*s, j//cols*(s+44)
        M.paste(im, (x+2, y+2)); d.text((x+6, y+s), a["k"], font=F, fill=(255, 208, 130)); d.text((x+6, y+s+22), "×".join(f"{v:g}" for v in a["size"])+" м", font=f, fill=(170, 185, 205))
    M.save(f"{OUT}/{name}.jpg", quality=84)
P = [a for a in A if a["T"] == "part"]; B = [a for a in A if a["T"] == "build"]; Z = [a for a in A if a["T"] == "beast"]
sheet("parts1", P[:28]); sheet("parts2", P[28:]); sheet("machines", B, 4, 400); sheet("beasts", Z, 6, 260)
sz = lambda a: "×".join(f"{v:g}" for v in a["size"])
o = ["# Каталог заготовок studio/", "", "Собран командой `python3 studio/catalog.py`, руками не править. **Сначала посмотри картинки, потом собирай машину движком `kit.js`, с нуля делай только то, чего здесь нет.** Размеры: ширина × высота × длина в метрах при настройках по умолчанию.", "",
 "## Детали и постройки", "", "Картинки: `catalog/parts1.jpg`, `catalog/parts2.jpg`. В движке: `{use:'имя', args:{…}}`. «Садится» — каким местом крепится к опоре. «Живёт» — движется сама от `m.tick(t,{drive,power,…})`.", "", "| имя | что это | размер | садится | живёт | args |", "|---|---|---|---|---|---|"]
o += [f"| `{a['k']}` | {a['ru']} | {sz(a)} | {a['base']} | {'да' if a['live'] else ''} | `{a['args'].replace('|', '/')}` |" for a in P]
o += ["", "## Готовые машины", "", "Картинка: `catalog/machines.jpg`. Описания в `builds.js`: `build(BUILDS.имя)`. Посмотреть с пяти сторон: `bash studio/see.sh имя`.", ""]+[f"- `{a['k']}` — {a['ru']}, {sz(a)} м" for a in B]
o += ["", "## Звери и чудища", "", "Картинка: `catalog/beasts.jpg`. `const b=beast('имя',{s:масштаб,c:цвет}); b.pose(t,{drive,run,jaw,angry,look,flap,up})`.", ""]+[f"- `{a['k']}` — {a['ru']}, {sz(a)} м" for a in Z]
o += ["", "## Остальное", "", "- Люди: `cast.js` (`hero granny neighbor courier kid lady`), движения `moves.js`.", "- Природа и небо: `nature.js`. Эффекты: `fx.js`. Мелкие предметы: `props.js`. Материалы: `M.*` в `mats.js`.", "- Камера: `camera.js` (`orbit push scale low chase pass crane top whip face`), монтаж `cut`.", "- Звуки машин, оружия, мест и зверей: `sfx_tech.py`, соответствие «деталь → звук» в его шапке.", ""]
open(R+"/CATALOG.md", "w").write("\n".join(o)); shutil.rmtree(D); print(f"заготовок {N}: деталей {len(P)}, машин {len(B)}, зверей {len(Z)}")
