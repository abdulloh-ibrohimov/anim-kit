# Vector rigged characters (Krampus, Reaper) drawn with cairo: IK limbs, gradient shading, rim light, outlines.
import cairo, math
import numpy as np

OL = (0.02, 0.01, 0.05)

def V(a, b): return (a[0] + b[0], a[1] + b[1])
def S(a, k): return (a[0]*k, a[1]*k)
def L2(a, b, t): return (a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t)
def nrm(v):
    l = math.hypot(*v) or 1e-6; return (v[0]/l, v[1]/l)
def rot(v, a): ca, sa = math.cos(a), math.sin(a); return (v[0]*ca - v[1]*sa, v[0]*sa + v[1]*ca)

def ik(base, target, l1, l2, prefer):
    """two-bone IK; prefer(j1, j2)-> chooses joint"""
    dx, dy = target[0] - base[0], target[1] - base[1]
    d = max(1e-3, min(math.hypot(dx, dy), l1 + l2 - 1e-3, ))
    d = max(d, abs(l1 - l2) + 1e-3)
    a = math.atan2(dy, dx)
    off = math.acos(max(-1, min(1, (l1*l1 + d*d - l2*l2)/(2*l1*d))))
    j1 = (base[0] + l1*math.cos(a + off), base[1] + l1*math.sin(a + off))
    j2 = (base[0] + l1*math.cos(a - off), base[1] + l1*math.sin(a - off))
    j = j1 if prefer(j1, j2) else j2
    # end point (clamped reach)
    e = (j[0] + l2*math.cos(math.atan2(target[1] - j[1], target[0] - j[0])), j[1] + l2*math.sin(math.atan2(target[1] - j[1], target[0] - j[0])))
    return j, e

# ------------------------------------------------------------------ path builders
def poly(c, pts):
    c.new_path(); c.move_to(*pts[0])
    for p in pts[1:]: c.line_to(*p)
    c.close_path()

def smooth_poly(c, pts):
    """closed Catmull-Rom spline through pts"""
    n = len(pts); c.new_path()
    c.move_to(*pts[0])
    for i in range(n):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0])/6, p1[1] + (p2[1] - p0[1])/6)
        c2 = (p2[0] - (p3[0] - p1[0])/6, p2[1] - (p3[1] - p1[1])/6)
        c.curve_to(*c1, *c2, *p2)
    c.close_path()

def fur(pts, jag, k=3, seed=0, skip=()):
    """adds outward spikes along edges of closed polygon"""
    cx = sum(p[0] for p in pts)/len(pts); cy = sum(p[1] for p in pts)/len(pts)
    rng = np.random.default_rng(seed); out = []
    n = len(pts)
    for i in range(n):
        a, b = pts[i], pts[(i + 1) % n]; out.append(a)
        if i in skip or math.hypot(b[0] - a[0], b[1] - a[1]) < 2.2: continue
        ex, ey = b[0] - a[0], b[1] - a[1]; l = math.hypot(ex, ey) or 1
        nx, ny = ey/l, -ex/l
        mx, my = (a[0] + b[0])/2 - cx, (a[1] + b[1])/2 - cy
        if nx*mx + ny*my < 0: nx, ny = -nx, -ny
        for j in range(k):
            t0, t1 = j/k, (j + 0.55)/k
            m = L2(a, b, (t0 + t1)/2 + 0.12/k)
            j_ = jag*(0.6 + 0.8*rng.random())
            out.append(L2(a, b, t0 + 0.05/k))
            out.append((m[0] + nx*j_ + ex/l*j_*0.5, m[1] + ny*j_ + ey/l*j_*0.5))
    return out

def capsule_pts(p1, p2, r1, r2, n=8):
    d = nrm((p2[0] - p1[0], p2[1] - p1[1])); a = math.atan2(d[1], d[0])
    pts = []
    for i in range(n + 1):
        t = a - math.pi/2 + math.pi*i/n
        pts.append((p2[0] + r2*math.cos(t), p2[1] + r2*math.sin(t)))
    for i in range(n + 1):
        t = a + math.pi/2 + math.pi*i/n
        pts.append((p1[0] + r1*math.cos(t), p1[1] + r1*math.sin(t)))
    return pts

def bez(p0, p1, p2, p3, n=24):
    out = []
    for i in range(n + 1):
        t = i/n; u = 1 - t
        out.append((u*u*u*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t*t*t*p3[0],
                    u*u*u*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t*t*t*p3[1]))
    return out

def taper_pts(pts, w0, w1):
    L, R = [], []
    n = len(pts)
    for i, p in enumerate(pts):
        a = pts[max(0, i - 1)]; b = pts[min(n - 1, i + 1)]
        d = nrm((b[0] - a[0], b[1] - a[1])); nn = (-d[1], d[0])
        w = (w0 + (w1 - w0)*i/(n - 1))/2
        L.append((p[0] + nn[0]*w, p[1] + nn[1]*w)); R.append((p[0] - nn[0]*w, p[1] - nn[1]*w))
    return L + R[::-1]

# ------------------------------------------------------------------ shading
class Ctx:
    def __init__(self, light, rim, rimw=1.6, ol=0.55):
        self.L = nrm(light); self.rim = rim; self.rimw = rimw; self.olw = ol

def shade(c, X, build, base, dark, rima=0.6, rimw=None, ol=True, rimcol=None):
    L = X.L; rimw = X.rimw if rimw is None else rimw
    c.save()
    build(c)
    x0, y0, x1, y1 = c.fill_extents()
    cx, cy = (x0 + x1)/2, (y0 + y1)/2; e = max(x1 - x0, y1 - y0)/2 + 0.01
    g = cairo.LinearGradient(cx + L[0]*e, cy + L[1]*e, cx - L[0]*e, cy - L[1]*e)
    g.add_color_stop_rgb(0, *base); g.add_color_stop_rgb(1, *dark)
    c.set_source(g); c.fill_preserve(); c.clip()
    if rima > 0:
        c.push_group()
        c.set_source_rgb(*(rimcol or X.rim)); c.paint()
        c.set_operator(cairo.OPERATOR_CLEAR); c.translate(-L[0]*rimw, -L[1]*rimw); build(c); c.fill()
        c.pop_group_to_source(); c.paint_with_alpha(rima)
    c.restore()
    if ol:
        build(c); c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_line_width(X.olw); c.set_source_rgb(*OL); c.stroke()

def lines(c, pts, w, col, a=1.0):
    c.new_path(); c.move_to(*pts[0])
    for p in pts[1:]: c.line_to(*p)
    c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
    c.set_line_width(w); c.set_source_rgba(*col, a); c.stroke()

def glow(c, x, y, r, col, a):
    if a <= 0: return
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, *col, a); g.add_color_stop_rgba(0.3, *col, a*0.4); g.add_color_stop_rgba(1, *col, 0)
    c.save(); c.set_operator(cairo.OPERATOR_ADD); c.set_source(g); c.arc(x, y, r, 0, 2*math.pi); c.fill(); c.restore()

def link_chain(c, pts, size=1.0, col=(0.55, 0.55, 0.62)):
    """chain of links along polyline pts (local units)"""
    # resample
    seg = []
    acc = 0; step = 2.6*size
    out = [pts[0]]
    for a, b in zip(pts, pts[1:]):
        l = math.hypot(b[0] - a[0], b[1] - a[1])
        while acc + l >= step and l > 0:
            t = (step - acc)/l; a = L2(a, b, t); out.append(a); l = math.hypot(b[0] - a[0], b[1] - a[1]); acc = 0
        acc += l
    for i in range(len(out) - 1):
        (x0, y0), (x1, y1) = out[i], out[i + 1]
        ang = math.atan2(y1 - y0, x1 - x0)
        c.save(); c.translate((x0 + x1)/2, (y0 + y1)/2); c.rotate(ang)
        if i % 2 == 0:
            c.scale(1.9*size, 1.15*size); c.arc(0, 0, 1, 0, 2*math.pi); c.restore()
            c.set_line_width(0.95*size); c.set_source_rgb(*OL); c.stroke_preserve()
            c.set_line_width(0.45*size); c.set_source_rgb(*col); c.stroke()
        else:
            c.move_to(-1.8*size, 0); c.line_to(1.8*size, 0); c.restore()
            c.set_line_cap(cairo.LINE_CAP_ROUND)
            c.set_line_width(1.2*size); c.set_source_rgb(*OL); c.stroke_preserve()
            c.set_line_width(0.5*size); c.set_source_rgb(*[min(1, v + 0.15) for v in col]); c.stroke()

# ================================================================== KRAMPUS
FUR = (0.24, 0.17, 0.2); FURD = (0.06, 0.04, 0.08)
FURB = (0.15, 0.11, 0.14); FURBD = (0.04, 0.03, 0.06)
HORN = (0.62, 0.52, 0.4); HORND = (0.16, 0.12, 0.1)
TONG = (0.85, 0.2, 0.28); TONGD = (0.4, 0.05, 0.1)
BASK = (0.58, 0.42, 0.24); BASKD = (0.22, 0.14, 0.08)
CLAW = (0.88, 0.84, 0.74); CLAWD = (0.3, 0.26, 0.22)
HOOF = (0.12, 0.1, 0.12)
BRASS = (0.85, 0.66, 0.3); BRASSD = (0.3, 0.2, 0.08)

KR_DEF = dict(hip=(0.0, -33.0), spine=0.55, head=0.05, jaw=0.25, hF=(19.0, -50.0), hB=(10.0, -44.0),
              fF=(11.0, 0.0), fB=(-12.0, 0.0), clawF=0.0, ears=0.0)

def krampus(c, X, P, tm):
    """draw in local units (ground y=0, facing +x). returns key local points."""
    hip = P["hip"]; a = P["spine"] + 0.025*math.sin(tm*2.6)
    U = (math.sin(a), -math.cos(a)); F = (math.cos(a), math.sin(a))
    br = 1 + 0.025*math.sin(tm*3.1)
    def T(f, u): f, u = f*1.22, u*1.18; return (hip[0] + F[0]*f*br + U[0]*u, hip[1] + F[1]*f*br + U[1]*u)
    pts = {}
    # --- legs (IK, digitigrade)
    def leg(hp, foot, back):
        ank_t = (foot[0] - 4.0, foot[1] - 7.5)
        knee, ank = ik(hp, ank_t, 13, 12, lambda j1, j2: j1[0] > j2[0])
        hoof = (ank[0] + 4.0, ank[1] + 7.5)
        base, dark = (FURB, FURBD) if back else (FUR, FURD)
        shade(c, X, lambda c: poly(c, fur(capsule_pts(hp, knee, 7.8, 5.4), 1.2, 1, seed=3 + back)), base, dark)
        shade(c, X, lambda c: poly(c, fur(capsule_pts(knee, ank, 5.0, 3.0), 0.9, 1, seed=5 + back)), base, dark)
        shade(c, X, lambda c: poly(c, capsule_pts(ank, hoof, 3.0, 2.4)), base, dark)
        def hb(c):
            d = nrm((hoof[0] - ank[0], hoof[1] - ank[1]))
            smooth_poly(c, [(hoof[0] - 2.6, hoof[1] - 1.8), (hoof[0] + 1.5, hoof[1] - 2.2), (hoof[0] + 4.4, foot[1] - 0.4), (hoof[0] + 1, foot[1]), (hoof[0] - 2.8, foot[1] - 0.2)])
        shade(c, X, hb, (0.3, 0.27, 0.3), HOOF, rima=0.6)
        return knee
    # --- arm
    def arm(sh, hand, back, claw):
        el, hd = ik(sh, hand, 15, 15, lambda j1, j2: j1[1] > j2[1])
        base, dark = (FURB, FURBD) if back else (FUR, FURD)
        shade(c, X, lambda c: poly(c, fur(capsule_pts(sh, el, 6.4, 4.8), 1.1, 1, seed=11 + back)), base, dark)
        shade(c, X, lambda c: poly(c, fur(capsule_pts(el, hd, 4.8, 3.4), 1.0, 1, seed=13 + back)), base, dark)
        # shackle
        d = nrm((hd[0] - el[0], hd[1] - el[1])); wr = L2(el, hd, 0.8)
        c.save(); c.translate(*wr); c.rotate(math.atan2(d[1], d[0]))
        shade(c, X, lambda c: (c.new_path(), c.rectangle(-1.6, -4.3, 3.2, 8.6)), (0.5, 0.5, 0.56), (0.15, 0.15, 0.2), rima=0.7)
        c.restore()
        # palm + claws
        ang = math.atan2(d[1], d[0])
        shade(c, X, lambda c: (c.new_path(), c.arc(hd[0], hd[1], 3.4, 0, 2*math.pi)), (0.28, 0.21, 0.22), (0.08, 0.05, 0.07))
        for k in range(4):
            sp = (k - 1.5)*0.42 + claw*0.25*(k - 1.5)
            aa = ang + sp
            b0 = (hd[0] + math.cos(aa)*2.6, hd[1] + math.sin(aa)*2.6)
            tip = (hd[0] + math.cos(aa)*9.5 + math.cos(aa + 1.4)*2.2, hd[1] + math.sin(aa)*9.5 + math.sin(aa + 1.4)*2.2)
            mid = (hd[0] + math.cos(aa)*7, hd[1] + math.sin(aa)*7)
            cl_pts = taper_pts(bez(b0, mid, mid, tip, 8), 1.9, 0.1)
            shade(c, X, lambda c: poly(c, cl_pts), CLAW, CLAWD, rima=0.5, rimw=0.6)
        return el, hd
    sF, sB = T(5, 26), T(-3, 27)
    # back limbs
    arm(sB, P["hB"], True, 0.0)
    leg(T(-4, 3), P["fB"], True)
    # basket (behind torso)
    bq = [T(-11, 9), T(-28, 13), T(-31, 43), T(-10, 39)]
    def bk(c): poly(c, bq)
    shade(c, X, bk, BASK, BASKD, rima=0.8)
    c.save(); bk(c); c.clip()
    for k in range(1, 9):
        t = k/9; lines(c, [L2(bq[0], bq[3], t), L2(bq[1], bq[2], t)], 0.5, (0.12, 0.07, 0.03), 0.8)
    for k in range(1, 7):
        t = k/7; lines(c, [L2(bq[0], bq[1], t), L2(bq[3], bq[2], t)], 0.35, (0.75, 0.58, 0.35), 0.5)
    c.restore()
    for k, (f, u, l, aa) in enumerate([(-14, 42, 18, -0.5), (-19, 43, 21, -0.2), (-24, 42, 17, -0.75), (-16, 41, 22, 0.05)]):
        p0 = T(f, u); d = rot(U, aa)
        p1 = (p0[0] + d[0]*l, p0[1] + d[1]*l)
        lines(c, [p0, p1], 1.4, OL); lines(c, [p0, p1], 0.7, (0.45, 0.32, 0.2))
        for j in range(3):
            q = L2(p0, p1, 0.45 + j*0.18); e = rot(d, 0.9*(1 if j % 2 else -1))
            lines(c, [q, (q[0] + e[0]*3.5, q[1] + e[1]*3.5)], 0.5, (0.45, 0.32, 0.2))
    # torso
    tor = [(8, -2), (11, 6), (12.5, 14), (12, 21), (9, 27), (4, 31), (-3, 33), (-10, 31), (-15, 25), (-16, 17), (-14, 9), (-10, 2), (-4, -3)]
    tpts = fur([T(f, u) for f, u in tor], 1.9, 2, seed=21)
    shade(c, X, lambda c: poly(c, tpts), FUR, FURD, rimw=2.0)
    # chest muscle hint
    c.save(); poly(c, tpts); c.clip()
    lines(c, bez(T(9, 22), T(4, 19), T(2, 14), T(5, 9)), 0.5, (0.04, 0.02, 0.05), 0.7)
    lines(c, bez(T(10, 12), T(6, 10), T(4, 8), T(6, 4)), 0.45, (0.04, 0.02, 0.05), 0.6)
    c.restore()
    # strap + chain across chest
    lines(c, [T(-9, 30), T(9, 12)], 2.4, OL); lines(c, [T(-9, 30), T(9, 12)], 1.5, (0.3, 0.2, 0.14))
    link_chain(c, bez(T(-12, 22), T(-2, 12), T(6, 16), T(12, 8), 16), 1.0)
    # belt with bells
    lines(c, [T(-13, 4), T(12, 7)], 3.4, OL); lines(c, [T(-13, 4), T(12, 7)], 2.4, (0.26, 0.17, 0.12))
    for f, u, sw in ((7, 6, 0), (-1, 4.8, 1), (-8, 4, 2)):
        p = T(f, u); sw_ = 0.25*math.sin(tm*5 + sw)
        c.save(); c.translate(*p); c.rotate(sw_)
        shade(c, X, lambda c: poly(c, [(-1.4, 0), (1.4, 0), (2.8, 5.2), (-2.8, 5.2)]), BRASS, BRASSD, rima=0.7, rimw=0.8)
        c.new_path(); c.arc(0, 5.6, 0.8, 0, 2*math.pi); c.set_source_rgb(*OL); c.fill()
        c.restore()
    pts["chest"] = T(4, 18); pts["belly"] = T(8, 8)
    # front leg
    leg(T(3, 2), P["fF"], False)
    # --- head
    N = T(6, 30)
    ha = P["head"] + 0.03*math.sin(tm*2.1)
    hc = (N[0] + math.cos(a - 1.2)*6, N[1] + math.sin(a - 1.2)*6)  # head pivot
    hc = (N[0] + 3.5, N[1] - 3.5)
    pts["neck"] = N
    c.save(); c.translate(*hc); c.rotate(ha); c.scale(1.05, 1.05)
    def H(c_): pass
    # back horn + ear
    hornB = taper_pts(bez((-1, -7), (-7, -20), (-19, -23), (-24, -11), 26), 5.0, 0.2)
    shade(c, X, lambda c: poly(c, hornB), (0.42, 0.35, 0.27), (0.1, 0.08, 0.07), rima=0.7, rimw=1.0)
    eB = 0.15*math.sin(tm*1.7)
    shade(c, X, lambda c: poly(c, [(-2, -5), (-12, -8 + eB*5), (-3, -1)]), FURB, FURBD, rima=0.6)
    # mouth interior + jaw
    jaw = P["jaw"]*0.55 + 0.04*math.sin(tm*3)
    c.save(); c.translate(6, 1); c.rotate(jaw); jw = [(0, 0), (13, 0.5), (12.5, 3.6), (5, 5.8), (-2, 4.5)]
    c.restore()
    def mouth(c):
        c.new_path(); c.move_to(5, 1); c.line_to(20.5, 0.6)
        q = (6 + 12.5*math.cos(jaw) - 0*math.sin(jaw), 1 + 12.5*math.sin(jaw))
        c.line_to(*q); c.close_path()
    shade(c, X, mouth, (0.35, 0.03, 0.06), (0.15, 0.0, 0.03), rima=0, ol=False)
    # tongue
    wig = math.sin(tm*4.2)*2.5
    tg = taper_pts(bez((12, 2.5), (19, 6 + jaw*8), (24 + wig*0.4, 12 + jaw*10), (20 + wig, 22 + jaw*8), 22), 3.4, 1.0)
    shade(c, X, lambda c: smooth_poly(c, tg), TONG, TONGD, rima=0.6, rimw=0.7)
    # jaw
    c.save(); c.translate(6, 1); c.rotate(jaw)
    shade(c, X, lambda c: poly(c, fur(jw, 0.9, 1, seed=31, skip=(0,))), FUR, FURD, rima=0.7)
    for k in range(4):
        x = 3 + k*2.6; c.new_path(); c.move_to(x, 0.4); c.line_to(x + 1.1, -2.0); c.line_to(x + 2.0, 0.4); c.close_path()
        c.set_source_rgb(0.92, 0.9, 0.82); c.fill_preserve(); c.set_line_width(0.25); c.set_source_rgb(*OL); c.stroke()
    # beard
    shade(c, X, lambda c: poly(c, fur([(1, 4), (8, 5.5), (6, 13), (3, 16), (0, 10)], 1.2, 2, seed=33)), FURB, FURBD, rima=0.6)
    c.restore()
    # skull
    sk = [(-6, -2), (-5, -8), (0, -11.5), (6, -10.5), (10, -7.5), (16, -5.5), (20.5, -3.6), (21.5, -0.6), (18, 1.4), (9, 2), (2, 5), (-4, 4)]
    skp = fur(sk, 1.1, 2, seed=41, skip=(4, 5, 6, 7, 8))
    shade(c, X, lambda c: poly(c, skp), (0.27, 0.2, 0.22), (0.07, 0.04, 0.07), rimw=1.3)
    # nostril + upper teeth
    c.new_path(); c.arc(19.5, -2.6, 0.7, 0, 2*math.pi); c.set_source_rgb(*OL); c.fill()
    for k in range(4):
        x = 10 + k*2.4; c.new_path(); c.move_to(x, 1.6); c.line_to(x + 1.0, 4.2 + 0.3*k); c.line_to(x + 1.9, 1.5); c.close_path()
        c.set_source_rgb(0.93, 0.9, 0.83); c.fill_preserve(); c.set_line_width(0.25); c.set_source_rgb(*OL); c.stroke()
    # eye
    eye = [(8.5, -6.3), (11.2, -8.0), (13.6, -6.9), (11.4, -5.4)]
    poly(c, eye); c.set_source_rgb(1.0, 0.75, 0.2); c.fill_preserve(); c.set_line_width(0.4); c.set_source_rgb(*OL); c.stroke()
    c.new_path(); c.arc(11.4, -6.6, 0.55, 0, 2*math.pi); c.set_source_rgb(0.2, 0.0, 0.0); c.fill()
    lines(c, [(7.5, -8.4), (11, -10.3), (14.5, -8.3)], 1.0, OL)
    # front ear
    eF = 0.15*math.sin(tm*1.7 + 0.5) + P["ears"]
    shade(c, X, lambda c: poly(c, [(1, -8), (-9, -13 + eF*6), (-6, -10 + eF*4), (-1, -4)]), FUR, FURD, rima=0.8)
    c.new_path(); poly(c, [(0, -7.5), (-7, -11.5 + eF*5), (-1.5, -5)]); c.set_source_rgba(0.5, 0.2, 0.25, 0.6); c.fill()
    # front horn
    hp = bez((2, -9.5), (-1, -25), (-15, -33), (-24, -22), 30) + bez((-24, -22), (-28, -16), (-24, -10), (-19, -11), 10)[1:]
    hornF = taper_pts(hp, 6.0, 0.25)
    shade(c, X, lambda c: poly(c, hornF), HORN, HORND, rima=0.9, rimw=1.1)
    c.save(); poly(c, hornF); c.clip()
    for k in range(3, len(hp) - 6, 3):
        p0 = hp[k]; p1 = hp[k + 1]; d = nrm((p1[0] - p0[0], p1[1] - p0[1])); nn = (-d[1], d[0])
        w = 3.4*(1 - k/len(hp))
        lines(c, [(p0[0] + nn[0]*w, p0[1] + nn[1]*w), (p0[0] - nn[0]*w + d[0]*0.8, p0[1] - nn[1]*w + d[1]*0.8)], 0.35, (0.15, 0.1, 0.08), 0.7)
    c.restore()
    m = c.get_matrix()
    c.restore()
    # world-ish local points of head features
    def HP(x, y):
        x, y = x*1.05, y*1.05; ca, sa = math.cos(ha), math.sin(ha)
        return (hc[0] + x*ca - y*sa, hc[1] + x*sa + y*ca)
    pts["eye"] = HP(11.4, -6.6); pts["head"] = HP(6, -3); pts["mouth"] = HP(18, 1)
    # front arm
    el, hd = arm(sF, P["hF"], False, P["clawF"])
    pts["hand"] = hd; pts["elbow"] = el
    return pts

# ================================================================== REAPER
ROBE = (0.16, 0.17, 0.27); ROBED = (0.025, 0.025, 0.05)
ROBEB = (0.09, 0.1, 0.17); ROBEBD = (0.015, 0.015, 0.035)
BONE = (0.9, 0.88, 0.8); BONED = (0.4, 0.38, 0.36)
STAFF = (0.36, 0.25, 0.16); STAFFD = (0.1, 0.06, 0.04)
STEEL = (0.42, 0.45, 0.52); STEELD = (0.08, 0.08, 0.11)

RP_DEF = dict(body=(0.0, -64.0), lean=-0.04, hood=0.0, grip=(17.0, -44.0), th=-1.95, hB=0.38, wind=0.0)

def reaper(c, X, P, tm):
    pts = {}
    B = P["body"]; ln = P["lean"]; bob = 0.8*math.sin(tm*2.2)
    B = (B[0], B[1] + bob)
    def R(x, y): v = rot((x, y), ln); return (B[0] + v[0], B[1] + v[1])
    th = P["th"]; d = (math.cos(th), math.sin(th))
    G = P["grip"]; G = (G[0], G[1] + bob*0.8)
    butt = (G[0] - d[0]*30, G[1] - d[1]*30); top = (G[0] + d[0]*54, G[1] + d[1]*54)
    hB = (G[0] + d[0]*24*P["hB"]/0.38, G[1] + d[1]*24*P["hB"]/0.38)
    sF, sB = R(5, -3), R(-5, -4)
    wind = P["wind"] + 2.5*math.sin(tm*2.7)
    def sleeve(sh, hand, back):
        dd = nrm((hand[0] - sh[0], hand[1] - sh[1])); nn = (-dd[1], dd[0])
        L = math.hypot(hand[0] - sh[0], hand[1] - sh[1]); end = (hand[0] - dd[0]*3, hand[1] - dd[1]*3)
        flap = 1.5*math.sin(tm*5 + back)
        pts_ = [(sh[0] + nn[0]*4.5, sh[1] + nn[1]*4.5), (end[0] + nn[0]*6.5 - dd[0]*1, end[1] + nn[1]*6.5 - dd[1]*1),
                (end[0] + nn[0]*3 + dd[0]*1.5, end[1] + nn[1]*3 + dd[1]*1.5), (end[0] + dd[0]*0.5, end[1] + dd[1]*0.5),
                (end[0] - nn[0]*4 + dd[0]*1, end[1] - nn[1]*4 + dd[1]*1), (end[0] - nn[0]*8 - dd[0]*2 + flap*0.3, end[1] - nn[1]*8 - dd[1]*2 + flap),
                (sh[0] - nn[0]*4.5, sh[1] - nn[1]*4.5)]
        base, dark = (ROBEB, ROBEBD) if back else (ROBE, ROBED)
        shade(c, X, lambda c: smooth_poly(c, pts_), base, dark, rimw=1.5)
    def hand(hp, back):
        # bony fingers wrapped around staff
        nn = (-d[1], d[0])
        for k in range(4):
            q = (hp[0] + d[0]*(k - 1.5)*1.6, hp[1] + d[1]*(k - 1.5)*1.6)
            a0 = (q[0] - nn[0]*2.6, q[1] - nn[1]*2.6); a1 = (q[0] + nn[0]*2.6, q[1] + nn[1]*2.6)
            lines(c, [a0, a1], 1.6, OL); lines(c, [a0, a1], 0.95, BONED if back else BONE)
        c.new_path(); c.arc(hp[0] - nn[0]*2.4, hp[1] - nn[1]*2.4, 1.6, 0, 2*math.pi)
        c.set_source_rgb(*(BONED if back else BONE)); c.fill_preserve(); c.set_line_width(0.4); c.set_source_rgb(*OL); c.stroke()
    # back sleeve + hand
    sleeve(sB, hB, 1); hand(hB, True)
    # robe
    hem = []
    rng = np.random.default_rng(4)
    xf, xb = 15 + ln*14, -19 + ln*6 - wind
    n = 11
    for i in range(n + 1):
        t = i/n; x = xf + (xb - xf)*t
        y = -0.5 - (0 if i % 2 else 3.5 + 3*rng.random()) + 1.4*math.sin(tm*4 + i*0.9)
        hem.append((x + 1.2*math.sin(tm*3.3 + i), y))
    robe = [R(-8, -9), R(3, -10), R(10, -4), R(11, 6)] + [(B[0] + 9 + ln*20, -28), (xf + 1, -6)] + hem + [(xb - 2, -12), (B[0] - 14 + ln*12 - wind*0.6, -34), R(-12, 4), R(-11, -4)]
    shade(c, X, lambda c: smooth_poly(c, robe), ROBE, ROBED, rimw=2.2)
    c.save(); smooth_poly(c, robe); c.clip()
    # folds
    for k, (x0, x1) in enumerate(((2, 7), (-3, -1), (-8, -11))):
        lines(c, [R(x0, 8), (B[0] + x1 + ln*14 + 0.8*math.sin(tm*3 + k), -4)], 0.8, (0.0, 0.0, 0.02), 0.6)
    # ribs (visible through torn robe)
    c.save(); c.translate(*R(4, 2)); c.rotate(ln)
    lines(c, [(0, -6), (0, 8)], 1.0, BONED, 0.8)
    for k in range(4):
        y = -4 + k*3.2; lines(c, bez((0, y), (3, y - 1), (5, y + 0.5), (6, y + 2), 6), 0.8, BONED, 0.75)
    c.restore()
    # rope belt + skull
    lines(c, [R(-12, 14), R(11, 16)], 1.6, OL); lines(c, [R(-12, 14), R(11, 16)], 0.9, (0.45, 0.38, 0.28))
    sk = R(6, 19)
    c.new_path(); c.arc(sk[0], sk[1], 2.3, 0, 2*math.pi); c.set_source_rgb(*BONE); c.fill_preserve(); c.set_line_width(0.4); c.set_source_rgb(*OL); c.stroke()
    for dx in (-0.8, 0.8): c.new_path(); c.arc(sk[0] + dx, sk[1] - 0.2, 0.55, 0, 2*math.pi); c.set_source_rgb(*OL); c.fill()
    c.restore()
    # hood
    N = R(0, -10)
    ha = ln + P["hood"]
    c.save(); c.translate(*N); c.rotate(ha)
    hood = [(-9, 4), (-12, -4), (-14, -12), (-9, -16), (-2, -20.5), (5, -19), (10, -13), (12, -4), (11, 4), (6, 7.5), (-4, 8)]
    hood[2] = (-14 - wind*0.5, -11)
    shade(c, X, lambda c: smooth_poly(c, hood), ROBE, ROBED, rimw=1.8)
    # face opening
    def face(c): c.new_path(); c.save(); c.translate(6, -6); c.scale(4.6, 7.0); c.arc(0, 0, 1, 0, 2*math.pi); c.restore()
    face(c); g = cairo.RadialGradient(7, -5, 0, 6, -6, 7); g.add_color_stop_rgb(0, 0.0, 0.0, 0.0); g.add_color_stop_rgb(1, 0.04, 0.04, 0.08)
    c.set_source(g); c.fill()
    # skull hint
    c.new_path(); c.save(); c.translate(7, -5.5); c.scale(3.0, 4.2); c.arc(0, 0, 1, 0, 2*math.pi); c.restore(); c.set_source_rgba(0.35, 0.36, 0.42, 0.35); c.fill()
    # hood edge highlight
    c.new_path(); c.save(); c.translate(6, -6); c.scale(4.6, 7.0); c.arc(0, 0, 1, -2.2, 1.2); c.restore()
    c.set_line_width(0.9); c.set_source_rgb(0.3, 0.32, 0.48); c.stroke()
    eyes = [(8.0, -6.6), (5.4, -6.9)]
    for ex, ey in eyes:
        c.new_path(); c.save(); c.translate(ex, ey); c.scale(1.1, 0.6); c.arc(0, 0, 1, 0, 2*math.pi); c.restore()
        c.set_source_rgb(0.6, 0.97, 1.0); c.fill()
    c.restore()
    def HP(x, y): v = rot((x, y), ha); return (N[0] + v[0], N[1] + v[1])
    pts["eyes"] = [HP(*e) for e in eyes]; pts["head"] = HP(4, -6)
    # scythe
    sp = taper_pts([butt, top], 2.6, 2.1)
    shade(c, X, lambda c: poly(c, sp), STAFF, STAFFD, rima=0.7, rimw=0.8)
    for t in (0.08, 0.92):
        q = L2(butt, top, t); nn = (-d[1], d[0])
        lines(c, [(q[0] - nn[0]*1.8, q[1] - nn[1]*1.8), (q[0] + nn[0]*1.8, q[1] + nn[1]*1.8)], 1.8, (0.35, 0.35, 0.4))
    nb = (-d[1], d[0])  # blade side (forward when upright)
    def BL(a_, b_): return (top[0] + nb[0]*a_ + d[0]*b_, top[1] + nb[1]*a_ + d[1]*b_)
    outer = bez(BL(-3, 1), BL(14, 9), BL(34, 3), BL(44, -16), 20)
    inner = bez(BL(44, -16), BL(30, -4), BL(14, -1), BL(-1, -3), 20)
    blade = outer + inner[1:]
    shade(c, X, lambda c: poly(c, blade), STEEL, STEELD, rima=0.9, rimw=1.2)
    lines(c, inner, 0.7, (0.8, 0.9, 1.0), 0.9)
    pts["blade_tip"] = BL(44, -16); pts["blade_mid"] = BL(26, 2); pts["top"] = top; pts["butt"] = butt; pts["staff_mid"] = L2(butt, top, 0.55)
    # front sleeve + hand
    sleeve(sF, G, 0); hand(G, False)
    pts["chest"] = R(4, 4)
    return pts

def draw(c, who, x, y, h, dirn, P, tm, light=(0.45, -0.9), rim=(0.6, 0.78, 1.0), alpha=1.0, flash=0.0, red=0.0, ghost=None):
    s = h/100.0
    X = Ctx((light[0]*dirn, light[1]), rim, rimw=1.6, ol=0.55)
    c.save(); c.translate(x, y); c.scale(s*dirn, s)
    grouped = alpha < 1 or flash > 0 or red > 0 or ghost
    if grouped: c.push_group()
    pts = (krampus if who == "kr" else reaper)(c, X, P, tm)
    if grouped:
        if flash > 0: c.set_operator(cairo.OPERATOR_ATOP); c.set_source_rgba(1, 1, 1, flash); c.paint()
        if red > 0: c.set_operator(cairo.OPERATOR_ATOP); c.set_source_rgba(0.9, 0.05, 0.05, 0.5*red); c.paint()
        if ghost: c.set_operator(cairo.OPERATOR_ATOP); c.set_source_rgba(*ghost, 0.85); c.paint()
        c.set_operator(cairo.OPERATOR_OVER)
        c.pop_group_to_source(); c.paint_with_alpha(alpha)
    c.restore()
    def Wp(p): return (x + dirn*s*p[0], y + s*p[1])
    out = {}
    for k, v in pts.items():
        out[k] = [Wp(q) for q in v] if isinstance(v, list) else Wp(v)
    return out
