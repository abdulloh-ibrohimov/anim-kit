#!/usr/bin/env python3
"""Собрать каталог заготовок: CATALOG.md и картинки catalog/*.jpg. Запускать после добавления деталей: python3 studio/catalog.py [сколько всего кадров]"""
import subprocess, json, os, sys, tempfile, shutil
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont
R = os.path.dirname(os.path.abspath(__file__)); D = tempfile.mkdtemp(); OUT = R+"/catalog"; os.makedirs(OUT, exist_ok=True)
env = dict(os.environ, QS="&s=catalog"); env.setdefault("NODE_PATH", subprocess.run(["npm", "root", "-g"], capture_output=True, text=True).stdout.strip())
def keys(f, a):  # имена ключей верхнего уровня: их сообщает сама страница
    return subprocess.run(["node", "--input-type=module", "-e", f"import {{{a}}} from '{R}/{f}';console.log(Object.keys({a}).length)"], capture_output=True, text=True, cwd=R)
N = sum(int(x.stdout) for x in (keys("parts.js", "PARTS"), keys("builds.js", "BUILDS"), keys("beasts.js", "KINDS"), keys("bots.js", "BOTS"), keys("cast.js", "cast"), keys("props.js", "Props")))+1 if len(sys.argv) < 2 else int(sys.argv[1])
def run(k):
    L = ",".join(str(i) for i in range(k, N, 12))
    r = subprocess.run(["node", R+"/cap.js", "300", "preview", D, L], capture_output=True, text=True, env=env, timeout=600)
    if "ERR" in r.stdout or r.returncode: raise SystemExit(r.stdout[-800:]+r.stderr[-500:])
    return [json.loads(l.split("CAT", 1)[1]) for l in r.stdout.splitlines() if "CAT{" in l]
with ThreadPoolExecutor(3) as p: A = sorted(sum(p.map(run, range(12)), []), key=lambda a: a["i"])
assert len(A) == N, (len(A), N)
def names(f, a):
    r = subprocess.run(["node", "--input-type=module", "-e", f"import {{{a}}} from '{R}/{f}';console.log(JSON.stringify(Object.fromEntries(Object.entries({a}).map(([k,v])=>[k,v.name]))))"], capture_output=True, text=True, cwd=R)
    return json.loads(r.stdout)
WO, EF = names("worlds.js", "WORLDS"), names("worlds.js", "EFFECTS")
def land(k):
    d = f"{D}/w_{k}"; r = subprocess.run(["node", R+"/cap.js", "300", "preview", d, "2.2"], capture_output=True, text=True, env=dict(env, QS="&s=nature&p="+k), timeout=300)
    if not os.path.isdir(d) or not os.listdir(d): raise SystemExit(k+r.stdout[-500:]+r.stderr[-300:])
    return k, d+"/"+os.listdir(d)[0]
with ThreadPoolExecutor(3) as p: LW = dict(p.map(land, [*WO, *EF]))
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 17); f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12)
def sheet(name, L, cols=7, s=230):
    M = Image.new("RGB", (cols*s, -(-len(L)//cols)*(s+44)), (18, 24, 36)); d = ImageDraw.Draw(M)
    for j, a in enumerate(L):
        im = Image.open(f"{D}/t{a['i']:.2f}.png").convert("RGB"); w, h = im.size; im = im.crop((0, (h-w)//2, w, (h+w)//2)).resize((s-4, s-4)); x, y = j % cols*s, j//cols*(s+44)
        M.paste(im, (x+2, y+2)); d.text((x+6, y+s), a["k"], font=F, fill=(255, 208, 130)); d.text((x+6, y+s+22), "×".join(f"{v:g}" for v in a["size"])+" м", font=f, fill=(170, 185, 205))
    M.save(f"{OUT}/{name}.jpg", quality=84)
def wide(name, L, cols=8, w=200, h=300):
    M = Image.new("RGB", (cols*w, -(-len(L)//cols)*(h+42)), (18, 24, 36)); d = ImageDraw.Draw(M)
    for j, (k, ru) in enumerate(L.items()):
        im = Image.open(LW[k]).convert("RGB"); W, H = im.size; im = im.crop((0, int(H/2-W*.75), W, int(H/2+W*.75))).resize((w-4, h-4)); x, y = j % cols*w, j//cols*(h+42)
        M.paste(im, (x+2, y+2)); d.text((x+6, y+h), k, font=F, fill=(255, 208, 130)); d.text((x+6, y+h+21), ru, font=f, fill=(170, 185, 205))
    M.save(f"{OUT}/{name}.jpg", quality=84)
wide("places", WO); wide("effects", EF)
P = [a for a in A if a["T"] == "part"]; B = [a for a in A if a["T"] == "build"]; Z = [a for a in A if a["T"] == "beast"]
import glob
for x in glob.glob(OUT+"/parts*.jpg"): os.remove(x)
PS = [P[i:i+70] for i in range(0, len(P), 70)]
for i, L in enumerate(PS): sheet(f"parts{i+1}", L, 10, 190)
PG = "; ".join(f"`catalog/parts{i+1}.jpg` ({L[0]['k']} … {L[-1]['k']})" for i, L in enumerate(PS))
sheet("machines", B, 4, 400); sheet("beasts", Z, 6, 260)
BO, H_, I = ([a for a in A if a["T"] == t] for t in ("bot", "who", "prop")); sheet("people", BO+H_, 7, 230); sheet("props1", I[:len(I)//2], 8, 190); sheet("props2", I[len(I)//2:], 8, 190)
sz = lambda a: "×".join(f"{v:g}" for v in a["size"])
o = ["# Каталог заготовок studio/", "", "Собран командой `python3 studio/catalog.py`, руками не править. **Сначала посмотри картинки, потом собирай машину движком `kit.js`, с нуля делай только то, чего здесь нет.** Размеры: ширина × высота × длина в метрах при настройках по умолчанию.", "",
 "## Детали и постройки", "", "Картинки: "+PG+". В движке: `{use:'имя', args:{…}}`. «Садится» — каким местом крепится к опоре. «Живёт» — движется сама от `m.tick(t,{drive,power,…})`.", "", "| имя | что это | размер | садится | живёт | args |", "|---|---|---|---|---|---|"]
o += [f"| `{a['k']}` | {a['ru']} | {sz(a)} | {a['base']} | {'да' if a['live'] else ''} | `{a['args'].replace('|', '/')}` |" for a in P]
o += ["", "## Готовые машины", "", "Картинка: `catalog/machines.jpg`. Описания в `builds.js`: `build(BUILDS.имя)`. Посмотреть с пяти сторон: `bash studio/see.sh имя`.", ""]+[f"- `{a['k']}` — {a['ru']}, {sz(a)} м" for a in B]
o += ["", "## Звери и чудища", "", "Картинка: `catalog/beasts.jpg`. `const b=beast('имя',{s:масштаб,c:цвет}); b.pose(t,{drive,run,jaw,angry,look,flap,up})`.", ""]+[f"- `{a['k']}` — {a['ru']}, {sz(a)} м" for a in Z]
o += ["", "## Роботы-помощники", "", "Картинка: `catalog/people.jpg` (первые). `const b=bot('имя'); b.pose(t,{act,mood,drive,look})`; act: idle walk carry weld hammer drill wave cheer point push fix sleep; mood: ok happy angry scared dead love.", ""]+[f"- `{a['k']}` — {a['ru']}" for a in BO]
o += ["", "## Люди", "", "Картинка: `catalog/people.jpg`. `const h=cast.имя(); h.pose(поза,t)`, движения `moves.js`. Снаряжение профессий — `Gear.*` в `jobs.js`, его можно надеть на любого.", "", " ".join(f"`{a['k']}`" for a in H_)]
o += ["", "## Предметы", "", "Картинки: `catalog/props1.jpg`, `catalog/props2.jpg`. `Props.имя({…})`; в скобках — что умеет в `userData`.", ""]+[f"- `{a['k']}` {a['ru']} {sz(a)} м"+(f" ({', '.join(a['ud'])})" if a.get("ud") else "") for a in I]
o += ["", "## Места", "", "Картинка: `catalog/places.jpg`. Это заготовки: в каждом видео меняй время суток, погоду, цвета и наполнение — смотри, как место собрано в `lands.js` и `worlds.js`, и собирай своё из тех же кирпичей (`nature.js`, `flora.js`, `city.js`, `put()`).", ""]+[f"- `{k}` — {v}" for k, v in WO.items()]
o += ["", "## Эффекты", "", "Картинка: `catalog/effects.jpg`. Мелкие — `Fx.*` в `fx.js`, большие — `Big.*` в `fx2.js`. Пример вызова каждого — в `EFFECTS` в `worlds.js`.", ""]+[f"- `{k}` — {v}" for k, v in EF.items()]
o += ["", "## Остальное", "", "- Небо, рельеф, вода: `nature.js`; деревья, трава, лёд, лава, кораллы: `flora.js`. Материалы: `M.*` в `mats.js`.", "- Камера: `camera.js` (`orbit push scale low chase pass crane top whip face`), монтаж `cut`.", "- Звуки машин, оружия, мест и зверей: `sfx_tech.py`, соответствие «деталь → звук» в его шапке.", ""]
open(R+"/CATALOG.md", "w").write("\n".join(o)); shutil.rmtree(D); print(f"заготовок {N}: деталей {len(P)}, машин {len(B)}, зверей {len(Z)}, роботов {len(BO)}, людей {len(H_)}, предметов {len(I)}, мест {len(WO)}, эффектов {len(EF)}")
