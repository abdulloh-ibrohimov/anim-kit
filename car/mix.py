#!/usr/bin/env python3
# Mix for «Машина»: voice + ElevenLabs music (ducked) + synthesized SFX. No crowd noise.
# Синтезы SFX, тайминги и сведение — общие, в lib/sfx.py. Здесь только события этого ролика.
# Запуск: python3 mix.py <папка с voice.mp3 и music.mp3> mix.wav
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from sfx import *
W = Words(__file__)
TOTAL = 84.0
bus = Mix(sys.argv[1], TOTAL, W.end)
HOR = W.wt("горизонт"); FRAME = W.wt("рама"); PUSH = W.wt("толкаешь"); STOP0 = W.wt("встаёт")
ENGINE = W.wt("мотор"); XR1 = W.wt("внутри"); BOOM1 = W.wt("взрыва"); ROAR = W.wt("мотор"); SPIN = W.wt("буксуют")
GEAR = W.wt("коробку"); XR2 = W.wt("маленькая"); CLIMB = W.wt("заползаешь"); CACT = W.wt("кактус"); HIT = W.wt("бах")
STEER = W.wt("руль"); DODGE = W.wt("объезжаешь"); STOPQ = W.wt("остановиться"); CLIFF = W.wt("обрыв"); XR3 = W.wt("колодки")
HALT = W.wt("замираешь"); ROCKS = W.wt("камни"); BONK = W.wt("голова"); SPRING = W.wt("пружины"); SMOOTH = W.wt("плывёт")
STEAM = W.wt("пар"); RAD = W.wt("радиатор"); XR4 = W.wt("жидкость"); DARK = W.wt("буря"); BATT = W.wt("аккумулятор")
LIGHT = W.wt("фары"); BEAM = W.wt("свет"); BODY = W.wt("кузов"); GLASS = W.wt("стёкла"); RACE = W.wt("вперёд")
R1 = W.wt("горка"); R2 = W.wt("поворот"); R3 = W.wt("кочки"); R4 = W.wt("тормоз"); OUT = W.wt("буря")
CONG = W.wt("поздравляю"); POLICE = W.wt("полиция"); ASK = W.wt("права"); PUNCH = W.wt("водить")
XR1E = min(ROAR-.15, XR1+3.3); XR2E = min(CLIMB-.1, XR2+3.3); XR3E = min(HALT-.35, XR3+2.6); XR4E = DARK-.15
# camera cuts (same list as sh(...) in scene.js)
cuts = [HOR, FRAME, PUSH, ENGINE, XR1, XR1E, SPIN, GEAR, XR2, XR2E, CACT, STEER, STOPQ, XR3, XR3E, ROCKS, SPRING, STEAM, XR4, XR4E,
        BEAM, BODY, RACE, R1, R2, R3, R4, OUT, POLICE, PUNCH]
for c in cuts: bus.sfx(whoosh(.45), c-.3, .4)
for c in [XR1, XR2, XR3, XR4]: bus.sfx(sweep(.6, 400, 2400, .5), c-.1)

bus.sfx(wind(HOR+12, .7), 0.0); bus.sfx(thud(.6, 50), 1.84)
bus.sfx(clang(.7), FRAME); bus.sfx(clang(.5), FRAME+.45)
bus.sfx(creak(1.3, .7), PUSH+.2); bus.sfx(thud(.5, 60), STOP0)
bus.sfx(clang(.8), ENGINE); bus.sfx(motor(1.2, 60, 160, .6), ENGINE+.4)
for k in range(5): bus.sfx(pop(.8), XR1+.6+k*.6)
bus.sfx(motor(2.0, 120, 320, .7), ROAR); bus.sfx(motor(2.6, 300, 380, .5), SPIN); bus.sfx(crackle(2.2, .5), SPIN)
bus.sfx(clang(.7), GEAR)
for k in range(6): bus.sfx(knock(.35), XR2+.4+k*.4)
bus.sfx(motor(2.0, 110, 150, .6), CLIMB-.3)
bus.sfx(boom(.6), HIT); bus.sfx(crunch(1.0), HIT); bus.sfx(debris(.5), HIT+.05)
bus.sfx(clang(.6), STEER); bus.sfx(motor(1.5, 160, 230, .4), DODGE-.4); bus.sfx(whoosh(.6, .9), DODGE)
bus.sfx(screech(1.), CLIFF); bus.sfx(debris(.4), CLIFF+.3)
bus.sfx(screech(1.2), XR3+.3); bus.sfx(thud(.8, 55), HALT); bus.sfx(debris(.35), HALT+.4)
for k in range(6): bus.sfx(thud(.5, 70+10*k), ROCKS+.1+k*.28)
bus.sfx(knock(1.0), BONK+.3); bus.sfx(clang(.6), SPRING); bus.sfx(boing(1.), SPRING+.5); bus.sfx(boing(.8), SMOOTH)
bus.sfx(steam(3.0, 1.), STEAM-.2); bus.sfx(clang(.5), RAD); bus.sfx(water_pour(2.2, .6), XR4); bus.sfx(motor(2.0, 400, 420, .25), XR4+.6)
bus.sfx(wind(3.5, 1.1), DARK-.3); bus.sfx(rumble(2.5, .5), DARK)
bus.sfx(clang(.6), BATT); bus.sfx(zap(.5, .6), BATT+.3); bus.sfx(snap(.8), LIGHT); bus.sfx(sweep(.8, 300, 2400, .6), BEAM)
bus.sfx(clang(.8), BODY); bus.sfx(glass(.6), GLASS); bus.sfx(whoosh(1.0, 1.), RACE)
bus.sfx(motor(OUT-RACE+.6, 160, 360, .6), RACE)
bus.sfx(whoosh(.6, .7), R1); bus.sfx(screech(.4), R2); bus.sfx(thud(.5, 60), R3); bus.sfx(thud(.5, 70), R3+.3); bus.sfx(screech(.7), R4)
bus.sfx(sweep(1.0, 300, 2400, .5), CONG); bus.sfx(thud(.6, 50), CONG+.6)
bus.sfx(siren(2.6, 1.), POLICE-1.3); bus.sfx(screech(.5), POLICE)
bus.sfx(pop(1.), PUNCH+1.6)
bus.write(sys.argv[2])
