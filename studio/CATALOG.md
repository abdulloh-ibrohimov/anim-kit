# Каталог заготовок studio/

Собран командой `python3 studio/catalog.py`, руками не править. **Сначала посмотри картинки, потом собирай машину движком `kit.js`, с нуля делай только то, чего здесь нет.** Размеры: ширина × высота × длина в метрах при настройках по умолчанию.

## Детали и постройки

Картинки: `catalog/parts1.jpg` (hull … hood); `catalog/parts2.jpg` (fender … watchtower); `catalog/parts3.jpg` (galleon … garage); `catalog/parts4.jpg` (stall … g_revolver); `catalog/parts5.jpg` (g_smg … slot); `catalog/parts6.jpg` (schooldesk … trafficlight); `catalog/parts7.jpg` (newsstand … ui_quest); `catalog/parts8.jpg` (ui_toast … ui_loading). В движке: `{use:'имя', args:{…}}`. «Садится» — каким местом крепится к опоре. «Живёт» — движется сама от `m.tick(t,{drive,power,…})`.

| имя | что это | размер | садится | живёт | args |
|---|---|---|---|---|---|
| `hull` | корпус корабля: борта, палуба, фальшборт, якоря, винты | 7.26×7.08×32.16 | down | да | `L=30,W:B=7,H=5,ports=true` |
| `stage` | ступень ракеты: цилиндр с поясами и шахматкой | 3.27×7.01×3.27 | down |  | `R=1.6,H=7,check=true,stripe=true,cone=1` |
| `torso` | туловище робота с реактором | 4.99×3.69×3.22 | down | да | `w=3.6,h=3.2,d=2.6` |
| `block` | короб с фаской: корпус, тумба, подложка | 2×1×3 | down |  | `w=2,h=1,d=3,c='main',r=.12` |
| `can` |  | 0.37×0.44×0.2 | down | да | `` |
| `house` | надстройка ярусами с горящими окнами и мостиком | 6.62×8.61×8.5 | down |  | `w=6,d=8,tiers=3,h=2.1,bridge=true,seed=1` |
| `container` | морской контейнер | 1.47×1.5×3.07 | down |  | `L=3,mat` |
| `crawler` | гусеница | 1×1.74×6.14 | down | да | `L=6,H=1.6,W=1,mat` |
| `fuselage` | фюзеляж самолёта с окнами | 2.43×2.43×12 | down |  | `L=12,R=1.2,ports=true,stripe=true` |
| `cab` | кабина грузовика: стёкла, фары, решётка | 3.47×2.64×2.64 | down |  | `w=2.5,h=2.4,d=2.2` |
| `panelka` | панельный дом: балконы, окна горят, подъезды | 24.5×30.4×13.15 | down |  | `floors=9,n=2,lit=.5,seed=1` |
| `tower` | небоскрёб со шпилем | 17×72.3×17 | down | да | `H=60,w=14,lit=.45,seed=1` |
| `bridge` | подвесной мост вдоль z | 16.6×30.35×90.24 | down | да | `L=90,W:w=11,y=12,H=30` |
| `hangar` | ангар с воротами: открывать live:(u,t)=>u.open(k) | 16.9×9.45×26.68 | down |  | `w=16,h=9,L=26` |
| `factory` | завод: цеха, трубы; дым из userData.tops | 28×20.21×16.33 | down |  | `w=24,d=14,n=5,stacks=3` |
| `cooling` | градирня; пар из userData.top | 18.85×25.72×18.85 | down |  | `R=9,H=24` |
| `module` | модуль космической станции вдоль z | 3.3×3.36×7.7 | mid |  | `R=1.6,L=6,win=true` |
| `ring` |  | 0.24×0.28×0.14 | down | да | `` |
| `pad` | стартовый стол с башней; рукава userData.arm(k) | 18×26×18 | down | да | `H=20` |
| `road` | дорога с разметкой и фонарями; свет в userData.lamps | 11.16×6.82×80 | down |  | `L=80,W:w=9,step=16,lamp=true` |
| `wheel` | большое колесо | 0.8×2.38×2.38 | left | да | `R=1,W:w=.8` |
| `leg` | нога шагающей машины: сама шагает от drive | 1.3×5.39×2.43 | top | да | `A:a=2.3,B:b=2.5,foot=1.5,k=1` |
| `prop` | воздушный винт | 3.53×3.53×0.6 | back | да | `R=1.4,n=4` |
| `nozzle` | сопло ракеты, пламя вешать на Fx.flame | 1.2×1.29×1.2 | up |  | `R=.6` |
| `turbine` | ветрогенератор: tick(t,скорость) | 15.68×25.13×2.6 | down | да | `H=16,R=7` |
| `wing` | крыло с огнём на конце | 7.12×0.49×3.6 | left | да | `span=7,c0=3,c1=1.4,sweep=1.4,t=.36` |
| `fin` | стабилизатор, киль | 0.26×3.6×1.96 | back |  | `L=1.8,H=3,t=.16,drop=.16` |
| `solar` | солнечная панель | 4×1.66×0.1 | left |  | `w=4,h=1.6,n=4` |
| `nose` | носовой обтекатель | 3.25×4.39×3.25 | down |  | `R=1.6,H=3.6` |
| `head` | голова робота: глаза, челюсть | 2.36×2.37×2.17 | down | да | `w=1.7,h=1.35,d=1.6` |
| `cockpit` | кабина под стеклом, герой помещается | 1.93×2.01×2.64 | down |  | `w=1.9,L=2.6,H=1.7` |
| `funnel` | дымовая труба корабля; дым из userData.top | 1.4×3.76×2.28 | down |  | `H=3.4,r=.8` |
| `stack` | выхлопная труба с крышкой; дым из userData.top | 0.65×3.33×0.65 | down | да | `H=3,r=.24,mat` |
| `mast` | мачта: антенны, радар, огни | 2.3×5.09×1.5 | down | да | `H=5` |
| `dish` | тарелка радара | 2.73×2.26×2.69 | down | да | `R=1` |
| `crane` | башенный кран с крюком | 2.09×10.35×9.82 | down | да | `H=8,L=7,mat` |
| `arm` | манипулятор с захватом | 1.72×2.63×3.63 | down | да | `A=2,B=1.8,mat` |
| `beacon` | мигалка | 0.31×0.26×0.31 | down | да | `c=0xff8a1a,r=.13` |
| `lifeboat` | спасательная шлюпка на балках | 1.31×1.91×2.6 | down |  | `L=2.6` |
| `winch` | лебёдка с тросом | 1.97×1.25×1.21 | down | да | `w=1.4,r=.42` |
| `cannon` | орудийная башня: сама водит стволами | 1.94×1.44×4.26 | down | да | `n=2,L=2.6,r=.16` |
| `pod` | ракетная кассета | 1.57×1.1×1.8 | down | да | `nx=3,ny=2,r=.17,L=1.5` |
| `laser` | лазерная пушка; дуло в userData.muzzle | 1.27×1.1×3.13 | mid | да | `L=3,R=.5,c=0x40e8ff` |
| `flood` | прожектор с лучом | 0.9×0.73×0.46 | back | да | `w=.7,h=.5,beam=6,c=0xffe2b0,k0=6` |
| `drillHead` | буровая голова остриём наружу | 5.54×5.5×3.56 | back | да | `R=2,L=3.2,turns=2.6,fins=3,teeth=1` |
| `engine` | двигатель с цилиндрами и ремнём | 2.6×1.64×2.86 | down | да | `n=4,s=1` |
| `gear` | шестерня | 2.9×2.9×0.57 | back | да | `R=1,n=20,d=.3,mat,holes=6` |
| `piston` | гидроцилиндр: userData.between(A,B) | 0.38×0.47×3.08 | back | да | `L=1.6,r=.16,mat` |
| `tank` | цистерна | 2.89×1.44×1.52 | mid |  | `R=.7,L=2.4,mat,ax='x'` |
| `vent` | вентиляция: spin(t) | 2.97×2.97×0.91 | down | да | `R=1.1` |
| `hatch` | люк с вентилем | 1.42×1.42×0.4 | back |  | `r=.6` |
| `valve` | вентиль | 0.66×0.66×0.48 | back |  | `R=.3,mat` |
| `gauge` | манометр | 0.32×0.32×0.09 | back | да | `R=.16` |
| `pipes` | трубопровод по точкам pts | 1.84×2.24×0.39 | mid |  | `pts=[[0,0,0],[0,2,0],[1.6,2,0]],r=.14,mat,fl=1.4` |
| `desk` | пульт с экранами и красной кнопкой | 1.34×1.09×0.64 | down | да | `w=1.3` |
| `deck` | настил из решётки | 3.08×0.17×2.08 | down |  | `w=3,d=2,edge=true` |
| `railing` | перила | 3.1×0.65×0.1 | down |  | `L=3,H=.62,mat` |
| `ladder` | лестница | 0.47×4×0.03 | down |  | `H=4,w=.42,cage=false` |
| `truss` | решётчатая ферма вдоль z | 0.9×0.9×6.07 | back |  | `L=6,w=.8,h=w,r=.05,mat` |
| `gate` | шахтные ворота | 7.4×6.9×1.15 | down |  | `w=6,h=6,mat` |
| `label` | надпись краской: text, h | 3×1×0 | back |  | `text='КРОТ',h=1,c='#f6efe0'` |
| `car` | кузов целиком: kind sedan sport jeep van bus; цвет c, two, roof, stripe, text, siren | 2.27×1.68×4.51 | down | да | `kind='sedan',c,two:c2,roof,stripe,text,sign,siren=0,num='А 777 КР',rackOn` |
| `bigwheel` | колесо грузовика, n — спарка | 0.42×1.69×1.69 | mid | да | `R=.62,W:w=.42,n=1` |
| `flatbed` | бортовой кузов с досками, cargo — коробки | 2.4×0.87×4.61 | down |  | `L=4.6,W:B=2.3,H=.62,cargo=0` |
| `tipper` | самосвальный кузов с грунтом: c.tip 0..1 | 2.7×1.95×5.35 | down | да | `L=4.4,W:B=2.5,H=1.3,load=1` |
| `mixer` | барабан бетономешалки | 3.15×3.96×5.78 | down | да | `L=4.6,R=1.18` |
| `blade` | отвал бульдозера на рычагах: c.lift 0..1 | 3.42×1.33×3.01 | back | да | `W:B=3.4,H=1.3` |
| `digger` | стрела экскаватора с ковшом: c.dig=[вперёд,вверх,ковш] | 1.02×3.78×5.81 | back | да | `A=3.6,B=2.5,k=1` |
| `cabin` | кабина с окнами и сиденьем | 1.52×1.86×1.79 | down |  | `w=1.4,h=1.75,d=1.6,c='main'` |
| `hood` | капот с решёткой и фарами | 1.02×0.95×2.11 | down |  | `w=1.0,h=.95,L=2.0` |
| `fender` | крыло над колесом | 0.6×0.86×1.78 | mid |  | `R=.9,w=.6` |
| `fireladder` | пожарная лестница: c.ladder=[подъём,вылет,поворот] | 1.7×2.27×6.56 | down | да | `L=5.4` |
| `firebox` | пожарный кузов со шторками | 2.64×1.75×4.45 | down |  | `L=4.4,W:B=2.4,H=1.7` |
| `tankhull` | корпус танка с надгусеничными полками | 3.95×1.15×6.12 | down |  | `L=5.6,W:B=2.1,H=1.0` |
| `turret` | башня танка: дуло userData.muzzle | 2.4×2.44×6.91 | down | да | `R=1.05,L=4.2,star='★'` |
| `heli` | вертолёт целиком | 12.93×4.92×14.03 | down | да | `c,c2,text='СПАС'` |
| `subhull` | корпус подводной лодки | 3.82×3.88×24 | down |  | `L=24,R=1.9` |
| `sail` | рубка подлодки с перископом | 4.1×4.64×4.2 | down |  | `H=2.6,L=4.2,w=1.1` |
| `moto` | мотоцикл целиком, сиденье userData.seat | 0.9×1.55×2.37 | down | да | `c` |
| `drone` | дрон: kind cam cargo war police | 1.48×0.64×1.48 | down | да | `kind='cam',c,s=1` |
| `wreck` | разбитый корабль: съёмные листы, каркас, люк, надпись text(0..1,слова) | 15.4×3.9×4.07 | down |  | `R=1.9,n=9,c=0xd8602a,engines=2` |
| `shiphatch` | круглый люк со штурвалом | 2.12×2.12×0.29 | back |  | `R=1.06,c=0xd8602a` |
| `balloon` | надувная палатка из парашюта: blow(0..1,дрожь,t) | 4.44×2.12×4.44 | down | да | `R=2.1,n=12,c=0xe8642c,c2=0xf2ead8,door=true` |
| `rig` | самодельная буровая-тренога: set({depth,spin,hot,legs}) | 2.82×3.33×2.27 | down | да | `H=2.9,R=.55,text='ШАССИ',c=0xd8602a` |
| `sunpanel` | солнечная панель: open(0..1), dust(0..1) — засыпает песком | 1.5×0.89×0.9 | down |  | `w=1.5,d=1.0,sand=0xb8623a` |
| `reactor` | реактор-бочка со светящимися щелями: on(0..1) | 1.2×1.74×1.2 | down | да | `R=.52,H=1.25,c=0xd8b020,glow=0x58ffb0` |
| `switchbox` | рубильник на тумбе: pull(0..1), tip(k) — где рукоять | 0.57×1.43×0.41 | down |  | `c=0x39424e` |
| `furnace` | печь из сопла с лотком: heat(0..1), brick(i,путь 0..1) | 2.16×2.38×3.86 | down | да | `R=.95,bricks=8` |
| `brickhouse` | кирпичный дом-купол, растёт по кирпичику: grow(0..1), win(0..1) | 3.26×2.09×3.19 | down | да | `R=1.5,H=1.95,rows=11,c=0xb86a48,seed=0` |
| `glassdome` | стеклянный купол из треугольников: grow(0..1.2), hole — нет стекла | 12.35×6.11×12.35 | down |  | `R=6,detail=5,el=null,c=0xcfeeff` |
| `shelf` | полка фермы с салатом и лампами: grow, wilt, light 0..1 | 2.99×2.35×1.24 | down | да | `w=2.7,d=1.05,tiers=2,c=0x58c040,lamp=0xb060ff` |
| `sprout` | росток крупным планом: grow(0..1) | 0.56×0.23×0.46 | down |  | `c=0x7ad84a,h=.105` |
| `ni` | самодельный танк по этапам: armor, wide, springs, lamps, tail, text 0..1; башня tur | 2.98×4.55×7.58 | down | да | `text='НА ИСПУГ'` |
| `panzer` | серый вражеский танк с крестом: roll, aim(угол) | 3.08×2.94×6.15 | down | да | `lo=false,c=0x565b5e` |
| `fort` | кирпичная крепость в руинах: flag(0..1,t), top — верх башни, падает | 56×17.4×13.17 | down | да | `` |
| `foldbridge` | мост из ферм: fall(секунды) — складывается посередине | 6.93×10.15×28.16 | down |  | `L=28,n=7,W:w=6.4,H=3.0,depth=7` |
| `loco` | брошенный паровоз: sheets[i] — снимаемые листы котла | 9.6×4.68×2.9 | down |  | `n=5` |
| `lathe` | токарный станок: spin(t), резец ходит сам | 2.66×1.53×0.76 | down | да | `` |
| `wheelset` | вагонная ось с колёсами | 1.9×1.08×1.08 | down |  | `` |
| `shell` | снаряд с латунной гильзой | 0.17×0.65×0.17 | down |  | `c=0xb02a1c` |
| `rifle` | винтовка, дуло в +z | 0.11×0.18×1.31 | down |  | `` |
| `castle` | замок: стена кольцом, башни, ворота, донжон; {R,n,H}; gate.bridge/grid | 35.88×18.38×34.01 | down | да | `R=15,n=6,H=6` |
| `wall` | крепостная стена с зубцами: {L,H,T,hoard} | 10.04×7.64×2.95 | down | да | `L=10,H=6,T=1.8,hoard=false,slits=true` |
| `tower_` | круглая башня с шатром и флагом: {R,H,roof} | 6.48×18.89×6.48 | down | да | `R=2.4,H=10,roof=true,tile=0x8a3f2a,flag=heraldry(),lit=1` |
| `gate_` | ворота замка: bridge(0..1) мост, grid(0..1) решётка | 13.18×15.76×5.48 | down | да | `H=8,W=3.4,flag=heraldry()` |
| `keep` | главная башня замка с хоругвями | 11.78×19.78×12.7 | down | да | `W=8,H=14,flag=heraldry()` |
| `palisade` | частокол: grow(0..1) — брёвна вкапываются | 6×5.99×0.39 | down | да | `L=6,H=3.2` |
| `trebuchet` | требушет: fire(0..1), fly(сек,скорость) | 5.2×6.59×8.13 | down | да | `` |
| `catapult` | катапульта: fire(0..1), fly(сек) | 2.54×2.96×4.93 | down | да | `` |
| `ballista` | огромный арбалет: fire(0..1), aim(угол) | 3×2.54×3.55 | down | да | `` |
| `ram` | таран под крышей: hit(t), swing(м), roll(м) | 3.6×4.15×7.32 | down | да | `` |
| `siege` | осадная башня: ramp(0..1) мостик, roll(м) | 4.52×12.88×5.26 | down | да | `H=9` |
| `cauldron` | котёл: pour(0..1,t) льёт раскалённую смолу | 2.3×5.19×2.04 | down | да | `` |
| `tent_` | шатёр полководца | 7.77×5.51×7.77 | down | да | `c=0xa02a24,c2=0xe8dcc0,R=2.2` |
| `banner` | хоругвь на древке: {a,b,dev} | 1.24×4.15×0.44 | down | да | `a=0xa02a24,b=0xe8b840,dev='crown',H=4` |
| `shieldK` | щит с гербом: {a,b,dev} | 0.73×1.08×0.22 | down | да | `a=0xa02a24,b=0xe8b840,dev='crown'` |
| `cart` | магазинная | 0.52×0.92×0.87 | down | да | `` |
| `cottage` | фахверковый дом: {floors,roof,sign} | 6.05×6.27×5.15 | down | да | `W=5,D=4,H=2.7,floors=1,roof='thatch',sign=false` |
| `mill` | ветряная мельница: tick(t) | 14.34×14.89×5.52 | down | да | `` |
| `throne` | трон на ступенях | 4×3.29×4 | down | да | `` |
| `well` | колодец с воротом: turn(0..1) | 2.65×2.96×2.16 | down | да | `` |
| `trench` | окоп с настилом и мешками, дно на −1.7 м: {L,W} | 8.09×2.92×6.7 | down | да | `L=8,W=1.7` |
| `dugout` | блиндаж в накат: door(0..1), smoke — труба | 7.2×3.79×6.2 | down | да | `` |
| `pillbox` | бетонный дот с пулемётом | 7.22×3.42×6.72 | down | да | `` |
| `sandbags` | стенка из мешков полукругом: {R,H} | 4.02×1×1.83 | down | да | `R=1.6,H=1` |
| `mgnest` | пулемёт за мешками: fire(t), stop(), aim | 3.51×1.43×2.15 | down | да | `` |
| `hedgehog` | сварной ёж | 1.74×1.55×2.02 | down | да | `s=1.5` |
| `wire` | спираль колючки на кольях: {L} | 5.18×1.28×0.94 | down | да | `L=5` |
| `mine_` | противотанковая мина: arm(t) | 0.68×0.23×0.68 | down | да | `` |
| `gun` | пушка: fire(0..1) откат и вспышка, aim | 2.12×1.99×6.98 | down | да | `` |
| `aa` | спаренная зенитка: fire(t), stop(), aim | 2.74×4.08×3.77 | down | да | `` |
| `mortar` | миномёт: fire(0..1) | 0.88×1.97×1.33 | down | да | `` |
| `katyusha` | реактивная установка на грузовике: fire(сек), roll(м) | 2.41×3.64×6.35 | down | да | `` |
| `ammo` | ящики, один открыт | 2.51×1.24×1.08 | down | да | `` |
| `bomb_` | бомба носом в +z | 0.58×0.58×1.74 | down | да | `s=1` |
| `crater` | воронка от взрыва: {R} | 7.32×1.53×7.61 | down | да | `R=2` |
| `fighter` | винтовой истребитель: spin, gear, bank, fire | 9.7×3.19×7.5 | down | да | `c=0x55643e,belly=0x8fa8b8,num='23'` |
| `bomber` | тяжёлый бомбардировщик: spin, bay(0..1), bombs | 23.6×6.26×17.85 | down | да | `c=0x4a5340` |
| `searchlight` | прожектор с лучом: aim, on | 2.19×2.89×2.48 | down | да | `beamL=40` |
| `watchtower` | вышка с прожектором и лестницей: {H} | 3.25×9.26×3.78 | down | да | `H=6` |
| `galleon` | галеон 26 м: sail(0..1), fire(t) бортом, tick(t) | 12.45×21.36×28.15 | down | да | `c=0xe8dcc0,flag=true` |
| `longship` | ладья викингов: row(t), sail(k) | 11.99×10.06×20.71 | down | да | `` |
| `battleship` | линкор 60 м: aim(угол), fire(0..1) | 11.3×22×60.49 | down | да | `` |
| `cargo` | контейнеровоз 50 м | 10.58×21.96×49.19 | down | да | `` |
| `raft` | плот с парусом: sail | 3.12×3.76×4.12 | down | да | `` |
| `lighthouse` | маяк на скале: beam(t) | 12.69×21.72×14.54 | down | да | `H=14` |
| `portcrane` | кран с контейнером: move(−1..1, 0..1) | 11×21.66×30.3 | down | да | `` |
| `pier` | деревянный причал: {L,W} | 3.48×4.17×12 | down | да | `L=12,W=3` |
| `buoy` | буй с мигалкой: tick | 2.16×3.28×2.05 | down | да | `` |
| `platform` | платформа с вышкой и факелом | 24.47×28.02×21.59 | down | да | `` |
| `seabase` | три купола и шлюз: door(0..1) | 19.13×5.01×14.78 | down | да | `` |
| `bathy` | батискаф: spin, grab(0..1) | 3.5×2.86×4.8 | down | да | `` |
| `reef` | риф с водорослями: {R} | 7.48×4.65×7.85 | down | да | `R=3` |
| `shipwreck` | парусник на дне | 24.6×23.41×29.59 | down | да | `` |
| `iceberg` | айсберг с подводной частью: {R,under} | 8.49×12.71×9.15 | down | да | `R=5,under=true` |
| `anchor` | якорь с цепью | 2.25×4.11×1.4 | down | да | `s=1` |
| `bunker` | бункер в разрезе: {floors,W,H}, lift(этаж), tick(t); комнаты: sleep farm power water store fun lab command kitchen arms garage | 14.25×21.78×3.9 | down | да | `floors=[['garage','arms'],['command','lab'],['sleep','kitchen'],['farm','fun'],['store','power'],['water']],W=11,H=3,D=3.3,hatch=true` |
| `blastdoor` | круглая гермодверь: open(0..1) | 6.03×4.59×1.59 | down | да | `R=1.7` |
| `periscope` | перископ: up(0..1), look(угол) | 1.2×3.7×0.89 | down | да | `` |
| `genset` | дизель-генератор: tick(t) | 1.22×2.15×2.6 | down | да | `` |
| `aquapump` | насос с прозрачной трубой: pump(t) | 2.4×3.06×1.8 | down | да | `` |
| `pumpjack` | качалка над скважиной: pump(t) | 2.63×6.21×7.51 | down | да | `` |
| `tunnel` | секция шахты с крепью: {L,W,H} | 4.35×3.68×8 | down | да | `L=8,W=3.2,H=2.9,rails=true` |
| `minecart` | вагонетка: {load:gold|ore|coal}, roll(м) | 1.33×1.79×2.12 | down | да | `load='gold'` |
| `rails` | путь: {L} | 2.12×0.37×8.22 | down | да | `L=8` |
| `headframe` | копёр с клетью: lift(0..1) | 5.6×17.55×15.8 | down | да | `H=13` |
| `cage` | шахтная клеть лифта | 1.7×2.78×1.6 | down | да | `` |
| `metro` | станция: {L} | 22.42×5.24×10.6 | down | да | `L=22,open=true` |
| `train_` | поезд: {cars}, doors(0..1) | 12.14×3.79×2.89 | down | да | `cars=1,c=0x2a6a9a` |
| `crystals` | светящиеся кристаллы: {c,n,s} | 2.27×2.87×2.44 | down | да | `c=0x60d0ff,n=9,s=1` |
| `stalactites` | свод пещеры: {R,H} | 6.9×4.51×6.9 | down | да | `R=3,H=4` |
| `lasertower` | лазерная башня: aim(поворот,подъём), fire(0..1,длина) | 4.46×7.06×5.35 | down | да | `H=5,c=0x40e8ff` |
| `railgun` | рельсотрон: fire(0..1), aim | 4.8×4.02×9.26 | down | да | `` |
| `hovertank` | танк на воздушной подушке: hover(t), aim, fire | 4.83×2.14×6.94 | down | да | `c=0x4a5a6a` |
| `mech` | мех с кабиной: walk(t,v), aim, fire(t), stop | 4.91×6.74×5.99 | down | да | `c=0xe06a1e` |
| `starfighter` | истребитель: engines, fold, fire(t), legs | 9.2×3.57×7.52 | down | да | `c=0x2a6ad8` |
| `domeshield` | щит-купол: up(0..1), hit(0..1,угол), tick | 11.58×1.88×12.9 | down | да | `R=6,c=0x40b8ff` |
| `jumpgate` | врата: open(0..1,t) | 8.11×7.99×3.4 | down | да | `R=3,c=0x40a0ff` |
| `core` | реактор в кольцах: tick, power | 3.12×4×3.7 | down | да | `R=1.2,c=0x50b0ff` |
| `holotable` | голографический стол: show(0..1,t) | 2.57×2.09×2.57 | down | да | `R=1.2,c=0x40d8ff` |
| `cryopod` | капсула сна: open(0..1) | 2.55×3×2.23 | down | да | `c=0x60d8ff,full=true` |
| `spire` | небоскрёб с площадкой: {H} | 11.77×42.02×9.54 | down | да | `H=34,c=0x40d8ff` |
| `ufo` | тарелка с пилотом: tick, beam(0..1,t) | 7.53×3.42×7.54 | down | да | `R=3.2,c=0x60ffb0` |
| `mothership` | огромный корабль пришельцев: {R}, tick, beam(0..1) | 46.72×12.08×46.72 | down | да | `R=22,c=0xb060ff` |
| `tripod` | шагающий треножник: walk(t), eye(0..1) | 10.19×10.64×9.52 | down | да | `c=0xff4060,H=9` |
| `hive` | улей: tick(t) | 10.23×6.26×10.36 | down | да | `R=2.6,c=0xa0ff40` |
| `h_izba` | изба с комнатой внутри: {w,d,floors,seed,lit}, door(0..1), roof(0..1) — крыша поднимается | 8.3×6.55×8.54 | down | да | `` |
| `h_cabin` | хижина лесника с комнатой внутри: {w,d,floors,seed,lit}, door(0..1), roof(0..1) — крыша поднимается | 8.53×6.33×8.68 | down | да | `` |
| `h_suburb` | дом в пригороде с комнатой внутри: {w,d,floors,seed,lit}, door(0..1), roof(0..1) — крыша поднимается | 9.16×8.78×8.42 | down | да | `` |
| `h_brick` | кирпичный дом с комнатой внутри: {w,d,floors,seed,lit}, door(0..1), roof(0..1) — крыша поднимается | 7.93×8.82×6.84 | down | да | `` |
| `h_townhouse` | старый городской дом с комнатой внутри: {w,d,floors,seed,lit}, door(0..1), roof(0..1) — крыша поднимается | 8.47×11.93×7.02 | down | да | `` |
| `h_adobe` | глиняный дом с комнатой внутри: {w,d,floors,seed,lit}, door(0..1), roof(0..1) — крыша поднимается | 7.42×3.96×6.82 | down | да | `` |
| `h_villa` | белая вилла с комнатой внутри: {w,d,floors,seed,lit}, door(0..1), roof(0..1) — крыша поднимается | 10×7.94×6.94 | down | да | `` |
| `h_modern` | современный дом с комнатой внутри: {w,d,floors,seed,lit}, door(0..1), roof(0..1) — крыша поднимается | 9.34×7.06×6.61 | down | да | `` |
| `h_barrack` | барак с комнатой внутри: {w,d,floors,seed,lit}, door(0..1), roof(0..1) — крыша поднимается | 10.6×5.91×6.79 | down | да | `` |
| `h_metal` | железный ангар-дом с комнатой внутри: {w,d,floors,seed,lit}, door(0..1), roof(0..1) — крыша поднимается | 8.6×4.73×6.74 | down | да | `` |
| `h_ruin` | развалина любого стиля: {style,floors,ruin:1} | 9.73×5.8×7.65 | down | да | `` |
| `shop` | магазин с товаром в витрине: {sign,c,floors}, door(0..1) | 8.3×7.73×7.42 | down | да | `sign='ПРОДУКТЫ',c=0x2f8a5a,w=8,d=6,floors=2,seed=1,goods=1,open=true` |
| `gasstation` | заправка с навесом и магазином: {sign,c} | 16.3×6.73×12.6 | down | да | `sign='ТОПЛИВО',c=0xc83028` |
| `church` | церковь с пятью куполами и колокольней: bell(t) | 9.8×16.41×17.15 | down | да | `c=0x2a5aa0,H=1` |
| `pagoda` | пагода с загнутыми крышами: {tiers} | 9.02×13.91×9.78 | down | да | `tiers=3,W=6` |
| `igloo` | снежный дом из блоков | 6.57×2.82×6.58 | down | да | `R=2.3` |
| `yurt` | юрта: door(0..1) | 6.3×3.26×6.42 | down | да | `R=3,c=0xe8dcc4` |
| `stilt` | хижина на сваях под соломой | 7.2×6.7×7.75 | down | да | `H=2,W=5` |
| `barn` | красный амбар: door(0..1) раздвижные ворота | 9.34×8.45×14.6 | down | да | `W=9,D=12,c=0x9a2f22` |
| `silo` | железная башня для зерна: {H} | 5.66×12.22×4.49 | down | да | `H=10,R=1.7` |
| `greenhouse` | теплица с растениями: {L,W} | 4.1×3.88×8.1 | down | да | `L=8,W=4` |
| `watertower` | бак на опорах: {H} | 5.2×13.58×5.2 | down | да | `H=9` |
| `civic` | общественное здание: {kind: police hospital school hall station fire}, door(0..1) | 14.5×11.4×10.55 | down | да | `kind='police',w=14,d=8,floors=2,seed=2` |
| `garage` | гараж с полками: door(0..1) — ворота вверх | 5.5×3.27×6.6 | down | да | `c=0x5a7a8a,w=5,d=6` |
| `stall` | прилавок: {kind: fruit fish bread} | 3.36×2.81×2.14 | down | да | `kind='fruit',c=0xc83a2a` |
| `busstop` | с рекламой и скамейкой | 4.41×3.11×1.9 | down | да | `` |
| `stonebridge` | горбатый мост вдоль z: {L,W,H}, y(z) | 3.7×4.49×14.6 | down | да | `L=14,W=3.4,H=3` |
| `ropebridge` | подвесной мостик вдоль z: качается, y(z) | 1.88×2.64×14.56 | down | да | `L=14,W=1.4,sag=1.3` |
| `fence` | забор вдоль x: {kind: picket rail stone brick mesh, L, H, c} | 8.1×1.19×0.14 | down | да | `kind='picket',L=8,H=1.1,c` |
| `lamp` | фонарь: {kind: street park}, on(0..1), свет в light | 0.32×5.41×1.86 | down | да | `kind='street',H=5` |
| `poles` | линия столбов вдоль −z: {n,step} | 2×7×48.3 | down | да | `n=4,step=16,H=7` |
| `bench` | скамейка, сидеть на seat | 1.9×0.97×0.65 | down | да | `c=0x8a5a34` |
| `hydrant` | пожарный гидрант | 0.46×0.82×0.43 | down | да | `` |
| `postbox` | ящик для писем | 0.5×1.58×0.37 | down | да | `` |
| `trash` | урна | 0.58×0.95×0.58 | down | да | `` |
| `dumpster` | бак с мешками: lid(0..1) | 2.1×1.93×1.26 | down | да | `c=0x2f6a4a` |
| `hay` | сено: {kind: roll stack bales} | 1.36×1.5×1.5 | down | да | `kind='roll'` |
| `scarecrow` | пугало с вороной | 1.95×2.33×0.84 | down | да | `` |
| `signpost` | столб со стрелками: {labels} | 2.32×2.56×0.86 | down | да | `labels=['ГОРОД','РЕКА','ЗАМОК']` |
| `billboard` | щит у дороги: {text,c} | 6.6×6.72×2.97 | down | да | `text='СКОРО',c=0xc82a3a` |
| `phonebooth` | будка: door(0..1) | 1.11×2.76×1.48 | down | да | `c=0xb8241c` |
| `fountain` | фонтан со струями: tick(t) | 5.7×3.45×5.7 | down | да | `R=2.6` |
| `statue` | бронзовый воин на постаменте | 2.2×6.3×2.6 | down | да | `kind='rider'` |
| `swing` | качели: push(t) | 3.6×2.47×2.02 | down | да | `` |
| `slide` | детская горка | 1.23×3.17×3.91 | down | да | `` |
| `cafe` | столик с зонтом и стульями: {c} | 2.7×2.6×2.7 | down | да | `c=0xc83a2a` |
| `bbq` | гриль с мясом; дым из smoke | 0.72×0.92×0.72 | down | да | `` |
| `logs` | штабель брёвен: {n} | 2.1×1.24×1.74 | down | да | `n=4` |
| `beehive` | ульи: tick(t) — пчёлы | 3.47×1.33×1.23 | down | да | `` |
| `garden` | грядки: {kind: cabbage pumpkin wheat carrot} | 2.05×0.5×3.31 | down | да | `kind='cabbage',n=5` |
| `ore` | глыба с рудой: {kind: gold iron copper coal diamond ruby uranium}, hit(0..1) — удар, летят куски | 2.32×1.48×2.16 | down | да | `` |
| `menhirs` | древние камни кругом: {n,R} | 11.38×3.98×11.19 | down | да | `n=9,R=5` |
| `totem` | резной столб с крыльями | 2.18×4×1.07 | down | да | `` |
| `altar` | алтарь с парящим кристаллом: tick(t) | 4.8×3.09×4.8 | down | да | `c=0x50e0ff` |
| `runegate` | врата с рунами: open(0..1,t) | 5.4×5.01×2.6 | down | да | `R=2.3,c=0x60d0ff` |
| `ruinarch` | руины храма | 7.63×6.71×8.61 | down | да | `` |
| `waterfall` | водопад со скалами: {H,W}, tick(t) | 10.65×9.03×8.72 | down | да | `H=7,W=3` |
| `nest` | огромное гнездо | 3.01×1.07×2.98 | down | да | `` |
| `bones` | кости чудища: {L} | 3.6×2.09×11.06 | down | да | `L=9` |
| `grave` | могила: {kind: cross slab} | 0.91×1.58×2.25 | down | да | `kind='cross'` |
| `snowman` | снеговик | 1.72×2.28×1.1 | down | да | `` |
| `radiomast` | мачта с тарелками и огнём: {H} | 12.15×24.62×10.81 | down | да | `H=22` |
| `firetower` | вышка лесника: {H}, площадка top | 3.8×11.63×4.54 | down | да | `H=8` |
| `treehouse` | дом на дереве с лестницей | 7.85×9.35×7.79 | down | да | `` |
| `bigshroom` | гриб, на шляпку можно встать: {H,c}, top | 4.4×5.13×4.4 | down | да | `H=4,c=0xc8342a` |
| `vending` | светящийся автомат | 1×1.9×0.85 | down | да | `c=0xc82a30` |
| `cavegate` | скала с чёрным входом: {R} | 13.01×7.25×14.28 | down | да | `R=2.6` |
| `rowboat` | лодка: row(t) | 4.5×0.83×3.44 | down | да | `c=0x2f7a8a` |
| `tradecamp` | навес с товаром: tick(t) | 3.8×2.64×3.19 | down | да | `` |
| `rcar` | door(i,k), hood(k), trunk(k), roll(м), steer(угол), lights(k), место seat; {kind,c,seats} | 2.35×1.52×4.78 | down | да | `kind='sedan',c=0xc8342a,seats=0x2a2622,num='К 404 ОТ',monster=0` |
| `r_hatch` | то же, задняя дверь вверх | 2.24×1.6×4.08 | down | да | `` |
| `r_muscle` | то же, полосы и воздухозаборник | 2.52×1.4×5.08 | down | да | `` |
| `r_cabrio` | то же, без крыши | 2.42×1.4×5.19 | down | да | `` |
| `r_pickup` | то же, борт кузова — trunk | 2.55×1.91×5.58 | down | да | `` |
| `r_suv` | то же, пять дверей | 2.49×1.99×5.08 | down | да | `` |
| `r_retro` | то же, двухцветный | 2.38×1.56×6.13 | down | да | `` |
| `r_buggywagen` | то же, двухцветный микроавтобус | 2.3×2.08×4.67 | down | да | `` |
| `monster` | пикап на огромных колёсах | 3.19×2.87×5.58 | down | да | `` |
| `buggy` | трубчатый багги: roll, steer | 2.32×2.74×3.52 | down | да | `c=0xf07a18` |
| `kart` | гоночный карт: roll, steer | 1.31×1.15×2.08 | down | да | `c=0xe02a2a` |
| `formula` | болид: roll, steer | 2.22×1.16×5.21 | down | да | `c=0xd81e1e,c2=0xf4f0e6` |
| `quad` | квадрик: roll, steer | 1.5×1.35×2.14 | down | да | `c=0x2a9a40` |
| `bicycle` | велосипед с корзинкой: roll крутит педали | 0.38×0.81×1.18 | down | да | `c=0x2a8ac0` |
| `wagon` | {kind: wagon hay coach}: roll; запрягать к hitch | 2.22×2.86×5.65 | down | да | `kind='wagon',c=0x7a1c2a` |
| `speedboat` | катер: run(t,k), steer | 2.2×1.67×7.04 | down | да | `c=0xe8ecee,c2=0xc82a2a` |
| `jetski` | гидроцикл: run(t,k) | 1×1.41×4.81 | down | да | `c=0x20a0d0` |
| `yacht` | яхта: sail(t,0..1,угол) | 3.84×12.49×9.02 | down | да | `c=0xf4f4f0,sailC=0xf8f4ea` |
| `biplane` | биплан: fly(t), bank(крен,тангаж) | 7.95×3.42×5.99 | down | да | `c=0xd83a24,c2=0xf4ecd8` |
| `airliner` | лайнер 35 м: door, gear, fan, bank | 32.16×11.2×34.95 | down | да | `c=0xf4f6f8,c2=0x2468b8,text='ВОСТОК'` |
| `glider` | дельтаплан: держаться за bar, поза Fight.glide | 9.41×3.01×3.84 | down | да | `c=0xf07a20,c2=0x2a4a9a` |
| `hotballoon` | шар с корзиной: burn(0..1,t) | 10.41×14.78×10.3 | down | да | `c=0xe03a2a,c2=0xf4c030,R=5` |
| `sleigh` | сани с подарками | 1.19×1.97×2.7 | down | да | `c=0xb8201c,gifts=1` |
| `g_pistol` | Ars.gun({kind,sight,muz,mag,laser,light,tier,c}): flash(k), spin(a) | 0.05×0.22×0.27 | down | да | `` |
| `g_revolver` | Ars.gun({kind,sight,muz,mag,laser,light,tier,c}): flash(k), spin(a) | 0.1×0.24×0.43 | down | да | `` |
| `g_smg` | Ars.gun({kind,sight,muz,mag,laser,light,tier,c}): flash(k), spin(a) | 0.09×0.28×0.72 | down | да | `` |
| `g_assault` | Ars.gun({kind,sight,muz,mag,laser,light,tier,c}): flash(k), spin(a) | 0.09×0.27×1.03 | down | да | `` |
| `g_shotgun` | Ars.gun({kind,sight,muz,mag,laser,light,tier,c}): flash(k), spin(a) | 0.09×0.22×1.05 | down | да | `` |
| `g_sniper` | Ars.gun({kind,sight,muz,mag,laser,light,tier,c}): flash(k), spin(a) | 0.17×0.28×1.4 | down | да | `` |
| `g_lmg` | Ars.gun({kind,sight,muz,mag,laser,light,tier,c}): flash(k), spin(a) | 0.19×0.26×1.3 | down | да | `` |
| `g_minigun` | Ars.gun({kind,sight,muz,mag,laser,light,tier,c}): flash(k), spin(a) | 0.28×0.41×0.96 | down | да | `` |
| `g_launcher` | Ars.gun({kind,sight,muz,mag,laser,light,tier,c}): flash(k), spin(a) | 0.24×0.27×0.82 | down | да | `` |
| `g_laser` | Ars.gun({kind,sight,muz,mag,laser,light,tier,c}): flash(k), spin(a) | 0.07×0.23×1.06 | down | да | `` |
| `g_plasma` | Ars.gun({kind,sight,muz,mag,laser,light,tier,c}): flash(k), spin(a) | 0.1×0.25×0.9 | down | да | `` |
| `g_gauss` | Ars.gun({kind,sight,muz,mag,laser,light,tier,c}): flash(k), spin(a) | 0.07×0.31×1.28 | down | да | `` |
| `g_freeze` | Ars.gun({kind,sight,muz,mag,laser,light,tier,c}): flash(k), spin(a) | 0.15×0.25×0.63 | down | да | `` |
| `g_flame` | Ars.gun({kind,sight,muz,mag,laser,light,tier,c}): flash(k), spin(a) | 0.15×0.22×0.79 | down | да | `` |
| `g_tesla` | Ars.gun({kind,sight,muz,mag,laser,light,tier,c}): flash(k), spin(a) | 0.15×0.24×1.03 | down | да | `` |
| `custom1` | голограф, глушитель, барабан, лазер, золото | 0.09×0.31×1.16 | down | да | `` |
| `custom2` | коллиматор, тормоз, фонарь | 0.09×0.32×0.77 | down | да | `` |
| `custom3` | глушитель и лазер | 0.06×0.26×0.43 | down | да | `` |
| `b_katana` | Ars.blade({kind,glow,tier}), клинок вверх | 0.08×1.06×0.13 | down | да | `` |
| `b_sabre` | Ars.blade({kind,glow,tier}), клинок вверх | 0.05×1×0.27 | down | да | `` |
| `b_rapier` | Ars.blade({kind,glow,tier}), клинок вверх | 0.12×1.09×0.22 | down | да | `` |
| `b_great` | Ars.blade({kind,glow,tier}), клинок вверх | 0.08×1.41×0.4 | down | да | `` |
| `b_gladius` | Ars.blade({kind,glow,tier}), клинок вверх | 0.05×0.72×0.09 | down | да | `` |
| `b_scimitar` | Ars.blade({kind,glow,tier}), клинок вверх | 0.05×1.02×0.31 | down | да | `` |
| `b_dagger` | Ars.blade({kind,glow,tier}), клинок вверх | 0.04×0.46×0.1 | down | да | `` |
| `b_energy` | Ars.blade({kind,glow,tier}), клинок вверх | 0.05×1.03×0.05 | down | да | `` |
| `b_chain` | Ars.blade({kind,glow,tier}), клинок вверх; tick(t) крутит цепь | 0.15×1.01×0.14 | down | да | `` |
| `mace` | {tier} | 0.24×0.8×0.24 | down | да | `tier=1` |
| `warhammer` | {tier} — светятся руны | 0.14×1.06×0.26 | down | да | `tier=1` |
| `halberd` | древковое, 2 м | 0.06×2.34×0.41 | down | да | `` |
| `trident` | {tier} | 0.06×2.16×0.33 | down | да | `tier=1` |
| `scythe` | коса | 0.06×1.79×0.72 | down | да | `` |
| `nunchaku` | качаются | 0.04×0.82×0.13 | down | да | `` |
| `whip` | tick(t,k) — волна | 0.16×0.59×1.18 | down | да | `` |
| `crossbow` | load(0..1), flash; {scope,tier} | 0.7×0.2×0.92 | down | да | `tier=1,scope=0` |
| `boomerang` | вертится | 0.03×0.5×0.63 | down | да | `c=0xc8782a` |
| `grenade` | {kind: frag smoke plasma holy} | 0.1×0.17×0.11 | down | да | `kind='frag'` |
| `stars` | три штуки | 0.01×0.14×0.36 | down | да | `` |
| `staff` | {el: fire ice storm nature dark}, tick(t) | 0.31×1.88×0.29 | down | да | `el='fire'` |
| `spellbook` | {c} | 0.36×0.14×0.45 | down | да | `c=0x5a2a8a` |
| `rack` | {items:[имена Ars]} | 2.7×1.8×0.55 | down | да | `items=['g_assault','g_shotgun','g_sniper','g_plasma','b_katana','b_great']` |
| `sofa` | {w,c,pil} | 1.74×0.81×0.79 | down | да | `w=1.7,c=0x3a6a7a,pil=0xe0a030` |
| `armchair` | мягкое | 0.99×0.81×0.79 | down | да | `` |
| `bed` | {w:.9|1.5,c} | 1.64×0.88×2.07 | down | да | `w=1.5,c=0x3a5a8a,c2=0xf0ece4,frame=0x8a5230` |
| `wardrobe` | open(0..1), одежда внутри | 1.2×1.95×0.59 | down | да | `w=1.2,h=1.95,c=0x9a6236,mirror=1` |
| `nightstand` | {lamp} | 0.42×0.81×0.39 | down | да | `c=0x9a6236,lamp=1` |
| `bookcase` | {w,h,seed} | 1×1.9×0.3 | down | да | `w=1.0,h=1.9,c=0x8a5230,seed=1,n=5` |
| `tv` | {w,on,stand} | 1.6×1.23×0.41 | down | да | `w=1.25,on=1,stand=1` |
| `lampFloor` | горит | 0.48×1.62×0.48 | down | да | `c=0xf0dcb0` |
| `fireplace` | tick(t) — огонь | 1.62×2.46×0.75 | down | да | `` |
| `piano` | с банкеткой | 1.46×1.15×1.16 | down | да | `c=0x1c1614` |
| `aquarium` | tick(t) — рыбки плавают | 1.02×1.11×0.42 | down | да | `w=1.0` |
| `gamedesk` | {glow} | 1.82×1.14×0.68 | down | да | `glow=0xa050ff` |
| `gamechair` | {c} | 0.68×1.26×0.7 | down | да | `c=0xd02a3a` |
| `toilet` | open(0..1) | 0.45×0.78×0.65 | down | да | `` |
| `bath` | {w,foam} | 1.6×0.79×0.72 | down | да | `w=1.6,foam=1` |
| `washbasin` | тумба | 0.8×1.88×0.47 | down | да | `c=0x8a5a34` |
| `shower` | on(0..1) | 0.95×2.07×0.95 | down | да | `` |
| `washer` | tick(t) крутит | 0.62×0.84×0.61 | down | да | `c=0xf0f2f2` |
| `kitchenrow` | {w,c} | 2.44×2.03×0.62 | down | да | `w=2.4,c=0x3a7a6a` |
| `microwave` | светится | 0.5×0.29×0.37 | down | да | `` |
| `shopshelf` | {w,seed,two} | 1.63×1.7×0.47 | down | да | `w=1.6,seed=1,h=1.7,two=0` |
| `coolcase` | магазинный | 1.6×1.96×0.74 | down | да | `w=1.6` |
| `checkout` | с лентой | 1.8×1.18×0.6 | down | да | `` |
| `barcounter` | {w} | 2.74×1.33×0.66 | down | да | `w=2.6` |
| `backbar` | {w} | 2.7×2.27×0.37 | down | да | `w=2.6` |
| `barstool` | {c} | 0.38×0.68×0.38 | down | да | `c=0xa02824` |
| `cafetable` | с чашками | 0.72×0.71×0.72 | down | да | `c=0xd8c0a0` |
| `jukebox` | tick(t) | 0.88×1.41×0.5 | down | да | `` |
| `pooltable` | с шарами | 2.57×0.8×1.23 | down | да | `` |
| `arcade` | {c,name} | 0.68×1.73×0.79 | down | да | `c=0x2a3aa8,name='АТАКА',glow=0xff50a0` |
| `slot` | pull(t) | 0.66×1.51×0.71 | down | да | `` |
| `schooldesk` | с тетрадью | 1.1×0.63×0.46 | down | да | `c=0xb8824a` |
| `blackboard` | {w,text} | 2.4×1.17×0.11 | down | да | `w=2.4,text='2 × 2 = 4'` |
| `globe` | spin(t) | 0.49×0.49×0.41 | down | да | `` |
| `officedesk` | с компьютером | 1.4×1.11×0.66 | down | да | `c=0xc8a478` |
| `officechair` | {c} | 0.68×1.26×0.7 | down | да | `` |
| `cabinetFile` | open(i,0..1) | 0.46×1.42×0.61 | down | да | `c=0x7a8a86,n=4` |
| `copier` | tick(t) | 0.64×0.92×0.58 | down | да | `` |
| `cooler` | с водой | 0.32×1.37×0.35 | down | да | `` |
| `whiteboard` | {w} | 1.6×1.02×0.09 | down | да | `w=1.6` |
| `hospbed` | {up} | 0.9×0.82×2.04 | down | да | `up=.35` |
| `vitals` | tick(t,удары); 0 — прямая линия | 0.53×1.67×0.48 | down | да | `` |
| `oplight` | висит сверху | 0.91×0.81×0.76 | down | да | `` |
| `jailbars` | {w,h}, open(0..1) | 2.25×2.29×0.09 | down | да | `w=2.2,h=2.3` |
| `bunk` | казарма | 0.89×1.75×2.01 | down | да | `c=0x4a5a44,blanket=0x6a7a5a` |
| `lockers` | {n}, open(i,0..1) | 1.26×1.86×0.51 | down | да | `n=3,c=0x4a7a9a` |
| `evidence` | с красной нитью | 1.86×1.15×0.07 | down | да | `w=1.8` |
| `palletrack` | {w,h,seed} | 2.48×2.68×0.91 | down | да | `w=2.4,h=2.6,seed=1` |
| `serverrack` | tick(t) мигает | 0.62×1.95×0.83 | down | да | `n=11,c=0x40c0ff` |
| `workbench2` | стенд и тиски | 1.8×1.67×0.72 | down | да | `` |
| `carlift` | up(0..1) | 3.55×2.8×2.06 | down | да | `c=0xe0a020` |
| `tirestack` | {n} | 0.7×0.75×0.7 | down | да | `n=4` |
| `treadmill` | run(метры) | 0.7×1.23×1.6 | down | да | `` |
| `benchpress` | lift(0..1), {kg} | 1.9×1.16×1.25 | down | да | `kg=4` |
| `punchbag` | hit(сила,угол) | 1.08×2.5×0.9 | down | да | `c=0xa02020` |
| `rackdumb` | 15 штук | 1.5×1.03×0.44 | down | да | `` |
| `toychest` | с мишкой | 1.51×0.84×0.61 | down | да | `` |
| `trainset` | roll(t) | 1.19×0.29×1.19 | down | да | `` |
| `podium` | с микрофонами | 0.8×1.35×0.52 | down | да | `c=0x5a3018` |
| `speaker` | beat(0..1) | 0.55×1.5×0.48 | down | да | `h=1.5,glow` |
| `djdesk` | tick(t) | 1.8×0.86×0.66 | down | да | `glow=0x40e0ff` |
| `w_muscle` | броня по уровням: userData.armor.set(деталь,уровень), aim, fire, boost; любая машина — armor(car,{...}) | 2.52×2.28×6.44 | down | да | `` |
| `w_sedan` | шипы, бойницы, бак | 2.48×2.18×5.95 | down | да | `` |
| `w_pickup` | огнемёт на крыше | 2.56×2.54×6.67 | down | да | `` |
| `w_suv` | отвал и люстра фар | 2.49×2.33×5.96 | down | да | `` |
| `w_van` | багажник с добром | 2.35×2.74×5.3 | down | да | `` |
| `w_cabrio` | клин, реактивные трубы | 2.5×1.48×6.09 | down | да | `` |
| `w_monster` | пикап на огромных колёсах | 2.72×3.92×6.94 | down | да | `` |
| `wreckcar` | {kind,c,seed} | 3.44×2.03×5.78 | down | да | `kind='sedan',c=0x8a5a40,seed=1,burnt=0` |
| `burntcar` | обугленная | 3.46×2.06×5.06 | down | да | `` |
| `carwall` | {n,seed} | 8.23×4.05×6.66 | down | да | `n=3,seed=2` |
| `scrapwall` | {L,H,seed} | 4.05×2.65×1.22 | down | да | `L=4,H=2.4,seed=1` |
| `scrapgate` | open(0..1) | 5.16×5×0.71 | down | да | `W=4,H=3` |
| `spikelogs` | {L} | 2.6×1.28×1.31 | down | да | `L=2.6` |
| `tirewall` | {n,h} | 2.97×1.21×0.71 | down | да | `n=4,h=4` |
| `concrblock` | {n} | 4.61×0.87×0.68 | down | да | `n=3` |
| `razorwire` | {L} | 4.05×0.73×0.68 | down | да | `L=4` |
| `spiketrap` | up(0..1) | 3×0.44×0.93 | down | да | `L=3` |
| `barrelfire` | tick(t) | 0.62×1.03×0.62 | down | да | `` |
| `shack` | {seed}, внутри кровать и стол | 3.94×3.17×3.45 | down | да | `seed=1` |
| `scrapheap` | {R,seed} | 4.14×1.27×4.14 | down | да | `R=1.8,seed=1` |
| `lookout` | look(угол) — прожектор | 2.52×6.51×2.59 | down | да | `H=4.2` |
| `windscrap` | spin(t) | 2.63×6.38×2.19 | down | да | `H=5` |
| `magnetcrane` | swing, rope, power | 2.9×5.41×6.22 | down | да | `` |
| `tollboom` | open(0..1) | 5.3×1.75×0.59 | down | да | `L=4` |
| `t_glass` | {w,d,floors,seed} — каждый seed свой дом; высота в userData.H | 22.5×111.49×22.5 | down | да | `` |
| `t_twist` | {w,d,floors,seed} — каждый seed свой дом; высота в userData.H | 21.34×138.65×21.5 | down | да | `` |
| `t_deco` | {w,d,floors,seed} — каждый seed свой дом; высота в userData.H | 24.5×134.81×24.5 | down | да | `` |
| `t_office` | {w,d,floors,seed} — каждый seed свой дом; высота в userData.H | 23.85×84.45×20.5 | down | да | `` |
| `t_brick` | {w,d,floors,seed} — каждый seed свой дом; высота в userData.H | 17.7×37.21×20.5 | down | да | `` |
| `t_panel` | {w,d,floors,seed} — каждый seed свой дом; высота в userData.H | 25.39×58.05×16.84 | down | да | `` |
| `t_round` | {w,d,floors,seed} — каждый seed свой дом; высота в userData.H | 22.5×101.2×22.5 | down | да | `` |
| `t_cyber` | {w,d,floors,seed} — каждый seed свой дом; высота в userData.H | 20.92×97.64×21.13 | down | да | `` |
| `t_ruin` | {w,d,floors,seed} — каждый seed свой дом; высота в userData.H | 24.83×58.88×22.53 | down | да | `` |
| `t_build` | {w,d,n}; turn(поворот, 0..1 высота груза) | 39.62×58.3×16 | down | да | `` |
| `citycar` | лёгкая: {kind: sedan suv sport van bus truck, c}; рой — fleet() | 1.82×1.49×4.58 | down | да | `kind='sedan',c=0xc83a30` |
| `taxi` | лёгкая машина для потока | 1.82×1.72×4.58 | down | да | `` |
| `police` | лёгкая машина для потока | 1.82×1.62×4.58 | down | да | `` |
| `citybus` | лёгкая машина для потока | 2.56×2.67×10.68 | down | да | `` |
| `boxtruck` | лёгкая машина для потока | 2.1×3×5.49 | down | да | `` |
| `trafficlight` | set("r"|"y"|"g") | 5.6×6.3×0.6 | down | да | `` |
| `newsstand` |  | 3.2×3.15×2.6 | down | да | `` |
| `hotdog` |  | 2.5×2.88×2.5 | down | да | `` |
| `metroentry` | ступени вниз и фонари | 3.44×4.12×4.77 | down | да | `` |
| `screen` | set(0..7) — картинка; {w} | 8.3×10.35×0.48 | down | да | `w=8,i=0` |
| `neon` | {i:0..15, h} | 3.96×6.4×0.3 | down | да | `i=0,h=5` |
| `cone` |  | 0.42×0.69×0.42 | down | да | `` |
| `barrier` |  | 2×1.27×0.75 | down | да | `` |
| `manhole` | tick(t) | 0.84×0.04×0.84 | down | да | `` |
| `atm` |  | 0.82×1.9×0.76 | down | да | `` |
| `skybridge` | {L} | 14.12×3.25×3.02 | down | да | `L=14` |
| `waterbottle` |  | 0.2×0.45×0.2 | down | да | `` |
| `canteen` |  | 0.41×0.51×0.19 | down | да | `` |
| `jerrycan` | {c} | 0.44×0.62×0.25 | down | да | `c=0xc8362a` |
| `ammobox` |  | 0.48×0.5×0.29 | down | да | `` |
| `shells` |  | 0.48×0.21×0.34 | down | да | `` |
| `rocketammo` |  | 0.66×0.76×0.22 | down | да | `` |
| `scrap` |  | 0.63×0.4×0.67 | down | да | `` |
| `gears` |  | 0.53×0.16×0.33 | down | да | `` |
| `wirecoil` | {c} | 0.46×0.31×0.4 | down | да | `c=0xd8762a` |
| `circuit` |  | 0.5×0.16×0.34 | down | да | `` |
| `battery` |  | 0.47×0.29×0.16 | down | да | `` |
| `carbattery` |  | 0.47×0.37×0.25 | down | да | `` |
| `woodbundle` |  | 0.43×0.39×0.75 | down | да | `` |
| `planksstack` |  | 0.45×0.2×0.83 | down | да | `` |
| `stones` |  | 0.58×0.33×0.59 | down | да | `` |
| `ingots` | {kind: gold iron copper} | 0.35×0.31×0.48 | down | да | `kind='gold'` |
| `ingotsIron` |  | 0.35×0.31×0.48 | down | да | `` |
| `ingotsCopper` |  | 0.35×0.31×0.48 | down | да | `` |
| `clothroll` |  | 0.47×0.31×0.35 | down | да | `` |
| `nailsbox` |  | 0.29×0.2×0.21 | down | да | `` |
| `ducttape` |  | 0.28×0.29×0.15 | down | да | `` |
| `engineblock` |  | 0.81×0.55×0.45 | down | да | `` |
| `turbo` |  | 0.4×0.35×0.18 | down | да | `` |
| `oilcan` |  | 0.22×0.45×0.22 | down | да | `` |
| `toolroll` |  | 0.62×0.07×0.36 | down | да | `` |
| `coins` |  | 0.35×0.18×0.31 | down | да | `` |
| `coinbag` |  | 0.6×0.41×0.55 | down | да | `` |
| `gems` |  | 0.56×0.19×0.52 | down | да | `` |
| `crown` |  | 0.42×0.29×0.42 | down | да | `` |
| `amulet` |  | 0.5×0.23×0.43 | down | да | `` |
| `potion` | {c} | 0.24×0.4×0.24 | down | да | `c=0xff3040` |
| `potions` |  | 0.72×0.4×0.42 | down | да | `` |
| `scroll` |  | 0.46×0.54×0.12 | down | да | `` |
| `keycard` | {c,lvl} | 0.3×0.19×0.06 | down | да | `c=0x2a8ae0,lvl=3` |
| `blueprint` |  | 0.68×0.06×0.43 | down | да | `` |
| `datadisk` |  | 0.25×0.27×0.1 | down | да | `` |
| `energycell` | {c} | 0.24×0.4×0.24 | down | да | `c=0x40e0ff` |
| `vest` |  | 0.52×0.6×0.29 | down | да | `` |
| `gasmask` |  | 0.31×0.38×0.38 | down | да | `` |
| `nvg` |  | 0.26×0.21×0.18 | down | да | `` |
| `meat` |  | 0.54×0.31×0.25 | down | да | `` |
| `bread` |  | 0.51×0.22×0.27 | down | да | `` |
| `cheese` |  | 0.37×0.18×0.28 | down | да | `` |
| `herbs` |  | 0.42×0.42×0.13 | down | да | `` |
| `ration` |  | 0.34×0.16×0.24 | down | да | `` |
| `airdrop` | fall(0..1) | 3.75×5.09×3.61 | down | да | `` |
| `lootcrate` | open(0..1) | 0.8×1×0.9 | down | да | `c=0x3a7ad0` |
| `safebox` | open(0..1) | 0.62×0.68×0.67 | down | да | `` |
| `pick_common` | pickup(вещь,{rarity}): tick, take, drop | 0.38×0.44×0.41 | down | да | `` |
| `pick_rare` | то же, синее | 0.49×0.37×0.52 | down | да | `` |
| `pick_epic` | то же, фиолетовое | 0.58×0.14×0.56 | down | да | `` |
| `pick_legend` | то же, золотое | 0.59×0.29×0.59 | down | да | `` |
| `ui_health` | Hud.health(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("health"); темы dark scifi fantasy arcade | 1.7×1×0.3 | down | да | `` |
| `ui_hearts` | Hud.hearts(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("hearts"); темы dark scifi fantasy arcade | 1.7×0.95×0.3 | down | да | `` |
| `ui_boss` | Hud.boss(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("boss"); темы dark scifi fantasy arcade | 1.7×0.82×0.3 | down | да | `` |
| `ui_minimap` | Hud.minimap(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("minimap"); темы dark scifi fantasy arcade | 1.7×2.15×0.3 | down | да | `` |
| `ui_hotbar` | Hud.hotbar(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("hotbar"); темы dark scifi fantasy arcade | 1.7×0.96×0.3 | down | да | `` |
| `ui_inventory` | Hud.inventory(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("inventory"); темы dark scifi fantasy arcade | 1.7×2.2×0.3 | down | да | `` |
| `ui_dialog` | Hud.dialog(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("dialog"); темы dark scifi fantasy arcade | 1.7×1.49×0.3 | down | да | `` |
| `ui_quest` | Hud.quest(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("quest"); темы dark scifi fantasy arcade | 1.7×1.43×0.3 | down | да | `` |
| `ui_toast` | Hud.toast(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("toast"); темы dark scifi fantasy arcade | 1.7×1×0.3 | down | да | `` |
| `ui_crosshair` | Hud.crosshair(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("crosshair"); темы dark scifi fantasy arcade | 1.7×2.15×0.3 | down | да | `` |
| `ui_ammo` | Hud.ammo(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("ammo"); темы dark scifi fantasy arcade | 1.7×1.24×0.3 | down | да | `` |
| `ui_needs` | Hud.needs(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("needs"); темы dark scifi fantasy arcade | 1.7×1.02×0.3 | down | да | `` |
| `ui_speedo` | Hud.speedo(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("speedo"); темы dark scifi fantasy arcade | 1.7×2.21×0.3 | down | да | `` |
| `ui_combo` | Hud.combo(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("combo"); темы dark scifi fantasy arcade | 1.7×1.5×0.3 | down | да | `` |
| `ui_timer` | Hud.timer(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("timer"); темы dark scifi fantasy arcade | 1.7×1.22×0.3 | down | да | `` |
| `ui_wallet` | Hud.wallet(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("wallet"); темы dark scifi fantasy arcade | 1.7×0.76×0.3 | down | да | `` |
| `ui_killfeed` | Hud.killfeed(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("killfeed"); темы dark scifi fantasy arcade | 1.7×1.19×0.3 | down | да | `` |
| `ui_chat` | Hud.chat(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("chat"); темы dark scifi fantasy arcade | 1.7×1.38×0.3 | down | да | `` |
| `ui_prompt` | Hud.prompt(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("prompt"); темы dark scifi fantasy arcade | 1.7×0.92×0.3 | down | да | `` |
| `ui_waypoint` | Hud.waypoint(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("waypoint"); темы dark scifi fantasy arcade | 1.7×2.27×0.3 | down | да | `` |
| `ui_vignette` | Hud.vignette(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("vignette"); темы dark scifi fantasy arcade | 1.7×3.39×0.3 | down | да | `` |
| `ui_banner` | Hud.banner(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("banner"); темы dark scifi fantasy arcade | 1.7×1.11×0.3 | down | да | `` |
| `ui_cards` | Hud.cards(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("cards"); темы dark scifi fantasy arcade | 1.7×1.43×0.3 | down | да | `` |
| `ui_notify` | Hud.notify(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("notify"); темы dark scifi fantasy arcade | 1.7×0.98×0.3 | down | да | `` |
| `ui_loading` | Hud.loading(ctx,x,y,w,{…}) поверх кадра; в 3D — panel("loading"); темы dark scifi fantasy arcade | 1.7×0.89×0.3 | down | да | `` |

## Готовые машины

Картинка: `catalog/machines.jpg`. Описания в `builds.js`: `build(BUILDS.имя)`. Посмотреть с пяти сторон: `bash studio/see.sh имя`.

- `korabl` — Корабль «Гроза», 8.68×18.28×36.5 м
- `raketa` — Ракета «Искра», 7.13×19.65×9.42 м
- `robot` — Робот «Дед», 11.47×12.19×10.32 м
- `gruzovik` — Вездеход «Лось», 3.97×6.7×9.93 м
- `samolet` — Самолёт «Стриж», 24.61×6.39×19.76 м
- `poezd` — Бронепоезд «Урал», 3.87×7.35×15.16 м
- `stancia` — Станция «Орбита», 16.09×13.69×23.77 м
- `legkovushka` — Легковушка, 2.27×1.53×4.51 м
- `sportkar` — Спорткар, 2.39×1.24×4.66 м
- `dzhip` — Джип, 2.38×2.13×4.45 м
- `taxi` — Такси, 2.27×1.72×4.51 м
- `policia` — Полиция, 2.27×1.7×4.51 м
- `skoraya` — Скорая, 2.49×2.65×5.62 м
- `furgon` — Фургон, 2.49×2.48×5.62 м
- `avtobus` — Автобус, 3.04×3.19×11.02 м
- `bort` — Грузовик, 3.27×3.18×7.24 м
- `samosval` — Самосвал, 3.47×3.59×7.88 м
- `meshalka` — Бетономешалка, 3.37×4.49×8.73 м
- `pozharnaya` — Пожарная, 3.37×4.87×8.46 м
- `ekskavator` — Экскаватор, 5.7×4.23×8.56 м
- `buldozer` — Бульдозер, 3.52×3.25×6.29 м
- `traktor` — Трактор, 2.39×3.1×3.74 м
- `tank` — Танк, 3.95×3.84×8.65 м
- `mototsikl` — Мотоцикл, 0.9×1.41×2.12 м
- `vertolet` — Вертолёт, 12.93×4.92×14.03 м
- `podlodka` — Подлодка «Щука», 6.97×9.52×26.68 м
- `dron` — Дрон-камера, 1.48×0.64×1.48 м
- `dron_gruz` — Дрон-грузовик, 3.9×1.21×3.5 м
- `dron_boy` — Боевой дрон, 2.55×1.15×2.55 м
- `dron_pol` — Дрон полиции, 1.93×0.83×1.93 м
- `krot` — Бур «Крот» (machines.js), 10.58×18.21×25.85 м

## Звери и чудища

Картинка: `catalog/beasts.jpg`. `const b=beast('имя',{s:масштаб,c:цвет}); b.pose(t,{drive,run,jaw,angry,look,flap,up})`.

- `dog` — пёс, 0.53×1.15×1.6 м
- `cat` — кот, 0.34×0.81×1.06 м
- `rex` — ящер-великан, 2.54×6.12×10.47 м
- `gull` — чайка, 1.5×0.72×0.8 м
- `shark` — акула, 2.91×2.05×5.46 м
- `spider` — паук-чудище, 6.33×2.58×4.03 м
- `wolf` — волк, 0.53×1.45×1.77 м
- `bear` — медведь, 0.87×1.84×2.54 м
- `lion` — лев, 0.83×1.65×2.59 м
- `horse` — конь, 0.6×2.63×3.02 м
- `cow` — корова, 0.97×2×2.67 м
- `pig` — свинья, 0.5×0.82×1.37 м
- `elephant` — слон, 2.92×3.76×5.76 м
- `croc` — крокодил, 1.34×0.92×5.51 м
- `dragon` — дракон, 3.98×5.23×9.64 м
- `chicken` — курица, 0.58×0.65×0.62 м
- `penguin` — пингвин, 0.74×0.8×0.38 м
- `monkey` — обезьяна, 0.91×1.37×1.06 м
- `yeti` — йети, 2.29×3.02×1.4 м
- `whale` — кит, 9.19×4.22×15.22 м
- `snake` — змея, 0.83×0.8×2.61 м
- `octopus` — осьминог, 2.11×0.94×2.49 м
- `kraken` — кракен, 14.14×6.14×17.01 м
- `worm` — гигантский червь, 3.25×10.63×6.69 м
- `fox` — лиса, 0.41×1.04×1.69 м
- `polar` — белый медведь, 0.99×2.11×2.91 м
- `rabbit` — заяц, 0.32×0.63×0.61 м
- `rat` — крыса, 0.23×0.47×1.06 м
- `deer` — олень, 1.02×2.77×2.37 м
- `zebra` — зебра, 0.52×2.29×2.62 м
- `unicorn` — единорог, 0.6×2.76×3.02 м
- `pegasus` — пегас, 0.99×2.63×4.21 м
- `camel` — верблюд, 0.7×2.8×2.92 м
- `giraffe` — жираф, 0.57×4.46×2.7 м
- `sheep` — овца, 0.48×0.96×1.37 м
- `goat` — козёл, 0.63×1.54×1.67 м
- `bull` — бык, 1.2×2.45×3.05 м
- `boar` — кабан, 0.61×1.01×1.68 м
- `rhino` — носорог, 1.39×2.21×3.74 м
- `mammoth` — мамонт, 2.12×4.33×6.91 м
- `trike` — трицератопс, 2.22×3.13×5.86 м
- `raptor` — раптор, 0.87×2.43×4.32 м
- `eagle` — орёл, 0.8×1.04×2.53 м
- `crow` — ворон, 0.24×0.46×0.92 м
- `griffin` — грифон, 1.13×2.5×4.82 м
- `turtle` — черепаха, 1.02×0.66×1.55 м
- `crab` — краб, 1.61×0.75×1.62 м
- `scorpion` — скорпион-гигант, 3.38×2.78×4.59 м
- `slime` — слизень-желе, 1.22×1.06×1.24 м
- `slimeking` — король слизней, 3.24×3.56×3.3 м
- `golem` — каменный голем, 5.5×4.31×3.38 м
- `lavagolem` — лавовый голем, 6.15×4.82×3.78 м
- `treant` — древень, 5.11×7.43×4.01 м
- `ghost` — призрак, 1.48×1.81×1.2 м
- `mimic` — сундук-мимик, 1.02×1.3×1.27 м
- `beholder` — летающий глаз, 1.96×1.97×1.59 м
- `butterfly` — бабочка, 0.78×0.19×0.53 м
- `fish` — рыба, 0.32×0.39×0.69 м

## Роботы-помощники

Картинка: `catalog/people.jpg` (первые). `const b=bot('имя'); b.pose(t,{act,mood,drive,look})`; act: idle walk carry weld hammer drill wave cheer point push fix sleep; mood: ok happy angry scared dead love.

- `worker` — строитель в каске
- `welder` — сварщик
- `loader` — грузчик-здоровяк
- `fixer` — механик с дрелью
- `medic` — медик
- `guard` — охранник
- `brain` — учёный с колбой
- `flyer` — летун с пропеллером

## Люди

Картинка: `catalog/people.jpg`. `const h=cast.имя(); h.pose(поза,t)`, движения `moves.js`. Снаряжение профессий — `Gear.*` в `jobs.js`, его можно надеть на любого.

`hero` `granny` `neighbor` `courier` `kid` `lady` `builder` `cop` `fireman` `doctor` `scientist` `astro` `soldier` `chef` `pilot` `sailor` `captain` `farmer` `boss` `diver` `miner` `ninja` `knight` `swordsman` `archer` `king` `queen` `wizard` `peasant` `viking` `pirate` `rifleman` `general` `cowboy` `alien` `trooper` `girl` `boy` `grandpa` `student` `athlete` `bossy` `punk` `merchant` `monk` `blacksmith` `barmaid` `princess` `jester` `samurai` `geisha` `nomad` `eskimo` `elf` `dwarf` `orc` `goblin` `zombie` `vampire` `demon` `z_walker` `z_runner` `z_brute` `z_jumper` `z_screamer` `z_armored` `z_toxic` `z_soldier` `z_worker` `z_frozen` `z_burning` `z_chef` `z_mutant`

## Предметы

Картинки: `catalog/props1.jpg`, `catalog/props2.jpg`. `Props.имя({…})`; в скобках — что умеет в `userData`.

- `door`  1.04×2.07×0.22 м (leaf, open, handle)
- `stool`  0.34×0.38×0.34 м
- `chair`  0.4×0.85×0.44 м
- `table`  1.07×0.62×0.69 м (top)
- `shelf`  0.7×0.31×0.16 м
- `jar`  0.08×0.14×0.08 м
- `kettle`  0.29×0.28×0.21 м (tick)
- `mug`  0.11×0.08×0.08 м
- `plate`  0.19×0.02×0.19 м
- `stove`  0.52×0.72×0.57 м (fire)
- `cabinet`  0.6×0.7×0.56 м (d0, d1)
- `wallCabinet`  0.63×0.54×0.34 м
- `sink`  0.6×0.98×0.55 м (d0, d1)
- `fridge`  0.56×1.42×0.62 м (open)
- `pendant`  0.38×0.71×0.38 м (bulbY)
- `cageLamp`  0.14×0.14×0.18 м
- `garland`  1.4×0.16×0.02 м (tick)
- `window`  1.41×1.24×0.24 м
- `curtain`  0.4×1.5×0.07 м
- `curtainRod`  1.85×0.05×0.12 м
- `radiator`  0.86×2.34×0.12 м
- `clock`  0.31×0.31×0.04 м (set)
- `calendar`  0.2×0.29×0.02 м
- `picture`  0.32×0.26×0.02 м
- `switch`  0.07×0.07×0.02 м
- `plant`  0.21×0.3×0.25 м
- `radio`  0.36×0.4×0.13 м
- `books`  0.17×0.2×0.12 м
- `phone`  0.09×0.18×0.02 м (screen)
- `cat`  0.29×0.35×0.26 м (head, tail, tick)
- `box`  0.34×0.24×0.29 м
- `mat`  0.62×0.02×0.38 м
- `rug`  1.66×0.01×1 м
- `hammer`  0.05×0.3×0.16 м
- `drill`  0.07×0.26×0.28 м (spin)
- `saw`  0.03×0.16×0.57 м
- `toolbox`  0.37×0.24×0.19 м
- `plank`  1.2×0.14×0.03 м
- `broom`  0.2×1.25×0.14 м
- `elevator`  1.45×2.2×0.14 м (open)
- `mailbox`  0.79×0.57×0.15 м
- `meter`  0.46×1.51×0.13 м
- `bike`  1.35×0.78×0.58 м (w0, w1)
- `wrench` Гаечный ключ 0.09×0.02×0.42 м (grip)
- `screwdriver` Отвёртка 0.04×0.04×0.25 м
- `pliers` Плоскогубцы 0.09×0.03×0.24 м
- `axe` Топор 0.04×0.58×0.19 м (grip)
- `pickaxe` Кирка 0.05×0.64×0.52 м (grip)
- `shovel` Лопата 0.18×0.73×0.06 м (grip)
- `chainsaw` Бензопила 0.17×0.21×0.74 м (spin, tick, grip)
- `grinder` Болгарка 0.22×0.08×0.33 м (spin)
- `ladder` Стремянка 0.42×1.73×0.89 м
- `flashlight` Ручной фонарик 0.08×0.08×0.22 м (grip)
- `torch` Сварочная горелка 0.14×0.11×0.52 м (tick)
- `blaster` Бластер 0.05×0.19×0.31 м (grip, muzzle, fire)
- `plasmaRifle` Плазменная винтовка 0.07×0.24×0.67 м (grip, muzzle, fire)
- `launcher` Ракетница 0.12×0.19×0.77 м (rocket, grip, muzzle, fire)
- `sword` Меч 0.17×0.77×0.04 м (grip)
- `bow` Лук со стрелой 0.04×0.8×0.46 м (pull, arrow, grip)
- `shield` Щит 0.41×0.54×0.11 м
- `bomb` Бомба с фитилём 0.26×0.37×0.26 м (tick)
- `dynamite` Динамит с таймером 0.16×0.15×0.25 м
- `walkie` Рация 0.07×0.25×0.04 м (tick, grip)
- `headset` Наушники 0.24×0.23×0.2 м
- `laptop` Ноутбук 0.34×0.23×0.3 м (open, screen)
- `computer` Компьютер 0.76×0.48×0.4 м (tick)
- `tablet` Планшет 0.29×0.2×0.08 м
- `gamepad` Пульт дрона 0.25×0.16×0.16 м (stick)
- `camera` Фотоаппарат 0.15×0.12×0.14 м (fire)
- `binoculars` Бинокль 0.16×0.07×0.16 м
- `map` Карта 0.46×0.21×0.26 м
- `burger` Бургер 0.23×0.2×0.23 м
- `pizza` Пицца 0.47×0.06×0.51 м
- `cola` Газировка 0.08×0.13×0.08 м
- `iceCream` Мороженое 0.09×0.35×0.09 м
- `cake` Торт 0.4×0.25×0.4 м (tick)
- `apple` Яблоко 0.09×0.11×0.09 м
- `watermelon` Арбуз 0.43×0.29×0.41 м
- `kebab` Шашлык 0.22×0.05×0.51 м
- `cookpot` Кастрюля супа 0.36×0.14×0.27 м (tick)
- `backpack` Рюкзак 0.33×0.49×0.29 м (wear)
- `suitcase` Чемодан 0.47×0.38×0.16 м
- `barrel` Бочка 0.44×0.53×0.43 м
- `crate` Ящик 0.44×0.43×0.44 м
- `tent` Палатка 2.06×1.07×2.51 м
- `campfire` Костёр 0.61×0.19×0.61 м (tick)
- `chest` Сундук с золотом 0.52×0.6×0.58 м (open)
- `medkit` Аптечка 0.3×0.25×0.12 м
- `extinguisher` Огнетушитель 0.17×0.4×0.14 м
- `rope` Верёвка 0.43×0.14×0.3 м
- `key` Ключ 0.09×0.03×0.25 м
- `gem` Кристалл 0.28×0.15×0.28 м (tick)
- `trophy` Кубок 0.3×0.31×0.18 м
- `bucket` Ведро 0.25×0.34×0.25 м
- `sign` Дорожный знак 0.38×1.39×0.22 м
- `cone` Дорожный конус 0.26×0.37×0.26 м
- `barrier` Ограждение 0.95×0.66×0.38 м (tick)
- `trafficLight` Светофор 0.24×1.91×0.29 м (set, tick)
- `tire` Шина 0.54×0.17×0.54 м
- `ball` Мяч 0.22×0.22×0.22 м (roll)
- `hoop` Баскетбольное кольцо 0.8×2.29×0.78 м
- `dumbbell` Гантель 0.32×0.11×0.13 м
- `barbell` Штанга 1.7×0.42×0.42 м
- `skateboard` Скейтборд 0.2×0.15×0.76 м (roll)
- `gloves` Боксёрские перчатки 0.38×0.26×0.19 м
- `hockeyStick` Клюшка и шайба 0.66×1.08×0.11 м
- `surfboard` Доска для сёрфинга 0.38×1.6×0.17 м
- `barrelToxic` Бочка с отходами 0.37×0.53×0.38 м
- `barrelFuel` Бочка с топливом 0.37×0.53×0.37 м
- `crateTech` Техно-ящик 0.59×0.36×0.38 м (open)
- `signDanger` Знак «Опасно» 0.42×1.44×0.22 м
- `signSpeed` Знак скорости 0.4×1.4×0.22 м
- `signArrow` Указатель 0.55×1.29×0.22 м
- `ballBasket` Баскетбольный мяч 0.25×0.25×0.25 м (roll)
- `ballBeach` Пляжный мяч 0.36×0.36×0.36 м (roll)
- `swordGlow` Энергомеч 0.17×0.77×0.04 м (grip)

## Места

Картинка: `catalog/places.jpg`. Это заготовки: в каждом видео меняй время суток, погоду, цвета и наполнение — смотри, как место собрано в `lands.js` и `worlds.js`, и собирай своё из тех же кирпичей (`nature.js`, `flora.js`, `city.js`, `put()`).

- `snow` — Снежные горы
- `ocean` — Океан на закате
- `desert` — Каньон
- `cave` — Пещера
- `space` — Чужая луна
- `city` — Город под дождём
- `mars` — Марс
- `meadow` — Поляна
- `antarctica` — Антарктида
- `polarnight` — Полярная ночь и сияние
- `jungle` — Джунгли
- `volcano` — Вулкан
- `seabed` — Дно океана
- `swamp` — Болото
- `island` — Остров
- `orbit` — Орбита планеты
- `clouds` — Над облаками
- `site` — Стройка
- `base` — Военная база
- `lab` — Секретная лаборатория
- `ruins` — Заброшенный город
- `highway` — Ночная трасса
- `desertnight` — Кристальная пустошь
- `ow_forest` — Мир: лесной край
- `ow_highland` — Мир: горная долина
- `ow_autumn` — Мир: золотая осень
- `ow_winter` — Мир: зимний край
- `ow_desert` — Мир: каньоны
- `ow_dunes` — Мир: песчаное море
- `ow_savanna` — Мир: саванна
- `ow_tropic` — Мир: тропический остров
- `ow_swamp` — Мир: болота
- `ow_volcano` — Мир: край вулкана
- `ow_alien` — Мир: чужая планета
- `vl_izba` — Посёлок: русская деревня
- `vl_medieval` — Посёлок: средневековая деревня
- `vl_suburb` — Посёлок: пригород
- `vl_town` — Посёлок: старый город
- `vl_desert` — Посёлок: пустынный посёлок
- `vl_tropic` — Посёлок: хижины на сваях
- `vl_east` — Посёлок: восточная деревня
- `vl_nomad` — Посёлок: стойбище
- `vl_north` — Посёлок: северный лагерь
- `vl_ruins` — Посёлок: брошенный посёлок
- `vl_farm` — Посёлок: ферма
- `vl_villa` — Посёлок: приморский городок
- `in_living` — Комната: гостиная
- `in_bedroom` — Комната: спальня
- `in_kids` — Комната: детская
- `in_bathroom` — Комната: ванная
- `in_gamer` — Комната: комната геймера
- `in_shop` — Комната: магазин
- `in_bar` — Комната: бар
- `in_cafe` — Комната: кафе
- `in_school` — Комната: школьный класс
- `in_ward` — Комната: больничная палата
- `in_surgery` — Комната: операционная
- `in_police` — Комната: полицейский участок
- `in_jail` — Комната: тюремная камера
- `in_barracks` — Комната: казарма
- `in_office` — Комната: офис
- `in_garage` — Комната: автомастерская
- `in_warehouse` — Комната: склад
- `in_gym` — Комната: спортзал
- `in_casino` — Комната: казино и автоматы
- `in_server` — Комната: серверная
- `in_club` — Комната: ночной клуб
- `in_library` — Комната: старая библиотека
- `lv_metro` — Метро, переходы
- `lv_catacomb` — Катакомбы с черепами
- `lv_sewer` — Канализация
- `lv_ship` — Космический корабль
- `lv_bunker` — Военный бункер
- `lv_dungeon` — Подземелье замка
- `lv_mine` — Шахта с кристаллами
- `lv_backrooms` — Жёлтые комнаты без выхода
- `lv_hospital` — Заброшенная больница
- `ct_modern` — Современный город
- `ct_newyork` — Город кирпича и шпилей
- `ct_cyber` — Неоновый город
- `ct_ruined` — Разрушенный город
- `wasteland` — Лагерь в пустоши
- `ow_storm` — Мир: гроза в лесу
- `ow_day` — Мир: сутки за минуту

## Эффекты

Картинка: `catalog/effects.jpg`. Мелкие — `Fx.*` в `fx.js`, большие — `Big.*` в `fx2.js`. Пример вызова каждого — в `EFFECTS` в `worlds.js`.

- `pslash` — Удары клинком
- `pheal` — Лечение и усиление
- `plevel` — Новый уровень
- `pfireball` — Огненный шар
- `pice` — Ледяные шипы
- `pchain` — Цепная молния
- `ppoison` — Ядовитое облако
- `pslam` — Удар в землю
- `pshoot` — Выстрелы и трассеры
- `pdash` — Рывок
- `pcoins` — Монеты летят к герою
- `psummon` — Призыв монстра
- `pvortex` — Чёрная дыра
- `pdissolve` — Рассыпается в пепел
- `zhorde` — Орда зомби
- `vfire` — Живой костёр
- `vblaze` — Пожар с чёрным дымом
- `vsmoke` — Столб дыма
- `vblast` — Большой взрыв
- `vmist` — Туман и лучи солнца
- `vsea` — Прозрачная вода
- `vwet` — Мокрый асфальт
- `vmarks` — Следы: гарь, трещины, грязь, иней
- `battle` — Битва: рыцари и викинги
- `parade` — Парад
- `horde` — Орда бежит
- `feast` — Народ празднует
- `boom` — Взрыв
- `fire` — Огонь
- `smoke` — Дым и пар
- `sparks` — Искры
- `laser` — Лазер
- `flame` — Реактивное пламя
- `bolt` — Молния
- `debris` — Обломки
- `splash` — Всплеск
- `tornado` — Торнадо
- `blizzard` — Метель
- `sandstorm` — Песчаная буря
- `lava` — Лава
- `portal` — Портал
- `shield` — Силовой щит
- `nuke` — Ядерный гриб
- `meteor` — Метеорит
- `quake` — Землетрясение
- `salute` — Салют
- `holo` — Голограмма
- `freeze` — Заморозка
- `tsunami` — Цунами
- `tracks` — След шин и занос
- `confetti` — Конфетти
- `teleport` — Телепорт

## Остальное

- Небо, рельеф, вода: `nature.js`; деревья, трава, лёд, лава, кораллы: `flora.js`. Материалы: `M.*` в `mats.js`.
- Камера: `camera.js` (`orbit push scale low chase pass crane top whip face`), монтаж `cut`.
- Звуки машин, оружия, мест и зверей: `sfx_tech.py`, соответствие «деталь → звук» в его шапке.
