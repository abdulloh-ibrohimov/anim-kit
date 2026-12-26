# studio/ — заготовки для новых роликов

Зачем: владелец увидел ролик 2150 («бабушка в автобусе»), автор которого собирает кадр из готовых моделей, движений и декораций. Здесь то же самое для нашего канала. **Новые 3D-ролики начинай отсюда**, а не с копии старой папки: `lib/kit3d.js` и `lib/body3d.js` дают прежний, более простой вид.

| Файл | Что даёт |
|---|---|
| `core.js` | математика (`cl lerp pr ss eio eback rng`), сборка форм (`grp box cyl sph lathe pipe many`), `ik` |
| `mats.js` | `M.*` — материалы с цветом, рельефом и шероховатостью, рисуются кодом: дерево, паркет, краска с отколами, штукатурка, плитка, обои, сталь, латунь, вязка, джинса, байка, кожа, ковёр, снег, бумага, стекло |
| `look.js` | `makeLook(canvas,W,H)` → сцена, камера, свет: мягкие тени, затенение углов, свечение, размытие фона, цветокоррекция, зерно; `spot bulb halo shaft` |
| `people.js` | `person(настройки)` → `P.pose(поза,t)`, `P.hold(рука,вещь,…)`, `P.tool(рука,инструмент,…)`; причёски, очки, усы, шаль, шапка, обувь |
| `cast.js` | готовые люди: `hero granny neighbor courier kid lady` |
| `moves.js` | готовые движения: `idle walk run sit phone knock point wave shout fear laugh think armsX hips hammer saw drill carry`; `mix(a,b,u)` — плавный переход, `add` — добавка поверх |
| `props.js` | `Props.*` — предметы; `userData.open(0..1)` у дверей, холодильника и лифта, `userData.spin` у дрели |
| `places.js` | места с готовым светом: `kitchen(K)`, `podezd(K)`; `L.tick(t)` — пар, снег, мигание |
| `shows/*` | витрины и пробная сцена `scene.js` (образец монтажа) |

## Команды

```bash
(cd titan && npm i three@0.170) && ln -sfn ../titan/node_modules studio/node_modules
export NODE_PATH=$(npm root -g)
QS='&s=mats'  node studio/cap.js 1080 preview /scratch/m 0
QS='&s=cast&p=hero,granny,neighbor' node studio/cap.js 540 preview /scratch/c 0,1,2
QS='&s=props' node studio/cap.js 1080 preview /scratch/p 0,1,2,3
QS='&s=place&p=podezd&cam=x,y,z,кудаX,кудаY,кудаZ,угол' node studio/cap.js 540 preview /scratch/k 0
QS='&s=scene' node studio/cap.js 1080 video /scratch/a.mp4 0 120 30
python3 studio/mix_demo.py /scratch/demo.wav
```

## Уроки

- Полная сцена рендерится медленно: 540 — примерно 1 с на кадр в одиночку. 1080 считай четырьмя процессами в фоне.
- Крупный план в тесном месте: сначала кадр 540 с камерой `cam=`, потом движение. Лицо, рука и то, во что стучат, должны помещаться вместе.
- Лампа близко к лицу пересвечивает кожу: ослабь её и поставь `decay:1`, а не меняй цвет кожи.
- Вещь в двух руках: задавай обе руки в позе и держи вещь одной, иначе она повисает между ладонями при смене позы.
- Если камера разворачивается, проверь, что у места есть стена за ней: в подъезде сначала был чёрный провал.
- Ошибка на странице пишет `ERR` в лог и сразу роняет захват.
