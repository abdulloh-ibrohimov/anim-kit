#!/usr/bin/env python3
# «Эволюция цивилизаций»: деревня 1100 г. -> город будущего 2100 г. Векторная 2.5D-анимация на pycairo.
import cairo, math, sys, os, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..")); sys.path.insert(0, HERE)
import numpy as np
from render import W, H, PW, PH, SCALE
import render15 as R5
from render15 import cl, ss, eo, eback, lerp, glow, text, YEL, ORA, CYAN, RED
import chars_g as G
from words import RAW

FPS = 30
TOTAL = 66.0
VO = 0.4
PINK = (1.0, 0.4, 0.85)

# ================================================================== words / captions
WORDS = [(w, a + VO, b + VO) for w, a, b in RAW]
def T(word, k=0):
    n = 0
    for w, a, b in WORDS:
        if w == word:
            if n == k: return a
            n += 1
    raise KeyError(word)

def make_groups():
    gs, cur, ln = [], [], 0
    for i, (w, a, b) in enumerate(WORDS):
        if cur and (ln + len(w) > 16 or len(cur) >= 3 or a - WORDS[cur[-1]][2] > 0.35): gs.append(cur); cur, ln = [], 0
        cur.append(i); ln += len(w) + 1
        if w[-1] in ".?!:,": gs.append(cur); cur, ln = [], 0
    if cur: gs.append(cur)
    return [g for g in gs if g[0] >= 8]
KEYC = {"сотый": YEL, "двести": YEL, "стена,": ORA, "замок,": ORA, "собор,": ORA, "сто": YEL, "шестисотый.": YEL, "корабли": CYAN,
        "мост,": ORA, "городом.": YEL, "ускоряется.": RED, "пятидесятый": YEL, "заводы,": ORA, "дым,": ORA, "паровоз.": ORA,
        "восемьсот": YEL, "Двухтысячный.": YEL, "Небоскрёбы": CYAN, "миллионы": YEL, "ночью": CYAN, "луны.": CYAN, "будущее.": CYAN,
        "облаков,": CYAN, "летают,": CYAN, "солнца.": YEL, "хижин": ORA, "десяти": YEL, "тысячу": YEL}
R5.WORDS = WORDS; R5.GROUPS = make_groups(); R5.KEYC = KEYC

# ================================================================== timeline: video time -> year
YK = [(0.2, 1100, 'l'), (2.9, 2100, 's'), (3.3, 2100, 'l'), (4.6, 1100, 's'), (4.8, 1100, 'l'), (13.6, 1150, 'l'), (15.3, 1300, 's'),
      (23.4, 1400, 'l'), (24.9, 1600, 's'), (31.6, 1700, 'l'), (35.2, 1850, 's'), (41.6, 1950, 'l'), (42.6, 2000, 's'),
      (48.7, 2020, 'l'), (51.9, 2100, 's'), (66.5, 2110, 'l')]
def Yof(t):
    if t <= YK[0][0]: return YK[0][1]
    for (t0, y0, _), (t1, y1, m) in zip(YK, YK[1:]):
        if t <= t1:
            u = (t - t0)/(t1 - t0)
            u = ss(u) if m == 's' else u
            return lerp(y0, y1, u)
    return YK[-1][1]
FF = [(0.2, 2.9, 3), (3.3, 4.6, -2), (13.7, 15.3, 2), (23.4, 24.9, 2), (31.7, 35.2, 4), (41.6, 42.6, 1), (48.8, 51.9, 3)]

# ================================================================== sky / light presets
PRE = {
 'dawn':   dict(top=(0.30, 0.38, 0.65), hor=(1.0, 0.72, 0.52), tint=(1.0, 0.86, 0.76), fog=(0.95, 0.76, 0.64), haze=0.55, night=0.0, sx=0.22, sa=0.22, sun=(1, 0.8, 0.5)),
 'day':    dict(top=(0.25, 0.52, 0.9), hor=(0.76, 0.88, 0.98), tint=(1.0, 0.99, 0.96), fog=(0.78, 0.86, 0.96), haze=0.45, night=0.0, sx=0.35, sa=0.8, sun=(1, 0.97, 0.85)),
 'golden': dict(top=(0.32, 0.42, 0.72), hor=(1.0, 0.74, 0.44), tint=(1.0, 0.88, 0.7), fog=(1.0, 0.8, 0.6), haze=0.5, night=0.0, sx=0.75, sa=0.3, sun=(1, 0.8, 0.45)),
 'smog':   dict(top=(0.5, 0.47, 0.44), hor=(0.84, 0.68, 0.5), tint=(0.88, 0.8, 0.7), fog=(0.72, 0.62, 0.52), haze=0.85, night=0.0, sx=0.6, sa=0.45, sun=(1, 0.75, 0.5)),
 'dusk':   dict(top=(0.12, 0.13, 0.32), hor=(0.98, 0.45, 0.35), tint=(0.62, 0.55, 0.72), fog=(0.5, 0.36, 0.46), haze=0.5, night=0.5, sx=0.8, sa=0.05, sun=(1, 0.5, 0.3)),
 'night':  dict(top=(0.02, 0.03, 0.09), hor=(0.09, 0.11, 0.24), tint=(0.3, 0.34, 0.52), fog=(0.06, 0.07, 0.14), haze=0.45, night=1.0, sx=0.5, sa=-0.3, sun=(1, 0.6, 0.4)),
 'future': dict(top=(0.15, 0.45, 0.95), hor=(0.7, 0.92, 1.0), tint=(1.0, 1.0, 1.03), fog=(0.8, 0.9, 1.0), haze=0.38, night=0.0, sx=0.3, sa=0.75, sun=(1, 0.98, 0.9)),
 'sunset': dict(top=(0.22, 0.16, 0.45), hor=(1.0, 0.52, 0.36), tint=(0.95, 0.72, 0.66), fog=(0.92, 0.56, 0.5), haze=0.48, night=0.3, sx=0.72, sa=0.12, sun=(1, 0.6, 0.35)),
}
SK = [(0, 'day'), (2.9, 'future'), (3.3, 'future'), (4.6, 'dawn'), (4.8, 'dawn'), (13.6, 'golden'), (15.4, 'day'), (23.3, 'day'), (25.0, 'golden'),
      (31.6, 'golden'), (35.3, 'smog'), (41.5, 'smog'), (42.7, 'dusk'), (45.6, 'dusk'), (46.6, 'night'), (48.7, 'night'), (52.0, 'future'),
      (57.6, 'future'), (60.0, 'sunset'), (63.0, 'sunset'), (66.5, 'dusk')]
def mixd(a, b, u):
    o = {}
    for k in a:
        if k not in b: o[k] = a[k]
        elif isinstance(a[k], tuple): o[k] = tuple(lerp(x, y, u) for x, y in zip(a[k], b[k]))
        else: o[k] = lerp(a[k], b[k], u)
    return o
def sky_state(t):
    st = PRE[SK[-1][1]]
    for (t0, n0), (t1, n1) in zip(SK, SK[1:]):
        if t <= t1: st = mixd(PRE[n0], PRE[n1], ss((t - t0)/max(1e-3, t1 - t0))); break
    st = dict(st); st['ff'] = 0.0
    for a, b, n in FF:
        if a <= t <= b:
            u = (t - a)/(b - a); ph = abs(n)*u
            env = ss(u/0.12)*ss((1 - u)/0.12)
            m = (0.5 - 0.5*math.cos(2*math.pi*ph))*env*0.9
            st = mixd(st, PRE['night'], m); st['ff'] = env
            fr = ph % 1.0
            if n < 0: fr = 1 - fr
            st['sx'] = lerp(st['sx'], fr, env); st['sa'] = lerp(st['sa'], math.sin(math.pi*fr)*0.9 - 0.1, env)
    return st
ST = {}

# ================================================================== projection (ground plane, camera above)
HZ, YB, KX, P1 = 520.0, 1150.0, 330.0, 0.25
CAMH = (YB - HZ)/(1 - P1)          # camera height in world px (840)
def pz(z): return 1.0/(1.0 + 3.0*z)
def gy(z): return HZ + (YB - HZ)*(pz(z) - P1)/(1 - P1)
def gx(x, z): return W/2 + x*KX*pz(z)

def hazef(z): return ST['haze']*cl((z - 0.12)/0.88)**1.25
def C(rgb, z, k=1.0):
    t = ST['tint']; f = ST['fog']; h = hazef(z)
    return tuple(cl(v*k*tt*(1 - h) + ff*h) for v, tt, ff in zip(rgb, t, f))
def E(rgb, z):                       # emissive
    h = hazef(z)*0.5; f = ST['fog']
    return tuple(cl(v*(1 - h) + ff*h) for v, ff in zip(rgb, f))
def hsh(*a):
    v = 2166136261
    for x in a: v = ((v ^ (int(x) & 0xffffffff)) * 16777619) & 0xffffffff
    v ^= v >> 13; v = (v * 1274126177) & 0xffffffff
    return (v & 0xffff)/65535.0

def poly(c, pts):
    c.new_path(); c.move_to(*pts[0])
    for p in pts[1:]: c.line_to(*p)
    c.close_path()
def fillc(c, col, a=1.0):
    if a >= 1: c.set_source_rgb(*col)
    else: c.set_source_rgba(*col, a)
    c.fill()
def vgrad(c, x0, y0, y1, c0, c1):
    g = cairo.LinearGradient(x0, y0, x0, y1); g.add_color_stop_rgb(0, *c0); g.add_color_stop_rgb(1, *c1); c.set_source(g); c.fill()
def puff(c, x, y, r, col, a):
    if a <= 0.003 or r <= 0.2: return
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, *col, a); g.add_color_stop_rgba(0.6, *col, a*0.6); g.add_color_stop_rgba(1, *col, 0)
    c.set_source(g); c.arc(x, y, r, 0, 2*math.pi); c.fill()
def addglow(c, x, y, r, col, a):
    if a > 0.003 and r > 0.3: glow(c, x, y, r, col, a)

# ================================================================== the city lots
RNG = np.random.default_rng(7)
ROWS = [0.34, 0.40, 0.465, 0.535, 0.61, 0.69, 0.775, 0.865, 0.955]
LOTS = []
for z in ROWS:
    xmax = min(4.0, 400/(KX*pz(z)))
    xs = np.arange(-xmax, xmax + 1e-6, 0.235)
    for x in xs:
        x = float(x + RNG.uniform(-0.03, 0.03))
        if z >= 0.77 and 0.95 < x < 2.15: continue          # castle hill
        L = dict(x=x, z=z, w=float(RNG.uniform(0.17, 0.2)), d=0.055, seed=int(RNG.integers(1 << 30)), rnd=float(RNG.random()),
                 r=math.sqrt((x/1.8)**2 + ((z - 0.36)/0.55)**2))
        LOTS.append(L)
def nearest(x, z): return min(LOTS, key=lambda L: (L['x'] - x)**2 + ((L['z'] - z)*6)**2)
KEEP = nearest(0.0, 0.34); KEEP['keep'] = True; KEEP['x'] = 0.0
CATH = nearest(-0.62, 0.465); CATH['cath'] = True
SPIRE = nearest(0.15, 0.61); SPIRE['spire'] = True; SPIRE['x'] = 0.15
order = sorted(LOTS, key=lambda L: L['r'])
VILLAGE = order[:10]
r10 = VILLAGE[-1]['r']
def hf(z): return 0.36 + 0.64*ss((z - 0.34)/0.23)

def setup_lots():
    T_FACT = Yof(T("заводы,") - 0.25)
    sky_rank = sorted([L for L in LOTS if not L.get('cath') and not L.get('keep') and not L.get('spire') and 0.4 < L['z'] < 0.72 and abs(L['x']) < 1.0],
                      key=lambda L: (L['x']/0.9)**2 + ((L['z'] - 0.55)/0.15)**2)
    hero = set(id(L) for L in sky_rank[:6])
    for k, L in enumerate(order):
        r, x, z, j = L['r'], L['x'], L['z'], lambda s: (hsh(L['seed'], s) - 0.5)
        if k < 10: Yd = 1000 + k*8
        else: Yd = 1108 + (r - r10)/(1.0 - r10)*560 + j(1)*40
        st = [(Yd, 'hut', 6)]
        if L.get('keep'):
            st.append((1980, 'dome', 6)); L['st'] = st; continue
        if L.get('cath'):
            L['st'] = [(Yd, 'hut', 6), (1250, 'field', 4)]; continue
        Yt = max(Yd + 35, 1235 + r*210 + j(2)*40); st.append((Yt, 'timber', 8))
        Ys = max(Yt + 40, 1430 + r*260 + j(3)*40); st.append((Ys, 'stone', 10))
        park = abs(x) < 0.33 and z < 0.37
        prev = Ys
        if not park and r > 0.33 and L['rnd'] < 0.24 and z < 0.8:
            Yf = T_FACT + hsh(L['seed'], 4)*9; st.append((max(prev + 10, Yf), 'factory', 5)); prev = Yf
        Yb = max(prev + 25, 1872 + r*75 + j(5)*30)
        st.append((Yb, 'park' if park else 'brick', 7))
        if not park:
            if L.get('spire'): Ym = 1960
            elif id(L) in hero: Ym = Yof(T("Небоскрёбы") - 0.3 + 0.18*sky_rank.index(L))
            else: Ym = 1953 + r*45 + j(6)*14
            ti = math.exp(-((x/0.95)**2 + ((z - 0.56)/0.17)**2))
            L['hm'] = (240 + 520*ti + 120*L['rnd'] if (id(L) in hero or ti > 0.5) else 135 + 110*L['rnd'] + 120*ti)*hf(z)
            st.append((max(Yb + 8, Ym), 'modern', 4 if id(L) not in hero else 2.2))
            if L.get('spire'):
                st.append((Yof(T("Башни") - 0.25), 'future', Yof(T("облаков,") + 0.2) - Yof(T("Башни") - 0.25)))
                L['hf'] = 1750
            else:
                Yu = min(2094, 2024 + r*62 + j(7)*16)
                st.append((max(Ym + 8, Yu), 'future', 5))
                r2 = hsh(L['seed'], 31); r3 = hsh(L['seed'], 32)
                L['eco'] = (r2 < 0.38 and ti < 0.4) or z < 0.37
                L['hf'] = (90 + 50*r3) if L['eco'] else (260 + 820*ti + 760*r3**2.5)*hf(z)
                L['fw'] = 0.8 + 0.5*hsh(L['seed'], 33); L['pal'] = int(hsh(L['seed'], 34)*4) % 4; L['shape'] = int(hsh(L['seed'], 35)*3) % 3
        L['st'] = st
setup_lots()

DUSTC = (0.82, 0.74, 0.62)

def stage_at(L, Y):
    st = L['st']; i = -1
    for k, (y0, kind, d) in enumerate(st):
        if Y >= y0: i = k
    if i < 0: return None, None, 0, 0
    y0, kind, d = st[i]
    u = (Y - y0)/d
    prev = st[i - 1][1] if i > 0 else None
    return kind, prev, u, i

# ------------------------------------------------------------------ geometry
def box(c, x, z, w, d, h, front, side, top=None, a=1.0):
    """2.5D box in world: returns (xl, xr, yb, yt) of the front face."""
    p, p2 = pz(z), pz(z + d)
    xl, xr, yb = gx(x - w/2, z), gx(x + w/2, z), gy(z)
    xl2, xr2, yb2 = gx(x - w/2, z + d), gx(x + w/2, z + d), gy(z + d)
    yt, yt2 = yb - h*p, yb2 - h*p2
    if x - w/2 > 0:  poly(c, [(xl, yb), (xl, yt), (xl2, yt2), (xl2, yb2)]); fillc(c, side, a)
    elif x + w/2 < 0: poly(c, [(xr, yb), (xr, yt), (xr2, yt2), (xr2, yb2)]); fillc(c, side, a)
    if top is not None and h < CAMH:
        poly(c, [(xl, yt), (xr, yt), (xr2, yt2), (xl2, yt2)]); fillc(c, top, a)
    c.rectangle(xl, yt, xr - xl, yb - yt)
    if isinstance(front, tuple): fillc(c, front, a)
    else: c.set_source(front); c.fill()
    return xl, xr, yb, yt

def windows(c, L, xl, xr, yb, yt, z, nf, nc, era, mx=0.22, my=0.3, base=None, frame=None, start=0, Y=0):
    """grid of windows on a front face; lit at night."""
    fh = (yb - yt)/nf; cw = (xr - xl)/nc
    nt = ST['night']
    if era == 0: litp, lc = 0.35, (1.0, 0.62, 0.28)
    elif era == 1: litp, lc = 0.45, (1.0, 0.72, 0.38)
    elif era == 2: litp, lc = 0.55, (1.0, 0.85, 0.55)
    elif era == 3: litp, lc = 0.62, (1.0, 0.9, 0.7)
    else: litp, lc = 0.72, (0.75, 0.97, 1.0)
    dark = base or C((0.16, 0.19, 0.24), z)
    if fh*CAMZ < 1.6 or cw*CAMZ < 1.4:             # LOD: bands
        if nt > 0.05:
            for f in range(start, nf):
                a = hsh(L['seed'], f, 99)
                if a < litp:
                    c.rectangle(xl + cw*0.2, yb - fh*(f + 0.75), (xr - xl) - cw*0.4, fh*0.45); fillc(c, E(lc, z), nt*(0.35 + 0.5*a))
        return
    for f in range(start, nf):
        y = yb - fh*(f + 1) + fh*my*0.6
        for k in range(nc):
            x = xl + cw*k + cw*mx/2
            ww, hh = cw*(1 - mx), fh*(1 - my)
            lit = nt > 0.02 and hsh(L['seed'], f, k) < litp
            if frame and fh*CAMZ > 4:
                c.rectangle(x - 0.6, y - 0.6, ww + 1.2, hh + 1.2); fillc(c, frame)
            c.rectangle(x, y, ww, hh)
            if lit:
                col = lc if era < 4 or hsh(L['seed'], k, f, 5) < 0.6 else PINK
                fillc(c, tuple(lerp(dv, lv, nt) for dv, lv in zip(dark, E(col, z))))
            else: fillc(c, dark)

def gable(c, xl, xr, yt, hr, col, edge):
    poly(c, [(xl - (xr - xl)*0.06, yt), ((xl + xr)/2, yt - hr), (xr + (xr - xl)*0.06, yt)]); fillc(c, col)
    c.move_to(xl - (xr - xl)*0.06, yt); c.line_to((xl + xr)/2, yt - hr); c.line_to(xr + (xr - xl)*0.06, yt)
    c.set_source_rgb(*edge); c.set_line_width(max(0.4, (xr - xl)*0.04)); c.stroke()

def side_roof(c, x, z, w, d, h, hr, col):
    """gabled roof slope over the visible side."""
    p, p2 = pz(z), pz(z + d)
    if x - w/2 > 0: xe, xe2 = gx(x - w/2, z), gx(x - w/2, z + d)
    elif x + w/2 < 0: xe, xe2 = gx(x + w/2, z), gx(x + w/2, z + d)
    else: return
    xm, xm2 = gx(x, z), gx(x, z + d)
    yt, yt2 = gy(z) - h*p, gy(z + d) - h*p2
    poly(c, [(xe, yt), (xm, yt - hr*p), (xm2, yt2 - hr*p2), (xe2, yt2)]); fillc(c, col)

# ------------------------------------------------------------------ building kinds
FACADES = [(0.94, 0.86, 0.7), (0.88, 0.62, 0.5), (0.76, 0.82, 0.84), (0.96, 0.92, 0.82), (0.84, 0.72, 0.56), (0.72, 0.56, 0.48), (0.95, 0.78, 0.6)]
BRICKS = [(0.62, 0.3, 0.22), (0.56, 0.36, 0.28), (0.8, 0.66, 0.5), (0.5, 0.45, 0.43), (0.68, 0.42, 0.3)]
GLASS = [(0.36, 0.56, 0.72), (0.3, 0.46, 0.62), (0.46, 0.62, 0.66), (0.26, 0.36, 0.52), (0.55, 0.62, 0.7)]

def k_hut(c, L, x, z, tm, Y, scale=1.0):
    p = pz(z); u = KX*p*L['w']*0.85*scale
    cx, yb = gx(x, z), gy(z)
    wall = C((0.55, 0.4, 0.26), z); wallD = C((0.4, 0.28, 0.18), z)
    c.new_path(); c.move_to(cx - u*0.42, yb); c.line_to(cx - u*0.42, yb - u*0.32); c.line_to(cx + u*0.42, yb - u*0.32); c.line_to(cx + u*0.42, yb)
    c.close_path()
    g = cairo.LinearGradient(cx - u*0.42, 0, cx + u*0.42, 0); g.add_color_stop_rgb(0, *wallD); g.add_color_stop_rgb(0.4, *wall); g.add_color_stop_rgb(1, *wallD)
    c.set_source(g); c.fill()
    nt = ST['night']
    dc = tuple(lerp(a, b, nt*0.9) for a, b in zip(C((0.15, 0.1, 0.07), z), (1.0, 0.6, 0.25)))
    c.rectangle(cx - u*0.08, yb - u*0.24, u*0.16, u*0.24); fillc(c, dc)
    if nt > 0.1: addglow(c, cx, yb - u*0.1, u*0.5, (1, 0.55, 0.2), 0.25*nt)
    roof = C((0.8, 0.64, 0.32), z); roofD = C((0.58, 0.44, 0.2), z)
    pts = [(cx - u*0.55, yb - u*0.27), (cx, yb - u*0.92), (cx + u*0.55, yb - u*0.27)]
    poly(c, pts)
    g = cairo.LinearGradient(cx - u*0.55, 0, cx + u*0.55, 0); g.add_color_stop_rgb(0, *roofD); g.add_color_stop_rgb(0.45, *roof); g.add_color_stop_rgb(1, *roofD)
    c.set_source(g); c.fill()
    if u > 6:
        c.set_line_width(max(0.3, u*0.02)); c.set_source_rgba(*roofD, 0.8)
        for k in range(-3, 4):
            c.move_to(cx + k*u*0.03, yb - u*0.86); c.line_to(cx + k*u*0.15, yb - u*0.29); c.stroke()
    # smoke
    if Y < 1600:
        for i in range(4):
            ph = (tm*0.35 + i/4 + L['rnd']) % 1.0
            puff(c, cx + ph*u*0.9 + math.sin(ph*6 + i)*u*0.1, yb - u*0.95 - ph*u*2.2, u*(0.08 + ph*0.35), C((0.75, 0.73, 0.72), z), 0.35*(1 - ph))

def k_timber(c, L, x, z, tm, Y):
    w, d, h = L['w']*0.95, 0.05, 50
    p = pz(z)
    plaster = C((0.95, 0.9, 0.8), z); beam = C((0.33, 0.22, 0.14), z)
    xl, xr, yb, yt = box(c, x, z, w, d, h, plaster, C((0.78, 0.72, 0.62), z))
    side_roof(c, x, z, w, d, h, 30, C((0.55, 0.24, 0.17), z))
    gable(c, xl, xr, yt, 30*p, C((0.72, 0.3, 0.2), z), C((0.45, 0.18, 0.12), z))
    lw = max(0.35, (xr - xl)*0.045); c.set_line_width(lw); c.set_source_rgb(*beam)
    c.rectangle(xl, yt, xr - xl, yb - yt); c.stroke()
    c.move_to(xl, (yt + yb)/2); c.line_to(xr, (yt + yb)/2); c.stroke()
    c.move_to(xl, yb); c.line_to(xr, (yt + yb)/2); c.move_to(xr, yb); c.line_to(xl, (yt + yb)/2); c.stroke()
    windows(c, L, xl + (xr - xl)*0.12, xr - (xr - xl)*0.12, yt + (yb - yt)*0.48, yt + (yb - yt)*0.08, z, 1, 2, 0, mx=0.45, my=0.35, base=C((0.25, 0.2, 0.17), z))

def k_stone(c, L, x, z, tm, Y):
    rnd = L['rnd']; w, d = L['w']*0.97, 0.055
    nfl = 3 + int(rnd*2); h = nfl*24
    p = pz(z)
    fac = FACADES[L['seed'] % len(FACADES)]
    xl, xr, yb, yt = box(c, x, z, w, d, h, C(fac, z), C(fac, z, 0.72))
    roofc = C((0.62, 0.28, 0.2) if L['seed'] % 3 else (0.32, 0.3, 0.34), z)
    side_roof(c, x, z, w, d, h, 26, C((0.5, 0.24, 0.18), z))
    if L['seed'] % 2:   # stepped Dutch gable
        u = xr - xl; s = []
        steps = [(0, 0), (0.12, 0), (0.12, 0.25), (0.26, 0.25), (0.26, 0.5), (0.38, 0.5), (0.38, 0.72), (0.62, 0.72), (0.62, 0.5), (0.74, 0.5), (0.74, 0.25), (0.88, 0.25), (0.88, 0), (1, 0)]
        poly(c, [(xl + a*u, yt - b*30*p) for a, b in steps]); fillc(c, C(fac, z, 0.95))
    else:
        gable(c, xl, xr, yt, 26*p, roofc, C((0.3, 0.12, 0.08), z))
    c.rectangle(xl, yt - 1.2*p, xr - xl, 2.4*p); fillc(c, C((0.98, 0.96, 0.9), z))
    windows(c, L, xl, xr, yb, yt, z, nfl, 3, 1, mx=0.42, my=0.4, base=C((0.2, 0.24, 0.3), z), frame=C((0.98, 0.97, 0.94), z))
    c.rectangle((xl + xr)/2 - (xr - xl)*0.09, yb - (yb - yt)/nfl*0.75, (xr - xl)*0.18, (yb - yt)/nfl*0.75); fillc(c, C((0.3, 0.18, 0.1), z))

def k_factory(c, L, x, z, tm, Y):
    w, d, h = L['w']*1.05, 0.06, 62
    p = pz(z)
    br = C((0.6, 0.28, 0.2), z)
    xl, xr, yb, yt = box(c, x, z, w, d, h, br, C((0.45, 0.2, 0.15), z))
    n = 4; u = (xr - xl)/n
    for k in range(n):
        poly(c, [(xl + k*u, yt), (xl + k*u, yt - 16*p), (xl + (k + 1)*u, yt)]); fillc(c, C((0.36, 0.33, 0.33), z))
        poly(c, [(xl + k*u, yt), (xl + k*u, yt - 16*p), (xl + k*u + u*0.18, yt - 13*p), (xl + k*u + u*0.18, yt)]); fillc(c, C((0.6, 0.72, 0.8), z))
    windows(c, L, xl, xr, yb, yt, z, 2, 5, 2, mx=0.35, my=0.45, base=C((0.2, 0.2, 0.22), z))
    # chimneys + smoke
    dym = 1.0 + 1.5*ss((TM - T("дым,"))/0.4)*(1 - ss((TM - T("дым,") - 4.0)/2))
    for k, (cxf, hh) in enumerate([(0.22, 150), (0.7, 120)][:1 + L['seed'] % 2]):
        cx = xl + (xr - xl)*cxf; cw = 9*p
        poly(c, [(cx - cw*0.6, yt), (cx - cw*0.45, yt - hh*p), (cx + cw*0.45, yt - hh*p), (cx + cw*0.6, yt)]); fillc(c, C((0.52, 0.24, 0.18), z))
        c.rectangle(cx - cw*0.55, yt - hh*p, cw*1.1, 3*p); fillc(c, C((0.25, 0.2, 0.2), z))
        if Y < 1965:
            for i in range(7):
                ph = (tm*0.22 + i/7 + L['rnd'] + k*0.3) % 1.0
                puff(c, cx + ph*70*p + math.sin(ph*5 + i)*6*p, yt - hh*p - ph*120*p, (5 + ph*36)*p*dym**0.5,
                     C((0.45, 0.43, 0.42), z), 0.5*(1 - ph)*min(1.0, dym*0.7))

def k_brick(c, L, x, z, tm, Y):
    rnd = L['rnd']; w, d = L['w']*0.97, 0.055
    nfl = int(5 + rnd*4 + 3*hf(z)); h = nfl*16
    p = pz(z)
    b = BRICKS[L['seed'] % len(BRICKS)]
    xl, xr, yb, yt = box(c, x, z, w, d, h, C(b, z), C(b, z, 0.7), C(b, z, 0.85))
    c.rectangle(xl - 1*p, yt, xr - xl + 2*p, 3*p); fillc(c, C((0.88, 0.85, 0.8), z))
    windows(c, L, xl, xr, yb, yt + 3*p, z, nfl, 4, 2, mx=0.4, my=0.38, base=C((0.18, 0.2, 0.24), z), frame=C((0.92, 0.9, 0.86), z))
    if L['seed'] % 3 == 0:   # water tank
        cx = xl + (xr - xl)*0.7; tw = 10*p
        c.rectangle(cx - tw/2, yt - 14*p, tw, 10*p); fillc(c, C((0.45, 0.32, 0.22), z))
        poly(c, [(cx - tw/2, yt - 14*p), (cx, yt - 19*p), (cx + tw/2, yt - 14*p)]); fillc(c, C((0.35, 0.25, 0.18), z))

def k_park(c, L, x, z, tm, Y):
    p = pz(z)
    for k in range(3):
        xx = x + (k - 1)*L['w']*0.3; zz = z + 0.012*k
        tree(c, xx, zz, 26 + 8*hsh(L['seed'], k), (0.3, 0.55, 0.25), L['seed'] + k)

def k_modern(c, L, x, z, tm, Y, prog=1.0):
    h = L['hm']; w, d = L['w']*0.9, 0.06
    p = pz(z)
    gc = GLASS[L['seed'] % len(GLASS)]
    xl, xr, yb, yt0 = gx(x - w/2, z), gx(x + w/2, z), gy(z), gy(z) - h*p
    g = cairo.LinearGradient(xl, yt0, xr, yb)
    g.add_color_stop_rgb(0, *C(tuple(min(1, v*1.25 + 0.1) for v in gc), z)); g.add_color_stop_rgb(0.45, *C(gc, z))
    g.add_color_stop_rgb(0.5, *C(tuple(v*1.3 for v in gc), z)); g.add_color_stop_rgb(1, *C(tuple(v*0.7 for v in gc), z))
    xl, xr, yb, yt = box(c, x, z, w, d, h, g, C(gc, z, 0.55), C(gc, z, 0.8))
    nf = max(4, int(h/14)); nc = 5
    nt = ST['night']
    if nt > 0.03: windows(c, L, xl, xr, yb, yt, z, nf, nc, 3, mx=0.18, my=0.25, base=C(tuple(v*0.55 for v in gc), z))
    elif (yb - yt)/nf*CAMZ > 1.4:
        c.set_line_width(max(0.25, 0.5*p)); c.set_source_rgba(*C((0.15, 0.2, 0.28), z), 0.5)
        for f in range(1, nf):
            yy = yb - (yb - yt)*f/nf; c.move_to(xl, yy); c.line_to(xr, yy)
        for k in range(1, nc):
            xx = xl + (xr - xl)*k/nc; c.move_to(xx, yt); c.line_to(xx, yb)
        c.stroke()
    if h > 300 and L['seed'] % 2 == 0:       # antenna
        c.set_line_width(max(0.4, 1.2*p)); c.set_source_rgb(*C((0.6, 0.6, 0.62), z))
        cx = (xl + xr)/2; c.move_to(cx, yt); c.line_to(cx, yt - 50*p); c.stroke()
        if math.sin(tm*4 + L['rnd']*6) > 0: addglow(c, cx, yt - 50*p, 6*p + 2, (1, 0.15, 0.1), 0.8)

FPAL = [((0.62, 0.8, 0.92), (0.93, 0.98, 1.0), (0.52, 0.72, 0.88), (0.3, 0.44, 0.62), CYAN),
        ((0.14, 0.18, 0.3), (0.42, 0.52, 0.68), (0.18, 0.23, 0.36), (0.07, 0.09, 0.16), (1.0, 0.78, 0.35)),
        ((0.9, 0.88, 0.84), (1.0, 1.0, 0.98), (0.84, 0.82, 0.78), (0.58, 0.56, 0.55), (0.4, 1.0, 0.7)),
        ((0.74, 0.76, 0.86), (0.96, 0.95, 1.0), (0.68, 0.7, 0.8), (0.42, 0.42, 0.54), PINK)]

def fut_shape(x, z, w, h, shape, taper):
    p = pz(z); cx, yb = gx(x, z), gy(z); hw = w*KX*p/2; hp = h*p
    n = 16; L_, R_ = [], []
    for i in range(n + 1):
        u = i/n
        if shape == 0: k = (1 - taper*u**1.4)*(1 + 0.08*math.sin(u*math.pi*1.3))
        elif shape == 1: k = 1.0 - 0.15*u if u < 0.94 else (1 - 0.15*u)*math.sqrt(max(0, 1 - ((u - 0.94)/0.06)**2))*0.9 + 0.05
        else: k = [1.0, 0.78, 0.56, 0.4][min(3, int(u*4))]
        L_.append((cx - hw*k, yb - hp*u)); R_.append((cx + hw*k, yb - hp*u))
    return [L_, R_]

def k_eco(c, L, x, z, tm, Y):
    p = pz(z); w = L['w']*1.0; h = L['hf']
    pal = FPAL[L['pal']]
    for t_ in range(3):
        ww = w*(1 - t_*0.25); hh = h*(t_ + 1)/3
        xl, xr, yb, yt = box(c, x, z, ww, 0.05*(1 - t_*0.2), hh/3, C(pal[1], z), C(pal[3], z), C((0.4, 0.66, 0.36), z)) if t_ == 0 else (0, 0, 0, 0)
        if t_ > 0:
            yb0 = gy(z) - h*p*t_/3
            xl, xr = gx(x - ww/2, z), gx(x + ww/2, z)
            c.rectangle(xl, yb0 - h*p/3, xr - xl, h*p/3); vgrad(c, 0, yb0 - h*p/3, yb0, C(pal[1], z), C(pal[2], z))
            yb, yt = yb0, yb0 - h*p/3
        c.rectangle(xl, yt + (yb - yt)*0.3, xr - xl, (yb - yt)*0.38)
        nt = ST['night']; fillc(c, tuple(lerp(a, b_, nt) for a, b_ in zip(C((0.3, 0.42, 0.55), z), E((1, 0.9, 0.7), z))))
        for k in range(4):
            puff(c, lerp(xl, xr, 0.12 + 0.25*k), yt, (4 + 2*hsh(L['seed'], k, t_))*p + 0.5, C((0.3, 0.6, 0.3), z), 0.95)
    cx = gx(x, z); top = gy(z) - h*p
    c.new_path(); c.arc(cx, top, w*KX*p*0.18, math.pi, 2*math.pi); c.close_path()
    fillc(c, C((0.75, 0.9, 1.0), z), 0.8)

def k_future(c, L, x, z, tm, Y):
    if L.get('eco'): return k_eco(c, L, x, z, tm, Y)
    h = L['hf']; spire = L.get('spire')
    pal = FPAL[0] if spire else FPAL[L['pal']]
    w = L['w']*(1.3 if spire else 0.9*L['fw'])
    taper = 0.55 if spire else 0.25 + 0.35*hsh(L['seed'], 36)
    shape = 0 if spire else L['shape']
    p = pz(z); cx, yb = gx(x, z), gy(z)
    Lp, Rp = fut_shape(x, z, w, h, shape, taper)
    poly(c, Lp + Rp[::-1])
    g = cairo.LinearGradient(Lp[0][0], 0, Rp[0][0], 0)
    g.add_color_stop_rgb(0, *C(pal[0], z)); g.add_color_stop_rgb(0.33, *C(pal[1], z))
    g.add_color_stop_rgb(0.55, *C(pal[2], z)); g.add_color_stop_rgb(1, *C(pal[3], z))
    c.set_source(g); c.fill()
    gc = pal[4]
    nt = ST['night']
    # fins / floor lines
    fh = 14*p
    if fh*CAMZ > 1.8 and nt < 0.5:
        c.set_line_width(max(0.25, 0.4*p)); c.set_source_rgba(*C(pal[3], z), 0.35)
        nf = int(h/14)
        for f in range(1, nf):
            u = f/nf; i = min(len(Lp) - 1, int(u*(len(Lp) - 1)))
            y = yb - f*fh; c.move_to(Lp[i][0], y); c.line_to(Rp[i][0], y)
        c.stroke()
    c.set_line_width(max(0.3, 0.9*p)); c.set_source_rgba(*C((1, 1, 1), z), 0.55)
    for f in (0.3, 0.7):
        c.move_to(*[lerp(a, b, f) for a, b in zip(Lp[0], Rp[0])])
        for a, b in zip(Lp[1:], Rp[1:]): c.line_to(lerp(a[0], b[0], f), a[1])
    c.stroke()
    if nt > 0.03:
        nf = int(h/16); fh2 = h*p/nf
        if fh2*CAMZ > 1.5:
            for f in range(nf):
                u = f/nf; i = min(len(Lp) - 1, int(u*(len(Lp) - 1)))
                xa, xb = Lp[i][0], Rp[i][0]; y = yb - (f + 0.7)*fh2
                for k in range(5):
                    if hsh(L['seed'], f, k) < 0.68:
                        col = (0.75, 0.97, 1) if hsh(L['seed'], k, f, 3) < 0.75 else gc
                        c.rectangle(lerp(xa, xb, 0.08 + k*0.18), y, (xb - xa)*0.13, fh2*0.5); fillc(c, E(col, z), nt)
    nb = 2 + L['seed'] % 3 if not spire else 9
    for b in range(1, nb + 1):
        u = b/(nb + 1); i = int(u*(len(Lp) - 1))
        y = Lp[i][1]; xa, xb = Lp[i][0], Rp[i][0]
        c.rectangle(xa, y - 0.6*p, xb - xa, 1.2*p + 0.25); fillc(c, E(gc, z), 0.45 + 0.55*nt)
        if b % 2 == 0 and (xb - xa) > 3 and L.get('pal', 0) != 1:
            for k in range(3):
                puff(c, xa + (xb - xa)*(0.2 + 0.3*k), y - 2*p, 4.5*p + 0.6, C((0.3, 0.6, 0.3), z), 0.9)
    top = Lp[-1][1]; tw = Rp[-1][0] - Lp[-1][0]
    sol = ss((TM - T("солнца.") + 0.3)/0.3)*(1 - ss((TM - T("солнца.") - 1.2)/0.8))
    c.save(); c.translate(cx, top); c.scale(1, 0.3); c.arc(0, 0, max(1, tw*0.7), 0, 2*math.pi); c.restore()
    fillc(c, tuple(lerp(a, b, sol) for a, b in zip(C((0.12, 0.2, 0.42), z), (1, 0.95, 0.7))))
    addglow(c, cx, top, tw*1.3 + 3, (1, 0.95, 0.75), (0.15 + 0.85*sol)*(1 - nt))
    sh = (150 if spire else (20 + 60*L['rnd'] if shape != 1 else 0))*p
    if sh > 0:
        c.set_line_width(max(0.4, (2.5 if spire else 1.0)*p)); c.set_source_rgb(*C((0.92, 0.95, 1), z))
        c.move_to(cx, top); c.line_to(cx, top - sh); c.stroke()
        addglow(c, cx, top - sh, (14 if spire else 6)*p + 2, gc, 0.5 + 0.4*math.sin(tm*3 + L['rnd']*6)**2)
    if spire or L['seed'] % 7 == 0:
        for rr in ((0.55, 0.72) if spire else (0.72,)):
            i = int(rr*(len(Lp) - 1)); y = Lp[i][1]; rw = (Rp[i][0] - Lp[i][0])*1.7
            c.save(); c.translate(cx, y); c.scale(1, 0.22); c.arc(0, 0, rw/2, 0, 2*math.pi); c.restore()
            c.set_line_width(max(0.5, 2.0*p)); c.set_source_rgb(*E(gc, z)); c.stroke()
    L['_top'] = (cx, Lp, Rp)

def k_dome(c, L, x, z, tm, Y, a=1.0):
    """the preserved first hut: a small park + glass dome."""
    p = pz(z); cx, yb = gx(x, z), gy(z)
    c.save(); c.translate(cx, yb); c.scale(1, 0.25); c.arc(0, 0, L['w']*KX*p*0.75, 0, 2*math.pi); c.restore()
    fillc(c, C((0.4, 0.62, 0.35), z))
    k_hut(c, L, x, z, tm, 3000, 1.0)
    r = L['w']*KX*p*0.52
    c.new_path(); c.arc(cx, yb, r, math.pi, 2*math.pi); c.close_path()
    g = cairo.LinearGradient(cx - r, yb - r, cx + r, yb)
    g.add_color_stop_rgba(0, 0.85, 0.95, 1, 0.35*a); g.add_color_stop_rgba(0.5, 0.7, 0.9, 1, 0.12*a); g.add_color_stop_rgba(1, 0.85, 0.95, 1, 0.3*a)
    c.set_source(g); c.fill_preserve(); c.set_line_width(max(0.4, 1.0*p)); c.set_source_rgba(*E(CYAN, z), 0.6*a); c.stroke()
    c.new_path(); c.arc(cx, yb, r*0.8, math.pi*1.15, math.pi*1.4); c.set_line_width(max(0.4, 1.6*p)); c.set_source_rgba(1, 1, 1, 0.6*a); c.stroke()

KIND = dict(hut=k_hut, timber=k_timber, stone=k_stone, factory=k_factory, brick=k_brick, park=k_park, modern=k_modern, future=k_future, dome=k_dome)

def bheight(L, kind):
    return dict(hut=50, timber=82, stone=110, factory=150, brick=140, park=40, modern=L.get('hm', 200), future=L.get('hf', 400), dome=50, field=1).get(kind, 60)

def scaled(c, yb, k, fn):
    if k <= 0.001: return
    c.save(); c.translate(0, yb); c.scale(1, k); c.translate(0, -yb); fn(); c.restore()

def dust(c, x, z, u, w):
    if u <= 0 or u >= 1: return
    p = pz(z); a = math.sin(math.pi*u)
    for i in range(6):
        ang = i/6*math.pi
        puff(c, gx(x, z) + math.cos(ang)*w*KX*p*(0.3 + 0.5*u), gy(z) - math.sin(ang)*14*p*(0.5 + u) - 4*p,
             (10 + 20*u)*p, C(DUSTC, z), 0.45*a)

def draw_lot(c, L, tm, Y):
    kind, prev, u, i = stage_at(L, Y)
    if kind is None: return
    x, z = L['x'], L['z']; yb = gy(z); p = pz(z)
    if kind == 'field':
        if prev and u < 1: scaled(c, yb, 1 - ss(u), lambda: KIND[prev](c, L, x, z, tm, Y))
        return
    def draw(k): KIND[k](c, L, x, z, tm, Y)
    if u >= 1 or prev is None:
        if prev is None and u < 1:
            scaled(c, yb, eback(u, 2.2), lambda: draw(kind)); dust(c, x, z, u, L['w'])
        else: draw(kind)
        return
    # transition: old sinks (first 45%), new grows
    if u < 0.45 and prev not in ('field',):
        scaled(c, yb, 1 - ss(u/0.45), lambda: draw(prev))
    if u > 0.3:
        v = (u - 0.3)/0.7
        if kind in ('modern', 'future'):
            hh = bheight(L, kind)*p*eo(v)*1.12
            c.save(); c.rectangle(-2000, yb - hh, 6000, hh + 200); c.clip(); draw(kind); c.restore()
            xl, xr = gx(x - L['w']/2, z), gx(x + L['w']/2, z)
            if kind == 'future':
                c.rectangle(xl - 2, yb - hh - 0.8, xr - xl + 4, 1.6); fillc(c, (0.7, 1, 1))
                addglow(c, (xl + xr)/2, yb - hh, (xr - xl)*0.9 + 4, CYAN, 0.7*(1 - v*0.6))
            else:
                crane(c, x, z, bheight(L, kind), hh/p, tm)
        else:
            scaled(c, yb, eback(v, 2.0), lambda: draw(kind))
    dust(c, x, z, u, L['w'])

def crane(c, x, z, H_, cur, tm):
    p = pz(z); cx = gx(x + 0.07, z); yb = gy(z)
    top = yb - (cur + 60)*p
    c.set_line_width(max(0.4, 1.4*p)); c.set_source_rgb(*C((0.95, 0.72, 0.15), z))
    c.move_to(cx, yb); c.line_to(cx, top); c.stroke()
    ang = math.sin(tm*0.8)*0.3
    c.move_to(cx - 30*p, top); c.line_to(cx + 90*p, top); c.stroke()
    c.set_line_width(max(0.3, 0.6*p)); c.move_to(cx + 60*p, top); c.line_to(cx + 60*p, top + 30*p + 10*p*math.sin(tm)); c.stroke()

def tree(c, x, z, h, col, seed, a=1.0):
    p = pz(z); cx, yb = gx(x, z), gy(z)
    c.rectangle(cx - 1.6*p, yb - h*0.4*p, 3.2*p, h*0.4*p); fillc(c, C((0.35, 0.24, 0.15), z), a)
    r = h*0.32*p
    for k, (dx, dy, rr) in enumerate([(0, -0.62, 1.0), (-0.35, -0.48, 0.75), (0.35, -0.5, 0.78)]):
        c.new_path(); c.arc(cx + dx*h*p*0.5, yb + dy*h*p, r*rr, 0, 2*math.pi)
        fillc(c, C(tuple(v*(0.82 + 0.25*k/2) for v in col), z), a)
    c.new_path(); c.arc(cx - r*0.25, yb - h*p*0.7, r*0.4, 0, 2*math.pi); fillc(c, C(tuple(min(1, v*1.3) for v in col), z), 0.6*a)

# ------------------------------------------------------------------ static scenery
TREES = []
for i in range(170):
    z = float(RNG.uniform(0.62, 0.985)); x = float(RNG.uniform(-4.2, 4.2))
    rr = math.sqrt((x/2.0)**2 + ((z - 0.36)/0.6)**2)
    TREES.append(dict(x=x, z=z, h=float(RNG.uniform(30, 48)), cut=1150 + rr*520 + RNG.uniform(-40, 40), grow=None, seed=i))
for i in range(48):   # near bank
    z = float(RNG.uniform(0.135, 0.18)); x = float(RNG.uniform(-2.0, 2.0))
    if abs(x - 0.6) < 0.18: continue
    TREES.append(dict(x=x, z=z, h=float(RNG.uniform(36, 52)), cut=1840 + RNG.uniform(-20, 40), grow=2055 + RNG.uniform(0, 25), seed=200 + i))
FIELDS = []
for i in range(40):
    z0 = float(RNG.uniform(0.36, 0.82)); x0 = float(RNG.uniform(-3.4, 3.2))
    rr = math.sqrt(((x0 + 0.3)/1.8)**2 + ((z0 - 0.36)/0.55)**2)
    if rr < 0.22: continue
    FIELDS.append(dict(x0=x0, x1=x0 + float(RNG.uniform(0.35, 0.8)), z0=z0, z1=z0 + float(RNG.uniform(0.04, 0.09)),
                       col=[(0.86, 0.76, 0.36), (0.5, 0.68, 0.3), (0.58, 0.44, 0.28), (0.7, 0.75, 0.35)][i % 4], Y=1150 + rr*480, seed=i))

def mountains(c):
    for layer, (base, amp, col, seed) in enumerate([(0, 120, (0.55, 0.6, 0.72), 3), (0, 70, (0.45, 0.52, 0.6), 9)]):
        c.new_path(); c.move_to(-700, HZ + 2)
        for i in range(0, 81):
            xx = -700 + i*25
            yy = HZ - amp*(0.45 + 0.35*math.sin(i*0.37 + seed) + 0.2*math.sin(i*1.31 + seed*2))
            c.line_to(xx, yy)
        c.line_to(1300, HZ + 2); c.close_path()
        fillc(c, C(col, 1.0 - layer*0.03))

def ground(c, Y):
    city = ss((Y - 1550)/250); mod = ss((Y - 1900)/80); fut = ss((Y - 2040)/40)
    near = tuple(lerp(lerp(lerp(a, b, city), cc, mod), d, fut) for a, b, cc, d in zip((0.46, 0.64, 0.3), (0.5, 0.56, 0.36), (0.38, 0.4, 0.4), (0.36, 0.56, 0.4)))
    far = tuple(lerp(lerp(lerp(a, b, city), cc, mod), d, fut) for a, b, cc, d in zip((0.5, 0.66, 0.34), (0.62, 0.58, 0.48), (0.42, 0.42, 0.44), (0.62, 0.68, 0.72)))
    c.rectangle(-800, HZ, 2200, 900)
    vgrad(c, 0, HZ, YB, C(far, 1.0), C(near, 0.0))

def fields(c, Y):
    for F in FIELDS:
        a = 1 - ss((Y - F['Y'])/70)
        if a <= 0: continue
        z0, z1, x0, x1 = F['z0'], F['z1'], F['x0'], F['x1']
        poly(c, [(gx(x0, z0), gy(z0)), (gx(x1, z0), gy(z0)), (gx(x1, z1), gy(z1)), (gx(x0, z1), gy(z1))])
        fillc(c, C(F['col'], z0), a*0.9)
        c.set_line_width(0.5); c.set_source_rgba(*C(tuple(v*0.8 for v in F['col']), z0), a*0.6)
        for k in range(1, 4):
            zz = lerp(z0, z1, k/4); c.move_to(gx(x0, zz), gy(zz)); c.line_to(gx(x1, zz), gy(zz))
        c.stroke()

ZR0, ZR1 = 0.19, 0.30
def river(c, tm, Y):
    y0, y1 = gy(ZR1), gy(ZR0)
    sky_h, sky_t = ST['hor'], ST['top']
    wc = tuple(lerp(lerp(a, b, 0.5)*0.85, w0, 0.68) for a, b, w0 in zip(sky_h, sky_t, (0.24, 0.46, 0.62)))
    deep = tuple(v*0.55 for v in wc)
    c.rectangle(-800, y0, 2200, y1 - y0); vgrad(c, 0, y0, y1, C(tuple(min(1, v*1.1) for v in wc), ZR1), C(deep, ZR0))
    # shimmer
    c.set_line_width(0.8)
    for i in range(40):
        z = lerp(ZR0, ZR1, hsh(i, 1)); xw = (hsh(i, 2)*6 - 3 + tm*0.08*(0.5 + hsh(i, 3))) % 6 - 3
        x = gx(xw, z); y = gy(z); ln = (10 + 25*hsh(i, 4))*pz(z)
        c.set_source_rgba(1, 1, 1, 0.25 + 0.2*math.sin(tm*2 + i)); c.move_to(x, y); c.line_to(x + ln, y); c.stroke()
    # embankments
    emb = ss((Y - 1520)/80)
    bank = C((0.42, 0.5, 0.28), ZR1) if emb < 0.5 else C((0.78, 0.74, 0.66), ZR1)
    c.rectangle(-800, y0 - 2, 2200, 3 + emb*3); fillc(c, bank)
    c.rectangle(-800, y1 - 1, 2200, 3 + emb*4); fillc(c, C((0.42, 0.5, 0.28), ZR0) if emb < 0.5 else C((0.75, 0.72, 0.64), ZR0))
    # night reflections of city lights
    nt = ST['night']
    if nt > 0.05 and Y > 1580:
        for i in range(60):
            xw = hsh(i, 7)*5 - 2.5; x = gx(xw, ZR1)
            col = (1, 0.8, 0.45) if Y < 2040 else (CYAN if i % 3 else PINK)
            c.rectangle(x - 1, y0 + 2, 2 + hsh(i, 8)*2, (y1 - y0)*(0.3 + 0.6*hsh(i, 9)))
            fillc(c, col, nt*0.18*(0.6 + 0.4*math.sin(tm*3 + i)))

# ------------------------------------------------------------------ specials
WALL_Y0, WALL_Y1 = None, None
def wall(c, tm, Y):
    a0, a1 = Yof(T("каменная") - 0.4), Yof(T("стена,") + 0.35)
    z = 0.312; p = pz(z); yb = gy(z)
    for k in range(-11, 12):
        xc = k*0.235
        if abs(xc - 0.6) < 0.12: continue
        order_ = abs(xc)/2.6
        u = cl((Y - lerp(a0, a1 - (a1 - a0)*0.35, order_))/((a1 - a0)*0.35))
        dmo = cl((Y - (1805 + order_*30))/12)
        k_ = eback(u, 1.6)*(1 - ss(dmo))
        if k_ <= 0.001: continue
        tower = k % 3 == 0
        h = (46 if tower else 30)
        w = 0.235 if not tower else 0.12
        def dr(xc=xc, h=h, w=w, tower=tower):
            xl, xr, yb_, yt = box(c, xc, z, w + 0.002, 0.03, h, C((0.72, 0.68, 0.6), z), C((0.55, 0.52, 0.46), z), C((0.8, 0.76, 0.68), z))
            n = 5 if not tower else 3; u_ = (xr - xl)/n
            for i in range(n):
                c.rectangle(xl + i*u_ + u_*0.15, yt - 5*p, u_*0.5, 5*p); fillc(c, C((0.72, 0.68, 0.6), z))
            if tower:
                poly(c, [(xl - 2*p, yt - 5*p), ((xl + xr)/2, yt - 26*p), (xr + 2*p, yt - 5*p)]); fillc(c, C((0.55, 0.25, 0.2), z))
                c.rectangle((xl + xr)/2 - 2*p, yt + 10*p, 4*p, 7*p); fillc(c, E((1, 0.6, 0.3), z) if ST['night'] > 0.3 else C((0.2, 0.18, 0.16), z))
            c.set_line_width(0.4); c.set_source_rgba(*C((0.45, 0.42, 0.38), z), 0.7)
            for r_ in range(1, 4):
                yy = yb_ - (yb_ - yt)*r_/4; c.move_to(xl, yy); c.line_to(xr, yy)
            c.stroke()
        scaled(c, yb, k_, dr)
        if 0 < u < 1: dust(c, xc, z, u, 0.2)
        if 0 < dmo < 1: dust(c, xc, z, dmo, 0.2)

def hill_castle(c, tm, Y):
    z = 0.9; p = pz(z); cx = gx(1.5, z); yb = gy(z)
    hw = 1.1*KX*p; hh = 95*p
    c.new_path(); c.move_to(cx - hw, yb + 10*p)
    c.curve_to(cx - hw*0.5, yb - hh*0.2, cx - hw*0.35, yb - hh, cx, yb - hh)
    c.curve_to(cx + hw*0.35, yb - hh, cx + hw*0.5, yb - hh*0.2, cx + hw, yb + 10*p); c.close_path()
    vgrad(c, 0, yb - hh, yb, C((0.46, 0.6, 0.34), z), C((0.36, 0.48, 0.28), z))
    a0, a1 = Yof(T("холме") - 0.2), Yof(T("замок,") + 0.45)
    u = cl((Y - a0)/(a1 - a0))
    if u <= 0: return
    top = yb - hh
    def castle():
        st = C((0.78, 0.74, 0.66), z); sd = C((0.6, 0.56, 0.5), z); rf = C((0.36, 0.38, 0.55), z)
        for dx, w, h in [(-38, 18, 62), (38, 18, 62), (0, 26, 96)]:
            x0 = cx + dx*p*1.0 - w*p/2
            c.rectangle(x0, top - h*p + 6*p, w*p, h*p); vgrad(c, 0, top - h*p, top, st, sd)
            poly(c, [(x0 - 2*p, top - h*p + 6*p), (x0 + w*p/2, top - h*p - 22*p), (x0 + w*p + 2*p, top - h*p + 6*p)]); fillc(c, rf)
            for f in range(2):
                wy = top - h*p + 18*p + f*20*p
                c.rectangle(x0 + w*p*0.4, wy, w*p*0.2, 7*p)
                fillc(c, E((1, 0.7, 0.35), z) if (ST['night'] > 0.3 and hsh(dx, f) < 0.7) else C((0.18, 0.16, 0.16), z))
        c.rectangle(cx - 38*p, top - 34*p, 76*p, 40*p); vgrad(c, 0, top - 34*p, top, st, sd)
        for i in range(8):
            c.rectangle(cx - 38*p + i*10*p, top - 40*p, 5*p, 6*p); fillc(c, st)
        c.rectangle(cx - 6*p, top - 18*p, 12*p, 18*p); fillc(c, C((0.25, 0.18, 0.12), z))
        fx, fy = cx, top - 96*p - 22*p + 6*p
        c.set_line_width(max(0.4, 1*p)); c.set_source_rgb(*C((0.3, 0.3, 0.3), z)); c.move_to(fx, fy); c.line_to(fx, fy - 20*p); c.stroke()
        c.new_path(); c.move_to(fx, fy - 20*p)
        for i in range(7):
            c.line_to(fx + i*3*p, fy - 20*p + math.sin(tm*6 - i*0.8)*1.5*p)
        for i in range(6, -1, -1):
            c.line_to(fx + i*3*p, fy - 12*p + math.sin(tm*6 - i*0.8)*1.5*p)
        c.close_path(); fillc(c, C((0.85, 0.15, 0.12), z))
        if Y > 2040:
            addglow(c, cx, top - 50*p, 70*p, (1, 0.85, 0.5), 0.25*ST['night'] + 0.05)
    scaled(c, top + 6*p, eback(u, 1.8), castle)
    if u < 1: dust(c, 1.5, z - 0.02, u, 0.4)

def cathedral(c, tm, Y):
    L = CATH; x, z = L['x'], L['z']; p = pz(z)
    a0, a1 = Yof(T("собор,") - 0.4), Yof(T("лет.", 1) + 0.3)
    u = cl((Y - a0)/(a1 - a0))
    if u <= 0: return
    cx, yb = gx(x, z), gy(z)
    Hc = 230
    st, sd = C((0.86, 0.8, 0.68), z), C((0.66, 0.6, 0.5), z)
    def body():
        box(c, x, z + 0.01, 0.34, 0.12, 105, st, sd, C((0.5, 0.3, 0.25), z))
        # nave roof side
        side_roof(c, x, z + 0.01, 0.34, 0.12, 105, 40, C((0.42, 0.3, 0.3), z))
        for dx in (-0.1, 0.1):
            tx = gx(x + dx, z); tw = 0.1*KX*p
            c.rectangle(tx - tw/2, yb - 165*p, tw, 165*p); vgrad(c, 0, yb - 165*p, yb, st, sd)
            poly(c, [(tx - tw/2 - 2*p, yb - 165*p), (tx, yb - Hc*p - 40*p), (tx + tw/2 + 2*p, yb - 165*p)]); fillc(c, C((0.36, 0.34, 0.45), z))
            for f in range(3):
                wy = yb - 150*p + f*38*p
                c.new_path(); c.move_to(tx - tw*0.15, wy + 22*p); c.line_to(tx - tw*0.15, wy + 6*p); c.line_to(tx, wy); c.line_to(tx + tw*0.15, wy + 6*p); c.line_to(tx + tw*0.15, wy + 22*p); c.close_path()
                fillc(c, E((1, 0.75, 0.4), z) if ST['night'] > 0.3 else C((0.25, 0.3, 0.42), z))
        # rose window + portal
        rx, ry = cx, yb - 82*p
        c.new_path(); c.arc(rx, ry, 13*p, 0, 2*math.pi)
        fillc(c, E((0.95, 0.55, 0.3), z) if ST['night'] > 0.3 else C((0.3, 0.32, 0.5), z))
        c.set_line_width(max(0.3, 1*p)); c.set_source_rgb(*st)
        for k in range(8):
            a_ = k*math.pi/4; c.move_to(rx, ry); c.line_to(rx + math.cos(a_)*13*p, ry + math.sin(a_)*13*p)
        c.stroke()
        c.new_path(); c.move_to(cx - 10*p, yb); c.line_to(cx - 10*p, yb - 26*p); c.line_to(cx, yb - 40*p); c.line_to(cx + 10*p, yb - 26*p); c.line_to(cx + 10*p, yb); c.close_path()
        fillc(c, C((0.28, 0.2, 0.14), z))
        if ST['night'] > 0.3: addglow(c, rx, ry, 40*p, (1, 0.7, 0.4), 0.3*ST['night'])
    hh = (Hc + 45)*p*u
    c.save(); c.rectangle(-2000, yb - hh, 6000, hh + 100); c.clip(); body(); c.restore()
    if u < 1:
        # scaffolding + treadwheel crane
        sc = C((0.55, 0.38, 0.2), z)
        c.set_line_width(max(0.3, 0.9*p)); c.set_source_rgb(*sc)
        x0, x1 = gx(x - 0.2, z), gx(x + 0.2, z)
        top = yb - hh - 14*p
        for k in range(7):
            xx = lerp(x0, x1, k/6); c.move_to(xx, yb); c.line_to(xx, top)
        yy = yb
        while yy > top:
            c.move_to(x0, yy); c.line_to(x1, yy); yy -= 16*p
        c.stroke()
        ang = -0.5 + 0.15*math.sin(tm*1.2)
        bx, by = x1, top
        c.set_line_width(max(0.4, 1.6*p)); c.move_to(bx, by + 10*p); c.line_to(bx + math.cos(ang)*60*p, by + math.sin(ang)*60*p); c.stroke()
        c.new_path(); c.arc(bx, by + 4*p, 9*p, 0, 2*math.pi); c.set_line_width(max(0.3, 1*p)); c.stroke()
        hx, hy = bx + math.cos(ang)*60*p, by + math.sin(ang)*60*p
        c.set_line_width(max(0.2, 0.5*p)); c.move_to(hx, hy); c.line_to(hx, hy + 28*p); c.stroke()
        c.rectangle(hx - 5*p, hy + 28*p, 10*p, 7*p); fillc(c, st)
        dust(c, x, z, 0.5 + 0.1*math.sin(tm*3), 0.3)

def bridge(c, tm, Y):
    a0, a1 = Yof(T("каменный") - 0.3), Yof(T("мост,") + 0.35)
    u = cl((Y - a0)/(a1 - a0))
    if u <= 0: return
    x, w = 0.6, 0.13
    zn, zf = 0.17, 0.315
    xe = x - w/2
    steel = ss((Y - 1885)/10); fut = ss((Y - 2058)/8)
    zcut = lerp(zn, zf, eo(u))
    def P(xx, z, h): return (gx(xx, z), gy(z) - h*pz(z))
    deck = 30
    # deck top
    poly(c, [P(xe, zn, deck), P(x + w/2, zn, deck), P(x + w/2, zcut, deck), P(xe, zcut, deck)])
    fillc(c, C(lerp3((0.7, 0.66, 0.58), (0.35, 0.35, 0.38), (0.85, 0.9, 0.95), steel, fut), 0.25))
    # side face with arches
    n = 4
    stc = C(lerp3((0.76, 0.7, 0.6), (0.48, 0.3, 0.25), (0.92, 0.95, 1.0), steel, fut), 0.25)
    poly(c, [P(xe, zn, -2), P(xe, zn, deck), P(xe, zcut, deck), P(xe, zcut, -2)]); fillc(c, stc)
    for i in range(n):
        za, zb = lerp(zn + 0.02, zf - 0.005, i/n) + 0.006, lerp(zn + 0.02, zf - 0.005, (i + 1)/n) - 0.006
        if za > zcut: break
        zb = min(zb, zcut)
        c.new_path()
        pts = [P(xe, za, -2)]
        for k in range(9):
            zz = lerp(za, zb, k/8); hh = 20*math.sin(math.pi*k/8)
            pts.append(P(xe, zz, hh))
        pts.append(P(xe, zb, -2))
        poly(c, pts); fillc(c, C(tuple(v*0.45 for v in ST['hor']), 0.25))
    c.set_line_width(1.0); c.set_source_rgb(*C((0.95, 0.92, 0.85), 0.25))
    c.move_to(*P(xe, zn, deck)); c.line_to(*P(xe, zcut, deck)); c.stroke()
    c.set_line_width(0.6); c.move_to(*P(xe, zn, deck + 6)); c.line_to(*P(xe, zcut, deck + 6)); c.stroke()
    for i in range(9):
        zz = lerp(zn, zf, i/8)
        if zz > zcut: break
        c.move_to(*P(xe, zz, deck)); c.line_to(*P(xe, zz, deck + 6))
    c.stroke()
    if steel > 0.02 and fut < 0.98:   # truss
        c.set_line_width(1.0); c.set_source_rgba(*C((0.3, 0.3, 0.34), 0.25), steel*(1 - fut))
        for i in range(10):
            z0, z1 = lerp(zn, zcut, i/10), lerp(zn, zcut, (i + 1)/10)
            c.move_to(*P(xe, z0, deck)); c.line_to(*P(xe, z1, deck + 30)); c.line_to(*P(xe, z1, deck))
        c.move_to(*P(xe, zn, deck + 30)); c.line_to(*P(xe, zcut, deck + 30))
        c.stroke()
    if fut > 0.02:   # glowing arch
        c.new_path()
        for k in range(25):
            zz = lerp(zn, zcut, k/24); hh = deck + 70*math.sin(math.pi*k/24)
            (c.move_to if k == 0 else c.line_to)(*P(xe, zz, hh))
        c.set_line_width(2.2); c.set_source_rgba(*E((0.95, 0.98, 1), 0.25), fut); c.stroke()
        c.new_path()
        for k in range(25):
            zz = lerp(zn, zcut, k/24); (c.move_to if k == 0 else c.line_to)(*P(xe, zz, deck))
        c.set_line_width(1.2); c.set_source_rgba(*E(CYAN, 0.25), fut*0.9); c.stroke()
    if u < 1: dust(c, x, zcut, 0.5, 0.15)

def lerp3(a, b, cc, s, f):
    return tuple(lerp(lerp(x, y, s), zz, f) for x, y, zz in zip(a, b, cc))

# ------------------------------------------------------------------ ships
SHIPS = [(5.0, 0.255, 1, 0.09, 0.0), (9.0, 0.225, -1, 0.11, 2.0), (16.0, 0.25, 1, 0.12, 1.0), (24.0, 0.245, -1, 0.42, 0.0),
         (25.6, 0.215, 1, 0.3, 2.0), (29.0, 0.26, -1, 0.3, 0.5), (33.0, 0.235, 1, 0.5, 0.0), (37.0, 0.25, -1, 0.3, 1.5),
         (42.0, 0.225, 1, 0.45, 0.2), (47.0, 0.255, -1, 0.3, 0.0), (51.0, 0.23, 1, 0.6, 0.5), (55.5, 0.25, -1, 0.5, 0.0), (60.0, 0.22, 1, 0.45, 1.0)]
def ships(c, tm, Y):
    out = []
    for (t0, z, dr, sp, off) in SHIPS:
        x = (-3.2 if dr > 0 else 3.2) + dr*sp*(tm - t0) + dr*off*0.3
        if tm < t0 - 6 or abs(x) > 3.4: continue
        out.append((z, lambda c, x=x, z=z, dr=dr, t0=t0: ship(c, x, z, dr, tm, Y, t0)))
    return out

def ship(c, x, z, dr, tm, Y, seed):
    p = pz(z); cx, yw = gx(x, z), gy(z) - 2*p
    bob = math.sin(tm*2 + seed)*1.2*p
    yw += bob
    c.save(); c.translate(cx, yw); c.scale(dr*p, p)
    if Y < 1320:      # rowboat / fishing boat with small sail
        hull = [(-28, -6), (28, -6), (20, 4), (-22, 4)]
        poly(c, hull); fillc(c, C((0.45, 0.3, 0.18), z))
        c.set_line_width(1.5); c.set_source_rgb(*C((0.35, 0.25, 0.15), z)); c.move_to(0, -6); c.line_to(0, -40); c.stroke()
        poly(c, [(1, -38), (1, -10), (20, -10)]); fillc(c, C((0.92, 0.88, 0.78), z))
    elif Y < 1830:    # galleon
        big = 1.0 if Y > 1550 else 0.7
        c.scale(big, big)
        hull = [(-70, -14), (-60, -22), (55, -14), (72, -26), (62, 4), (-56, 6)]
        poly(c, hull); vgrad(c, 0, -26, 6, C((0.5, 0.32, 0.18), z), C((0.3, 0.18, 0.1), z))
        c.rectangle(-60, -10, 115, 3); fillc(c, C((0.85, 0.7, 0.3), z))
        for mx, mh in ([(-30, 80), (10, 100), (45, 70)] if Y > 1550 else [(0, 85)]):
            c.set_line_width(2.2); c.set_source_rgb(*C((0.3, 0.2, 0.12), z)); c.move_to(mx, -14); c.line_to(mx, -14 - mh); c.stroke()
            for k, (sw, sy) in enumerate([(26, 0.32), (22, 0.62)]):
                yy = -14 - mh*sy - 2
                bil = 3 + math.sin(tm*1.5 + mx)*1.5
                c.new_path(); c.move_to(mx - sw, yy - 18); c.curve_to(mx - sw*0.5, yy - 18 + bil*0.3, mx + sw*0.5, yy - 18 + bil*0.3, mx + sw, yy - 18)
                c.line_to(mx + sw*0.9, yy + 4); c.curve_to(mx + sw*0.4, yy + 4 + bil, mx - sw*0.4, yy + 4 + bil, mx - sw*0.9, yy + 4); c.close_path()
                fillc(c, C((0.97, 0.94, 0.86), z))
        c.set_line_width(1.2); c.set_source_rgb(*C((0.3, 0.2, 0.12), z)); c.move_to(72, -26); c.line_to(105, -40); c.stroke()
        c.new_path(); c.move_to(10, -116); c.line_to(10, -128); c.line_to(26 + math.sin(tm*5)*2, -122); c.close_path(); fillc(c, C((0.8, 0.15, 0.12), z))
    elif Y < 1960:    # steamboat
        hull = [(-60, -12), (60, -12), (52, 5), (-55, 5)]
        poly(c, hull); fillc(c, C((0.15, 0.15, 0.17), z))
        c.rectangle(-45, -30, 75, 18); fillc(c, C((0.92, 0.9, 0.85), z))
        c.rectangle(-30, -44, 45, 14); fillc(c, C((0.88, 0.86, 0.8), z))
        c.rectangle(-5, -78, 12, 34); fillc(c, C((0.75, 0.2, 0.15), z))
        c.restore()
        for i in range(6):
            ph = (tm*0.5 + i/6) % 1.0
            puff(c, cx + dr*p*1 - dr*ph*60*p, yw - 80*p - ph*50*p, (6 + 22*ph)*p, C((0.4, 0.4, 0.42), z), 0.5*(1 - ph))
        return
    elif Y < 2060:    # modern ferry / cargo
        hull = [(-80, -10), (80, -16), (70, 5), (-74, 5)]
        poly(c, hull); fillc(c, C((0.18, 0.3, 0.5), z))
        for k in range(5):
            c.rectangle(-60 + k*24, -32, 22, 20); fillc(c, C([(0.85, 0.3, 0.2), (0.2, 0.55, 0.75), (0.9, 0.7, 0.2), (0.35, 0.6, 0.35), (0.85, 0.85, 0.85)][k], z))
        c.rectangle(55, -40, 16, 26); fillc(c, C((0.95, 0.95, 0.95), z))
        if ST['night'] > 0.2: addglow(c, 63, -36, 20, (1, 0.9, 0.6), 0.6*ST['night'])
    else:             # hover ferry
        poly(c, [(-70, -8), (-50, -26), (60, -26), (80, -10), (60, -2), (-60, -2)]); fillc(c, C((0.94, 0.96, 1.0), z))
        c.rectangle(-40, -22, 90, 7); fillc(c, E((0.25, 0.75, 0.95), z))
        c.rectangle(-60, -3, 120, 3); fillc(c, E(CYAN, z))
        addglow(c, 0, 0, 80, CYAN, 0.35)
    c.restore()

# ------------------------------------------------------------------ trains, cars, flyers, people
TRAINS = [(T("паровоз.") - 1.6, 4.6, 1), (44.2, 2.6, -1), (54.6, 1.9, 1), (62.2, 2.4, -1), (1.2, 1.2, 1)]
ZT = 0.075
def rail(c, Y):
    a = ss((Y - Yof(T("паровоз.") - 1.9))/2)
    if a <= 0: return
    p = pz(ZT); y = gy(ZT)
    fut = ss((Y - 2055)/10)
    c.rectangle(-800, y - 2*p, 2200, 9*p); fillc(c, C(lerp3((0.42, 0.36, 0.3), (0.42, 0.36, 0.3), (0.8, 0.84, 0.88), 0, fut), 0.07), a)
    if fut < 1:
        c.set_line_width(max(0.5, 1.2*p)); c.set_source_rgba(*C((0.55, 0.55, 0.58), 0.07), a*(1 - fut))
        for dy in (-1*p, 4*p):
            c.move_to(-800, y + dy); c.line_to(1400, y + dy)
        c.stroke()
    else:
        c.rectangle(-800, y - 1*p, 2200, 2*p); fillc(c, E(CYAN, 0.07), 0.8)

def trains(c, tm, Y):
    for t0, dur, dr in TRAINS:
        if not (t0 <= tm <= t0 + dur + 1.5): continue
        u = (tm - t0)/dur
        x = lerp(-2.0, 2.6, u) if dr > 0 else lerp(2.0, -2.6, u)
        draw_train(c, x, dr, tm, Y, t0)

def draw_train(c, x, dr, tm, Y, t0):
    z = ZT; p = pz(z); y = gy(z)
    cx = gx(x, z)
    if Y < 1960:   # steam
        cars = 5; cl_ = 70
        c.save(); c.translate(cx, y); c.scale(dr*p, p)
        for k in range(1, cars):
            xx = -k*(cl_ + 4)
            c.rectangle(xx - cl_/2, -34, cl_, 28); fillc(c, C([(0.55, 0.18, 0.15), (0.2, 0.35, 0.25)][k % 2], z))
            for wdw in range(4):
                c.rectangle(xx - cl_/2 + 6 + wdw*16, -28, 10, 9); fillc(c, E((1, 0.8, 0.5), z) if ST['night'] > 0.3 else C((0.85, 0.85, 0.75), z))
            for wx in (-22, 22):
                c.new_path(); c.arc(xx + wx, -5, 6, 0, 2*math.pi); fillc(c, C((0.12, 0.12, 0.12), z))
        c.rectangle(-40, -36, 62, 30); fillc(c, C((0.12, 0.12, 0.14), z))
        c.rectangle(-40, -56, 24, 22); fillc(c, C((0.15, 0.15, 0.17), z))
        c.rectangle(10, -58, 9, 24); fillc(c, C((0.1, 0.1, 0.1), z))
        poly(c, [(22, -6), (40, -6), (22, -20)]); fillc(c, C((0.6, 0.15, 0.12), z))
        for wx, r in ((-28, 9), (-6, 9), (14, 7)):
            c.new_path(); c.arc(wx, -6, r, 0, 2*math.pi); fillc(c, C((0.7, 0.15, 0.12), z))
            c.new_path(); c.arc(wx, -6, r*0.4, 0, 2*math.pi); fillc(c, C((0.15, 0.15, 0.15), z))
        addglow(c, 38, -26, 30, (1, 0.9, 0.6), 0.5)
        c.restore()
        for i in range(14):
            ph = (tm*1.6 + i/14) % 1.0
            age = ph*1.3
            sx = gx(x - dr*age*0.55, z) + dr*14*p
            puff(c, sx, y - 60*p - age*60*p, (8 + 30*age)*p, C((0.92, 0.9, 0.88), z), 0.55*(1 - ph))
    elif Y < 2060:   # electric high-speed
        c.save(); c.translate(cx, y); c.scale(dr*p, p)
        for k in range(6):
            xx = -k*86
            if k == 0:
                c.new_path(); c.move_to(-42, -6); c.line_to(-42, -34); c.line_to(10, -34); c.curve_to(36, -32, 46, -14, 48, -6); c.close_path()
            else:
                c.rectangle(xx - 42, -34, 84, 28)
            fillc(c, C((0.95, 0.95, 0.97), z))
            c.rectangle(xx - 42, -18, 84 if k else 88, 4); fillc(c, C((0.15, 0.35, 0.8), z))
            c.rectangle(xx - 36, -30, 66, 8); fillc(c, E((1, 0.95, 0.8), z) if ST['night'] > 0.3 else C((0.2, 0.25, 0.32), z))
        c.restore()
    else:   # maglev
        c.save(); c.translate(cx, y); c.scale(dr*p, p)
        for k in range(5):
            xx = -k*92
            c.new_path()
            if k == 0: c.move_to(-45, -8); c.line_to(-45, -32); c.line_to(0, -32); c.curve_to(40, -30, 56, -14, 58, -8); c.close_path()
            else: c.rectangle(xx - 45, -32, 90, 24)
            fillc(c, C((0.97, 0.98, 1.0), z))
            c.rectangle(xx - 40, -27, 78, 7); fillc(c, E((0.3, 0.8, 1.0), z))
        c.rectangle(-420, -6, 480, 2.5); fillc(c, E(CYAN, z))
        c.restore()
        addglow(c, cx, y - 6*p, 120*p, CYAN, 0.35)

ZRD = 0.118
CARS = [(float(RNG.uniform(0, 1)), float(RNG.uniform(0.18, 0.32)), 1 if i % 2 else -1, int(RNG.integers(5)), float(RNG.random())) for i in range(46)]
def road_cars(c, tm, Y):
    a = ss((Y - 1905)/15)
    if a <= 0: return
    p = pz(ZRD); y = gy(ZRD)
    fut = ss((Y - 2060)/10)
    c.rectangle(-800, y - 10*p, 2200, 16*p); fillc(c, C(lerp3((0.35, 0.34, 0.33), (0.3, 0.3, 0.32), (0.75, 0.8, 0.84), a, fut), 0.1), a)
    c.set_line_width(max(0.4, 1*p)); c.set_dash([10*p, 10*p]); c.set_source_rgba(*C((0.95, 0.9, 0.7), 0.1), a)
    c.move_to(-800, y - 2*p); c.line_to(1400, y - 2*p); c.stroke(); c.set_dash([])
    dens = 0.12 + 0.88*ss((Y - 1990)/15) + 0.0
    burst = ss((TM - T("миллионы") + 0.2)/0.5)
    n = int(len(CARS)*min(1, dens*(0.5 + 0.5*burst) if Y > 1985 else 0.25))
    nt = ST['night']
    for i in range(n):
        ph, sp, dr, col, r = CARS[i]
        lane = 3*p if dr > 0 else -6*p
        xw = ((ph + sp*tm*0.35*dr) % 1.0)*9 - 4.5
        cx = gx(xw, ZRD); cy = y + lane
        cc = [(0.85, 0.2, 0.18), (0.2, 0.4, 0.8), (0.95, 0.95, 0.95), (0.15, 0.15, 0.17), (0.95, 0.75, 0.2)][col]
        c.save(); c.translate(cx, cy); c.scale(dr*p, p)
        if fut < 0.5:
            c.new_path(); c.move_to(-16, 0); c.line_to(-16, -8); c.line_to(-9, -9); c.line_to(-5, -15); c.line_to(7, -15); c.line_to(11, -9); c.line_to(16, -8); c.line_to(16, 0); c.close_path()
            fillc(c, C(cc, 0.1)); c.rectangle(-4, -13, 10, 4); fillc(c, C((0.6, 0.75, 0.85), 0.1))
            for wx in (-10, 10):
                c.new_path(); c.arc(wx, 0, 3.5, 0, 2*math.pi); fillc(c, C((0.1, 0.1, 0.1), 0.1))
        else:
            c.new_path(); c.save(); c.scale(1, 0.45); c.arc(0, -16, 17, 0, 2*math.pi); c.restore(); fillc(c, C((0.95, 0.97, 1), 0.1))
            c.rectangle(-12, -3, 24, 1.5); fillc(c, E(CYAN if col % 2 else PINK, 0.1))
        c.restore()
        if nt > 0.15:
            hx = cx + dr*16*p
            addglow(c, hx, cy - 5*p, 16*p, (1, 0.95, 0.75), 0.7*nt)
            addglow(c, cx - dr*16*p, cy - 5*p, 8*p, (1, 0.15, 0.1), 0.7*nt)

FLY = [(float(RNG.uniform(0.305, 0.62)), float(RNG.uniform(120, 560)), float(RNG.uniform(0.15, 0.4)), 1 if RNG.random() < 0.5 else -1, float(RNG.random()), int(RNG.integers(3))) for i in range(70)]
def flyers(Y, tm):
    a = ss((TM - T("машины") + 0.6)/0.8) if Y > 2090 else ss((Y - 2078)/14)*0.5
    out = []
    if a <= 0: return out
    n = int(len(FLY)*a)
    for i in range(n):
        z, hgt, sp, dr, ph, col = FLY[i]
        xw = ((ph + dr*sp*tm*0.25) % 1.0)*8 - 4
        out.append((z - 0.001, lambda c, z=z, hgt=hgt, dr=dr, xw=xw, col=col, sp=sp: flyer(c, xw, z, hgt, dr, col, sp)))
    return out
def flyer(c, xw, z, hgt, dr, col, sp):
    p = pz(z); cx = gx(xw, z); cy = gy(z) - hgt*p
    cc = [CYAN, PINK, (1, 0.95, 0.8)][col]
    tl = (70 + 220*sp)*p
    g = cairo.LinearGradient(cx - dr*tl, cy, cx, cy); g.add_color_stop_rgba(0, *cc, 0); g.add_color_stop_rgba(1, *cc, 0.75)
    c.set_source(g); c.rectangle(min(cx, cx - dr*tl), cy - 0.9*p, tl, 1.8*p); c.fill()
    c.new_path(); c.save(); c.translate(cx, cy); c.scale(1, 0.4); c.arc(0, 0, 11*p, 0, 2*math.pi); c.restore(); fillc(c, C((0.96, 0.97, 1), z))
    c.rectangle(cx - 8*p, cy + 1.5*p, 16*p, 1.4*p); fillc(c, E(cc, z))
    addglow(c, cx, cy, 18*p + 1, cc, 0.75)

BIRDS = [(float(RNG.uniform(-200, 600)), float(RNG.uniform(200, 420)), float(RNG.uniform(0.6, 1.2))) for _ in range(9)]
def birds(c, tm, Y):
    a = 1 - ss((Y - 1600)/200)
    if a <= 0: return
    c.set_line_width(1.1); c.set_source_rgba(0.15, 0.12, 0.12, 0.7*a)
    for x0, y0, s in BIRDS:
        x = (x0 + tm*28*s) % 900 - 150; y = y0 + math.sin(tm*0.8 + x0)*12
        f = math.sin(tm*9*s + x0)*3*s
        c.move_to(x - 5*s, y - f); c.line_to(x, y); c.line_to(x + 5*s, y - f); c.stroke()

def clouds_band(c, tm, Y):
    a = ss((Y - 2045)/30)
    if a <= 0: return
    for i in range(28):
        z = 0.38 + 0.5*hsh(i, 21); p = pz(z)
        xw = ((hsh(i, 22)*8 + tm*0.03) % 8) - 4
        cx = gx(xw, z); cy = gy(z) - (560 + 120*hsh(i, 23))*p
        for k in range(5):
            puff(c, cx + (k - 2)*26*p, cy + math.sin(k*1.7 + i)*6*p, (30 + 18*hsh(i, k))*p, C((1, 1, 1), z), 0.55*a)

GRASS = [(float(RNG.uniform(-2.6, 2.6)), float(RNG.uniform(0.02, 0.185)), i) for i in range(260)]
WALK = [(float(RNG.uniform(-3, 3)), float(RNG.uniform(0.15, 0.178)), 1 if i % 2 else -1, float(RNG.uniform(0.04, 0.09)), i) for i in range(22)]
def near_bank(c, tm, Y):
    paved = ss((Y - 1880)/40)*(1 - ss((Y - 2050)/20))
    ga = 1 - paved
    for x, z, i in GRASS:
        p = pz(z); cx, cy = gx(x, z), gy(z); hh = (5 + 5*hsh(i, 1))*p
        col = C((0.3, 0.5, 0.2) if i % 3 else (0.48, 0.62, 0.26), z)
        c.set_line_width(max(0.4, 0.9*p)); c.set_source_rgba(*col, ga)
        for k in range(3):
            c.move_to(cx + (k - 1)*2*p, cy); c.line_to(cx + (k - 1)*3.5*p + math.sin(tm*1.5 + i)*0.8*p, cy - hh)
        c.stroke()
        if i % 9 == 0 and Y < 1700:
            c.new_path(); c.arc(cx + 2*p, cy - hh, 1.4*p, 0, 2*math.pi); fillc(c, C([(1, 0.9, 0.3), (0.95, 0.4, 0.5), (1, 1, 1)][i % 3], z), ga)
    # path / promenade
    z0, z1 = 0.157, 0.176
    st = ss((Y - 1650)/40); fut = ss((Y - 2050)/15)
    col = lerp3((0.62, 0.5, 0.34), (0.74, 0.72, 0.68), (0.9, 0.93, 0.96), st, fut)
    poly(c, [(-800, gy(z1)), (1400, gy(z1)), (1400, gy(z0)), (-800, gy(z0))]); fillc(c, C(col, 0.16))
    if fut > 0:
        c.rectangle(-800, gy(z0) - 0.6, 2200, 1.2); fillc(c, E(CYAN, 0.16), 0.7*fut)
    # lamps
    la = ss((Y - 1720)/30)
    if la > 0:
        z = 0.18; p = pz(z)
        for k in range(-12, 13):
            xw = k*0.45 + 0.1; cx, cy = gx(xw, z), gy(z)
            hh = (34 if Y < 2050 else 42)*p
            c.set_line_width(max(0.5, 1.3*p)); c.set_source_rgba(*C((0.15, 0.15, 0.17) if Y < 2050 else (0.92, 0.95, 1), z), la)
            c.move_to(cx, cy); c.line_to(cx, cy - hh); c.stroke()
            lc = (1, 0.75, 0.4) if Y < 1900 else ((1, 0.9, 0.7) if Y < 2050 else CYAN)
            c.new_path(); c.arc(cx, cy - hh, 2.2*p, 0, 2*math.pi); fillc(c, E(lc, z) if ST['night'] > 0.25 else C((0.95, 0.92, 0.8), z), la)
            addglow(c, cx, cy - hh, 26*p, lc, 0.55*ST['night']*la)
    # walkers
    n = int(lerp(2, len(WALK), ss((Y - 1150)/700)))
    for x0, z, dr, sp, i in WALK[:n]:
        p = pz(z); xw = ((x0 + dr*sp*tm + 3) % 6) - 3
        cx, cy = gx(xw, z), gy(z); hh = 17*p
        ph = tm*7*sp*10 + i
        era = 0 if Y < 1500 else (1 if Y < 1880 else (2 if Y < 2050 else 3))
        cols = [[(0.5, 0.36, 0.22), (0.4, 0.42, 0.3), (0.6, 0.5, 0.35)], [(0.55, 0.15, 0.15), (0.2, 0.25, 0.45), (0.3, 0.3, 0.3)],
                [(0.85, 0.25, 0.2), (0.2, 0.45, 0.85), (0.95, 0.75, 0.2), (0.2, 0.2, 0.22)], [(0.95, 0.97, 1), (0.6, 0.9, 1), (1, 0.6, 0.85)]][era]
        cc = C(cols[i % len(cols)], z)
        c.set_line_width(max(0.5, 1.6*p)); c.set_source_rgb(*C((0.2, 0.18, 0.18), z)); c.set_line_cap(cairo.LINE_CAP_ROUND)
        for s_ in (1, -1):
            c.move_to(cx, cy - hh*0.45); c.line_to(cx + s_*math.sin(ph)*3.5*p, cy); c.stroke()
        c.set_line_width(max(0.8, 4*p)); c.set_source_rgb(*cc); c.move_to(cx, cy - hh*0.45); c.line_to(cx, cy - hh*0.82); c.stroke()
        c.set_line_cap(cairo.LINE_CAP_BUTT)
        c.new_path(); c.arc(cx, cy - hh*0.93, 2.3*p, 0, 2*math.pi); fillc(c, C((0.9, 0.72, 0.58), z))

def villager(c, tm):
    a = ss((tm - 4.75)/0.25)*(1 - ss((tm - 13.75)/0.4))
    if a <= 0.01: return
    z = 0.1; p = pz(z); x0 = gx(-0.56, z); y0 = gy(z)
    # campfire
    fx = gx(-0.36, z + 0.012); fy = gy(z + 0.012)
    nt = max(ST['night'], 0.35)
    c.push_group()
    addglow(c, fx, fy - 10*p, 120*p, (1, 0.55, 0.2), 0.35*nt)
    for k in range(3):
        c.set_line_width(4*p); c.set_source_rgb(*C((0.35, 0.22, 0.12), z)); c.move_to(fx - 14*p, fy - (k - 1)*2*p); c.line_to(fx + 14*p, fy + (k - 1)*3*p); c.stroke()
    for k in range(5):
        fl = 1 + 0.25*math.sin(tm*11 + k*2.1); hx = (k - 2)*5*p
        c.new_path(); c.move_to(fx + hx - 6*p, fy - 2*p); c.curve_to(fx + hx - 6*p, fy - 14*p*fl, fx + hx + math.sin(tm*7 + k)*3*p, fy - 22*p*fl, fx + hx, fy - 30*p*fl)
        c.curve_to(fx + hx + 2*p, fy - 18*p*fl, fx + hx + 6*p, fy - 12*p, fx + hx + 6*p, fy - 2*p); c.close_path()
        fillc(c, [(1, 0.45, 0.1), (1, 0.7, 0.2), (1, 0.85, 0.4)][k % 3], 0.9)
    for i in range(6):
        ph = (tm*0.8 + i/6) % 1.0
        c.new_path(); c.arc(fx + math.sin(i*3 + tm)*10*p, fy - 30*p - ph*70*p, 1.2*p*(1 - ph) + 0.3, 0, 2*math.pi); fillc(c, (1, 0.7, 0.3), 1 - ph)
    lk = dict(skin=(0.9, 0.7, 0.54), shirt=(0.55, 0.38, 0.22), pants=(0.32, 0.26, 0.2), hair=(0.3, 0.18, 0.1), style=1, cap=False, scale=1.0)
    P = dict(G.H_DEF); br = math.sin(tm*1.8)
    P.update(pel=(0.0, -48.0 + br*0.5), spine=0.03, head=-0.08 + 0.03*math.sin(tm*0.7), hF=(10.0, -44.0 + br*0.4), hB=(-7.0, -42.0), fF=(6.0, 0.0), fB=(-6.0, 0.0), mouth=0.0)
    G.draw_human(c, x0, y0, 92*p, 1, P, tm, lk, light=(0.9, -0.4), rim=(1.0, 0.65, 0.3))
    c.pop_group_to_source(); c.paint_with_alpha(a)

# ================================================================== camera
CAM = [(0, 288, 480, 1.0), (2.9, 288, 450, 0.86), (3.3, 288, 450, 0.86), (4.6, 240, 790, 1.55), (4.8, 230, 800, 1.6), (13.6, 250, 770, 1.42),
       (15.3, 290, 575, 1.42), (18.4, 345, 552, 1.45), (20.6, 230, 568, 1.48), (23.3, 262, 580, 1.36), (25.8, 290, 610, 1.26),
       (28.8, 360, 630, 1.3), (31.6, 288, 600, 1.1), (35.4, 288, 610, 1.0), (37.6, 250, 720, 1.06), (41.5, 288, 590, 0.95),
       (44.8, 288, 560, 0.9), (48.6, 288, 560, 0.88), (51.9, 288, 470, 0.78), (55.0, 288, 430, 0.76), (57.4, 288, 520, 0.82),
       (59.4, 288, 668, 3.0), (61.0, 288, 670, 2.85), (63.4, 288, 480, 0.8), (66.5, 288, 470, 0.77)]
def cam(t):
    for a, b in zip(CAM, CAM[1:]):
        if t <= b[0]:
            u = ss((t - a[0])/(b[0] - a[0]))
            # zoom interpolated in log space for natural motion
            z = math.exp(lerp(math.log(a[3]), math.log(b[3]), u))
            return lerp(a[1], b[1], u), lerp(a[2], b[2], u), z
    return CAM[-1][1:]
CAMZ = 1.0
TM = 0.0

# ================================================================== sky (screen space)
STARS = [(float(RNG.uniform(0, W)), float(RNG.uniform(0, 700)), float(RNG.uniform(0.4, 1.3))) for _ in range(140)]
CLOUDS = [(float(RNG.uniform(-100, 700)), float(RNG.uniform(60, 420)), float(RNG.uniform(0.6, 1.4))) for _ in range(9)]
def sky(c, tm, hy):
    g = cairo.LinearGradient(0, hy - 900, 0, hy)
    g.add_color_stop_rgb(0, *ST['top']); g.add_color_stop_rgb(0.7, *[lerp(a, b, 0.5) for a, b in zip(ST['top'], ST['hor'])]); g.add_color_stop_rgb(1, *ST['hor'])
    c.rectangle(0, 0, W, H); c.set_source(g); c.fill()
    nt = ST['night']
    if nt > 0.05:
        for x, y, s in STARS:
            if y < hy - 20:
                c.new_path(); c.arc(x, y, s*0.8, 0, 2*math.pi); fillc(c, (1, 1, 1), nt*(0.5 + 0.5*math.sin(tm*2 + x)))
        mx, my = W*0.78, hy - 520
        addglow(c, mx, my, 90, (0.8, 0.85, 1), 0.35*nt)
        c.new_path(); c.arc(mx, my, 20, 0, 2*math.pi); fillc(c, (0.95, 0.95, 0.88), nt)
        c.new_path(); c.arc(mx + 8, my - 4, 18, 0, 2*math.pi); fillc(c, ST['top'], nt*0.0)
    # sun
    sa = ST['sa']
    if sa > -0.15:
        sx = lerp(-40, W + 40, ST['sx']); sy = hy - 40 - sa*520
        a = cl((sa + 0.15)/0.25)
        addglow(c, sx, sy, 260, ST['sun'], 0.55*a)
        addglow(c, sx, sy, 70, (1, 1, 0.95), 0.6*a)
        c.new_path(); c.arc(sx, sy, 24, 0, 2*math.pi); fillc(c, tuple(min(1, v*1.05 + 0.1) for v in ST['sun']), a)
    # clouds
    for x0, y0, s in CLOUDS:
        x = (x0 + tm*6*s) % 900 - 160; y = hy - 520 + y0*0.9
        col = tuple(lerp(a, b, 0.5) for a, b in zip((1, 1, 1), ST['hor']))
        col = tuple(v*lerp(1, 0.35, nt) for v in col)
        for k in range(4):
            puff(c, x + k*24*s, y + math.sin(k*2 + x0)*6, (26 + 10*(k % 2))*s, col, 0.5)

# ================================================================== HUD
ERAS = [(1250, "ДЕРЕВНЯ"), (1520, "СРЕДНЕВЕКОВЬЕ"), (1800, "ЭПОХА ТОРГОВЛИ"), (1950, "ИНДУСТРИЯ"), (2045, "МЕГАПОЛИС"), (9999, "БУДУЩЕЕ")]
def era_name(Y):
    for y, n in ERAS:
        if Y < y: return n
def hud(c, tm, Y):
    a = ss((tm - 0.05)/0.3)*(1 - ss((tm - 61.3)/0.5))
    if a <= 0: return
    ys = 96
    yi = int(round(Y))
    ff = ST['ff']
    c.save()
    c.push_group()
    c.rectangle(W/2 - 132, ys - 52, 264, 128); c.set_source_rgba(0, 0, 0, 0.0); c.fill()
    text(c, f"{yi}", W/2, ys, 66, YEL, 1.0, stroke=0.16, sc=1.0 + 0.04*ff*math.sin(tm*40))
    text(c, "ГОД", W/2 + 118, ys + 12, 17, (1, 1, 1), 0.9)
    en = era_name(Y)
    text(c, en, W/2, ys + 52, 21, (1, 1, 1), 1.0, stroke=0.25)
    # timeline bar
    x0, x1, by = 118, 458, ys + 80
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.set_line_width(7); c.set_source_rgba(0, 0, 0, 0.55); c.move_to(x0, by); c.line_to(x1, by); c.stroke()
    u = cl((Y - 1100)/1000)
    g = cairo.LinearGradient(x0, 0, x1, 0); g.add_color_stop_rgb(0, 1, 0.72, 0.2); g.add_color_stop_rgb(0.6, 1, 0.45, 0.2); g.add_color_stop_rgb(1, 0.3, 0.9, 1)
    c.set_line_width(4.5); c.set_source(g); c.move_to(x0, by); c.line_to(lerp(x0, x1, u) + 0.01, by); c.stroke()
    addglow(c, lerp(x0, x1, u), by, 16, (1, 0.9, 0.6), 0.8)
    c.new_path(); c.arc(lerp(x0, x1, u), by, 5.5, 0, 2*math.pi); c.set_source_rgb(1, 1, 1); c.fill()
    c.select_font_face("Russo One"); c.set_font_size(12); c.set_source_rgba(1, 1, 1, 0.85)
    c.move_to(x0 - 4, by + 20); c.show_text("1100"); c.move_to(x1 - 26, by + 20); c.show_text("2100")
    if ff > 0.05:   # fast-forward chevrons
        fx = W/2 - 160; fy = ys - 4; rew = tm < 4.7 and tm > 3.3
        for k in range(2):
            o = k*14 - 8
            pts = [(fx + o, fy - 11), (fx + o + 13, fy), (fx + o, fy + 11)] if not rew else [(fx + o + 13, fy - 11), (fx + o, fy), (fx + o + 13, fy + 11)]
            poly(c, pts); c.set_source_rgba(1, 1, 1, ff*(0.6 + 0.4*math.sin(tm*14))); c.fill()
    c.pop_group_to_source(); c.paint_with_alpha(a)
    c.restore()

def hook(c, tm):
    if tm > 4.9: return
    out = 1 - ss((tm - 4.2)/0.5)
    p1 = eback((tm - T("Тысяча"))/0.35, 2.2); p2 = eback((tm - T("за"))/0.35, 2.2); p3 = eback((tm - T("Смотри"))/0.3, 2.2)
    if tm < 3.25:
        text(c, "1000 ЛЕТ", W/2, 300, 82, YEL, cl(p1)*out, stroke=0.14, sc=cl(p1, 0, 1.3), gl=(1, 0.7, 0.2))
        text(c, "ЗА 1 МИНУТУ", W/2, 375, 46, (1, 1, 1), cl(p2)*out, stroke=0.2, sc=cl(p2, 0, 1.3))
    else:
        text(c, "СМОТРИ", W/2, 320, 64, CYAN, cl(p3)*out, stroke=0.16, sc=cl(p3, 0, 1.3))
        text(c, "ВНИМАТЕЛЬНО", W/2, 390, 46, (1, 1, 1), cl(p3)*out, stroke=0.2)
    if 3.3 < tm < 4.7:     # rewind scanlines
        k = math.sin(math.pi*(tm - 3.3)/1.4)
        for i in range(10):
            y = (i*113 + tm*900) % H
            c.rectangle(0, y, W, 2 + 6*hsh(i, int(tm*30))); c.set_source_rgba(1, 1, 1, 0.12*k); c.fill()
        c.rectangle(0, 0, W, H); c.set_source_rgba(0.2, 0.3, 0.6, 0.12*k); c.fill()

def ending(c, tm):
    a = ss((tm - (T("Как") - 0.1))/0.35)
    if a <= 0: return
    p = eback((tm - T("Как") + 0.1)/0.45, 2.0)
    text(c, "А ЧЕРЕЗ", W/2, 290, 50, (1, 1, 1), a, stroke=0.2, sc=cl(p, 0, 1.3))
    p2 = eback((tm - T("тысячу"))/0.4, 2.2)
    text(c, "1000 ЛЕТ?", W/2, 370, 78, YEL, cl(p2)*a, stroke=0.14, sc=cl(p2, 0, 1.3), gl=(1, 0.7, 0.2))

def hut_pin(c, tm):
    a = ss((tm - 58.2)/0.5)*(1 - ss((tm - 61.4)/0.4))
    if a <= 0: return
    L = KEEP; p = pz(L['z']); cx, cy = gx(L['x'], L['z']), gy(L['z']) - 50*p
    s_ = eback((tm - 58.2)/0.45, 2.0)
    c.save(); c.translate(cx, cy - 12*p); c.scale(s_*p, s_*p)
    c.set_line_width(1.5); c.set_source_rgba(1, 1, 1, 0.9*a); c.move_to(0, 18); c.line_to(0, 0); c.stroke()
    c.select_font_face("Russo One"); c.set_font_size(15); e = c.text_extents("1100 г.")
    c.rectangle(-e.x_advance/2 - 8, -24, e.x_advance + 16, 24); c.set_source_rgba(0.05, 0.05, 0.12, 0.8*a); c.fill()
    c.set_line_width(1.6); c.set_source_rgba(1, 0.75, 0.25, a); c.rectangle(-e.x_advance/2 - 8, -24, e.x_advance + 16, 24); c.stroke()
    c.move_to(-e.x_advance/2, -6.5); c.set_source_rgba(1, 0.8, 0.3, a); c.show_text("1100 г.")
    c.restore()
    addglow(c, cx, gy(L['z']) - 8*p, 40*p, (1, 0.8, 0.45), 0.35*a)

def ghosts(c, tm, Y):
    a = ss((tm - (T("выросло") - 0.3))/0.5)*(1 - ss((tm - 61.4)/0.5))
    if a <= 0: return
    c.push_group()
    old = ST['tint']; ST['tint'] = (1.15, 0.95, 0.7)
    for L in sorted(VILLAGE, key=lambda L: -L['z']):
        if L is KEEP: continue
        k_hut(c, L, L['x'], L['z'], tm, 1100)
    ST['tint'] = old
    c.pop_group_to_source(); c.paint_with_alpha(0.75*a)

# ================================================================== frame
def frame(c, surf, tm):
    global CAMZ, TM, ST
    TM = tm
    Y = Yof(tm)
    ST.clear(); ST.update(sky_state(tm))
    fx, fy, zm = cam(tm)
    # gentle handheld drift
    fx += math.sin(tm*0.37)*2.0; fy += math.sin(tm*0.29 + 1)*1.5
    CAMZ = zm
    hy = (HZ - fy)*zm + H/2
    sky(c, tm, hy)
    c.save(); c.translate(W/2, H/2); c.scale(zm, zm); c.translate(-fx, -fy)
    mountains(c)
    ground(c, Y)
    fields(c, Y)
    D = []
    for L in LOTS:
        if L.get('cath'):
            D.append((L['z'] + 0.02, 0, lambda c, L=L: (draw_lot(c, L, tm, Y), cathedral(c, tm, Y))))
        else:
            D.append((L['z'], abs(L['x']), lambda c, L=L: draw_lot(c, L, tm, Y)))
    for Tr in TREES:
        if Y < Tr['cut'] or (Tr['grow'] and Y > Tr['grow']):
            k = 1 - ss((Y - Tr['cut'] + 12)/12) if Y < Tr['cut'] else ss((Y - Tr['grow'])/8)
            D.append((Tr['z'], abs(Tr['x']), lambda c, Tr=Tr, k=k: scaled(c, gy(Tr['z']), k, lambda: tree(c, Tr['x'], Tr['z'], Tr['h'], (0.26, 0.48, 0.22), Tr['seed']))))
    D.append((0.9, 9, lambda c: hill_castle(c, tm, Y)))
    D.append((0.312, 0, lambda c: wall(c, tm, Y)))
    for z, f in flyers(Y, tm): D.append((z, -1, f))
    D.sort(key=lambda d: (-d[0], -d[1]))
    # the river sits between z=0.19..0.30: draw far side, river, then near side
    for z, _, f in D:
        if z >= ZR1: f(c)
    # sky bridges between neighbouring future towers
    sky_bridges(c, tm, Y)
    clouds_band(c, tm, Y)
    river(c, tm, Y)
    for z, f in sorted(ships(c, tm, Y), key=lambda s: -s[0]): f(c)
    bridge(c, tm, Y)
    near_bank(c, tm, Y)
    for z, _, f in D:
        if z < ZR1: f(c)
    road_cars(c, tm, Y)
    rail(c, Y)
    trains(c, tm, Y)
    villager(c, tm)
    ghosts(c, tm, Y)
    hut_pin(c, tm)
    c.restore()
    birds(c, tm, Y)
    # atmosphere: warm haze during smog, vignette
    sm = ss((Y - 1830)/40)*(1 - ss((Y - 1975)/30))
    if sm > 0:
        g = cairo.LinearGradient(0, 0, 0, H); g.add_color_stop_rgba(0, 0.5, 0.42, 0.32, 0.0); g.add_color_stop_rgba(0.55, 0.55, 0.45, 0.35, 0.22*sm); g.add_color_stop_rgba(1, 0.4, 0.33, 0.25, 0.1*sm)
        c.rectangle(0, 0, W, H); c.set_source(g); c.fill()
    g = cairo.RadialGradient(W/2, H*0.5, H*0.32, W/2, H*0.5, H*0.75)
    g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0, 0, 0, 0.45)
    c.rectangle(0, 0, W, H); c.set_source(g); c.fill()
    # top shade for HUD legibility
    g = cairo.LinearGradient(0, 0, 0, 260); g.add_color_stop_rgba(0, 0, 0, 0, 0.45); g.add_color_stop_rgba(1, 0, 0, 0, 0)
    c.rectangle(0, 0, W, 260); c.set_source(g); c.fill()
    hud(c, tm, Y)
    hook(c, tm)
    if 4.7 < tm < 61.2: R5.caption(c, tm, y0=318)
    ending(c, tm)
    fl = max(math.exp(-max(0, tm - 4.75)/0.12) if tm >= 4.75 else 0, 0)
    if fl > 0.01: c.rectangle(0, 0, W, H); c.set_source_rgba(1, 1, 1, 0.75*fl); c.fill()
    fo = ss((tm - 65.4)/0.6)
    if fo > 0: c.rectangle(0, 0, W, H); c.set_source_rgba(0, 0, 0, fo); c.fill()

def sky_bridges(c, tm, Y):
    if Y < 2060: return
    for z in ROWS:
        row = sorted([L for L in LOTS if L['z'] == z and '_top' in L and stage_at(L, Y)[0] == 'future' and stage_at(L, Y)[2] >= 1], key=lambda L: L['x'])
        for A, B in zip(row, row[1:]):
            if B['x'] - A['x'] > 0.3 or hsh(A['seed'], 77) > 0.45: continue
            p = pz(z); hh = min(A['hf'], B['hf'])*0.55
            xa, xb = gx(A['x'], z), gx(B['x'], z); y = gy(z) - hh*p
            c.rectangle(xa, y - 2.5*p, xb - xa, 5*p); fillc(c, C((0.9, 0.94, 1), z))
            c.rectangle(xa, y - 0.6*p, xb - xa, 1.2*p); fillc(c, E(CYAN, z), 0.8)
    for L in LOTS: L.pop('_top', None)

# ================================================================== render
def render_range(out, f0, f1):
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, PW, PH); c = cairo.Context(surf); c.scale(SCALE, SCALE)
    p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{PW}x{PH}", "-r", str(FPS),
                          "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "15", "-preset", "medium", out], stdin=subprocess.PIPE)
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
