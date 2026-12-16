# Gorilla + crowd human rigs (vector, IK), built on char16 helpers
import cairo, math
import numpy as np
import char16 as C
from char16 import (ik, poly, smooth_poly, fur, capsule_pts, bez, taper_pts, shade, lines, nrm, rot, L2, OL)

GF = (0.2, 0.19, 0.22); GFD = (0.03, 0.03, 0.04)
GFB = (0.13, 0.12, 0.14); GFBD = (0.02, 0.02, 0.03)
SKIN = (0.26, 0.25, 0.28); SKIND = (0.07, 0.07, 0.08)
SILVER = (0.66, 0.67, 0.72); SILVERD = (0.3, 0.3, 0.34)

G_DEF = dict(hip=(0.0, -30.0), spine=1.0, head=-0.75, jaw=0.15, hF=(30.0, -2.0), hB=(18.0, -1.0), fF=(6.0, 0.0), fB=(-10.0, 0.0),
             roll=0.0, rotc=0.0)

def gorilla(c, X, P, tm, breath=1.0):
    hip = P["hip"]; a = P["spine"] + 0.02*math.sin(tm*2.4)
    U = (math.sin(a), -math.cos(a)); F = (math.cos(a), math.sin(a))
    br = 1 + 0.03*breath*math.sin(tm*3.2)
    def T(f, u): return (hip[0] + F[0]*f*br + U[0]*u, hip[1] + F[1]*f*br + U[1]*u)
    pts = {}
    def leg(hp, foot, back):
        ank = (foot[0] - 2, foot[1] - 3)
        knee, ank = ik(hp, ank, 15, 14, lambda j1, j2: j1[0] > j2[0])
        base, dark = (GFB, GFBD) if back else (GF, GFD)
        shade(c, X, lambda c: poly(c, fur(capsule_pts(hp, knee, 9.0, 6.5), 0.9, 1, seed=3 + back)), base, dark)
        shade(c, X, lambda c: poly(c, fur(capsule_pts(knee, ank, 6.5, 4.6), 0.8, 1, seed=5 + back)), base, dark)
        def ft(c):
            smooth_poly(c, [(ank[0] - 3, ank[1] - 2), (ank[0] + 3, ank[1] - 2.5), (ank[0] + 10, foot[1] - 1.5), (ank[0] + 11, foot[1]), (ank[0] - 4, foot[1])])
        shade(c, X, ft, SKIN, SKIND, rima=0.5)
        return knee
    def arm(sh, hand, back):
        el, hd = ik(sh, hand, 24, 22, lambda j1, j2: j1[0] < j2[0] if True else j1[1] > j2[1])
        base, dark = (GFB, GFBD) if back else (GF, GFD)
        shade(c, X, lambda c: poly(c, fur(capsule_pts(sh, el, 9.5, 7.0), 1.0, 1, seed=11 + back)), base, dark, rimw=2.0)
        shade(c, X, lambda c: poly(c, fur(capsule_pts(el, hd, 7.2, 5.8), 0.9, 1, seed=13 + back)), base, dark, rimw=2.0)
        d = nrm((hd[0] - el[0], hd[1] - el[1])); fist = (hd[0] + d[0]*2.5, hd[1] + d[1]*2.5)
        def fb(c):
            c.new_path(); c.save(); c.translate(*fist); c.rotate(math.atan2(d[1], d[0])); c.scale(6.2, 5.4); c.arc(0, 0, 1, 0, 2*math.pi); c.restore()
        shade(c, X, fb, SKIN, SKIND, rima=0.6)
        c.save(); c.translate(*fist); c.rotate(math.atan2(d[1], d[0]))
        for k in range(3):
            lines(c, [(1.5 + k*1.6, -4.2 + k*0.2), (2.5 + k*1.6, 3.6)], 0.5, OL, 0.7)
        c.restore()
        return el, fist
    sF, sB = T(9, 32), T(-2, 34)
    arm(sB, P["hB"], True)
    leg(T(-5, 3), P["fB"], True)
    tor = [(10, -2), (15, 8), (17, 18), (16, 28), (11, 36), (2, 39), (-9, 38), (-16, 31), (-18, 20), (-16, 9), (-11, 0), (-2, -4)]
    tp = fur([T(f, u) for f, u in tor], 1.4, 2, seed=21)
    shade(c, X, lambda c: poly(c, tp), GF, GFD, rimw=2.4)
    # silver saddle + chest
    c.save(); poly(c, tp); c.clip()
    sv = fur([T(f, u) for f, u in [(-19, 4), (-20, 18), (-17, 30), (-8, 27), (-4, 14), (-7, 3)]], 1.6, 2, seed=23)
    shade(c, X, lambda c: poly(c, sv), SILVER, SILVERD, rima=0.7, ol=False)
    ch = [T(f, u) for f, u in [(14, 12), (16, 22), (13, 30), (7, 27), (7, 16)]]
    shade(c, X, lambda c: smooth_poly(c, ch), SKIN, SKIND, rima=0.3, ol=False)
    lines(c, [T(8, 22), T(14, 21)], 0.6, OL, 0.6)
    c.restore()
    leg(T(4, 3), P["fF"], False)
    # head
    N = T(11, 37); ha = P["head"]
    hc = (N[0] + 2, N[1] - 2)
    c.save(); c.translate(*hc); c.rotate(ha); c.scale(1.35, 1.35)
    skull = [(-7, -2), (-6, -11), (-1, -18), (5, -17), (9, -12), (12, -5), (13, 3), (9, 8), (2, 9), (-5, 5)]
    shade(c, X, lambda c: poly(c, fur(skull, 1.4, 1, seed=41, skip=(4, 5, 6, 7))), GF, GFD, rimw=1.6)
    jaw = P["jaw"]*0.6
    # mouth interior
    def mouth(c):
        c.new_path(); c.move_to(4, 4); c.line_to(13.5, 3.5); c.line_to(4 + 10*math.cos(jaw), 4 + 10*math.sin(jaw) + 1); c.close_path()
    shade(c, X, mouth, (0.4, 0.05, 0.08), (0.15, 0.0, 0.03), rima=0, ol=False)
    c.save(); c.translate(4, 4.5); c.rotate(jaw)
    shade(c, X, lambda c: smooth_poly(c, [(-1, 0), (10, 0), (9.5, 4), (3, 5.5), (-2, 3)]), SKIN, SKIND, rima=0.4)
    for k in range(2): c.new_path(); c.move_to(6 + k*2.5, 0); c.line_to(6.8 + k*2.5, -2.4); c.line_to(7.6 + k*2.5, 0); c.close_path(); c.set_source_rgb(0.93, 0.9, 0.8); c.fill()
    c.restore()
    face = [(3, -10), (9, -10), (13, -5), (14.5, 1), (13.5, 4.5), (8, 5), (3, 3), (2, -4)]
    shade(c, X, lambda c: smooth_poly(c, face), SKIN, SKIND, rima=0.5)
    # fangs (upper)
    for x in (10.5, 7.0):
        if P["jaw"] > 0.3:
            c.new_path(); c.move_to(x - 0.8, 4.2); c.line_to(x, 7.5); c.line_to(x + 0.8, 4.2); c.close_path()
            c.set_source_rgb(0.95, 0.92, 0.82); c.fill_preserve(); c.set_line_width(0.2); c.set_source_rgb(*OL); c.stroke()
    # brow ridge
    lines(c, bez((2.5, -8.5), (6, -11), (10, -10.5), (13, -7.5), 10), 2.2, (0.05, 0.05, 0.06))
    # eye
    c.new_path(); c.save(); c.translate(9.2, -6.3); c.scale(1.5, 1.0); c.arc(0, 0, 1, 0, 2*math.pi); c.restore()
    c.set_source_rgb(0.95, 0.6, 0.15); c.fill()
    c.new_path(); c.arc(9.6, -6.3, 0.55, 0, 2*math.pi); c.set_source_rgb(0, 0, 0); c.fill()
    lines(c, [(7.2, -7.6), (11.5, -7.2)], 1.0, OL)
    # nostrils + muzzle wrinkle
    for dx in (0, 1.6): c.new_path(); c.arc(13 + dx*0.3, -0.5 + dx*0.5, 0.65, 0, 2*math.pi); c.set_source_rgb(*OL); c.fill()
    lines(c, bez((5, -3), (7, -2), (9, -2.5), (11, -4), 6), 0.4, OL, 0.6)
    c.restore()
    def HP(x, y):
        x, y = x*1.35, y*1.35; ca, sa = math.cos(ha), math.sin(ha); return (hc[0] + x*ca - y*sa, hc[1] + x*sa + y*ca)
    pts["eye"] = HP(9.4, -6.3); pts["head"] = HP(5, -5); pts["mouth"] = HP(12, 5)
    el, hd = arm(sF, P["hF"], False)
    pts["hand"] = hd; pts["handB"] = None
    pts["back"] = T(-14, 28); pts["neck"] = T(4, 38); pts["chest"] = T(8, 22); pts["shoulder"] = sF
    # back-arm hand estimate
    _, hb = ik(sB, P["hB"], 24, 22, lambda j1, j2: j1[0] < j2[0]); pts["handB"] = hb
    _, ef = ik(sF, P["hF"], 24, 22, lambda j1, j2: j1[0] < j2[0]); pts["elbowF"] = L2(sF, P["hF"], 0.5)
    return pts

# ================================================================== HUMAN
SKINS = [(0.98, 0.8, 0.66), (0.9, 0.68, 0.5), (0.72, 0.5, 0.34), (0.5, 0.33, 0.22), (0.96, 0.76, 0.6)]
SHIRTS = [(0.85, 0.2, 0.2), (0.2, 0.45, 0.85), (0.95, 0.75, 0.15), (0.2, 0.65, 0.35), (0.6, 0.3, 0.75), (0.95, 0.5, 0.15),
          (0.9, 0.9, 0.92), (0.15, 0.7, 0.75), (0.85, 0.35, 0.55)]
PANTS = [(0.18, 0.22, 0.38), (0.15, 0.15, 0.17), (0.35, 0.3, 0.25), (0.25, 0.3, 0.45)]
HAIRS = [(0.12, 0.08, 0.06), (0.35, 0.2, 0.1), (0.85, 0.7, 0.35), (0.6, 0.25, 0.1), (0.05, 0.05, 0.05)]

def look(seed):
    r = np.random.default_rng(seed)
    return dict(skin=SKINS[r.integers(len(SKINS))], shirt=SHIRTS[r.integers(len(SHIRTS))], pants=PANTS[r.integers(len(PANTS))],
                hair=HAIRS[r.integers(len(HAIRS))], style=int(r.integers(4)), cap=r.random() < 0.18, scale=0.9 + 0.2*r.random())

def dk(col, k=0.45): return tuple(v*k for v in col)

H_DEF = dict(pel=(0.0, -48.0), spine=0.0, head=0.0, hF=(8.0, -40.0), hB=(-8.0, -40.0), fF=(5.0, 0.0), fB=(-5.0, 0.0), mouth=0.0, rot=0.0)

def run_pose(ph, speed=1.0, lean=0.25):
    s = math.sin(ph); co = math.cos(ph)
    bob = -abs(math.cos(ph))*3
    return dict(pel=(0.0, -46.0 + bob), spine=lean, head=-lean*0.7,
                fF=(4 + 16*s, -max(0, -co)*12*speed), fB=(4 - 16*s, -max(0, co)*12*speed),
                hF=(6 - 12*s + 6, -46 - 6*s), hB=(6 + 12*s - 4, -46 + 6*s), mouth=0.6)

def human(c, X, P, tm, lk, lod=False):
    pel = P["pel"]; a = P["spine"]
    U = (math.sin(a), -math.cos(a)); F = (math.cos(a), math.sin(a))
    def T(f, u): return (pel[0] + F[0]*f + U[0]*u, pel[1] + F[1]*f + U[1]*u)
    rima = 0 if lod else 0.6
    sk, sh, pa, hr = lk["skin"], lk["shirt"], lk["pants"], lk["hair"]
    def limb(p0, tgt, l1, l2, r0, r1, col, pref, back, shoe=False, hand=False):
        j, e = ik(p0, tgt, l1, l2, pref)
        cc = dk(col, 0.7) if back else col
        shade(c, X, lambda c: poly(c, capsule_pts(p0, j, r0, (r0 + r1)/2, 5)), cc, dk(cc), rima=rima)
        shade(c, X, lambda c: poly(c, capsule_pts(j, e, (r0 + r1)/2, r1, 5)), cc, dk(cc), rima=rima)
        if shoe:
            d = 1
            shade(c, X, lambda c: smooth_poly(c, [(e[0] - 3, e[1] - 3), (e[0] + 3, e[1] - 3.5), (e[0] + 7, e[1] - 0.5), (e[0] + 6.5, e[1] + 1.5), (e[0] - 3.5, e[1] + 1.5)]),
                  (0.25, 0.22, 0.22) if not back else (0.15, 0.13, 0.13), (0.05, 0.05, 0.05), rima=rima)
        if hand:
            ss_ = dk(sk, 0.8) if back else sk
            shade(c, X, lambda c: (c.new_path(), c.arc(e[0], e[1], 3.4, 0, 2*math.pi)), ss_, dk(ss_, 0.6), rima=rima)
        return e
    sF, sB = T(2, 27), T(-2, 27)
    knee = lambda j1, j2: j1[0] > j2[0]
    elbow = lambda j1, j2: j1[0] < j2[0]
    limb(sB, P["hB"], 15, 14, 4.0, 3.2, sh, elbow, True, hand=True)
    limb(T(-2, 1), P["fB"], 23, 22, 5.2, 4.0, pa, knee, True, shoe=True)
    # torso (shirt)
    tor = [T(f, u) for f, u in [(6, -2), (7.5, 10), (8.5, 22), (7, 29), (-6, 29), (-8, 22), (-7.5, 10), (-6, -2)]]
    shade(c, X, lambda c: smooth_poly(c, tor), sh, dk(sh), rima=rima, rimw=1.2)
    belt = [T(-6.5, 1), T(6.5, 1), T(6.5, -2.5), T(-6.5, -2.5)]
    poly(c, belt); c.set_source_rgb(*dk(pa, 0.8)); c.fill()
    limb(T(2, 1), P["fF"], 23, 22, 5.4, 4.2, pa, knee, False, shoe=True)
    # head
    N = T(0.5, 30); ha = P["head"] + a*0.5
    hc = (N[0] + math.sin(a)*8, N[1] - math.cos(a)*8 - 3)
    c.save(); c.translate(*hc); c.rotate(ha)
    # neck
    c.new_path(); c.rectangle(-2.5, 2, 5, 6); c.set_source_rgb(*dk(sk, 0.75)); c.fill()
    def hd(c): c.new_path(); c.save(); c.scale(1.0, 1.08); c.arc(0, 0, 10, 0, 2*math.pi); c.restore()
    shade(c, X, hd, sk, dk(sk, 0.62), rima=rima, rimw=1.4)
    # ear
    c.new_path(); c.arc(-2.5, 0.5, 2.4, 0, 2*math.pi); c.set_source_rgb(*dk(sk, 0.85)); c.fill_preserve(); c.set_line_width(0.4); c.set_source_rgb(*OL); c.stroke()
    # hair
    st = lk["style"]
    if lk["cap"]:
        cap = [(-10.5, -1), (-10, -7), (-5, -11.5), (3, -11.5), (9, -7), (10, -3), (17, -2.5), (16, -0.5), (-10.5, 0)]
        shade(c, X, lambda c: smooth_poly(c, cap), dk(sh, 0.9), dk(sh, 0.35), rima=rima)
    else:
        hairs = [[(-10.5, 2), (-10.6, -5), (-6, -11), (2, -11.8), (8, -9), (10.2, -4), (6, -6.5), (0, -6.5), (-4, -5), (-6, 0)],
                 [(-10.5, 5), (-11, -5), (-6, -12), (3, -12.5), (9, -9), (10.5, -3), (7, -7), (3, -8), (-2, -6), (-6, 2), (-7, 8)],
                 [(-10, -1), (-9, -8), (-4, -12.5), (2, -11), (6, -13), (9, -9), (10.4, -4), (5, -7), (-3, -6), (-6, -1)],
                 [(-10.5, 1), (-10, -6), (-6, -10.5), (1, -10.8), (6, -9.5), (9.5, -6.5), (4, -7.5), (-2, -7), (-6, -3)]]
        shade(c, X, lambda c: smooth_poly(c, hairs[st]), hr, dk(hr, 0.4), rima=rima*0.7)
    # face: eye (white + pupil), brow, nose, mouth
    c.new_path(); c.save(); c.translate(5.2, -1.0); c.scale(1.6, 2.1); c.arc(0, 0, 1, 0, 2*math.pi); c.restore()
    c.set_source_rgb(1, 1, 1); c.fill_preserve(); c.set_line_width(0.35); c.set_source_rgb(*OL); c.stroke()
    c.new_path(); c.arc(5.9, -0.8, 0.95, 0, 2*math.pi); c.set_source_rgb(0.08, 0.06, 0.06); c.fill()
    c.new_path(); c.arc(6.2, -1.2, 0.3, 0, 2*math.pi); c.set_source_rgb(1, 1, 1); c.fill()
    br = P.get("brow", 0.4)
    lines(c, [(3.4, -3.9 + br*0.3), (7.2, -3.6 - br*0.8)], 0.8, dk(hr, 0.6))
    c.new_path(); c.move_to(9.4, 0.2); c.line_to(10.8, 2.4); c.line_to(9.2, 2.8); c.set_line_width(0.5); c.set_source_rgb(*dk(sk, 0.5)); c.stroke()
    mo = P["mouth"]
    if mo > 0.2:
        c.new_path(); c.save(); c.translate(7.2, 5.2); c.scale(1.6, 1.2*mo + 0.4); c.arc(0, 0, 1, 0, 2*math.pi); c.restore()
        c.set_source_rgb(0.35, 0.05, 0.08); c.fill_preserve(); c.set_line_width(0.35); c.set_source_rgb(*OL); c.stroke()
    else:
        lines(c, [(6, 5.2), (8.4, 4.9)], 0.5, OL)
    c.restore()
    limb(sF, P["hF"], 15, 14, 4.2, 3.4, sh, elbow, False, hand=True)
    def HP(x, y): v = rot((x, y), ha); return (hc[0] + v[0], hc[1] + v[1])
    return {"head": hc, "chest": T(0, 18)}

def draw_human(c, x, y, h, dirn, P, tm, lk, light=(0.45, -0.9), rim=(0.6, 0.78, 1.0), alpha=1.0, lod=False, flash=0.0):
    s = h/100.0*lk["scale"]
    X = C.Ctx((light[0]*dirn, light[1]), rim, rimw=1.3, ol=0.6 if not lod else 0.9)
    c.save(); c.translate(x, y); c.scale(s*dirn, s)
    r = P.get("rot", 0.0)
    if r:
        piv = (P["pel"][0], P["pel"][1] - 10)
        c.translate(*piv); c.rotate(r); c.translate(-piv[0], -piv[1])
    g = alpha < 1 or flash > 0
    if g: c.push_group()
    pts = human(c, X, P, tm, lk, lod)
    if g:
        if flash > 0: c.set_operator(cairo.OPERATOR_ATOP); c.set_source_rgba(1, 1, 1, flash); c.paint(); c.set_operator(cairo.OPERATOR_OVER)
        c.pop_group_to_source(); c.paint_with_alpha(alpha)
    c.restore()
    return pts

def draw_gorilla(c, x, y, h, dirn, P, tm, light=(0.45, -0.9), rim=(0.42, 0.52, 0.78), flash=0.0, red=0.0, rotc=0.0, pivot=None, breath=1.0):
    s = h/100.0
    X = C.Ctx((light[0]*dirn, light[1]), rim, rimw=1.3, ol=0.6)
    c.save(); c.translate(x, y); c.scale(s*dirn, s)
    if rotc:
        pv = pivot or (0, -30)
        c.translate(*pv); c.rotate(rotc); c.translate(-pv[0], -pv[1])
    g = flash > 0 or red > 0
    if g: c.push_group()
    pts = gorilla(c, X, P, tm, breath)
    if g:
        if flash > 0: c.set_operator(cairo.OPERATOR_ATOP); c.set_source_rgba(1, 1, 1, flash); c.paint()
        if red > 0: c.set_operator(cairo.OPERATOR_ATOP); c.set_source_rgba(0.9, 0.1, 0.05, 0.4*red); c.paint()
        c.set_operator(cairo.OPERATOR_OVER); c.pop_group_to_source(); c.paint()
    c.restore()
    M = cairo.Matrix(); M.translate(x, y); M.scale(s*dirn, s)
    if rotc:
        pv = pivot or (0, -30); M.translate(*pv); M.rotate(rotc); M.translate(-pv[0], -pv[1])
    return {k: (M.transform_point(*v) if v else None) for k, v in pts.items()}
