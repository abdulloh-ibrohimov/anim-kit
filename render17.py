#!/usr/bin/env python3
# 100 people vs 1 gorilla — vector rig animation
import cairo, math, sys
import numpy as np
from render import W, H, PW, PH, SCALE
import render15 as R5
from render15 import cl, ss, eo, eback, lerp, glow, text, sparks, speedlines, snow, fog, YEL, ORA, CYAN, RED, FPS
import render16 as R6
from render16 import background, layer, fg_rocks, shadow, kf, P, eio, snap, lin
import chars_g as G

TOTAL = 43.6
VO = 0.3
GROUND = 860
G_H = 200          # gorilla scale
HU_H = 100         # human scale
GX = 300           # gorilla x

# ------------------------------------------------------------------ captions
RAW = [("Сто", .14, .32), ("человек", .4, .88), ("против", .96, 1.28), ("одной", 1.36, 1.68), ("ГОРИЛЛЫ.", 1.76, 2.36), ("Кто", 2.48, 2.64),
       ("победит?", 2.72, 3.4), ("Горилла", 3.667, 4.08), ("весит", 4.2, 4.48), ("двести", 4.52, 4.88), ("килограммов.", 4.96, 5.84),
       ("Она", 5.92, 6.08), ("в", 6.12, 6.16), ("разы", 6.28, 6.48), ("сильнее", 6.56, 6.88), ("любого", 6.96, 7.2), ("человека", 7.28, 7.76),
       ("один", 8.16, 8.32), ("УДАР,", 8.4, 8.8), ("и", 8.84, 8.88), ("ты", 8.96, 9.04), ("в", 9.08, 9.12), ("НОКАУТЕ.", 9.16, 10.08),
       ("Сто", 10.12, 10.24), ("человек", 10.4, 10.72), ("бегут", 10.84, 11.04), ("на", 11.08, 11.12), ("неё", 11.2, 11.36), ("с", 11.4, 11.44),
       ("трёх", 11.52, 11.68), ("сторон.", 11.76, 12.4), ("Первые", 12.533, 12.72), ("десять", 12.8, 13.04), ("РАЗЛЕТАЮТСЯ", 13.12, 13.6),
       ("за", 13.68, 13.76), ("пять", 13.84, 13.92), ("секунд!", 14.0, 14.72), ("Но", 14.76, 14.84), ("люди", 14.88, 15.12), ("не", 15.2, 15.28),
       ("сдаются.", 15.32, 16.08), ("Они", 16.16, 16.28), ("облепляют", 16.32, 16.8), ("её", 16.88, 17.04), ("со", 17.08, 17.12), ("всех", 17.2, 17.44),
       ("сторон:", 17.52, 18.08), ("виснут", 18.16, 18.48), ("на", 18.52, 18.56), ("руках,", 18.64, 19.04), ("на", 19.08, 19.12), ("шее,", 19.28, 19.56),
       ("на", 19.6, 19.64), ("спине.", 19.68, 20.4), ("Горилла", 20.467, 20.8), ("БЬЁТ,", 20.88, 21.36), ("РВЁТ,", 21.44, 21.92),
       ("ОТБРАСЫВАЕТ", 22.04, 22.72), ("двадцать,", 23.147, 23.6), ("тридцать", 23.68, 23.92), ("человек", 24.0, 24.32), ("уже", 24.4, 24.52),
       ("лежат", 24.56, 24.8), ("на", 24.88, 24.96), ("снегу.", 25.0, 25.68), ("Но", 25.72, 25.84), ("она", 25.92, 26.0), ("УСТАЁТ.", 26.12, 26.88),
       ("Её", 26.96, 27.12), ("мышцы", 27.24, 27.44), ("созданы", 27.52, 27.92), ("для", 27.947, 28.0), ("рывков,", 28.08, 28.587), ("а", 28.613, 28.64),
       ("не", 28.72, 28.8), ("для", 28.853, 28.96), ("долгой", 29.04, 29.28), ("драки.", 29.32, 29.92), ("И", 29.989, 30.0), ("вот", 30.08, 30.24),
       ("на", 30.32, 30.4), ("неё", 30.44, 30.64), ("прыгают", 30.693, 31.04), ("сразу", 31.08, 31.44), ("ДЕСЯТЬ", 31.56, 31.76),
       ("человек...", 31.8, 32.64), ("и", 32.72, 32.8), ("горилла", 32.88, 33.2), ("ПАДАЕТ.", 33.28, 33.96), ("Люди", 34.24, 34.48),
       ("ПОБЕДИЛИ.", 34.52, 35.44), ("Но", 35.48, 35.6), ("сорок", 35.68, 35.92), ("из", 36.0, 36.08), ("ста", 36.2, 36.32), ("вышли", 36.667, 36.88),
       ("из", 36.96, 37.04), ("строя.", 37.12, 37.76), ("А", 37.827, 37.84), ("ты", 37.92, 38.08), ("был", 38.24, 38.36), ("бы", 38.4, 38.48),
       ("в", 38.56, 38.64), ("первой", 38.72, 38.88), ("десятке", 38.96, 39.44), ("или", 39.6, 39.68), ("в", 39.76, 39.8), ("последней?", 39.84, 40.64),
       ("Пиши", 40.667, 40.88), ("в", 40.92, 40.96), ("комменты!", 41.04, 41.76)]
WORDS = [(w, a + VO, b + VO) for w, a, b in RAW]

def make_groups():
    gs, cur, ln = [], [], 0
    for i, (w, a, b) in enumerate(WORDS):
        if cur and (ln + len(w) > 15 or len(cur) >= 3 or a - WORDS[cur[-1]][2] > 0.35): gs.append(cur); cur, ln = [], 0
        cur.append(i); ln += len(w) + 1
        if w[-1] in ".?!:,": gs.append(cur); cur, ln = [], 0
    if cur: gs.append(cur)
    return gs
KEYC = {"ГОРИЛЛЫ.": ORA, "УДАР,": RED, "НОКАУТЕ.": RED, "РАЗЛЕТАЮТСЯ": ORA, "БЬЁТ,": RED, "РВЁТ,": RED, "ОТБРАСЫВАЕТ": RED,
        "УСТАЁТ.": CYAN, "ДЕСЯТЬ": YEL, "ПАДАЕТ.": ORA, "ПОБЕДИЛИ.": YEL, "двести": YEL, "килограммов.": YEL, "сорок": RED, "Сто": YEL,
        "десятке": YEL, "последней?": YEL}
R5.WORDS = WORDS; R5.GROUPS = make_groups(); R5.KEYC = KEYC

def T(w): return WORDS[[x[0] for x in WORDS].index(w)][1]  # first occurrence

# ------------------------------------------------------------------ people
NP = 100
LOOKS = [G.look(i*7 + 3) for i in range(NP)]
RNG = np.random.default_rng(5)
PHASE = RNG.random(NP)*6.28

def hp(**kw): d = dict(G.H_DEF); d.update(kw); return d
def idle_pose(t, i, fight=True):
    b = math.sin(t*6 + PHASE[i])
    if fight:
        return hp(pel=(0.0, -46.0 + b*1.5), spine=0.12, head=-0.1, hF=(14.0, -66.0 + b*2), hB=(8.0, -64.0 - b*2), fF=(9.0, 0.0), fB=(-9.0, 0.0), mouth=0.5 + 0.5*max(0, b))
    return hp(pel=(0.0, -48.0), hF=(6.0, -38.0), hB=(-4.0, -38.0), fF=(5.0, 0.0), fB=(-5.0, 0.0))
FLAIL = dict(hF=(14.0, -80.0), hB=(-12.0, -78.0), fF=(14.0, -6.0), fB=(-12.0, -2.0), mouth=1.0, spine=-0.2)
LIMP = dict(hF=(12.0, -30.0), hB=(-6.0, -34.0), fF=(8.0, 0.0), fB=(-6.0, 2.0), mouth=0.3)

def draw_person(c, i, x, y, pose, dirn=1, h=HU_H, alpha=1.0, lod=True, flash=0.0):
    return G.draw_human(c, x, y, h, dirn, pose, 0, LOOKS[i], lod=lod, alpha=alpha, flash=flash)

def flyer(c, i, tm, t0, x0, x1, peak, dirn, spin, h=HU_H, lod=True, lie_dir=None):
    """ballistic flight from (x0,ground) at t0, landing at x1, then lying"""
    u = tm - t0; dur = 0.9
    if u < 0: return
    s = h/100*LOOKS[i]["scale"]
    if u < dur:
        k = u/dur
        x = lerp(x0, x1, k); y = GROUND - 4*peak*k*(1 - k) - (1 - k)*40
        pose = hp(**FLAIL, rot=spin*k*6.28*0.75)
        pose["pel"] = (0.0, -48.0)
        draw_person(c, i, x, y, pose, dirn, h, lod=lod)
    else:
        lie(c, i, x1, dirn, h, lod, bounce=max(0, 1 - (u - dur)/0.25))

def lie(c, i, x, dirn, h=HU_H, lod=True, bounce=0.0, rotd=-1):
    s = h/100*LOOKS[i]["scale"]
    pose = hp(**LIMP, rot=rotd*math.pi/2)
    draw_person(c, i, x, GROUND + 52*s - bounce*12*s, pose, dirn, h, lod=lod)

def runner(c, i, tm, t0, x0, x1, dur, h=HU_H, lod=True):
    u = cl((tm - t0)/dur)
    x = lerp(x0, x1, u); dirn = 1 if x1 > x0 else -1
    if u < 1: pose = hp(**G.run_pose(tm*13 + PHASE[i], 1.0, 0.3))
    else: pose = idle_pose(tm, i)
    draw_person(c, i, x, GROUND, pose, dirn, h, lod=lod)

# ------------------------------------------------------------------ gorilla poses
GK = P(G.G_DEF)
def g_roar(t, beat=True):
    b = math.sin(t*16) if beat else 0
    return P(G.G_DEF, hip=(0.0, -40.0), spine=0.22, head=-0.25, jaw=1.0, hF=(22.0 + 3*b, -56.0), hB=(14.0 - 3*b, -58.0), fF=(10.0, 0.0), fB=(-12.0, 0.0))
GPUNCH0 = P(G.G_DEF, hip=(-3.0, -36.0), spine=0.6, head=-0.5, jaw=0.6, hF=(-8.0, -62.0), hB=(20.0, -4.0))
GPUNCH1 = P(G.G_DEF, hip=(6.0, -32.0), spine=1.0, head=-0.6, jaw=1.0, hF=(58.0, -44.0), hB=(16.0, -2.0), fF=(12.0, 0.0))
GSWIPE0 = P(G.G_DEF, hip=(-4.0, -38.0), spine=0.45, head=-0.4, jaw=0.8, hF=(-20.0, -64.0), hB=(-6.0, -60.0))
GSWIPE1 = P(G.G_DEF, hip=(5.0, -34.0), spine=0.9, head=-0.6, jaw=1.0, hF=(56.0, -14.0), hB=(40.0, -30.0), fF=(14.0, 0.0))
GTIRED = P(G.G_DEF, hip=(0.0, -26.0), spine=1.15, head=-0.35, jaw=0.7, hF=(26.0, 0.0), hB=(16.0, 0.0), fF=(6.0, 0.0), fB=(-12.0, 0.0))

def g_swipes(t, t0, period, n):
    """repeated swipes alternating; returns pose and time of each hit"""
    u = t - t0
    if u < 0 or u > period*n: return None
    k = int(u/period); f = (u - k*period)/period
    a, b = (GSWIPE0, GSWIPE1) if k % 2 == 0 else (GPUNCH0, GPUNCH1)
    if f < 0.45: return kf(f, [(0, GK, eio), (0.45, a, eio)])
    if f < 0.62: return kf(f, [(0.45, a, eio), (0.62, b, snap)])
    return kf(f, [(0.62, b, eio), (1.0, GK, eio)])

def draw_g(c, x, pose, tm, **kw):
    return G.draw_gorilla(c, x, GROUND, G_H, kw.pop("dirn", 1), pose, tm, **kw)

# ------------------------------------------------------------------ world wrapper
GY = 800   # screen y where the ground line sits
def world(c, tm, cam, fn, blur=0.0, fog_a=0.3, gy=GY):
    cam = (cam[0], GROUND - (gy - H/2)/cam[2], cam[2], cam[3])
    background(c, tm, cam, blur)
    cx, cy, z, roll = cam
    c.save(); c.translate(W/2, H/2); c.rotate(roll); c.scale(z, z); c.translate(-cx, -cy)
    fog(c, tm, GROUND - 300, 260, fog_a, 18)
    snow(c, tm, 0, 0.7)
    fn(c)
    fog(c, tm, GROUND - 100, 190, 0.35, 45, 300)
    c.restore()
    fg_rocks(c, cam)
    snow(c, tm, 1, 0.9)

def badge(c, s, x, y, col, t0, tm, size=46, rot=-0.08):
    u = tm - t0
    if u < 0: return
    sc = eback(u/0.25, 2.2)
    text(c, s, x, y, size, col, cl(u/0.08), rot=rot, sc=max(0.01, sc), gl=col)

# ------------------------------------------------------------------ scenes
def s_hook(c, tm, st):
    # 0..1.9 close-up roar into camera ; 1.9..3.9 lineup
    if tm < T("ГОРИЛЛЫ."):
        z = 2.3 + 0.35*eo(st/1.6)
        cam = (GX + 15, GROUND - 150, z, -0.03 + 0.02*math.sin(tm*20)*cl(1 - st))
        def f(c):
            gp = g_roar(tm)
            pts = draw_g(c, GX, gp, tm)
            ex, ey = pts["eye"]; glow(c, ex, ey, 12, (1, 0.5, 0.1), 0.8)
            # breath vapour
            mx, my = pts["mouth"]
            for k in range(6):
                u = (tm*2 + k/6) % 1
                glow(c, mx + 30*u + 6*k, my + 4 - 10*u, 10 + 25*u, (0.85, 0.88, 1), 0.25*(1 - u))
        world(c, tm, cam, f)
        speedlines(c, tm, 0.6*cl(1 - st/1.2))
        badge(c, "100", W/2 - 120, 230, YEL, 0.25, tm, 96, -0.1)
        badge(c, "VS", W/2 + 10, 250, (1, 1, 1), 0.55, tm, 56, -0.1)
        badge(c, "1", W/2 + 120, 230, RED, 0.85, tm, 110, -0.1)
    else:
        u = tm - T("ГОРИЛЛЫ.")
        cam = (lerp(560, 330, eo(u/1.8)), GROUND - 200, 0.78, 0)
        def f(c):
            # crowd rows to the right, gorilla on the left
            draw_g(c, 170, g_roar(tm, False) if u < 1.0 else P(GK), tm)
            for row in range(4):
                for k in range(13):
                    i = row*13 + k
                    sc = 1 - row*0.13
                    x = 330 + k*44*sc + row*18 + (i*37 % 11)
                    yb = GROUND - row*26
                    G.draw_human(c, x, yb, HU_H*sc, -1, idle_pose(tm, i), tm, LOOKS[i], lod=True)
        world(c, tm, cam, f)
        badge(c, "КТО ПОБЕДИТ?", W/2, 250, YEL, T("победит?") - 0.15, tm, 54)

def s_stats(c, tm, st):
    t200 = T("двести"); tstr = T("сильнее"); tko = T("УДАР,")
    if tm < tstr - 0.3:
        cam = (GX + 30, GROUND - 160, 1.9 + 0.12*st, 0)
        def f(c):
            gp = g_roar(tm)
            pts = draw_g(c, GX, gp, tm)
            for k in range(4):
                if int(tm*8) % 2 == 0: pass
            hx, hy = pts["chest"]
            if math.sin(tm*16) > 0.9: glow(c, hx, hy, 40, (1, 1, 1), 0.2)
        world(c, tm, cam, f)
        badge(c, "200 КГ", W/2, 250, YEL, t200, tm, 80)
    else:
        u = tm - (tstr - 0.3)
        cam = (GX + 70, GROUND - 130, 1.55, 0)
        def f(c):
            hx = GX + 150
            if tm < tko:
                gp = P(GK)
                draw_g(c, GX, gp, tm)
                draw_person(c, 0, hx, GROUND, idle_pose(tm, 0), -1, lod=False)
            else:
                v = tm - tko
                gp = kf(v, [(0, GK, eio), (0.25, GPUNCH0, eio), (0.38, GPUNCH1, snap), (1.2, GPUNCH1, eio), (2.0, GK, eio)])
                pts = draw_g(c, GX, gp, tm)
                if v < 0.38: draw_person(c, 0, hx, GROUND, P(idle_pose(tm, 0), mouth=1.0), -1, lod=False)
                else: flyer(c, 0, tm, tko + 0.38, hx, hx + 330, 260, -1, -1, lod=False)
                sparks(c, hx - 10, GROUND - 70, v - 0.38, col=(1, 0.85, 0.4), n=40, power=1.2, seed=3)
        world(c, tm, cam, f)
        if tm < tko: badge(c, "СИЛЬНЕЕ В РАЗЫ", W/2, 250, ORA, tstr, tm, 50)
        badge(c, "НОКАУТ!", W/2, 250, RED, tko + 0.4, tm, 76)

RUN_T0 = 10.4
def crowd_pos(i):
    """target ring positions around gorilla (left side / right side / back row)"""
    side = i % 3
    k = i//3
    if side == 0: return GX - 95 - (k % 6)*26 - (k//6)*8, GROUND, 1.0
    if side == 1: return GX + 95 + (k % 6)*26 + (k//6)*8, GROUND, 1.0
    return GX - 150 + (k % 11)*30, GROUND - 40 - (k//11)*14, 0.78

def s_charge(c, tm, st):
    cam = (GX + 20, GROUND - 230, 0.98 + 0.06*st, 0)
    def f(c):
        order = sorted(range(NP), key=lambda i: crowd_pos(i)[1])
        back = [i for i in order if i % 3 == 2]
        for i in back[:30]:
            x1, y1, sc = crowd_pos(i); x0 = x1 + (-1 if i % 2 else 1)*420
            u = cl((tm - RUN_T0 - (i % 7)*0.08)/1.6); x = lerp(x0, x1, eo(u))
            G.draw_human(c, x, y1, HU_H*sc, 1 if x1 > x0 else -1, hp(**G.run_pose(tm*13 + PHASE[i])) if u < 1 else idle_pose(tm, i), tm, LOOKS[i], lod=True)
        draw_g(c, GX, g_roar(tm) if tm < RUN_T0 + 1.2 else P(GK), tm)
        for i in [i for i in range(NP) if i % 3 != 2][:44]:
            x1, y1, sc = crowd_pos(i); x0 = x1 + (-480 if i % 3 == 0 else 480)
            u = cl((tm - RUN_T0 - (i % 9)*0.07)/1.7)
            x = lerp(x0, x1, eo(u)); dirn = 1 if x1 > x0 else -1
            G.draw_human(c, x, y1, HU_H, dirn, hp(**G.run_pose(tm*13 + PHASE[i])) if u < 0.98 else idle_pose(tm, i), tm, LOOKS[i], lod=True)
    world(c, tm, cam, f)

T_WAVE = 12.9
WAVE = [0, 1, 3, 4, 6, 7, 9, 10, 12, 13]
def wave_hit(k): return T_WAVE + 0.25 + k*0.42
def s_wave(c, tm, st):
    cam = (GX + 10, GROUND - 210, 1.12 + 0.03*math.sin(st*2), 0)
    def f(c):
        for i in [i for i in range(NP) if i % 3 == 2][:24]:
            x1, y1, sc = crowd_pos(i)
            G.draw_human(c, x1, y1, HU_H*sc, 1 if i % 2 else -1, idle_pose(tm, i), tm, LOOKS[i], lod=True)
        gp = g_swipes(tm, T_WAVE, 0.84, 6) or P(GK)
        draw_g(c, GX, gp, tm, dirn=1 if int((tm - T_WAVE)/0.84) % 2 == 0 else -1)
        for i in [i for i in range(NP) if i % 3 != 2][:40]:
            x1, y1, sc = crowd_pos(i)
            if i in WAVE:
                k = WAVE.index(i); th = wave_hit(k); left = i % 3 == 0
                if tm < th:
                    G.draw_human(c, x1 + (25 if left else -25)*cl((tm - th + 0.4)/0.4), y1, HU_H, 1 if left else -1, idle_pose(tm, i), tm, LOOKS[i], lod=True)
                else:
                    flyer(c, i, tm, th, x1, x1 + (-260 if left else 260) - k*14, 220 + 40*(k % 3), 1 if left else -1, 1 if left else -1)
                    sparks(c, x1, y1 - 60, tm - th, col=(1, 0.85, 0.4), n=20, power=0.8, seed=k)
            else:
                G.draw_human(c, x1, y1, HU_H, 1 if i % 3 == 0 else -1, idle_pose(tm, i), tm, LOOKS[i], lod=True)
    world(c, tm, cam, f)

CLING = [(15, "hand"), (16, "back"), (18, "neck"), (19, "handB"), (21, "shoulder"), (22, "back")]
def s_cling(c, tm, st):
    t0 = 15.2 + VO
    z = 1.5 + 0.05*st
    cam = (GX + 20, GROUND - 170, z, 0.02*math.sin(tm*7))
    def f(c):
        sh = math.sin(tm*9)*0.12*cl((tm - t0)/1.5)
        gp = P(G.G_DEF, hip=(0.0, -38.0), spine=0.35 + sh, head=-0.3, jaw=0.9, hF=(30.0 + 10*math.sin(tm*5), -60.0), hB=(-14.0, -62.0 + 8*math.sin(tm*4)), fF=(12.0, 0.0), fB=(-14.0, 0.0))
        # back-side clingers drawn behind
        pts = G.draw_gorilla(c, GX, GROUND, G_H, 1, gp, tm)
        # clingers
        for k, (i, part) in enumerate(CLING):
            ta = t0 + 0.4 + k*0.45
            if tm < ta - 0.5: continue
            px, py = pts[part]
            u = cl((tm - (ta - 0.5))/0.5)
            sx = px + (1 if k % 2 else -1)*160*(1 - eo(u)); sy = py + 140*(1 - eo(u))
            sw = math.sin(tm*9 + k)*0.35
            pose = hp(hF=(4.0, -96.0), hB=(-4.0, -95.0), fF=(8.0 + 8*sw, -6.0), fB=(-8.0 + 8*sw, -2.0), mouth=0.8, rot=sw*0.4, pel=(0.0, -50.0), spine=0.0)
            dirn = 1 if k % 2 else -1
            s = HU_H/100*LOOKS[i]["scale"]
            draw_person(c, i, sx, sy + 96*s, pose, dirn, lod=False)
        # crowd at feet
        for j, i in enumerate(range(30, 42)):
            x = GX + (-1 if j % 2 else 1)*(150 + (j//2)*30)
            draw_person(c, i, x, GROUND, idle_pose(tm, i), 1 if x < GX else -1, lod=True)
    world(c, tm, cam, f)
    if tm > T("виснут") - 0.1: badge(c, "×6 НА ГОРИЛЛЕ", W/2, 250, ORA, T("виснут"), tm, 46)

T_RAGE = 20.4 + VO
THROWN = list(range(43, 63))
def s_rage(c, tm, st):
    cam = (GX, GROUND - 210, 1.08 + 0.04*st, 0)
    def f(c):
        nfall = 0
        # lying first-wave bodies
        for k, i in enumerate(WAVE):
            x1, _, _ = crowd_pos(i); lie(c, i, x1 + (-260 if i % 3 == 0 else 260) - k*14, 1, rotd=-1 if k % 2 else 1)
        gp = g_swipes(tm, T_RAGE, 0.5, 11) or P(GK)
        draw_g(c, GX, gp, tm, dirn=1 if int((tm - T_RAGE)/0.5) % 2 == 0 else -1)
        for k, i in enumerate(THROWN):
            th = T_RAGE + 0.3 + k*0.25
            left = k % 2 == 0
            x0 = GX + (-110 if left else 110)
            if tm < th:
                G.draw_human(c, x0 + (-1 if left else 1)*(60 - 60*cl((tm - th + 0.6)/0.6)), GROUND, HU_H, 1 if left else -1, idle_pose(tm, i), tm, LOOKS[i], lod=True)
            else:
                flyer(c, i, tm, th, x0, x0 + (-1 if left else 1)*(140 + (k*53 % 180)), 160 + (k*37 % 140), 1 if left else -1, 1 if left else -1)
                if tm - th < 0.3: sparks(c, x0, GROUND - 60, tm - th, col=(1, 0.8, 0.4), n=14, power=0.6, seed=k)
    world(c, tm, cam, f)

T_TIRED = 25.72 + VO
def s_tired(c, tm, st):
    cam = (GX + 40, GROUND - 120, 1.7 + 0.15*ss(st/4), 0)
    def f(c):
        gp = P(GTIRED, hip=(0.0, -26.0 + 1.6*math.sin(tm*7)), head=-0.35 + 0.06*math.sin(tm*7))
        pts = draw_g(c, GX, gp, tm, breath=3.0)
        mx, my = pts["mouth"]
        for k in range(5):
            u = (tm*1.6 + k/5) % 1
            glow(c, mx + 50*u, my - 10*u, 10 + 30*u, (0.85, 0.88, 1), 0.35*(1 - u))
        # sweat drops
        hx, hy = pts["head"]
        for k in range(3):
            u = (tm*1.2 + k/3) % 1
            c.set_source_rgba(0.7, 0.85, 1, 0.8*(1 - u)); c.arc(hx - 10 + k*12, hy - 10 + 60*u, 2.4, 0, 2*math.pi); c.fill()
        for j, i in enumerate(range(63, 75)):
            x = GX + (-1 if j % 2 else 1)*(140 + (j//2)*28)
            draw_person(c, i, x, GROUND, idle_pose(tm, i), 1 if x < GX else -1, lod=True)
    world(c, tm, cam, f)

T_JUMP = 30.4 + VO
T_FALL = 33.28 + VO
JUMPERS = list(range(75, 85))
def s_fall(c, tm, st):
    slow = 1.0
    if tm < T_FALL:
        cam = (GX + 10, GROUND - 200, 1.05 + 0.25*ss(st/3), 0)
    else:
        u = tm - T_FALL
        cam = (GX + 60, GROUND - 120, 1.3 + 0.2*math.exp(-u*5), 0.03*math.exp(-u*2)*math.sin(u*20))
    def f(c):
        if tm < T_FALL:
            gp = P(GTIRED, hip=(0.0, -30.0), spine=0.9, head=-0.6, jaw=1.0, hF=(26.0, -40.0), hB=(10.0, -48.0))
            rotc = 0
        else:
            u = tm - T_FALL
            gp = P(GTIRED, jaw=0.4, head=0.1)
            rotc = 1.35*eo(u/0.5)
        pts = draw_g(c, GX, gp, tm, rotc=rotc, pivot=(30, 0))
        for k, i in enumerate(JUMPERS):
            tj = T_JUMP + k*0.22
            sx = GX + (-1 if k % 2 else 1)*(180 + k*15)
            tx, ty = GX + (-1 if k % 2 else 1)*(10 + k*4), GROUND - 150 + (k % 3)*20
            if tm < tj:
                draw_person(c, i, sx, GROUND, hp(**G.run_pose(tm*13 + PHASE[i])) if tm > tj - 0.6 else idle_pose(tm, i), 1 if sx < GX else -1)
            else:
                u = cl((tm - tj)/0.9)
                x = lerp(sx, tx, u); y = lerp(GROUND, ty, u) - 220*u*(1 - u)*2
                if tm > T_FALL: y = lerp(y, GROUND - 30 + (k % 3)*6, eo((tm - T_FALL)/0.5)); x += (tm > T_FALL)*40*eo((tm - T_FALL)/0.5)
                pose = hp(hF=(26.0, -70.0), hB=(20.0, -66.0), fF=(-6.0, -10.0), fB=(-14.0, -6.0), mouth=1.0, spine=0.5, rot=0.4*u)
                draw_person(c, i, x, y, pose, 1 if sx < GX else -1, lod=False)
        if tm > T_FALL + 0.45:
            u = tm - (T_FALL + 0.45)
            for k in range(22):
                a = math.pi + k*math.pi/21; d = 180*eo(u/0.9)
                glow(c, GX + 120 + math.cos(a)*d*1.5, GROUND - 10 + math.sin(a)*d*0.35, 40, (0.88, 0.9, 1.0), 0.45*cl(1 - u/1.4))
    world(c, tm, cam, f)
    if tm > T_FALL + 0.45: speedlines(c, tm, 0.7*cl(1 - (tm - T_FALL - 0.45)/0.6))
    badge(c, "×10", W/2, 250, YEL, T("ДЕСЯТЬ"), tm, 90)

T_WIN = 34.24 + VO
def s_after(c, tm, st):
    cam = (GX + 40, GROUND - 230, 0.78 + 0.04*st, 0)
    def f(c):
        gp = P(GTIRED, jaw=0.2, head=0.2)
        draw_g(c, GX + 30, gp, tm, rotc=1.35, pivot=(30, 0), breath=0.3)
        # 40 lying, 60 standing (draw subset)
        for k in range(26):
            i = k
            x = -60 + (k*97 % 700); rot = -1 if k % 2 else 1
            if abs(x - GX - 60) < 110: x += 230
            lie(c, i, x, 1, rotd=rot)
        for k in range(30):
            i = 50 + k
            x = -40 + (k*53 % 660)
            if abs(x - GX - 60) < 120: continue
            pose = idle_pose(tm, i, fight=False) if k % 3 else P(idle_pose(tm, i), hF=(6.0, -92.0), mouth=1.0)
            draw_person(c, i, x, GROUND - 30 - (k % 4)*10, pose, 1 if x < GX else -1, h=HU_H*0.85)
    world(c, tm, cam, f)
    badge(c, "ЛЮДИ ПОБЕДИЛИ", W/2, 240, YEL, T("ПОБЕДИЛИ.") - 0.1, tm, 54)
    badge(c, "-40", W/2, 320, RED, T("сорок"), tm, 80)

T_CTA = 37.827 + VO
def s_cta(c, tm, st):
    cam = (GX + 40, GROUND - 230, 0.78, 0)
    world(c, tm, cam, lambda c: draw_g(c, GX + 30, P(GTIRED, jaw=0.2, head=0.2), tm, rotc=1.35, pivot=(30, 0), breath=0.3))
    c.set_source_rgba(0.03, 0.02, 0.08, 0.55*cl(st/0.3)); c.paint()
    for k, (s, col, y, t0) in enumerate((("ПЕРВАЯ 10", RED, 420, T("первой")), ("ПОСЛЕДНЯЯ 10", (0.4, 1, 0.5), 600, T("последней?")))):
        u = tm - t0
        if u < 0: continue
        x = lerp(-300 if k == 0 else W + 300, W/2, eo(u/0.3))
        c.save(); c.translate(x, y); c.rotate(-0.04)
        c.new_path(); c.rectangle(-220, -62, 440, 124); c.set_source_rgba(0.05, 0.03, 0.12, 0.9); c.fill_preserve()
        c.set_line_width(4); c.set_source_rgb(*col); c.stroke()
        c.restore()
        text(c, s, x, y, 52, col, 1.0, rot=-0.04)
    badge(c, "ПИШИ В КОММЕНТЫ ↓", W/2, 790, YEL, T("Пиши"), tm, 40, 0)

SCENES = [(0.0, s_hook), (T("Горилла") - 0.05, s_stats), (RUN_T0, s_charge), (T_WAVE, s_wave), (T("Но") - 0.05, s_cling),
          (T_RAGE, s_rage), (T_TIRED, s_tired), (T_JUMP - 0.2, s_fall), (T_WIN, s_after), (T_CTA, s_cta)]
CUTS = [s[0] for s in SCENES] + [T("ГОРИЛЛЫ.")]

# ------------------------------------------------------------------ HUD
def people_left(tm):
    n = 100
    for k in range(len(WAVE)):
        if tm >= wave_hit(k) + 0.6: n -= 1
    for k in range(len(THROWN)):
        if tm >= T_RAGE + 0.3 + k*0.25 + 0.6: n -= 1
    if tm >= T_FALL + 0.6: n -= 10
    return n
def stamina(tm):
    keys = [(0, 100), (T_WAVE, 100), (T_RAGE + 5, 55), (T_TIRED + 3.5, 14), (T_FALL, 5), (T_FALL + 0.5, 0), (99, 0)]
    for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
        if t0 <= tm < t1: return lerp(v0, v1, (tm - t0)/(t1 - t0))
    return 0

def hud(c, tm, a):
    if a <= 0: return
    c.save(); c.push_group()
    for k, (lab, x) in enumerate((("ЛЮДИ", 30), ("ГОРИЛЛА", W - 250))):
        c.new_path(); c.rectangle(x, 40, 220, 64); c.set_source_rgba(0.04, 0.02, 0.09, 0.8); c.fill_preserve()
        c.set_line_width(2.5); c.set_source_rgb(*(YEL if k == 0 else RED)); c.stroke()
        c.select_font_face("Russo One"); c.set_font_size(15); c.move_to(x + 14, 62); c.set_source_rgb(0.8, 0.8, 0.9); c.show_text(lab)
    n = people_left(tm)
    c.set_font_size(30); c.move_to(44, 96); c.set_source_rgb(*YEL); c.show_text(f"{n}"); adv = c.text_extents(f"{n}").x_advance
    c.set_font_size(18); c.move_to(44 + adv + 6, 96); c.set_source_rgb(0.7, 0.7, 0.8); c.show_text("/ 100")
    v = stamina(tm); bx = W - 236; bw = 192
    c.rectangle(bx, 74, bw, 16); c.set_source_rgba(1, 1, 1, 0.12); c.fill()
    col = (lerp(RED[0], 0.35, v/100), lerp(RED[1], 0.9, v/100), lerp(RED[2], 0.4, v/100))
    c.rectangle(bx, 74, bw*v/100, 16); c.set_source_rgb(*col); c.fill()
    c.rectangle(bx, 74, bw*v/100, 4); c.set_source_rgba(1, 1, 1, 0.35); c.fill()
    c.pop_group_to_source(); c.paint_with_alpha(a); c.restore()

# ------------------------------------------------------------------ frame
def shake(tm):
    a = 0
    hits = [(0.15, 9, 0.3), (T("УДАР,") + 0.38, 12, 0.18), (T_FALL + 0.45, 18, 0.35)] + [(wave_hit(k), 5, 0.12) for k in range(10)]
    hits += [(T_RAGE + 0.3 + k*0.25, 3.5, 0.1) for k in range(len(THROWN))]
    for t0, amp, d in hits:
        if tm >= t0: a += amp*math.exp(-(tm - t0)/d)
    if 0 < tm < 1.6: a += 2.5
    return a

def frame(c, surf, tm):
    i = 0
    for k, (t0, fn) in enumerate(SCENES):
        if tm >= t0: i = k
    t0, fn = SCENES[i]; st = tm - t0
    c.save()
    a = shake(tm)
    if a > 0.2: c.translate(a*(math.sin(tm*47) + 0.5*math.sin(tm*91)), a*(math.cos(tm*53) + 0.5*math.sin(tm*77)))
    lc = max([x for x in CUTS if x <= tm] or [0]); pz = 1 + 0.07*math.exp(-(tm - lc)*7)
    c.translate(W/2, H/2); c.scale(pz, pz); c.translate(-W/2, -H/2)
    fn(c, tm, st)
    c.restore()
    g = cairo.RadialGradient(W/2, H/2, H*0.3, W/2, H/2, H*0.78)
    g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0.03, 0, 0.08, 0.5); c.set_source(g); c.paint()
    if RUN_T0 <= tm < T_CTA: hud(c, tm, cl((tm - RUN_T0)/0.3))
    if tm > 0.5: R5.caption(c, tm, 372)
    if tm - lc < 0.12 and lc > 0: c.set_source_rgba(1, 1, 1, 0.5*(1 - (tm - lc)/0.12)); c.paint()
    for t0, d in ((T("УДАР,") + 0.38, 0.2), (T_FALL + 0.45, 0.35)):
        if t0 <= tm < t0 + d: c.set_source_rgba(1, 1, 1, 0.85*(1 - (tm - t0)/d)); c.paint()
    if tm > TOTAL - 0.5: c.set_source_rgba(0, 0, 0, (tm - (TOTAL - 0.5))/0.5); c.paint()

R5.frame = frame
if __name__ == "__main__":
    out = sys.argv[1]
    if out.endswith(".png"):
        surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, PW, PH); c = cairo.Context(surf); c.scale(SCALE, SCALE)
        for k, t in enumerate(sys.argv[2:]):
            c.set_operator(cairo.OPERATOR_SOURCE); c.set_source_rgb(0, 0, 0); c.paint(); c.set_operator(cairo.OPERATOR_OVER)
            frame(c, surf, float(t)); surf.write_to_png(out.replace(".png", f"_{k:02d}.png"))
        sys.exit()
    R5.render_range(out, int(sys.argv[2]), int(sys.argv[3]))
