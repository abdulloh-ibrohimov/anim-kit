# lib/ и tools/ — общий код роликов и карта шаблонов

Зачем: раньше каждый ролик копировал субтитры, плашки, контуры, человека и звук к себе (по 45–78 КБ на `scene.js`).
Копии расходились, а исправление в одном ролике не доходило до других. Теперь общее лежит здесь, а в папке ролика остаются только его сцена, тайминги и события.
Эту карту читай **вместо** чужих `scene.js` целиком. Нужные строки потом открывай через Read с offset/limit.

**Для новых 3D-роликов есть `studio/`** — готовые люди, движения, предметы, места и свет с более богатой картинкой (карта в `studio/README.md`).

| Файл | Что внутри | Кто подключает |
|---|---|---|
| `lib/overlay.js` | субтитры, плашки, бейджи, шкала, `wt()` по словам голоса | `<script>` в index.html (2D и 3D) |
| `lib/kit3d.js` | Three.js: тун-материалы, контуры/бумага/рентген (пост), человек с глазами и IK, пулы эффектов, подгонка камеры по ширине, `bboxNDC` | `import` в scene.js (3D) |
| `lib/body3d.js` | **тело людей для всех новых роликов** (коренастое, выбор владельца): `makePerson`/`posePerson` с теми же параметрами, готовые `stand/walk/run` | `import` в scene.js (3D) |
| `lib/sfx.py` | 32 синтеза SFX, `Words` (тайминги из words.js), `Mix` (голос + музыка с дакингом + SFX) | `from sfx import *` в mix.py |
| `tools/cap.js` | захват: превью PNG, видео, **проверка обрезки** | `node <папка>/cap.js …` (обёртка) или `node tools/cap.js <папка> …` |
| `tools/mont.py` | контакт-лист из превью | `python3 tools/mont.py <dir> m.png 270` |

На общем коде работают `car/` (3D) и `volt/` (2D). Их кадры и звук проверены: после переноса они совпадают со старыми до пикселя и байта.
Старые папки (`pirate/`, `beaver/`, `castle/`, `penguin/`, `dragon/`, `civ/`, корень) — архив со своими копиями кода, их не трогай.
**Исправил что-то общее — исправляй в `lib/`, а не в папке ролика.**

---

## Новый ролик: с чего начать

```bash
cp -r car newroll          # 3D;  для 2D: cp -r volt newroll
(cd newroll && npm i three@0.170)   # только 3D; node_modules не коммитится
```
В папке ролика: `index.html` (подключает `words.js`, `../lib/overlay.js`, `scene.js`), `cap.js` (обёртка из 2 строк, не менять), `fonts/`, `scene.js`, `words.js`, `mix.py`, `NOTES.md`.
Сервер `tools/cap.js` отдаёт корень репозитория, поэтому пути `../lib/...` работают.

Страница обязана выставить: `window.renderAt(t)`, `window.ready=true` (после загрузки шрифта), `window.TOTAL`. По желанию — `window.__chk(t)`.

```bash
export NODE_PATH=$(npm root -g)
node newroll/cap.js 540 preview /scratch/pv 1,5.5,10,20     # превью
python3 tools/mont.py /scratch/pv /scratch/m.png 270          # контакт-лист
node newroll/cap.js 270 chk 0.5                                # обрезка: печатает CROP, если герой вылез за край
node newroll/cap.js 1080 video /scratch/p0.mp4 0 840 30        # часть видео (кадры 0..839)
```

---

## lib/overlay.js (обычный script, глобальный `AK`)

```js
const {clean,wt,wt0,VEND}=AK.timeline(WORDS);   // VEND — конец последнего слова
T.ENGINE=wt('мотор');      // начало СЛЕДУЮЩЕГО слова на «мотор» (курсор идёт вперёд — вызывай по порядку сценария)
T.ROAR=wt('мотор');        // ...и следующего за ним; wt('мотор',true) — конец слова; wt0('час') — первое с начала текста
const KEY=new Set('мотор руль ...'.split(' '));   // ключевые слова → красные в субтитрах
const {caption,drawTag,badge,bar}=AK.overlay({g2,W,H,FS,WORDS,KEY});
caption(t);                                       // субтитры (H*0.2, 2–3 слова, ЗАГЛАВНЫМИ, pop)
drawTag('МОТОР',sx,sy,p,'#ffd23f');               // жёлтая плашка с ножкой к точке экрана (px), p∈[0..1]
badge('120 КМ/Ч',W*.5,H*.3,p,'#e8483b','#fff',60);// крупная надпись
bar('МОЩНОСТЬ',v,alpha,'80%');                    // шкала внизу
```
`p` для появления/исчезновения: `pr(t,a,a+.25)*(1-pr(t,b-.12,b))`. Если сценарий поменялся, а слово из `wt('…')` пропало, в консоли будет `MISSING …`.

## lib/kit3d.js (ES-модуль)

```js
import * as THREE from 'three';
import {setRoot,toon,basic,mesh,grp,box,rbox,SPH,CYL,makePerson,posePerson,addProp,Inst,makePost,renderToon,fitDist,bboxNDC,pr,eio,eback,V} from '../lib/kit3d.js';
const S=new THREE.Scene();setRoot(S);             // ОБЯЗАТЕЛЬНО до mesh()/grp()/Inst — туда они добавляют по умолчанию
```
- **Материалы:** `toon({color|map})` — 3 ступени света; `basic(o)`; `ctex(w,h,(g,w,h)=>{...})` — текстура, нарисованная на canvas; `DS` = DoubleSide.
- **Конструкторы:** `mesh(geo,mat,x,y,z,parent)`, `grp(x,y,z,parent)`, `box(w,h,d,mat,x,y,z,parent)`, `rbox(w,h,d,r,mat,…)`, геометрии `SPH SPHs CYL(низ в 0) CYLc CONE DOD`, `setSeg(mesh,a,b,r)` — цилиндр от точки a к b, `shadowAll(g)`, `facet(geo)`.
- **Человек:** `const P=makePerson({skin,shirt,pants,hair,iris,hat:'cap'|'goggles',capCol,vest,sleeve,glove,ph})`; `P.r` — корень (ставь позицию и поворот).
  Поза на каждый кадр: `posePerson(P,{hip:.88,lean,side,hand:[[x,y,z],[x,y,z]],foot:[[…],[…]],hp,hy,hr,mouth:0..1,brow:-1..1,blink,prop:'wrench',propHand:1},t)`.
  Руки и ноги считает IK: задаёшь только, где кисть и стопа (координаты в системе `P.r`, рост ≈1.75, ступни на y=0). Моргание само раз в 3.3 с. Готовые позы — в `car/scene.js` (`POSE.run`, `drive`, `holdFrame`, `fixPose`).
  Предмет в руку: `addProp(P,'wrench',g=>{mesh(CYL,…,g)})` + `prop:'wrench'` в позе.
- **Тело (обязательно в новых роликах):** `makePerson` и `posePerson` бери НЕ из kit3d, а из `body3d.js`; остальное (`addProp` тоже) — из kit3d:
  `import {makePerson,posePerson,stand,walk,run,WALK_V,RUN_V,WALK_T,RUN_T} from '../lib/body3d.js';`
  Параметры и координаты поз прежние, старые позы работают без правок. Рукава длинные, `buttons:1` — пуговицы, `vest` — жилет. Рост ниже (≈1.45 вместо 1.75), кисть `P.nb.arm[i].h`: предметы и поручни ставь по ней.
  Ходьба: `posePerson(P,walk(t/WALK_T),t)` и `x=WALK_V*t`; бег: `run(t/RUN_T)` и `RUN_V`. Поза с правками: `stand(t,{hand:…,mouth:.8})`.
  `PP.nMat.side=THREE.DoubleSide` после `makePost`. Пример прыжка, лопаты, танца, падения — `body_test/demo.js`.
- **Эффекты:** `const puffs=new Inst(geo,mat,1600,true)`; в начале `update(t)` — `puffs.begin()`, затем `puffs.put(pos,quat,scale,color)`, в конце — `puffs.end()`. Без begin/end шары копятся в центре.
- **Пост:** `const PP=makePost(W,H)`; каждый кадр — `PP.post.uniforms.{time,fade,flash,flashCol,xt(рентген 0/1),scan(-1 или 0..1 — линия сканера)}`, затем `renderToon(R,S,cam,PP,{hide:[sky,лучи]})` и поверх `g2.drawImage(R.domElement,0,0)` + оверлей.
  Объекты в слое 1 (`o.layers.set(1)`) без контура. Объекты из `hide` не дают контур (небо, прозрачные лучи).
- **Камера (урок «Бобр»):** `d=fitDist(ширина,высота,fov,W/H)` — объект займёт 65% ширины / 62% высоты кадра.
- **Проверка обрезки:** в scene.js
  `window.__chk=t=>{const s=update(t);camFor(t,s);return s.tg!='car'?{tg:s.tg,close:true}:{tg:s.tg,car:bboxNDC(CAR,cam)}}`.
  `close:true` — крупная вставка, её не проверять. `bboxNDC` считает только видимые меши. Раньше (`pirate/chk.js`) брали `Box3.setFromObject`: он учитывал невидимые детали и устаревшую матрицу камеры, поэтому давал ложные CROP.

## lib/sfx.py

```python
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from sfx import *
W = Words(__file__); TOTAL = round(W.end + 2.6, 1)   # то же, что TOTAL в scene.js
bus = Mix(sys.argv[1], TOTAL, W.end)                # voice.mp3 + music.mp3 из папки; music_offset=сек — сдвиг трека
ENGINE = W.wt("мотор")                               # как wt() в scene.js
bus.sfx(clang(.8), ENGINE); bus.sfx(motor(1.2, 60, 160, .6), ENGINE+.4)
bus.write(sys.argv[2])                               # «music under speech: min … dB» — должно быть ≥ 6
```
Синтезы: `whoosh thud rumble knock pop crackle arrow splash water_pour chain clang boom debris drum_hit sweep beat bubbles flap screech snap roar growl crunch creak zap motor glass boing beep steam wind siren`.
Новый синтез добавляй в `lib/sfx.py`, а не в mix.py ролика.

---

## Карта `car/scene.js` (3D-шаблон, ~48 КБ, 410 строк)

| Строки | Раздел | Что менять под новый ролик |
|---|---|---|
| 1–10 | импорт, `W/H/FS`, рендерер | ничего |
| 15–25 | **тайминги**: `T.X=wt('слово')` по порядку сценария, `TOTAL` | всё — под свой текст |
| 27–47 | текстуры (`ctex`) и словарь материалов `M` | свои материалы |
| 49–56 | сцена, небо-шейдер, солнце, `setRoot(S)` | обычно ничего |
| 58–82 | путь машины: профиль скорости `SPK` → `xAt(t)`, рельеф `gH(x,z)` | своё движение и земля |
| 83–106 | декорации: кактусы, скалы, гараж, буря `updStorm` | свои |
| 107–111 | герой `HERO` и полицейский `COP` (`makePerson`) | свои персонажи |
| 113–149 | машина по частям `P('engine',g=>…)`, `ORDER` — когда какая часть появляется | свой «строящийся» объект |
| 151–176 | рентген-студия на y=−600 (`XE XG XB XC`) — вставки 2–3 с | свои вставки |
| 178–184 | пулы эффектов (`puffs sparks grit pebbles`) | по нужде |
| 188–195 | окружения `ENV` (day/storm/night/clear) и `setEnv` | цвета неба |
| 197–213 | позы: `POSE.run`, `drive`, `holdFrame`, `fixPose` | новые позы |
| 218–325 | **`update(t)`** — всё состояние кадра из `t`, возвращает `{tg,…}` текущего шота | основная работа |
| 330–364 | **шоты** `sh(a,b,{env,tg:'car'/'pt'/'hero'/'cop'/'xr',az:[от,до],el,d,k,off,p,l,set})` | все — под сценарий |
| 365–380 | `camFor` — камера шота: `fitDist` для `tg:'car'`, handheld, тряска `shake(t0,dur,amp)` | тряска на ударах |
| 381–399 | оверлей: `KEY`, `TAGS` (плашки к 3D-точкам), `BADGES`, полоска прогресса | тексты |
| 400–410 | `renderAt` (свет, сканер, вспышки, `renderToon`), `__chk` | список `XR` для сканера |

## Карта `volt/scene.js` (2D-шаблон, Canvas 2D, логические координаты 1080×1920)

Ищи по имени (`grep -n "function имя" volt/scene.js`):
- рисование с чернильной обводкой: `fillInk circ rr ell poly limb tube`, `shade(hex,k)` — светлее/темнее;
- кукла: `person(p,S)` → `torso head face eye arm leg shoe`, IK `ik()`; стили `ST` (hero, вор, босс), позы `run(ph)`, `stand(t)`; `suit(t)` — прокачка костюма по времени, `blink`;
- транспорт и предметы: `bike moto heli drone rideHero bag bottle`;
- эффекты: `lightning sparks dust burst(надпись-взрыв) speedLines radial sweat stars qmark halftone`;
- фоны: `sky city street lamp roomBG streetBG alleyBG bridgeBG deckBG whBG roofNightBG highSkyBG plazaBG`;
- **шоты** `shot(a,b,cam(t)→{x,y,z},draw(t),zk)`; `zk` — дополнительный зум (по умолчанию ×1.25; для широких сцен 1.0–1.1);
- оверлей: `TAGS` (координаты экрана), `overlay(t)`, тряска `SHK`, `renderAt`. Тайминги у Вольта заданы числами, а не через `wt()`. Для нового 2D-ролика лучше брать `AK.timeline(WORDS).wt`.
