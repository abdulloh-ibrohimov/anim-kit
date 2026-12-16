#!/usr/bin/env python3
# Fight test: Krampus vs Death — cutout animation
import cairo, math, subprocess, sys, os
import numpy as np
from render import W, H, PW, PH, SCALE
import sprites15 as SP

FPS = 30
FONT = "Russo One"
TOTAL = 13.6
VO = 0.9       # voice offset
YEL = (1.0, 0.78, 0.2); ORA = (1.0, 0.45, 0.12); CYAN = (0.35, 0.9, 1.0); RED = (1.0, 0.22, 0.18)

def cl(x, a=0.0, b=1.0): return max(a, min(b, x))
def ss(x): x = cl(x); return x*x*(3 - 2*x)
def eo(x): x = cl(x); return 1 - (1 - x)**3
def eback(x, s=1.7): x = cl(x) - 1; return x*x*((s + 1)*x + s) + 1
def lerp(a, b, t): return a + (b - a)*t
def pulse(t, t0, d): return math.exp(-max(0, t - t0)/d) if t >= t0 else 0.0

# ------------------------------------------------------------------ captions (word timings from ElevenLabs)
RAW = [("Крампус", .08, .64), ("против", .72, 1.04), ("самой", 1.12, 1.44), ("СМЕРТИ!", 1.52, 2.16), ("Он", 2.6, 2.72),
       ("рвёт", 2.8, 3.12), ("ЦЕПЯМИ", 3.24, 3.52), ("всё,", 3.68, 3.92), ("что", 4.0, 4.08), ("движется...", 4.16, 5.12),
       ("но", 5.2, 5.28), ("коса", 5.4, 5.56), ("Смерти", 5.6, 6.08), ("не", 6.16, 6.24), ("ПРОМАХИВАЕТСЯ", 6.36, 6.96),
       ("никогда.", 7.04, 7.68), ("Шанс", 8.24, 8.56), ("выжить", 8.64, 9.04), ("—", 9.44, 9.48), ("восемь", 9.52, 9.84),
       ("процентов.", 9.92, 10.8)]
WORDS = [(w, a + VO, b + VO) for w, a, b in RAW if w != "—"]
GROUPS = [[4, 5, 6], [7, 8, 9], [10, 11, 12], [13, 14], [15], [16, 17], [18, 19]]
KEYC = {"Крампус": ORA, "СМЕРТИ!": CYAN, "ЦЕПЯМИ": ORA, "Смерти": CYAN, "ПРОМАХИВАЕТСЯ": RED, "восемь": RED, "процентов.": RED}

def caption(c, tm, y0=372):
    cur = None
    for g in GROUPS:
        if tm >= WORDS[g[0]][1] - 0.06: cur = g
    if cur is None or tm > WORDS[cur[-1]][2] + 0.5: return
    size = 40 if len(cur) > 1 else 50
    c.select_font_face(FONT); c.set_font_size(size)
    ws = [WORDS[i] for i in cur]; sp = size*0.3
    wid = [c.text_extents(w).x_advance for w, _, _ in ws]
    tot = sum(wid) + sp*(len(ws) - 1)
    if tot > W - 40:
        k = (W - 40)/tot; size *= k; c.set_font_size(size); wid = [x*k for x in wid]; sp *= k; tot = W - 40
    t0 = WORDS[cur[0]][1] - 0.06; pop = eback((tm - t0)/0.16, 2.5)
    x = W/2 - tot/2
    c.save(); c.translate(W/2, y0 - size*0.35); c.scale(0.6 + 0.4*pop, 0.6 + 0.4*pop); c.rotate(-0.04*(1 - cl(pop))); c.translate(-W/2, -(y0 - size*0.35))
    for k, (w, a, b) in enumerate(ws):
        active = tm >= a - 0.04
        col = KEYC.get(w, (1, 1, 1)) if active else (0.75, 0.75, 0.8)
        c.move_to(x, y0 + 4); c.text_path(w); c.set_source_rgba(0, 0, 0, 0.65); c.fill()
        c.move_to(x, y0); c.text_path(w)
        c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_source_rgb(0.02, 0.01, 0.04); c.set_line_width(size*0.22); c.stroke_preserve()
        c.set_source_rgb(*col); c.fill()
        x += wid[k] + sp
    c.restore()

# ------------------------------------------------------------------ primitives
def glow(c, x, y, r, col, a):
    if a <= 0: return
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, *col, a); g.add_color_stop_rgba(0.35, *col, a*0.35); g.add_color_stop_rgba(1, *col, 0)
    c.save(); c.set_operator(cairo.OPERATOR_ADD); c.set_source(g); c.arc(x, y, r, 0, 2*math.pi); c.fill(); c.restore()

def text(c, s, x, y, size, col, a=1.0, stroke=0.2, gl=None, rot=0.0, sc=1.0):
    if a <= 0: return
    c.save(); c.select_font_face(FONT); c.set_font_size(size); e = c.text_extents(s)
    c.translate(x, y); c.rotate(rot); c.scale(sc, sc)
    c.push_group()
    if gl: glow(c, 0, -e.height/2, e.width*0.7, gl, 0.5)
    c.move_to(-e.x_advance/2, e.height/2 + 5); c.text_path(s); c.set_source_rgba(0, 0, 0, 0.6); c.fill()
    c.move_to(-e.x_advance/2, e.height/2); c.text_path(s)
    c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_source_rgb(0.02, 0.01, 0.04); c.set_line_width(size*stroke); c.stroke_preserve()
    g = cairo.LinearGradient(0, -e.height/2, 0, e.height/2)
    g.add_color_stop_rgb(0, *[min(1, v*1.0 + 0.35) for v in col]); g.add_color_stop_rgb(1, *col)
    c.set_source(g); c.fill()
    c.pop_group_to_source(); c.paint_with_alpha(a); c.restore()

# ------------------------------------------------------------------ world layers
def background(c, cam, blur=0.0, dark=0.0):
    cx, cy, z, roll = cam
    bz = 1 + (z - 1)*0.45
    s = 1152/ (W*1.12)
    for name, a in (("bg", 1 - blur), ("bgb", blur)):
        if a <= 0.01: continue
        c.save(); c.translate(W/2, H/2); c.rotate(roll*0.5); c.scale(bz, bz)
        c.translate(-(cx - W/2)*0.35, -(cy - H/2)*0.25)
        c.scale(1/s, 1/s); c.translate(-576, -1020 - 40*s)
        c.set_source_surface(SP.get(name), 0, 0); c.get_source().set_filter(cairo.FILTER_GOOD); c.paint_with_alpha(a); c.restore()
    if dark > 0: c.set_source_rgba(0.02, 0.0, 0.06, dark); c.paint()

def moon_pulse(c, tm, a):
    glow(c, 455, 150, 260, (0.7, 0.75, 1.0), 0.18*a*(0.85 + 0.15*math.sin(tm*2)))

def fog(c, tm, y, h, a, speed, off=0):
    s = SP.get("fog"); sw = 1024
    k = h/512
    x = -((tm*speed + off) % (sw*k))
    c.push_group()
    while x < W + 200:
        c.save(); c.translate(x - 200, y); c.scale(k, k); c.set_source_surface(s, 0, 0); c.paint_with_alpha(a); c.restore()
        x += sw*k
    c.pop_group_to_source()
    g = cairo.LinearGradient(0, y, 0, y + h)
    g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(0.4, 0, 0, 0, 1); g.add_color_stop_rgba(0.7, 0, 0, 0, 1); g.add_color_stop_rgba(1, 0, 0, 0, 0)
    c.mask(g)

RNG = np.random.default_rng(11)
SNOW = RNG.random((260, 4))
def snow(c, tm, layer, a=1.0, wind=1.0):
    n = len(SNOW)
    for i in range(n):
        d = SNOW[i, 3]
        if (layer == 0) != (d < 0.75): continue
        sp = 40 + d*140; r = 0.7 + d*2.6 if d < 0.75 else 3 + (d - 0.75)*14
        y = (SNOW[i, 1]*1200 + tm*sp) % 1200 - 80
        x = (SNOW[i, 0]*800 - tm*sp*0.55*wind + math.sin(tm*1.3 + i)*10) % 800 - 110
        al = (0.35 + 0.6*d)*a if d < 0.75 else 0.35*a
        c.set_source_rgba(0.9, 0.92, 1.0, al); c.arc(x, y, r, 0, 2*math.pi); c.fill()

def shadow(c, x, y, w, a=0.55):
    c.save(); c.translate(x, y); c.scale(w, w*0.14)
    g = cairo.RadialGradient(0, 0, 0, 0, 0, 1); g.add_color_stop_rgba(0, 0.03, 0.0, 0.08, a); g.add_color_stop_rgba(1, 0.03, 0, 0.08, 0)
    c.set_source(g); c.arc(0, 0, 1, 0, 2*math.pi); c.fill(); c.restore()

# ------------------------------------------------------------------ sprite drawing with shear-slice "mesh warp"
CH = {"kr": dict(ax=0.46, ay=0.975), "rp": dict(ax=0.55, ay=0.98)}

def sprite(c, who, fx, fy, h, lean=0.0, breath=0.0, rot=0.0, alpha=1.0, flash=0.0, rim=1.0, red=0.0, arm=0.0, flip=False, ghost=False):
    """fx,fy feet position; lean: horizontal shift of the top as fraction of height (curved); arm: krampus arm angle"""
    base = SP.get(who); sw, sh = base.get_width(), base.get_height()
    k = h/sh
    ax, ay = CH[who]["ax"]*sw, CH[who]["ay"]*sh
    N = 22
    sy = 1 + breath*0.018; sx = 1 - breath*0.006
    def shift(v):  # v: image y in px; 0 at feet line
        u = cl((ay - v)/ay)
        return lean*sh*(u**1.7)
    layers = [(who, 1.0, "img")]
    c.save(); c.translate(fx, fy); c.rotate(rot); c.scale(k*sx*(-1 if flip else 1), k*sy); c.translate(-ax, -ay)
    c.push_group()
    for i in range(N):
        y0 = i*sh/N; y1 = (i + 1)*sh/N
        s0, s1 = shift(y0), shift(y1)
        a = (s1 - s0)/(y1 - y0)
        m = cairo.Matrix(1, 0, a, 1, s0 - a*y0, 0)
        c.save(); c.transform(m); c.rectangle(-50, y0 - 0.8, sw + 100, (y1 - y0) + 1.6); c.clip()
        c.set_source_surface(base, 0, 0); c.paint()
        if flash > 0:
            c.set_source_surface(SP.get(who + "_w"), 0, 0); c.paint_with_alpha(flash)
        c.restore()
    if who == "kr":
        # arm piece rotating around shoulder
        px, py = 0.655*sw, 0.43*sh
        sp_ = shift(py)
        c.save(); c.translate(px + sp_, py); c.rotate(arm); c.translate(-px, -py)
        c.set_source_surface(SP.get("kr_arm"), 0, 0); c.paint()
        if flash > 0: c.set_source_surface(SP.get("kr_armw"), 0, 0); c.paint_with_alpha(flash)
        c.restore()
    if red > 0:
        c.set_operator(cairo.OPERATOR_ATOP); c.set_source_rgba(1, 0.05, 0.02, 0.45*red); c.paint(); c.set_operator(cairo.OPERATOR_OVER)
    c.pop_group_to_source(); c.paint_with_alpha(alpha)
    # additive rim light (follows lean coarsely)
    if rim > 0:
        c.set_operator(cairo.OPERATOR_ADD)
        for i in range(0, N, 1):
            y0 = i*sh/N; y1 = (i + 1)*sh/N
            s0, s1 = shift(y0), shift(y1); a = (s1 - s0)/(y1 - y0)
            c.save(); c.transform(cairo.Matrix(1, 0, a, 1, s0 - a*y0, 0)); c.rectangle(-50, y0 - 0.8, sw + 100, (y1 - y0) + 1.6); c.clip()
            c.set_source_surface(SP.get(who + "_rim"), 0, 0); c.paint_with_alpha(rim*alpha); c.restore()
        if who == "kr":
            px, py = 0.655*sw, 0.43*sh
            c.save(); c.translate(px + shift(py), py); c.rotate(arm); c.translate(-px, -py)
            c.set_source_surface(SP.get("kr_armrim"), 0, 0); c.paint_with_alpha(rim*alpha); c.restore()
        c.set_operator(cairo.OPERATOR_OVER)
    c.restore()

def sprite_point(who, fx, fy, h, u, v, lean=0.0, rot=0.0, arm=0.0, flip=False):
    """world position of normalized image point (u,v) for a sprite placed like sprite()"""
    base = SP.get(who); sw, sh = base.get_width(), base.get_height(); k = h/sh
    ax, ay = CH[who]["ax"]*sw, CH[who]["ay"]*sh
    px, py = u*sw, v*sh
    if who == "kr" and arm and u > 0.64:
        qx, qy = 0.655*sw, 0.43*sh
        dx, dy = px - qx, py - qy
        px, py = qx + dx*math.cos(arm) - dy*math.sin(arm), qy + dx*math.sin(arm) + dy*math.cos(arm)
    uu = cl((ay - py)/ay)
    px += lean*sh*(uu**1.7)
    x, y = (px - ax)*k*(-1 if flip else 1), (py - ay)*k
    return fx + x*math.cos(rot) - y*math.sin(rot), fy + x*math.sin(rot) + y*math.cos(rot)

# ------------------------------------------------------------------ effects
def chain(c, p0, p1, ext, tm, sag=40, wave=0.0, glowa=0.6):
    """chain from p0 toward p1, ext 0..1 extension"""
    if ext <= 0: return
    L = math.hypot(p1[0] - p0[0], p1[1] - p0[1])
    nx, ny = (p1[0] - p0[0])/L, (p1[1] - p0[1])/L
    px, py = -ny, nx
    pts = []
    steps = int(L*ext/9.5) + 2
    for i in range(steps):
        u = i/(steps - 1)*ext
        off = sag*math.sin(math.pi*u)*(1 - ext*0.6) + wave*math.sin(u*14 - tm*30)*u*(1 - u)*3
        pts.append((p0[0] + nx*L*u + px*off, p0[1] + ny*L*u + py*off))
    # ember glow along chain
    c.save(); c.set_operator(cairo.OPERATOR_ADD)
    c.move_to(*pts[0])
    for p in pts[1:]: c.line_to(*p)
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.set_source_rgba(1, 0.35, 0.05, 0.18*glowa); c.set_line_width(18); c.stroke_preserve()
    c.set_source_rgba(1, 0.5, 0.15, 0.3*glowa); c.set_line_width(7); c.stroke()
    c.restore()
    for i in range(len(pts) - 1):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        ang = math.atan2(y1 - y0, x1 - x0)
        c.save(); c.translate((x0 + x1)/2, (y0 + y1)/2); c.rotate(ang)
        if i % 2 == 0:
            c.scale(7.5, 4.4); c.arc(0, 0, 1, 0, 2*math.pi); c.restore()
            c.set_line_width(2.4); c.set_source_rgb(0.08, 0.07, 0.09); c.stroke_preserve()
            c.set_line_width(1.1); c.set_source_rgb(0.62, 0.6, 0.7); c.stroke()
        else:
            c.move_to(-7.5, 0); c.line_to(7.5, 0); c.restore()
            c.set_line_width(3.2); c.set_source_rgb(0.08, 0.07, 0.09); c.stroke_preserve()
            c.set_line_width(1.2); c.set_source_rgb(0.75, 0.72, 0.8); c.stroke()
    # hook tip
    x, y = pts[-1]
    c.save(); c.translate(x, y); c.rotate(math.atan2(ny, nx))
    c.move_to(0, 0); c.curve_to(10, -2, 14, 8, 6, 14); c.set_line_width(3.2); c.set_source_rgb(0.1, 0.1, 0.12); c.stroke_preserve()
    c.set_line_width(1.4); c.set_source_rgb(0.85, 0.82, 0.9); c.stroke(); c.restore()

SPK = np.random.default_rng(3).random((60, 4))
def sparks(c, x, y, t, col=(1, 0.6, 0.2), n=40, power=1.0, seed=0):
    if t < 0 or t > 0.9: return
    c.save(); c.set_operator(cairo.OPERATOR_ADD); c.set_line_cap(cairo.LINE_CAP_ROUND)
    for i in range(n):
        r = SPK[(i + seed*7) % 60]
        ang = r[0]*2*math.pi; v = (150 + r[1]*520)*power
        tt = t*(0.6 + r[2]*0.6)
        dx, dy = math.cos(ang)*v, math.sin(ang)*v
        X, Y = x + dx*tt, y + dy*tt + 500*tt*tt
        X2, Y2 = x + dx*max(0, tt - 0.035), y + dy*max(0, tt - 0.035) + 500*max(0, tt - 0.035)**2
        a = cl(1 - t/0.8)
        c.move_to(X2, Y2); c.line_to(X, Y)
        c.set_source_rgba(*col, a); c.set_line_width(2.4); c.stroke()
        c.move_to(X2, Y2); c.line_to(X, Y); c.set_source_rgba(1, 1, 0.9, a); c.set_line_width(1); c.stroke()
    c.restore()
    if t < 0.25:
        glow(c, x, y, 120*power, col, 0.9*(1 - t/0.25))
        c.save(); c.translate(x, y); c.rotate(seed)
        s = 1 + t*6; c.set_operator(cairo.OPERATOR_ADD); c.set_source_rgba(1, 1, 0.9, 0.9*(1 - t/0.25))
        for k in range(4):
            c.rotate(math.pi/2); c.move_to(0, -3); c.line_to(70*s*power, 0); c.line_to(0, 3); c.fill()
        c.restore()

def slash(c, cx, cy, R, a0, a1, prog, fade, width=26, col=CYAN):
    """crescent arc trail; prog 0..1 sweeps, fade 0..1 dissolves"""
    if prog <= 0 or fade >= 1: return
    aE = a0 + (a1 - a0)*eo(prog); aS = a0 + (a1 - a0)*cl(prog - 0.45)*0 + (aE - a0)*cl(fade)
    n = 40; a = 1 - fade
    c.save(); c.set_operator(cairo.OPERATOR_ADD)
    for layer, (wd, al, cc) in enumerate([(width*2.4, 0.25, col), (width, 0.75, col), (width*0.32, 1.0, (1, 1, 1))]):
        c.new_path()
        for i in range(n + 1):
            u = i/n; ang = aS + (aE - aS)*u; w = wd*math.sin(math.pi*min(1, u*1.05))**0.8
            c.line_to(cx + math.cos(ang)*(R + w/2), cy + math.sin(ang)*(R + w/2))
        for i in range(n, -1, -1):
            u = i/n; ang = aS + (aE - aS)*u; w = wd*math.sin(math.pi*min(1, u*1.05))**0.8
            c.line_to(cx + math.cos(ang)*(R - w/2), cy + math.sin(ang)*(R - w/2))
        c.close_path(); c.set_source_rgba(*cc, al*a); c.fill()
    c.restore()

SMK = np.random.default_rng(8).random((40, 4))
def smoke(c, x, y, t, a=1.0, spread=1.0):
    if t < 0 or t > 1.4: return
    for i in range(40):
        r = SMK[i]
        ang = r[0]*2*math.pi; d = (20 + r[1]*120)*spread*eo(t/1.2)
        X, Y = x + math.cos(ang)*d, y - 200*r[2] + math.sin(ang)*d*0.6 - t*30
        rr = (18 + r[3]*30)*(0.6 + t)
        al = a*0.5*cl(1 - t/1.4)
        g = cairo.RadialGradient(X, Y, 0, X, Y, rr)
        g.add_color_stop_rgba(0, 0.05, 0.03, 0.1, al); g.add_color_stop_rgba(1, 0.05, 0.03, 0.1, 0)
        c.set_source(g); c.arc(X, Y, rr, 0, 2*math.pi); c.fill()
    glow(c, x, y - 150, 160, (0.3, 0.8, 1.0), 0.5*cl(1 - t/0.5))

def speedlines(c, tm, a, col=(1, 1, 1)):
    if a <= 0: return
    rng = np.random.default_rng(int(tm*30))
    c.save()
    for i in range(46):
        ang = rng.random()*2*math.pi; r0 = 260 + rng.random()*140
        c.move_to(W/2 + math.cos(ang)*r0, H/2 + math.sin(ang)*r0*1.3)
        c.line_to(W/2 + math.cos(ang + 0.012)*900, H/2 + math.sin(ang + 0.012)*1200)
        c.line_to(W/2 + math.cos(ang - 0.012)*900, H/2 + math.sin(ang - 0.012)*1200); c.close_path()
    c.set_source_rgba(*col, 0.35*a); c.fill(); c.restore()

# ------------------------------------------------------------------ HUD
def chance_at(tm):
    keys = [(0, 50), (4.75, 50), (4.95, 61), (5.85, 61), (6.05, 70), (8.35, 70), (8.55, 31), (9.4, 31), (11.2, 8), (99, 8)]
    for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
        if t0 <= tm < t1: return lerp(v0, v1, ss((tm - t0)/(t1 - t0)))
    return 8

def hud(c, tm, a, big=0.0):
    if a <= 0: return
    v = chance_at(tm)
    c.save(); c.push_group()
    y = 96
    c.select_font_face(FONT)
    # panel
    c.rectangle(40, y - 40, W - 80, 92)
    g = cairo.LinearGradient(40, 0, W - 40, 0)
    g.add_color_stop_rgba(0, 0.05, 0.02, 0.1, 0.0); g.add_color_stop_rgba(0.2, 0.05, 0.02, 0.1, 0.65)
    g.add_color_stop_rgba(0.8, 0.05, 0.02, 0.1, 0.65); g.add_color_stop_rgba(1, 0.05, 0.02, 0.1, 0)
    c.set_source(g); c.fill()
    c.set_font_size(18); lab = "ШАНС ВЫЖИТЬ · КРАМПУС"; e = c.text_extents(lab)
    c.move_to(W/2 - e.x_advance/2, y - 14); c.set_source_rgb(0.85, 0.85, 0.95); c.show_text(lab)
    # bar
    bw = W - 160; bx = 80; by = y + 2
    c.rectangle(bx, by, bw, 14); c.set_source_rgba(1, 1, 1, 0.12); c.fill()
    col = (lerp(RED[0], 0.3, cl((v - 10)/50)), lerp(RED[1], 0.95, cl((v - 10)/50)), lerp(RED[2], 0.45, cl((v - 10)/50)))
    gb = cairo.LinearGradient(bx, 0, bx + bw, 0); gb.add_color_stop_rgb(0, *[x*0.6 for x in col]); gb.add_color_stop_rgb(1, *col)
    c.rectangle(bx, by, bw*v/100, 14); c.set_source(gb); c.fill()
    c.rectangle(bx, by, bw*v/100, 4); c.set_source_rgba(1, 1, 1, 0.35); c.fill()
    c.pop_group_to_source(); c.paint_with_alpha(a); c.restore()
    s = f"{v:.0f}%"
    text(c, s, W/2, y + 46 + 6*big, 30 + 10*big, col, a, stroke=0.22)

# ------------------------------------------------------------------ scenes
KR_H, RP_H = 410, 430
GROUND = 872

def arena(c, tm, cam, kr, rp, extra=None, blur=0.0, dark=0.0):
    """cam=(cx,cy,z,roll); kr/rp dicts with sprite params (or None)"""
    cx, cy, z, roll = cam
    background(c, cam, blur, dark)
    moon_pulse(c, tm, 1.0)
    c.save(); c.translate(W/2, H/2); c.rotate(roll); c.scale(z, z); c.translate(-cx, -cy)
    fog(c, tm, GROUND - 330, 300, 0.35, 18)
    snow(c, tm, 0, 0.8)
    for d in (kr, rp):
        if d: shadow(c, d["fx"], d["fy"] - 4, 120*(d.get("alpha", 1)), 0.6*d.get("alpha", 1))
    order = [("rp", rp), ("kr", kr)] if not (extra and extra.get("kr_back")) else [("kr", kr), ("rp", rp)]
    for who, d in order:
        if d:
            p = dict(d); fx, fy = p.pop("fx"), p.pop("fy"); h = p.pop("h", KR_H if who == "kr" else RP_H)
            sprite(c, who, fx, fy, h, **p)
    if extra and extra.get("fn"): extra["fn"](c)
    fog(c, tm, GROUND - 120, 220, 0.55, 45, 300)
    c.restore()
    snow(c, tm, 1, 0.9)

def s_intro(c, tm):
    # 0..3.0  hook slash -> VS split
    t = tm
    background(c, (W/2, H/2, 1.15, 0), blur=1.0, dark=0.55)
    # diagonal split line
    ax, ay, bx, by = -40, 760, W + 40, 300
    split = eo((t + 0.02)/0.2)
    slide_k = eo((t + 0.3)/0.5); slide_r = eo((t + 0.25)/0.5)
    # Krampus panel (top-left)
    if True:
        c.save(); c.move_to(-50, -50); c.line_to(W + 50, -50); c.line_to(bx, by); c.line_to(ax, ay); c.close_path(); c.clip()
        g = cairo.RadialGradient(200, 360, 0, 200, 360, 420); g.add_color_stop_rgba(0, 1, 0.35, 0.05, 0.55); g.add_color_stop_rgba(1, 0.4, 0, 0.1, 0)
        c.set_source(g); c.paint()
        drift = (t - 0.6)*8
        sprite(c, "kr", lerp(-260, 180, slide_k) + drift, 860, 780, lean=0.012*math.sin(t*2.2), breath=math.sin(t*3.1), rim=1.2, arm=-0.05*math.sin(t*2))
        c.restore()
    if True:
        c.save(); c.move_to(ax, ay); c.line_to(bx, by); c.line_to(W + 50, H + 50); c.line_to(-50, H + 50); c.close_path(); c.clip()
        g = cairo.RadialGradient(400, 720, 0, 400, 720, 420); g.add_color_stop_rgba(0, 0.1, 0.7, 1.0, 0.5); g.add_color_stop_rgba(1, 0.05, 0, 0.3, 0)
        c.set_source(g); c.paint()
        drift = -(t - 0.6)*8
        sprite(c, "rp", lerp(W + 300, 380, slide_r) + drift, 1230, 820, lean=-0.01*math.sin(t*1.9), breath=math.sin(t*2.6 + 1), rim=1.2)
        # glowing eyes
        ex, ey = sprite_point("rp", lerp(W + 300, 380, slide_r) + drift, 1230, 820, 0.405, 0.235)
        glow(c, ex, ey, 60, (0.3, 0.9, 1.0), 0.5 + 0.2*math.sin(t*9))
        c.restore()
    # slash across the split line (the hook)
    if t < 0.9:
        c.save(); c.set_operator(cairo.OPERATOR_ADD)
        mx, my = lerp(ax, bx, split), lerp(ay, by, split)
        for wd, al, col in ((26, 0.35, CYAN), (9, 0.9, CYAN), (3, 1, (1, 1, 1))):
            c.move_to(ax, ay); c.line_to(mx, my); c.set_line_width(wd*(1 - cl((t - 0.4)/0.5)*0.6)); c.set_source_rgba(*col, al); c.stroke()
        c.restore()
        glow(c, mx, my, 140, CYAN, 0.8*(1 - cl((t - 0.3)/0.3)))
    c.move_to(ax, ay); c.line_to(bx, by); c.set_line_width(4); c.set_source_rgba(0.85, 0.95, 1, 0.9*cl(t/0.2)); c.stroke()
    # names
    text(c, "КРАМПУС", lerp(-200, 175, eo((t - 0.25)/0.35)), 175, 58, ORA, cl((t - 0.25)/0.15), rot=-0.12, gl=ORA)
    text(c, "СМЕРТЬ", lerp(W + 200, 400, eo((t - 0.35)/0.35)), 850, 64, CYAN, cl((t - 0.35)/0.15), rot=-0.12, gl=CYAN)
    # VS slam
    vt = (t - 0.72)
    if vt > 0:
        sc = 1 + 2.5*math.exp(-vt*14)
        glow(c, W/2, 530, 200, (1, 0.9, 0.6), 0.6*math.exp(-vt*3) + 0.2)
        text(c, "VS", W/2, 530, 110, YEL, cl(vt/0.06), rot=-0.12, sc=sc, stroke=0.18, gl=(1, 0.8, 0.3))
    snow(c, tm, 1, 0.6)

# fight choreography (absolute times)
T_ARENA = 3.0
L1, L2 = 4.45, 5.4          # chain lash starts
HIT1, HIT2 = L1 + 0.32, L2 + 0.32
T_ZOOM = 6.25; T_VAN = 7.45; T_APP = 7.75; T_SLASH = 7.95; T_IMPACT = 8.35

def kr_state(tm):
    x = 165; lean = 0.012*math.sin(tm*2.3); arm = -0.04*math.sin(tm*2.0); br = math.sin(tm*3.0)
    red = 0.0; flash = 0.0; rot = 0.0
    for L in (L1, L2):
        u = tm - L
        if -0.25 < u < 0:            # wind up
            arm += -0.5*ss((u + 0.25)/0.25); lean -= 0.03*ss((u + 0.25)/0.25)
        elif 0 <= u < 0.8:
            k = eo(u/0.18)*(1 - ss((u - 0.35)/0.45))
            arm += -0.5 + 0.85*eo(u/0.16) - 0.35*ss((u - 0.3)/0.5)
            lean += 0.06*k
    x += 40*ss((tm - L1 + 0.2)/0.4) + 30*ss((tm - L2 + 0.2)/0.4)
    if tm > T_IMPACT:
        u = tm - T_IMPACT
        x += 95*eo(u/0.5); lean += -0.09*math.exp(-u*2.2) - 0.02; rot = 0.06*math.exp(-u*3)
        flash = math.exp(-u*14); red = 0.6*math.exp(-u*1.5) + 0.15 + 0.12*math.sin(u*9)*math.exp(-u)
        arm = 0.25*math.exp(-u*3) + 0.15
        br = math.sin(tm*6)*1.6
    return dict(fx=x, fy=GROUND, lean=lean, arm=arm, breath=br, flash=flash, red=red, rot=rot)

def rp_state(tm):
    x = 425; lean = -0.01*math.sin(tm*1.8 + 1); br = math.sin(tm*2.4 + 1); flash = 0.0; alpha = 1.0; rot = 0.0
    for H_ in (HIT1, HIT2):
        u = tm - H_
        if 0 <= u < 0.6:
            lean += 0.05*math.exp(-u*7)*math.sin(min(u*30, math.pi)); flash = max(flash, 0.6*math.exp(-u*16))
            x += 10*math.exp(-u*5)
    if tm > T_VAN - 0.25:
        u = tm - (T_VAN - 0.25); alpha = cl(1 - u/0.25)
    if tm > T_APP:
        u = tm - T_APP
        x = lerp(140, 70, eo(u/0.6)); alpha = cl(u/0.08); lean = -0.05*math.exp(-u*2) - 0.01*math.sin(tm*1.8)
    return dict(fx=x, fy=GROUND, lean=lean, breath=br, flash=flash, alpha=alpha, rot=rot, rim=1.3)

def cam_at(tm):
    # wide
    cx, cy, z, roll = W/2, H/2 + 40, 1.0 + 0.04*ss((tm - T_ARENA)/3), 0.0
    if tm < T_ARENA + 0.4: z += 0.12*(1 - eo((tm - T_ARENA)/0.4))
    for H_ in (HIT1, HIT2):
        u = tm - H_
        if 0 <= u < 0.5: z += 0.05*math.exp(-u*8)
    # zoom on death's hood
    if T_ZOOM - 0.4 <= tm < T_VAN:
        k = eo((tm - (T_ZOOM - 0.4))/0.7)
        ex, ey = 440, 545
        cx, cy, z = lerp(cx, ex, k), lerp(cy, ey, k), lerp(z, 2.7, k) + 0.15*(tm - T_ZOOM)
        roll = -0.03*k
    if T_VAN <= tm < T_IMPACT:
        cx, cy, z = W/2 + 30, H/2 + 50, 1.12 - 0.08*eo((tm - T_VAN)/0.6)
        roll = 0.02
    if tm >= T_IMPACT:
        u = tm - T_IMPACT
        cx = lerp(W/2 + 30, 300, ss(u/3)); cy = lerp(H/2 + 50, 640, ss(u/3)); z = lerp(1.04, 1.38, ss(u/3.5)) + 0.1*math.exp(-u*6)
        roll = 0.035*math.exp(-u*2)*math.sin(u*8)
    return (cx, cy, z, roll)

def s_fight(c, tm):
    cam = cam_at(tm)
    kr = kr_state(tm); rp = rp_state(tm)
    if T_VAN <= tm < T_APP and False: rp = None
    extra = {}
    def fx(c):
        # chains
        for L, Hh, seed in ((L1, HIT1, 1), (L2, HIT2, 2)):
            u = tm - L
            if 0 <= u < 0.9:
                hx, hy = sprite_point("kr", kr["fx"], kr["fy"], KR_H, 0.86, 0.5, kr["lean"], kr["rot"], kr["arm"])
                tx, ty = sprite_point("rp", rp["fx"], rp["fy"], RP_H, 0.5 + 0.05*seed, 0.42 + 0.06*seed, rp["lean"])
                ext = eo(u/0.32)*(1 - ss((u - 0.45)/0.4))
                chain(c, (hx, hy), (tx, ty), ext, tm, sag=-30 + 50*seed - 40*ext, wave=4 if u < 0.32 else 1.5, glowa=1)
            sparks(c, *sprite_point("rp", rp["fx"], rp["fy"], RP_H, 0.5 + 0.05*seed, 0.42 + 0.06*seed, rp["lean"]), tm - Hh, n=36, seed=seed)
        # death eye flare
        if T_ZOOM - 0.3 <= tm < T_VAN:
            ex, ey = sprite_point("rp", rp["fx"], rp["fy"], RP_H, 0.405, 0.235, rp["lean"])
            f = ss((tm - T_ZOOM)/0.25)
            for dx in (-5.5, 5.5):
                glow(c, ex + dx, ey, 26 + 30*f, (0.3, 0.9, 1), 0.3 + 0.7*f*(0.85 + 0.15*math.sin(tm*25)))
            if f > 0:
                c.save(); c.set_operator(cairo.OPERATOR_ADD)
                for dx in (-5.5, 5.5):
                    c.move_to(ex + dx - 40*f, ey); c.line_to(ex + dx, ey - 1.2); c.line_to(ex + dx + 40*f, ey); c.line_to(ex + dx, ey + 1.2); c.close_path()
                    c.set_source_rgba(0.7, 0.95, 1, 0.8*f); c.fill()
                c.restore()
        # vanish smoke + dash trail
        smoke(c, 425, GROUND, tm - (T_VAN - 0.3), 1.0)
        if T_APP - 0.05 <= tm < T_APP + 0.45:
            u = tm - (T_APP - 0.05)
            for k in range(5):
                xg = lerp(425, 150, (k + 1)/6)
                ag = 0.4*cl(1 - u/0.4)*(0.5 + 0.1*k)
                if ag > 0.01:
                    c.push_group(); sprite(c, "rp", xg, GROUND, RP_H, lean=-0.05, rim=0)
                    c.set_operator(cairo.OPERATOR_ATOP); c.set_source_rgba(0.3, 0.85, 1, 0.8); c.paint()
                    c.pop_group_to_source(); c.paint_with_alpha(ag)
            smoke(c, 140, GROUND, u, 0.8, 0.6)
        # slash over krampus
        sx, sy = kr["fx"] + 10, GROUND - 230
        slash(c, sx - 60, sy + 40, 210, -2.3, 0.75, (tm - T_SLASH)/0.22, cl((tm - T_SLASH - 0.35)/0.5), width=30)
        slash(c, sx + 40, sy - 30, 170, 2.7, 0.1, (tm - T_SLASH - 0.12)/0.2, cl((tm - T_SLASH - 0.45)/0.5), width=22)
        sparks(c, sx, sy, tm - T_IMPACT, col=(0.4, 0.9, 1), n=60, power=1.4, seed=5)
        sparks(c, sx + 20, sy + 40, tm - T_IMPACT - 0.05, col=(1, 0.3, 0.1), n=40, power=1.0, seed=9)
        # krampus fiery eyes
        if tm < T_IMPACT + 0.2 or True:
            ex, ey = sprite_point("kr", kr["fx"], kr["fy"], KR_H, 0.728, 0.225, kr["lean"], kr["rot"])
            glow(c, ex, ey, 22, (1, 0.45, 0.1), 0.45 + 0.15*math.sin(tm*11))
    extra["fn"] = fx
    blur = 0.0
    if T_ZOOM - 0.3 <= tm < T_VAN: blur = ss((tm - (T_ZOOM - 0.3))/0.5)
    dark = 0.0
    if tm >= T_IMPACT: dark = 0.25*ss((tm - T_IMPACT - 0.6)/1.5)
    arena(c, tm, cam, kr, rp if rp["alpha"] > 0.01 else None, extra, blur=blur, dark=dark)
    if T_VAN - 0.05 <= tm < T_SLASH + 0.4:
        speedlines(c, tm, 0.8*cl(1 - (tm - T_APP)/0.6), (0.7, 0.95, 1))

# ------------------------------------------------------------------ frame
def shake(tm):
    a = 0
    for t0, amp, d in ((0.12, 7, 0.15), (0.72, 12, 0.18), (T_ARENA, 5, 0.12), (HIT1, 8, 0.12), (HIT2, 9, 0.12), (T_VAN - 0.25, 5, 0.12),
                       (T_SLASH, 6, 0.1), (T_IMPACT, 16, 0.25), (9.3 + 1.1, 9, 0.2), (12.0, 10, 0.18)):
        if tm >= t0: a += amp*math.exp(-(tm - t0)/d)
    return a

def frame(c, surf, tm):
    c.save()
    a = shake(tm)
    if a > 0.2: c.translate(a*(math.sin(tm*47) + 0.5*math.sin(tm*91)), a*(math.cos(tm*53) + 0.5*math.sin(tm*77)))
    if tm < T_ARENA: s_intro(c, tm)
    else: s_fight(c, tm)
    c.restore()
    # grade + vignette
    g = cairo.RadialGradient(W/2, H/2, H*0.28, W/2, H/2, H*0.75)
    g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0.02, 0, 0.06, 0.6); c.set_source(g); c.paint()
    if tm >= T_ARENA - 0.02:
        hud(c, tm, cl((tm - T_ARENA - 0.3)/0.3), big=cl((tm - 10.3)/0.3))
    caption(c, tm)
    # end beats
    if tm > 11.95:
        u = tm - 11.95
        text(c, "ВЫБЫЛ", W/2, 590, 92, RED, cl(u/0.06), rot=-0.15, sc=1 + 2*math.exp(-u*14), stroke=0.18, gl=RED)
    # flashes
    for t0, col, d in ((0.12, (0.7, 0.95, 1), 0.12), (0.72, (1, 1, 1), 0.18), (T_ARENA, (1, 1, 1), 0.25), (T_IMPACT, (1, 1, 1), 0.35),
                       (T_VAN - 0.25, (0.4, 0.9, 1), 0.2)):
        if t0 <= tm < t0 + d: c.set_source_rgba(*col, 0.85*(1 - (tm - t0)/d)); c.paint()
    if HIT1 <= tm < HIT1 + 0.08 or HIT2 <= tm < HIT2 + 0.08: c.set_source_rgba(1, 0.7, 0.4, 0.18); c.paint()
    if tm > TOTAL - 0.5: c.set_source_rgba(0, 0, 0, (tm - (TOTAL - 0.5))/0.5); c.paint()

def render_range(out, f0, f1):
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, PW, PH); c = cairo.Context(surf); c.scale(SCALE, SCALE)
    p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{PW}x{PH}", "-r", str(FPS),
                          "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-b:v", "14M", "-maxrate", "18M", "-bufsize", "28M",
                          "-preset", "medium", out], stdin=subprocess.PIPE)
    for f in range(f0, f1):
        c.set_operator(cairo.OPERATOR_SOURCE); c.set_source_rgb(0, 0, 0); c.paint(); c.set_operator(cairo.OPERATOR_OVER)
        frame(c, surf, f/FPS); surf.flush(); p.stdin.write(bytes(surf.get_data()))
    p.stdin.close(); p.wait()

if __name__ == "__main__":
    out = sys.argv[1]
    if out.endswith(".png"):
        surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, PW, PH); c = cairo.Context(surf); c.scale(SCALE, SCALE)
        for k, t in enumerate(sys.argv[2:]):
            c.set_operator(cairo.OPERATOR_SOURCE); c.set_source_rgb(0, 0, 0); c.paint(); c.set_operator(cairo.OPERATOR_OVER)
            frame(c, surf, float(t)); surf.write_to_png(out.replace(".png", f"_{k:02d}.png"))
        sys.exit()
    if len(sys.argv) > 3: render_range(out, int(sys.argv[2]), int(sys.argv[3]))
    else: render_range(out, 0, int(TOTAL*FPS))
