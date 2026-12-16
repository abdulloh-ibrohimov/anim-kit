#!/usr/bin/env python3
# Fight test v2: vector rigged characters (Krampus vs Death)
import cairo, math, subprocess, sys
import numpy as np
from render import W, H, PW, PH, SCALE
import render15 as R5
from render15 import (cl, ss, eo, eback, lerp, glow, text, chain, sparks, slash, smoke, speedlines, hud, caption, snow, fog,
                      YEL, ORA, CYAN, RED, FPS, TOTAL, T_ARENA, L1, L2, HIT1, HIT2, T_ZOOM, T_VAN, T_APP, T_SLASH, T_IMPACT)
import char16 as C

GROUND = 860
KR_H, RP_H = 400, 370

# ------------------------------------------------------------------ keyframes
def interp(a, b, t):
    if isinstance(a, tuple): return tuple(x + (y - x)*t for x, y in zip(a, b))
    return a + (b - a)*t

def kf(t, keys):
    """keys: list of (time, dict, easefn). values held before first / after last."""
    if t <= keys[0][0]: return dict(keys[0][1])
    for (t0, a, _), (t1, b, e) in zip(keys, keys[1:]):
        if t < t1:
            u = e((t - t0)/(t1 - t0)) if t1 > t0 else 1
            return {k: interp(a[k], b.get(k, a[k]), u) for k in a}
    return dict(keys[-1][1])

def P(base, **kw): d = dict(base); d.update(kw); return d
def lin(x): return cl(x)
def eio(x): return ss(x)
def snap(x): return eo(cl(x)*1.0)

KB = P(C.KR_DEF, hF=(24.0, -36.0), hB=(14.0, -30.0), x=130.0)
KWIND = dict(hip=(-3.0, -34.0), spine=0.3, head=-0.2, jaw=0.6, hF=(-8.0, -76.0), hB=(4.0, -40.0), fF=(12.0, 0.0), fB=(-13.0, 0.0), clawF=0.0)
KSTRIKE = dict(hip=(5.0, -31.0), spine=0.85, head=0.12, jaw=1.0, hF=(36.0, -42.0), hB=(18.0, -26.0), fF=(17.0, 0.0), fB=(-11.0, 0.0), clawF=1.0)
KHIT = dict(hip=(9.0, -29.0), spine=1.15, head=0.5, jaw=1.0, hF=(34.0, -16.0), hB=(26.0, -14.0), fF=(21.0, 0.0), fB=(-5.0, 0.0), clawF=1.0)
KKNEEL = dict(hip=(3.0, -19.0), spine=0.9, head=0.55, jaw=0.75, hF=(27.0, -1.0), hB=(18.0, -5.0), fF=(16.0, 0.0), fB=(-15.0, 0.0), clawF=0.6)

KR_KEYS = [(3.0, KB, eio), (L1 - 0.32, P(KB), eio), (L1, P(KB, **KWIND), eio), (L1 + 0.14, P(KB, **KSTRIKE, x=142.0), snap),
           (L1 + 0.7, P(KB, x=144.0), eio), (L2 - 0.3, P(KB, x=146.0), eio), (L2, P(KB, **KWIND, x=146.0), eio),
           (L2 + 0.14, P(KB, **KSTRIKE, x=160.0), snap), (L2 + 0.75, P(KB, x=162.0), eio), (T_IMPACT - 0.05, P(KB, x=164.0, ears=-0.3), eio),
           (T_IMPACT + 0.12, P(KB, **KHIT, x=196.0), snap), (T_IMPACT + 0.5, P(KB, **KHIT, x=206.0), eio),
           (T_IMPACT + 1.0, P(KB, **KKNEEL, x=210.0), eio), (TOTAL, P(KB, **KKNEEL, x=210.0), eio)]

RB = P(C.RP_DEF, x=450.0, dir=-1.0, alpha=1.0)
RBLOCK = dict(grip=(20.0, -52.0), th=-2.25, lean=-0.12)
R_KEYS = [(3.0, RB, eio), (HIT1 - 0.18, P(RB, **RBLOCK), eio), (HIT1 + 0.06, P(P(RB, **RBLOCK), lean=-0.24, x=458.0), snap),
          (HIT1 + 0.5, P(RB, x=456.0), eio), (L2 + 0.05, P(RB, lean=-0.32, body=(-7.0, -62.0), grip=(12.0, -54.0), th=-2.4, x=460.0), eio),
          (HIT2 + 0.08, P(RB, lean=-0.36, body=(-9.0, -61.0), grip=(14.0, -56.0), th=-2.5, x=466.0), snap),
          (L2 + 1.0, P(RB, x=462.0), eio), (T_ZOOM - 0.2, P(RB, x=462.0), eio),
          (T_ZOOM + 0.5, P(RB, x=462.0, lean=0.08, hood=0.12, grip=(16.0, -50.0), th=-1.65), eio),
          (T_VAN - 0.25, P(RB, x=462.0, lean=0.1, hood=0.12, grip=(16.0, -50.0), th=-1.6), eio),
          (T_VAN, P(RB, x=462.0, alpha=0.0), lin)]
R_KEYS2 = [(T_APP, P(RB, x=48.0, dir=1.0, grip=(4.0, -60.0), th=-2.75, lean=-0.12, wind=6.0), eio),
           (T_SLASH, P(RB, x=56.0, dir=1.0, grip=(4.0, -62.0), th=-2.85, lean=-0.15, wind=6.0), eio),
           (T_SLASH + 0.2, P(RB, x=74.0, dir=1.0, grip=(22.0, -40.0), th=0.85, lean=0.28, wind=-4.0), snap),
           (T_IMPACT + 0.6, P(RB, x=76.0, dir=1.0, grip=(22.0, -38.0), th=0.95, lean=0.22, wind=-2.0), eio),
           (TOTAL, P(RB, x=74.0, dir=1.0, grip=(18.0, -46.0), th=0.55, lean=0.06, hood=0.1), eio)]

def kr_pose(t):
    p = kf(t, KR_KEYS)
    if t > T_IMPACT + 1.0:  # heavy breathing while kneeling
        p["hip"] = (p["hip"][0], p["hip"][1] + 0.8*math.sin(t*5.5)); p["head"] += 0.05*math.sin(t*5.5 + 1)
    return p

def rp_pose(t):
    return kf(t, R_KEYS2) if t >= T_APP else kf(t, R_KEYS)

def kr_fx(t):
    flash = math.exp(-(t - T_IMPACT)*12) if t >= T_IMPACT else 0
    red = (0.7*math.exp(-(t - T_IMPACT)*1.6) + 0.18) if t >= T_IMPACT else 0
    return flash, red

def rp_fx(t):
    f = 0
    for h in (HIT1, HIT2):
        if t >= h: f = max(f, 0.7*math.exp(-(t - h)*16))
    return f

# ------------------------------------------------------------------ background (vector)
RNG = np.random.default_rng(7)
def jag_line(x0, x1, base, amp, n, seed):
    r = np.random.default_rng(seed); xs = np.linspace(x0, x1, n); pts = []
    for i, x in enumerate(xs):
        pts.append((x, base - (amp*(0.35 + 0.65*r.random()) if i % 2 == 0 else amp*0.25*r.random())))
    return pts

MT_FAR = jag_line(-500, 1100, 560, 170, 33, 3)
MT_NEAR = jag_line(-500, 1100, 615, 95, 41, 9)
ROCKS = [(40, 700, 26), (520, 690, 22), (330, 660, 12), (130, 650, 9), (470, 640, 8), (-40, 930, 70), (610, 960, 85), (250, 980, 30), (420, 760, 14)]
CRATERS = [(-0.35, -0.2, 0.28), (0.3, 0.25, 0.22), (0.1, -0.45, 0.14), (-0.2, 0.42, 0.16), (0.45, -0.15, 0.12), (-0.5, 0.15, 0.1)]

def layer(c, cam, p, fn):
    cx, cy, z, roll = cam
    zz = 1 + (z - 1)*p
    c.save(); c.translate(W/2, H/2); c.rotate(roll*p); c.scale(zz, zz)
    c.translate(-(W/2 + (cx - W/2)*p), -(H/2 + (cy - H/2)*p))
    fn(c); c.restore()

def mountains(c, pts, col_top, col_bot, snowc, rimw):
    c.new_path(); c.move_to(pts[0][0], 1400)
    for p in pts: c.line_to(*p)
    c.line_to(pts[-1][0], 1400); c.close_path()
    ys = min(p[1] for p in pts)
    g = cairo.LinearGradient(0, ys, 0, 700); g.add_color_stop_rgb(0, *col_top); g.add_color_stop_rgb(1, *col_bot)
    c.set_source(g); c.fill()
    # snow caps on peaks + moonlit edges
    for i in range(1, len(pts) - 1):
        p = pts[i]
        if p[1] < pts[i - 1][1] and p[1] < pts[i + 1][1]:
            a, b = pts[i - 1], pts[i + 1]
            l = L2 = None
            q1 = (p[0] + (a[0] - p[0])*0.3, p[1] + (a[1] - p[1])*0.3); q2 = (p[0] + (b[0] - p[0])*0.35, p[1] + (b[1] - p[1])*0.35)
            c.new_path(); c.move_to(*q1); c.line_to(*p); c.line_to(*q2)
            c.line_to(q2[0] - 6, q2[1] + 4); c.line_to(p[0] + 2, q2[1] - 2); c.line_to(p[0] - 5, q1[1] + 5); c.close_path()
            c.set_source_rgba(*snowc, 0.9); c.fill()
            c.new_path(); c.move_to(*p); c.line_to(*b); c.set_line_width(rimw); c.set_source_rgba(0.75, 0.82, 1.0, 0.55); c.stroke()

def rock(c, x, y, r):
    pts = []
    rr = np.random.default_rng(int(x*7 + y))
    for k in range(7):
        a = math.pi + k*math.pi/6
        pts.append((x + math.cos(a)*r*(0.8 + 0.3*rr.random())*1.3, y + math.sin(a)*r*(0.75 + 0.3*rr.random())))
    pts.append((x + r*1.3, y + r*0.15)); pts.append((x - r*1.3, y + r*0.15))
    c.new_path(); C.smooth_poly(c, pts)
    g = cairo.LinearGradient(x + r, y - r, x - r, y + r); g.add_color_stop_rgb(0, 0.32, 0.32, 0.5); g.add_color_stop_rgb(1, 0.1, 0.09, 0.2)
    c.set_source(g); c.fill_preserve(); c.set_line_width(max(0.8, r*0.04)); c.set_source_rgb(0.04, 0.03, 0.08); c.stroke()
    c.save(); C.smooth_poly(c, pts); c.clip()
    c.new_path(); c.save(); c.translate(x - r*0.1, y - r*0.9); c.scale(r*1.25, r*0.45); c.arc(0, 0, 1, 0, 2*math.pi); c.restore()
    c.set_source_rgb(0.82, 0.84, 0.96); c.fill(); c.restore()
    # snow drift at base
    c.new_path(); c.save(); c.translate(x, y + r*0.15); c.scale(r*1.6, r*0.22); c.arc(0, 0, 1, 0, 2*math.pi); c.restore()
    c.set_source_rgba(0.7, 0.72, 0.88, 0.9); c.fill()

def background(c, tm, cam, blur=0.0):
    # sky
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgb(0, 0.07, 0.06, 0.18); g.add_color_stop_rgb(0.45, 0.24, 0.2, 0.42); g.add_color_stop_rgb(0.62, 0.45, 0.4, 0.66); g.add_color_stop_rgb(1, 0.5, 0.48, 0.7)
    c.set_source(g); c.paint()
    def sky(c):
        r = np.random.default_rng(2)
        for i in range(90):
            x, y = r.random()*900 - 160, r.random()*520
            c.set_source_rgba(1, 1, 1, 0.25 + 0.5*r.random()*(0.6 + 0.4*math.sin(tm*3 + i))); c.arc(x, y, 0.6 + r.random()*0.9, 0, 2*math.pi); c.fill()
        mx, my, mr = 400, 300, 92
        glow(c, mx, my, 360, (0.55, 0.6, 0.95), 0.35); glow(c, mx, my, 170, (0.85, 0.88, 1.0), 0.35)
        gm = cairo.RadialGradient(mx - 25, my - 25, 10, mx, my, mr)
        gm.add_color_stop_rgb(0, 0.98, 0.98, 1.0); gm.add_color_stop_rgb(1, 0.78, 0.8, 0.93)
        c.new_path(); c.arc(mx, my, mr, 0, 2*math.pi); c.set_source(gm); c.fill()
        c.save(); c.arc(mx, my, mr, 0, 2*math.pi); c.clip()
        for dx, dy, rr in CRATERS:
            gx, gy = mx + dx*mr, my + dy*mr
            gc = cairo.RadialGradient(gx, gy, 0, gx, gy, rr*mr)
            gc.add_color_stop_rgba(0, 0.62, 0.64, 0.82, 0.55); gc.add_color_stop_rgba(0.8, 0.66, 0.68, 0.86, 0.35); gc.add_color_stop_rgba(1, 0.66, 0.68, 0.86, 0)
            c.set_source(gc); c.arc(gx, gy, rr*mr, 0, 2*math.pi); c.fill()
        c.restore()
        # cloud streaks
        for k, (y, w, sp, a) in enumerate(((250, 360, 9, 0.35), (330, 420, 6, 0.3), (180, 300, 12, 0.22), (400, 500, 4, 0.35))):
            x = ((tm*sp + k*170) % 900) - 250
            c.save(); c.translate(x + w/2, y); c.scale(w/2, 14)
            gg = cairo.RadialGradient(0, 0, 0, 0, 0, 1); gg.add_color_stop_rgba(0, 0.55, 0.5, 0.72, a); gg.add_color_stop_rgba(1, 0.55, 0.5, 0.72, 0)
            c.set_source(gg); c.arc(0, 0, 1, 0, 2*math.pi); c.fill(); c.restore()
    layer(c, cam, 0.08, sky)
    layer(c, cam, 0.18, lambda c: mountains(c, MT_FAR, (0.5, 0.48, 0.72), (0.3, 0.27, 0.5), (0.86, 0.87, 0.98), 1.5))
    layer(c, cam, 0.3, lambda c: mountains(c, MT_NEAR, (0.32, 0.29, 0.52), (0.2, 0.18, 0.36), (0.78, 0.8, 0.95), 1.8))
    def ground(c):
        g = cairo.LinearGradient(0, 600, 0, 1100)
        g.add_color_stop_rgb(0, 0.46, 0.45, 0.66); g.add_color_stop_rgb(0.35, 0.6, 0.6, 0.8); g.add_color_stop_rgb(1, 0.76, 0.77, 0.93)
        c.new_path(); c.move_to(-600, 640)
        for x in range(-600, 1250, 50): c.line_to(x, 628 + 10*math.sin(x*0.013) + 6*math.sin(x*0.031))
        c.line_to(1250, 1500); c.line_to(-600, 1500); c.close_path(); c.set_source(g); c.fill()
        for k, y in enumerate((700, 760, 830, 930)):
            c.new_path(); c.move_to(-600, y)
            for x in range(-600, 1250, 40): c.line_to(x, y + 9*math.sin(x*0.01 + k*2))
            c.set_line_width(1.5 + k); c.set_source_rgba(0.85, 0.87, 1.0, 0.18); c.stroke()
        # moonlight pool on snow
        glow(c, 330, 840, 300, (0.75, 0.78, 1.0), 0.18)
        for x, y, r in ROCKS[:5] + ROCKS[8:]: rock(c, x, y, r)
    layer(c, cam, 0.85, ground)
    if blur > 0: c.set_source_rgba(0.2, 0.18, 0.4, 0.45*blur); c.paint()

def fg_rocks(c, cam):
    layer(c, cam, 1.25, lambda c: [rock(c, x, y, r) for x, y, r in ROCKS[5:8]])

def shadow(c, x, y, w, a=0.5):
    c.save(); c.translate(x, y); c.scale(w, w*0.12)
    g = cairo.RadialGradient(0, 0, 0, 0, 0, 1); g.add_color_stop_rgba(0, 0.1, 0.07, 0.25, a); g.add_color_stop_rgba(1, 0.1, 0.07, 0.25, 0)
    c.set_source(g); c.arc(0, 0, 1, 0, 2*math.pi); c.fill(); c.restore()

# ------------------------------------------------------------------ camera
def cam_at(tm, rp_head):
    cx, cy, z, roll = W/2, H/2 + 20, 1.0 + 0.05*ss((tm - T_ARENA)/3), 0.0
    if tm < T_ARENA + 0.4: z += 0.14*(1 - eo((tm - T_ARENA)/0.4))
    for h in (HIT1, HIT2):
        u = tm - h
        if 0 <= u < 0.5: z += 0.05*math.exp(-u*8)
    if T_ZOOM - 0.45 <= tm < T_VAN:
        k = eo((tm - (T_ZOOM - 0.45))/0.7)
        cx, cy, z = lerp(cx, rp_head[0] - 20, k), lerp(cy, rp_head[1] + 50, k), lerp(z, 2.6, k) + 0.12*max(0, tm - T_ZOOM)
        roll = -0.03*k
    if T_VAN <= tm < T_IMPACT:
        cx, cy, z = W/2 - 30, H/2 + 30, 1.15 - 0.08*eo((tm - T_VAN)/0.6); roll = 0.02
    if tm >= T_IMPACT:
        u = tm - T_IMPACT
        cx = lerp(W/2 - 30, 250, ss(u/3)); cy = lerp(H/2 + 30, 640, ss(u/3)); z = lerp(1.07, 1.4, ss(u/3.5)) + 0.1*math.exp(-u*6)
        roll = 0.035*math.exp(-u*2)*math.sin(u*8)
    return (cx, cy, z, roll)

# ------------------------------------------------------------------ fight scene
def draw_rp(c, t, p, **kw):
    return C.draw(c, "rp", p["x"], GROUND, RP_H, p["dir"], p, t, **kw)

def s_fight(c, tm):
    kp = kr_pose(tm); rpp = rp_pose(tm)
    # need reaper head before camera: cheap approx from pose
    rh = (rpp["x"] + rpp["dir"]*(rpp["body"][0] + 4)*RP_H/100, GROUND + (rpp["body"][1] - 16)*RP_H/100)
    cam = cam_at(tm, rh)
    blur = ss((tm - (T_ZOOM - 0.35))/0.5) if T_ZOOM - 0.35 <= tm < T_VAN else 0.0
    background(c, tm, cam, blur)
    cx, cy, z, roll = cam
    c.save(); c.translate(W/2, H/2); c.rotate(roll); c.scale(z, z); c.translate(-cx, -cy)
    fog(c, tm, GROUND - 300, 260, 0.3, 18)
    snow(c, tm, 0, 0.7)
    shadow(c, kp["x"] + 10, GROUND, 75)
    if rpp["alpha"] > 0.02: shadow(c, rpp["x"], GROUND, 60, 0.5*rpp["alpha"])
    kf_, kr_red = kr_fx(tm)
    # reaper afterimages during dash
    if T_APP - 0.05 <= tm < T_APP + 0.4:
        u = tm - (T_APP - 0.05)
        for k in range(5):
            ag = 0.45*cl(1 - u/0.35)*(0.4 + 0.12*k)
            if ag > 0.02:
                gp = P(rp_pose(T_VAN - 0.3), x=lerp(462, 90, (k + 1)/6), alpha=1.0, lean=-0.2)
                draw_rp(c, tm, gp, alpha=ag, ghost=(0.3, 0.85, 1.0))
    # draw order: reaper behind when on the right, in front after teleport
    def draw_kr():
        return C.draw(c, "kr", kp["x"], GROUND, KR_H, 1, kp, tm, flash=kf_, red=kr_red)
    if tm < T_APP:
        rpts = draw_rp(c, tm, rpp, alpha=rpp["alpha"], flash=rp_fx(tm)) if rpp["alpha"] > 0.02 else None
        kpts = draw_kr()
    else:
        kpts = draw_kr()
        # scythe smear ghosts
        if T_SLASH <= tm < T_SLASH + 0.3:
            for k, dt in enumerate((0.05, 0.03, 0.015)):
                draw_rp(c, tm, rp_pose(tm - dt), alpha=0.25 + 0.1*k, ghost=(0.4, 0.9, 1.0))
        rpts = draw_rp(c, tm, rpp)
    # chains
    for L, Hh, seed in ((L1, HIT1, 1), (L2, HIT2, 2)):
        u = tm - L
        if 0 <= u < 0.9 and rpts:
            ext = eo(u/0.3)*(1 - ss((u - 0.45)/0.4))
            tx, ty = rpts["staff_mid"]
            chain(c, kpts["hand"], (tx, ty), ext, tm, sag=-40 + 40*seed - 50*ext, wave=4 if u < 0.3 else 1.5, glowa=1)
        if rpts and 0 <= tm - Hh < 0.9: sparks(c, *rpts["staff_mid"], tm - Hh, n=36, seed=seed)
    # eyes glow
    if rpts and rpp["alpha"] > 0.02:
        f = ss((tm - T_ZOOM)/0.25) if T_ZOOM <= tm < T_VAN else 0
        for (ex, ey) in rpts["eyes"]:
            glow(c, ex, ey, 10 + 26*f, (0.3, 0.9, 1), (0.6 + 0.6*f)*rpp["alpha"])
        if f > 0:
            c.save(); c.set_operator(cairo.OPERATOR_ADD)
            for ex, ey in rpts["eyes"]:
                c.move_to(ex - 30*f, ey); c.line_to(ex, ey - 0.8); c.line_to(ex + 30*f, ey); c.line_to(ex, ey + 0.8); c.close_path()
                c.set_source_rgba(0.7, 0.95, 1, 0.8*f*rpp["alpha"]); c.fill()
            c.restore()
    ex, ey = kpts["eye"]; glow(c, ex, ey, 14, (1, 0.5, 0.1), 0.55 + 0.2*math.sin(tm*11))
    # vanish smoke
    smoke(c, 462, GROUND, tm - (T_VAN - 0.3), 1.0, 0.8)
    if T_APP - 0.05 <= tm < T_APP + 0.6: smoke(c, 58, GROUND, tm - (T_APP - 0.05), 0.7, 0.5)
    # slash arcs over krampus
    sx, sy = kpts["chest"]
    slash(c, sx - 40, sy + 10, 150, -2.4, 0.7, (tm - T_SLASH)/0.2, cl((tm - T_SLASH - 0.35)/0.5), width=26)
    slash(c, sx + 30, sy - 40, 120, 2.6, 0.2, (tm - T_SLASH - 0.12)/0.2, cl((tm - T_SLASH - 0.45)/0.5), width=18)
    sparks(c, sx, sy, tm - T_IMPACT, col=(0.4, 0.9, 1), n=60, power=1.2, seed=5)
    sparks(c, sx + 15, sy + 25, tm - T_IMPACT - 0.05, col=(1, 0.3, 0.1), n=40, power=0.9, seed=9)
    # snow puff on kneel
    if tm >= T_IMPACT + 0.85:
        u = tm - (T_IMPACT + 0.85)
        for k in range(14):
            a = math.pi + k*math.pi/13; d = 60*eo(u/0.8)
            glow(c, kp["x"] + 20 + math.cos(a)*d*1.4, GROUND - 5 + math.sin(a)*d*0.3, 26, (0.85, 0.88, 1.0), 0.35*cl(1 - u/1.0))
    fog(c, tm, GROUND - 110, 200, 0.45, 45, 300)
    c.restore()
    fg_rocks(c, cam)
    snow(c, tm, 1, 0.9)
    if T_VAN - 0.05 <= tm < T_SLASH + 0.4:
        speedlines(c, tm, 0.8*cl(1 - (tm - T_APP)/0.6), (0.7, 0.95, 1))

# ------------------------------------------------------------------ intro (VS split)
def s_intro(c, tm):
    t = tm
    background(c, tm, (W/2, H/2, 1.1, 0))
    c.set_source_rgba(0.05, 0.02, 0.12, 0.55); c.paint()
    ax, ay, bx, by = -40, 760, W + 40, 300
    split = eo((t + 0.02)/0.2)
    slide_k = eo((t + 0.3)/0.5); slide_r = eo((t + 0.25)/0.5)
    c.save(); c.move_to(-50, -50); c.line_to(W + 50, -50); c.line_to(bx, by); c.line_to(ax, ay); c.close_path(); c.clip()
    g = cairo.RadialGradient(230, 420, 0, 230, 420, 460); g.add_color_stop_rgba(0, 1, 0.4, 0.08, 0.6); g.add_color_stop_rgba(1, 0.4, 0, 0.1, 0)
    c.set_source(g); c.paint()
    kp = P(KB, jaw=0.55 + 0.35*ss((t - 0.7)/0.3), spine=0.5, head=-0.05, hF=(26.0, -48.0), clawF=0.8)
    pts = C.draw(c, "kr", lerp(-300, 190, slide_k) + (t - 0.6)*6, 770, 640, 1, kp, tm)
    ex, ey = pts["eye"]; glow(c, ex, ey, 30, (1, 0.5, 0.1), 0.8)
    c.restore()
    c.save(); c.move_to(ax, ay); c.line_to(bx, by); c.line_to(W + 50, H + 50); c.line_to(-50, H + 50); c.close_path(); c.clip()
    g = cairo.RadialGradient(380, 760, 0, 380, 760, 440); g.add_color_stop_rgba(0, 0.1, 0.7, 1.0, 0.5); g.add_color_stop_rgba(1, 0.05, 0, 0.3, 0)
    c.set_source(g); c.paint()
    rp = P(RB, lean=0.05, hood=0.1, grip=(16.0, -50.0), th=-1.7)
    pts = C.draw(c, "rp", lerp(W + 320, 360, slide_r) - (t - 0.6)*6, 1300, 680, -1, rp, tm)
    for ex, ey in pts["eyes"]: glow(c, ex, ey, 34, (0.3, 0.9, 1.0), 0.8 + 0.2*math.sin(t*9))
    c.restore()
    if t < 0.9:
        c.save(); c.set_operator(cairo.OPERATOR_ADD)
        mx, my = lerp(ax, bx, split), lerp(ay, by, split)
        for wd, al, col in ((26, 0.35, CYAN), (9, 0.9, CYAN), (3, 1, (1, 1, 1))):
            c.move_to(ax, ay); c.line_to(mx, my); c.set_line_width(wd*(1 - cl((t - 0.4)/0.5)*0.6)); c.set_source_rgba(*col, al); c.stroke()
        c.restore()
        glow(c, mx, my, 140, CYAN, 0.8*(1 - cl((t - 0.3)/0.3)))
    c.move_to(ax, ay); c.line_to(bx, by); c.set_line_width(4); c.set_source_rgba(0.85, 0.95, 1, 0.9*cl(t/0.2)); c.stroke()
    text(c, "КРАМПУС", lerp(-200, 175, eo((t - 0.25)/0.35)), 175, 58, ORA, cl((t - 0.25)/0.15), rot=-0.12, gl=ORA)
    text(c, "СМЕРТЬ", lerp(W + 200, 390, eo((t - 0.35)/0.35)), 860, 64, CYAN, cl((t - 0.35)/0.15), rot=-0.12, gl=CYAN)
    vt = t - 0.72
    if vt > 0:
        sc = 1 + 2.5*math.exp(-vt*14)
        glow(c, W/2, 530, 200, (1, 0.9, 0.6), 0.6*math.exp(-vt*3) + 0.2)
        text(c, "VS", W/2, 530, 110, YEL, cl(vt/0.06), rot=-0.12, sc=sc, stroke=0.18, gl=(1, 0.8, 0.3))
    snow(c, tm, 1, 0.6)

# ------------------------------------------------------------------ frame
def frame(c, surf, tm):
    c.save()
    a = R5.shake(tm)
    if a > 0.2: c.translate(a*(math.sin(tm*47) + 0.5*math.sin(tm*91)), a*(math.cos(tm*53) + 0.5*math.sin(tm*77)))
    if tm < T_ARENA: s_intro(c, tm)
    else: s_fight(c, tm)
    c.restore()
    g = cairo.RadialGradient(W/2, H/2, H*0.3, W/2, H/2, H*0.78)
    g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0.03, 0, 0.08, 0.55); c.set_source(g); c.paint()
    if tm >= T_ARENA - 0.02: hud(c, tm, cl((tm - T_ARENA - 0.3)/0.3), big=cl((tm - 10.3)/0.3))
    caption(c, tm)
    if tm > 11.95:
        u = tm - 11.95
        text(c, "ВЫБЫЛ", W/2, 590, 92, RED, cl(u/0.06), rot=-0.15, sc=1 + 2*math.exp(-u*14), stroke=0.18, gl=RED)
    for t0, col, d in ((0.12, (0.7, 0.95, 1), 0.12), (0.72, (1, 1, 1), 0.18), (T_ARENA, (1, 1, 1), 0.25), (T_IMPACT, (1, 1, 1), 0.3),
                       (T_VAN - 0.25, (0.4, 0.9, 1), 0.2)):
        if t0 <= tm < t0 + d: c.set_source_rgba(*col, 0.8*(1 - (tm - t0)/d)); c.paint()
    if HIT1 <= tm < HIT1 + 0.06 or HIT2 <= tm < HIT2 + 0.06: c.set_source_rgba(1, 0.7, 0.4, 0.15); c.paint()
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
    if len(sys.argv) > 3: R5.render_range(out, int(sys.argv[2]), int(sys.argv[3]))
    else: R5.render_range(out, 0, int(TOTAL*FPS))
