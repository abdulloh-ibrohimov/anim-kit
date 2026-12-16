import cairo, math, random, subprocess, sys, re

W, H, FPS = 576, 1024, 30
import os
SCALE = float(os.environ.get("SCALE", "1"))
PW, PH = round(W*SCALE), round(H*SCALE)
TITLE_FONT = "Ruslan Display"
LABEL_FONT = "Russo One"
YEL = (1.0, 0.72, 0.18)
WHITE = (1, 0.97, 0.92)
TOTAL = 50.0

def ease(x):
    x = max(0, min(1, x)); return 1 - (1 - x) ** 3

def lerp(a, b, t): return a + (b - a) * t

# ---------------------------------------------------------------- base layers
def bg(c, inner, outer, cy=0.55):
    g = cairo.RadialGradient(W/2, H*cy, 30, W/2, H*cy, H*0.8)
    g.add_color_stop_rgb(0, *inner); g.add_color_stop_rgb(1, *outer)
    c.set_source(g); c.paint()

def rays(c, cx, cy, n, col, a, rot):
    c.save(); c.translate(cx, cy); c.rotate(rot)
    for i in range(n):
        ang = i * 2*math.pi/n
        c.move_to(0, 0); c.line_to(math.cos(ang-0.025)*900, math.sin(ang-0.025)*900)
        c.line_to(math.cos(ang+0.025)*900, math.sin(ang+0.025)*900); c.close_path()
    g = cairo.RadialGradient(0, 0, 0, 0, 0, 700)
    g.add_color_stop_rgba(0, *col, a); g.add_color_stop_rgba(1, *col, 0)
    c.set_source(g); c.fill(); c.restore()

random.seed(7)
EMBERS = [(random.random()*W, random.random()*H, random.uniform(0.8, 2.6),
           random.uniform(15, 50), random.random()*6.28) for _ in range(70)]

def embers(c, tm, col=(1, 0.7, 0.3), up=True):
    for x, y, r, sp, ph in EMBERS:
        yy = (y - tm*sp) % H if up else (y + tm*sp) % H
        xx = x + math.sin(tm*1.3 + ph)*12
        a = 0.35 + 0.35*math.sin(tm*3 + ph)
        g = cairo.RadialGradient(xx, yy, 0, xx, yy, r*4)
        g.add_color_stop_rgba(0, *col, a); g.add_color_stop_rgba(1, *col, 0)
        c.set_source(g); c.arc(xx, yy, r*4, 0, 6.29); c.fill()

def vignette(c):
    g = cairo.RadialGradient(W/2, H/2, H*0.3, W/2, H/2, H*0.75)
    g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0, 0, 0, 0.75)
    c.set_source(g); c.paint()

def glow(c, x, y, r, col, a):
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, *col, a); g.add_color_stop_rgba(1, *col, 0)
    c.set_source(g); c.arc(x, y, r, 0, 6.29); c.fill()

def outline_fill(c, fill, stroke=(0.12, 0.06, 0.03), lw=4):
    c.set_source_rgb(*fill); c.fill_preserve()
    c.set_source_rgb(*stroke); c.set_line_width(lw); c.stroke()

def label(c, text, x, y, size=17, fg=(0.15, 0.08, 0.04), bgc=(0.98, 0.93, 0.8), red=False):
    c.select_font_face(LABEL_FONT); c.set_font_size(size)
    e = c.text_extents(text)
    w, h = e.x_advance + 16, size + 12
    c.rectangle(x - w/2, y - h/2, w, h)
    outline_fill(c, (0.85, 0.15, 0.1) if red else bgc, lw=2.5)
    c.set_source_rgb(*((1, 1, 1) if red else fg))
    c.move_to(x - e.x_advance/2, y + size*0.36); c.show_text(text)

# ---------------------------------------------------------------- caption
def caption(c, text, lt, size=46, y0=95):
    c.select_font_face(TITLE_FONT); c.set_font_size(size)
    words, hl = [], False
    for tok in re.findall(r"\[|\]|[^\s\[\]]+", text):
        if tok == "[": hl = True; continue
        if tok == "]": hl = False; continue
        if re.fullmatch(r"[,.:;!?]+", tok) and words:
            words[-1] = (words[-1][0] + tok, words[-1][1]); continue
        words.append((tok, hl))
    sp = c.text_extents(" ").x_advance * 1.1
    lines, cur, cw = [], [], 0
    for wd, h in words:
        ww = c.text_extents(wd).x_advance
        if cur and cw + sp + ww > W - 50:
            lines.append((cur, cw)); cur, cw = [], 0
        cw += (sp if cur else 0) + ww; cur.append((wd, h, ww))
    if cur: lines.append((cur, cw))
    s = 0.8 + 0.2*ease(lt/0.25)
    a = min(1, lt/0.12)
    c.save(); c.translate(W/2, y0 + len(lines)*size*0.6); c.scale(s, s)
    c.translate(-W/2, -(y0 + len(lines)*size*0.6))
    for i, (ln, lw_) in enumerate(lines):
        x = W/2 - lw_/2; y = y0 + i*size*1.22 + size
        for wd, h, ww in ln:
            c.move_to(x, y); c.text_path(wd)
            c.set_source_rgba(0.08, 0.03, 0.01, a); c.set_line_width(9); c.set_line_join(cairo.LINE_JOIN_ROUND); c.stroke_preserve()
            c.set_source_rgba(*(YEL if h else WHITE), a); c.fill()
            x += ww + sp
    c.restore()

# ---------------------------------------------------------------- character
SKIN = (0.93, 0.78, 0.64)
def person(c, cx, cy, s, thin=0.0, mood="neutral", tm=0, shirt=(0.25, 0.48, 0.28), hair_loss=0.0):
    c.save(); c.translate(cx, cy); c.scale(s, s)
    # shirt / shoulders
    c.move_to(-170, 260); c.curve_to(-170, 150, -110, 120, -55, 112)
    c.line_to(55, 112); c.curve_to(110, 120, 170, 150, 170, 260); c.close_path()
    outline_fill(c, shirt)
    for i in range(4):  # lacing
        y = 140 + i*24; c.move_to(-8, y); c.line_to(8, y+14); c.move_to(8, y); c.line_to(-8, y+14)
    c.set_source_rgb(0.95, 0.9, 0.8); c.set_line_width(2.5); c.stroke()
    # neck
    nw = 34 - 10*thin
    c.rectangle(-nw, 60, nw*2, 60); outline_fill(c, SKIN, lw=3)
    if thin > 0.3:
        c.move_to(-nw+8, 70); c.line_to(-nw+14, 112); c.move_to(nw-8, 70); c.line_to(nw-14, 112)
        c.set_source_rgba(0.5, 0.3, 0.2, 0.6); c.set_line_width(2); c.stroke()
    # head
    hw = 92 - 16*thin
    c.save(); c.scale(1, 1.25)
    c.move_to(-hw, -20); c.curve_to(-hw, -110, hw, -110, hw, -20)
    c.curve_to(hw, 40, hw*0.6 - 10*thin, 78, 0, 82); c.curve_to(-hw*0.6 + 10*thin, 78, -hw, 40, -hw, -20)
    c.restore()
    skin = (lerp(SKIN[0], 0.82, thin), lerp(SKIN[1], 0.74, thin), lerp(SKIN[2], 0.6, thin))
    outline_fill(c, skin)
    # hair
    if hair_loss < 1:
        c.save(); c.scale(1, 1.25)
        c.move_to(-hw-4, -10); c.curve_to(-hw-6, -118, hw+6, -118, hw+4, -10)
        c.curve_to(hw-10, -60, 20, -70, -30, -55); c.curve_to(-60, -45, -hw+10, -40, -hw-4, -10)
        c.restore()
        c.set_source_rgba(0.42, 0.27, 0.15, 1 - hair_loss*0.7); c.fill_preserve()
        c.set_source_rgb(0.12, 0.06, 0.03); c.set_line_width(4); c.stroke()
    # sunken cheeks / cheekbones
    if thin > 0:
        for sx in (-1, 1):
            c.move_to(sx*(hw-18), 10); c.curve_to(sx*(hw-30), 40, sx*(hw-34), 55, sx*(hw-40), 75)
            c.set_source_rgba(0.45, 0.28, 0.18, 0.7*thin); c.set_line_width(3); c.stroke()
            glow(c, sx*(hw-32), 45, 30, (0.45, 0.25, 0.2), 0.35*thin)
    # eyes
    for sx in (-1, 1):
        ex, ey = sx*36, -22
        if thin > 0:
            glow(c, ex, ey+6, 34, (0.35, 0.18, 0.22), 0.55*thin)
        c.save(); c.translate(ex, ey); c.scale(1, 0.75 if mood != "tired" else 0.38)
        c.arc(0, 0, 17, 0, 6.29); c.restore(); outline_fill(c, (1, 0.98, 0.95), lw=3)
        pr = 7 if mood != "fear" else 5
        c.arc(ex, ey + (3 if mood == "tired" else 0), pr, 0, 6.29); c.set_source_rgb(0.25, 0.15, 0.08); c.fill()
        if mood == "tired":
            c.move_to(ex-18, ey-1); c.line_to(ex+18, ey-1); c.set_source_rgb(0.12, 0.06, 0.03); c.set_line_width(3.5); c.stroke()
        # brows
        tilt = {"fear": 10, "sad": 9, "tired": 4}.get(mood, 0)
        c.move_to(ex - 20*sx, ey - 26 + (tilt if sx < 0 else 0) * 0 );
        c.move_to(ex - 20, ey - 26 - (tilt if sx > 0 else -tilt)*0.5*(-1 if sx > 0 else 1))
        c.line_to(ex + 20, ey - 26 + (tilt if sx > 0 else -tilt)*0.5*(-1 if sx > 0 else 1))
        c.set_source_rgb(0.3, 0.18, 0.1); c.set_line_width(5); c.stroke()
    # nose
    c.move_to(0, -10); c.line_to(-8, 22); c.line_to(4, 24)
    c.set_source_rgb(0.5, 0.3, 0.2); c.set_line_width(3); c.stroke()
    # mouth
    if mood == "fear":
        c.save(); c.translate(0, 52); c.scale(1, 1.3 + 0.1*math.sin(tm*20)); c.arc(0, 0, 18, 0, 6.29); c.restore()
        outline_fill(c, (0.45, 0.08, 0.08), lw=3)
    elif mood in ("sad", "tired"):
        c.move_to(-22, 58); c.curve_to(-10, 46, 10, 46, 22, 58)
        c.set_source_rgb(0.4, 0.15, 0.12); c.set_line_width(4); c.stroke()
    else:
        c.move_to(-22, 52); c.line_to(22, 52); c.set_source_rgb(0.4, 0.15, 0.12); c.set_line_width(4); c.stroke()
    # ears
    for sx in (-1, 1):
        c.save(); c.translate(sx*(hw+4), -8); c.scale(0.6, 1); c.arc(0, 0, 18, 0, 6.29); c.restore()
        outline_fill(c, skin, lw=3)
    c.restore()

# ---------------------------------------------------------------- scenes
def sc_hook(c, lt, tm):
    bg(c, (0.45, 0.2, 0.07), (0.07, 0.03, 0.02))
    rays(c, W/2, 560, 28, (1, 0.6, 0.2), 0.18, tm*0.1)
    embers(c, tm)
    zoom = 1 + 0.06*lt
    person(c, W/2, 580, 1.25*zoom, thin=0.9, mood="sad", tm=tm)
    # empty plate
    py = 900
    c.save(); c.translate(W/2, py); c.scale(1, 0.32); c.arc(0, 0, 150, 0, 6.29); c.restore()
    outline_fill(c, (0.93, 0.9, 0.85))
    c.save(); c.translate(W/2, py); c.scale(1, 0.32); c.arc(0, 0, 100, 0, 6.29); c.restore()
    c.set_source_rgba(0.6, 0.55, 0.5, 0.5); c.set_line_width(3); c.stroke()
    for sx in (-1, 1):
        c.rectangle(W/2 + sx*190 - 6, py - 60, 12, 120); outline_fill(c, (0.75, 0.75, 0.78), lw=3)

def sc_calendar(c, lt, tm):
    bg(c, (0.25, 0.12, 0.08), (0.05, 0.02, 0.02))
    embers(c, tm)
    day = int(1 + 59*ease(lt*1.05))
    x0, y0, w, h = W/2 - 170, 380, 340, 380
    glow(c, W/2, 570, 330, (1, 0.6, 0.2), 0.25)
    c.rectangle(x0, y0, w, h); outline_fill(c, (0.97, 0.94, 0.88), lw=5)
    c.rectangle(x0, y0, w, 90); outline_fill(c, (0.8, 0.18, 0.12), lw=5)
    for i in range(5):
        c.arc(x0 + 50 + i*60, y0, 10, 0, 6.29); outline_fill(c, (0.3, 0.3, 0.32), lw=3)
    c.select_font_face(LABEL_FONT); c.set_font_size(38); c.set_source_rgb(1, 1, 1)
    t = "ДЕНЬ"; e = c.text_extents(t); c.move_to(W/2 - e.x_advance/2, y0 + 62); c.show_text(t)
    c.select_font_face(TITLE_FONT); c.set_font_size(170); c.set_source_rgb(0.2, 0.08, 0.05)
    t = str(day); e = c.text_extents(t); c.move_to(W/2 - e.x_advance/2 - e.x_bearing, y0 + 300); c.show_text(t)
    # torn pages falling
    for k in range(3):
        p = (lt*3 + k/3) % 1
        c.save(); c.translate(W/2 + 120 + p*120, y0 + 50 + p*500); c.rotate(p*2.5 + k)
        c.rectangle(-50, -40, 100, 80); c.set_source_rgba(0.95, 0.9, 0.85, 1 - p); c.fill(); c.restore()

def body(c, cx, cy, s, a=1.0):
    c.save(); c.translate(cx, cy); c.scale(s, s)
    c.arc(0, -250, 55, 0, 6.29)
    c.move_to(-60, -185); c.line_to(60, -185); c.line_to(110, -170); c.line_to(140, 40); c.line_to(105, 45)
    c.line_to(85, -90); c.line_to(80, 60); c.line_to(95, 330); c.line_to(25, 330); c.line_to(0, 90)
    c.line_to(-25, 330); c.line_to(-95, 330); c.line_to(-80, 60); c.line_to(-85, -90); c.line_to(-105, 45)
    c.line_to(-140, 40); c.line_to(-110, -170); c.close_path()
    c.set_source_rgba(0.95, 0.75, 0.55, 0.18*a); c.fill_preserve()
    c.set_source_rgba(1, 0.8, 0.5, 0.8*a); c.set_line_width(3); c.stroke()
    c.restore()

def sc_glucose(c, lt, tm):
    bg(c, (0.28, 0.14, 0.06), (0.05, 0.02, 0.02))
    embers(c, tm)
    body(c, W/2, 640, 1.0)
    # liver
    c.save(); c.translate(W/2 - 10, 600)
    c.move_to(-70, -10); c.curve_to(-60, -50, 70, -50, 80, -20); c.curve_to(60, 20, -20, 40, -70, -10); c.close_path()
    outline_fill(c, (0.6, 0.2, 0.18), lw=3); c.restore()
    label(c, "ПЕЧЕНЬ", W/2 - 10, 650, 15)
    # glucose particles flowing up to brain / out
    for i in range(26):
        p = (lt*1.4 + i/26) % 1
        ang = i*2.4
        x = W/2 - 10 + math.cos(ang)*p*220; y = 590 - p*260 + math.sin(ang)*p*120
        glow(c, x, y, 14, (1, 0.85, 0.3), 0.9*(1 - p))
        c.arc(x, y, 4, 0, 6.29); c.set_source_rgba(1, 0.95, 0.6, 1 - p); c.fill()
    label(c, "ГЛЮКОЗА", W/2 + 150, 470, 16)

def sc_battery(c, lt, tm):
    bg(c, (0.22, 0.1, 0.06), (0.04, 0.02, 0.02))
    embers(c, tm)
    lvl = 1 - ease(lt*1.1)
    x0, y0, w, h = W/2 - 110, 360, 220, 420
    c.rectangle(W/2 - 45, y0 - 34, 90, 40); outline_fill(c, (0.5, 0.5, 0.52), lw=4)
    c.rectangle(x0, y0, w, h); outline_fill(c, (0.15, 0.12, 0.12), lw=6)
    col = (lerp(0.9, 0.3, lvl), lerp(0.15, 0.85, lvl), 0.15)
    fh = (h - 24) * lvl
    if fh > 1:
        c.rectangle(x0 + 12, y0 + h - 12 - fh, w - 24, fh); c.set_source_rgb(*col); c.fill()
        glow(c, W/2, y0 + h - fh/2, 200, col, 0.25)
    if lvl < 0.2 and int(tm*6) % 2:
        c.select_font_face(TITLE_FONT); c.set_font_size(90); c.set_source_rgb(1, 0.3, 0.2)
        e = c.text_extents("!"); c.move_to(W/2 - e.x_advance/2, y0 + 260); c.show_text("!")
    c.select_font_face(LABEL_FONT); c.set_font_size(30); c.set_source_rgb(1, 1, 1)
    t = f"{int(lvl*100)}%"; e = c.text_extents(t); c.move_to(W/2 - e.x_advance/2, y0 + h + 60); c.show_text(t)
    label(c, "ГЛИКОГЕН", W/2, y0 + h + 110, 18)

def sc_fat(c, lt, tm):
    bg(c, (0.4, 0.18, 0.05), (0.06, 0.02, 0.01))
    rays(c, W/2, 600, 24, (1, 0.6, 0.2), 0.12, -tm*0.1)
    embers(c, tm)
    random.seed(3)
    for i in range(22):
        x = random.uniform(70, W - 70); y = random.uniform(380, 900)
        r0 = random.uniform(32, 60)
        r = r0 * (1 - 0.6*ease(lt*1.2 - random.random()*0.3))
        glow(c, x, y, r*1.6, (1, 0.6, 0.1), 0.25)
        c.arc(x, y, r, 0, 6.29); outline_fill(c, (1, 0.86, 0.4), (0.5, 0.3, 0.05), 3)
        c.arc(x - r*0.3, y - r*0.3, r*0.22, 0, 6.29); c.set_source_rgba(1, 1, 0.9, 0.7); c.fill()
    label(c, "ЖИРОВЫЕ КЛЕТКИ", W/2, 950, 18)

def brain(c, cx, cy, s, pulse=0):
    c.save(); c.translate(cx, cy); c.scale(s*(1 + pulse), s*(1 + pulse))
    c.save(); c.scale(1, 0.78); c.arc(0, 0, 120, 0, 6.29); c.restore()
    outline_fill(c, (0.95, 0.65, 0.72), lw=5)
    c.move_to(0, -92); c.curve_to(10, -40, -10, 40, 0, 92); c.set_source_rgb(0.6, 0.3, 0.38); c.set_line_width(4); c.stroke()
    random.seed(11)
    for i in range(16):
        x = random.uniform(-95, 95); y = random.uniform(-65, 65)
        c.move_to(x - 20, y); c.curve_to(x - 8, y - 16, x + 8, y + 16, x + 20, y)
        c.set_source_rgb(0.7, 0.38, 0.46); c.set_line_width(3.5); c.stroke()
    c.restore()

def sc_ketones(c, lt, tm):
    bg(c, (0.25, 0.1, 0.22), (0.04, 0.02, 0.05))
    rays(c, W/2, 480, 30, (0.8, 0.5, 1), 0.15, tm*0.08)
    embers(c, tm, (0.9, 0.7, 1))
    glow(c, W/2, 470, 260, (0.9, 0.6, 1), 0.3)
    brain(c, W/2, 470, 1.25, 0.03*math.sin(tm*6))
    for i in range(14):
        p = (lt*1.5 + i/14) % 1
        x = W/2 + math.sin(i*1.7)*180*(1 - p); y = 900 - p*400
        c.save(); c.translate(x, y); c.scale(0.7, 0.7)
        c.move_to(0, -18); c.curve_to(14, 0, 14, 16, 0, 18); c.curve_to(-14, 16, -14, 0, 0, -18)
        c.restore(); c.set_source_rgba(1, 0.8, 0.3, 1 - p*0.6); c.fill()
    label(c, "КЕТОНЫ", W/2 + 150, 820, 18)
    label(c, "ПЕЧЕНЬ", W/2 - 150, 900, 16)

def sc_tired(c, lt, tm):
    bg(c, (0.2, 0.15, 0.25), (0.03, 0.02, 0.05))
    embers(c, tm, (0.7, 0.7, 1))
    sway = math.sin(tm*1.8)*0.04
    c.save(); c.translate(W/2, 640); c.rotate(sway); c.translate(-W/2, -640)
    person(c, W/2, 600, 1.3, thin=0.55, mood="tired", tm=tm, shirt=(0.22, 0.35, 0.55))
    c.restore()
    c.select_font_face(TITLE_FONT)
    for k in range(3):
        p = (lt*1.2 + k/3) % 1
        c.set_font_size(28 + 22*p); c.set_source_rgba(0.85, 0.85, 1, 1 - p)
        c.move_to(W/2 + 120 + p*60, 470 - p*140); c.show_text("z")

def arm(c, cx, cy, m):
    c.save(); c.translate(cx, cy)
    # upper arm with biceps bulge m (0..1)
    c.move_to(-200, -40); c.curve_to(-120, -40 - 70*m, 0, -40 - 80*m, 60, -30)
    c.line_to(130, -140); c.line_to(185, -110); c.line_to(100, 30)
    c.curve_to(20, 50, -120, 45, -200, 40); c.close_path()
    outline_fill(c, SKIN)
    c.save(); c.translate(168, -152); c.rotate(-0.6); c.scale(1.1, 0.9); c.arc(0, 0, 42, 0, 6.29); c.restore()
    outline_fill(c, SKIN)
    for k in range(3):
        c.move_to(150 + k*14, -185 + k*6); c.line_to(160 + k*14, -168 + k*6)
    c.set_source_rgb(0.5, 0.3, 0.2); c.set_line_width(3); c.stroke()
    # muscle inside
    c.save(); c.translate(-60, -10); c.scale(1, 0.35 + 0.45*m); c.arc(0, 0, 90, 0, 6.29); c.restore()
    c.set_source_rgba(0.8, 0.25, 0.25, 0.55); c.fill()
    c.restore()

def sc_muscle(c, lt, tm):
    bg(c, (0.35, 0.1, 0.07), (0.05, 0.02, 0.02))
    embers(c, tm)
    m = 1 - ease(lt*1.1)
    glow(c, W/2, 620, 300, (1, 0.4, 0.2), 0.2)
    arm(c, W/2 + 10, 640, m)
    for i in range(10):
        p = (lt*1.6 + i/10) % 1
        x = W/2 - 50 + math.cos(i)*p*160; y = 620 - p*180
        c.arc(x, y, 6, 0, 6.29); c.set_source_rgba(1, 0.4, 0.3, 1 - p); c.fill()
    label(c, "МЫШЦЫ ТАЮТ", W/2, 820, 18)

def heart(c, cx, cy, s):
    c.save(); c.translate(cx, cy); c.scale(s, s)
    c.move_to(0, 60); c.curve_to(-120, -20, -80, -110, 0, -55); c.curve_to(80, -110, 120, -20, 0, 60)
    c.restore()

def sc_heart(c, lt, tm):
    bg(c, (0.4, 0.06, 0.06), (0.06, 0.01, 0.01))
    embers(c, tm, (1, 0.4, 0.4))
    beat = math.exp(-((tm*1.6) % 1)*7)
    s = (2.0 - 0.6*ease(lt)) * (1 + 0.08*beat)
    glow(c, W/2, 590, 260*s/2, (1, 0.2, 0.2), 0.45)
    heart(c, W/2, 600, s); outline_fill(c, (0.85, 0.12, 0.15), lw=6)
    heart(c, W/2 - 20*s, 585, s*0.35); c.set_source_rgba(1, 1, 1, 0.25); c.fill()
    label(c, "МИОКАРД ИСТОНЧАЕТСЯ", W/2, 860, 17)

def sc_immune(c, lt, tm):
    bg(c, (0.1, 0.22, 0.2), (0.01, 0.04, 0.04))
    embers(c, tm, (0.5, 1, 0.7))
    cx, cy = W/2, 600
    c.save(); c.translate(cx, cy)
    c.move_to(0, -160); c.line_to(130, -110); c.curve_to(130, 40, 70, 120, 0, 170)
    c.curve_to(-70, 120, -130, 40, -130, -110); c.close_path(); c.restore()
    outline_fill(c, (0.3, 0.6, 0.9), lw=6)
    crack = ease(lt*1.3)
    c.move_to(cx, cy - 160)
    pts = [(10, -100), (-20, -40), (25, 10), (-15, 70), (10, 170)]
    for i, (dx, dy) in enumerate(pts):
        if i/len(pts) <= crack: c.line_to(cx + dx, cy + dy)
    c.set_source_rgb(0.1, 0.05, 0.03); c.set_line_width(6); c.stroke()
    random.seed(5)
    for i in range(9):
        ang = random.random()*6.28; d = 330 - 120*ease(lt)
        x = cx + math.cos(ang + tm*0.3)*d; y = cy + math.sin(ang + tm*0.3)*d*0.9
        for k in range(10):
            a = k*0.628 + tm
            c.move_to(x, y); c.line_to(x + math.cos(a)*30, y + math.sin(a)*30)
        c.set_source_rgb(0.4, 0.8, 0.2); c.set_line_width(3); c.stroke()
        c.arc(x, y, 20, 0, 6.29); outline_fill(c, (0.55, 0.9, 0.3), lw=3)
        c.arc(x - 6, y - 4, 4, 0, 6.29); c.arc(x + 6, y - 4, 4, 0, 6.29); c.set_source_rgb(0.1, 0.1, 0.05); c.fill()
    label(c, "ИНФЕКЦИИ", W/2, 900, 18, red=True)

def sc_hair(c, lt, tm):
    bg(c, (0.28, 0.16, 0.1), (0.05, 0.03, 0.02))
    embers(c, tm)
    person(c, W/2, 600, 1.3, thin=0.75, mood="sad", tm=tm, hair_loss=ease(lt)*0.8)
    random.seed(9)
    for i in range(18):
        st = random.random()*0.6
        p = max(0, lt - st)*1.6
        if p <= 0: continue
        x = W/2 + random.uniform(-110, 110) + math.sin(tm*3 + i)*15; y = 440 + p*500
        c.move_to(x, y); c.curve_to(x + 10, y + 10, x - 10, y + 20, x + 5, y + 30)
        c.set_source_rgba(0.42, 0.27, 0.15, max(0, 1 - p)); c.set_line_width(2.5); c.stroke()

def sc_cold(c, lt, tm):
    bg(c, (0.12, 0.2, 0.35), (0.01, 0.03, 0.07))
    embers(c, tm, (0.8, 0.9, 1), up=False)
    tx, ty = W/2, 330
    temp = 1 - 0.55*ease(lt)
    c.rectangle(tx - 30, ty, 60, 470); outline_fill(c, (0.95, 0.95, 1), lw=5)
    c.arc(tx, ty + 520, 60, 0, 6.29); outline_fill(c, (0.25, 0.55, 0.95), lw=5)
    fh = 420*temp
    c.rectangle(tx - 14, ty + 470 - fh, 28, fh + 30)
    c.set_source_rgb(lerp(0.25, 0.9, temp), lerp(0.55, 0.2, temp), lerp(0.95, 0.15, temp)); c.fill()
    for i in range(8):
        c.move_to(tx + 30, ty + 30 + i*55); c.line_to(tx + 55, ty + 30 + i*55)
    c.set_source_rgb(0.95, 0.95, 1); c.set_line_width(3); c.stroke()
    c.select_font_face(LABEL_FONT); c.set_font_size(32); c.set_source_rgb(1, 1, 1)
    t = f"{36.6 - 2.6*ease(lt):.1f}°"; c.move_to(tx + 75, ty + 470 - fh + 12); c.show_text(t)
    for i in range(6):  # snowflakes
        x = 80 + i*85; y = (200 + i*140 + tm*40) % H
        c.save(); c.translate(x, y); c.rotate(tm)
        for k in range(3):
            c.rotate(1.047); c.move_to(-16, 0); c.line_to(16, 0)
        c.restore()
    c.set_source_rgba(0.9, 0.95, 1, 0.8); c.set_line_width(3); c.stroke()

def ecg(c, lt, tm, flat=0.0, irregular=0.0):
    y0 = 600
    c.set_line_width(5); c.set_line_join(cairo.LINE_JOIN_ROUND)
    xs = range(0, W + 1, 3)
    pts = []
    for x in xs:
        u = x/W*3.0 + tm*1.2
        v = 0
        k0 = int(u/0.9)
        beats = []
        for k in range(k0 - 2, k0 + 2):
            random.seed(k); beats.append(k*0.9 + random.uniform(-0.3, 0.3)*irregular)
        for b in beats:
            d = u - b
            amp = (1 - flat) * (1 + irregular*math.sin(b*7)*0.6)
            v += amp*(-140*math.exp(-(d/0.025)**2) + 50*math.exp(-((d-0.06)/0.03)**2) - 25*math.exp(-((d-0.3)/0.07)**2))
        pts.append((x, y0 + v))
    for lw_, col, a in ((16, (0.3, 1, 0.4), 0.2), (5, (0.5, 1, 0.55), 1)):
        c.move_to(*pts[0])
        for p in pts[1:]: c.line_to(*p)
        c.set_source_rgba(*col, a); c.set_line_width(lw_); c.stroke()

def grid(c):
    c.set_source_rgba(0.2, 0.6, 0.3, 0.12); c.set_line_width(1)
    for x in range(0, W, 32): c.move_to(x, 300); c.line_to(x, 900)
    for y in range(300, 901, 32): c.move_to(0, y); c.line_to(W, y)
    c.stroke()

def sc_arrhythmia(c, lt, tm):
    bg(c, (0.05, 0.15, 0.08), (0.01, 0.03, 0.02))
    grid(c)
    ecg(c, lt, tm, irregular=0.4 + 0.6*lt)
    heart(c, W/2, 820, 0.7*(1 + 0.15*math.exp(-((tm*1.3) % 1)*6)))
    outline_fill(c, (0.85, 0.12, 0.15), lw=4)
    label(c, "АРИТМИЯ", W/2, 930, 18, red=True)

def skull(c, cx, cy, s):
    c.save(); c.translate(cx, cy); c.scale(s, s)
    c.arc(0, 0, 50, math.pi*0.85, math.pi*2.15); c.line_to(30, 55); c.line_to(-30, 55); c.close_path()
    outline_fill(c, (0.96, 0.93, 0.86), lw=4)
    for sx in (-1, 1):
        c.arc(sx*20, 5, 13, 0, 6.29); c.set_source_rgb(0.1, 0.05, 0.03); c.fill()
    c.move_to(0, 22); c.line_to(-7, 34); c.line_to(7, 34); c.close_path(); c.fill()
    for i in range(-2, 3):
        c.move_to(i*10, 45); c.line_to(i*10, 56)
    c.set_line_width(2.5); c.stroke()
    c.restore()

def sc_flat(c, lt, tm):
    bg(c, (0.05, 0.1, 0.06), (0.01, 0.02, 0.01))
    grid(c)
    ecg(c, lt, tm, flat=ease(lt*2.2))
    if lt > 0.5:
        a = ease((lt - 0.5)/0.3)
        c.set_source_rgba(0.7, 0.05, 0.05, 0.25*a*(0.6 + 0.4*math.sin(tm*8))); c.paint()
        skull(c, W/2, 800, 1.6*a)

def sc_leningrad(c, lt, tm):
    bg(c, (0.18, 0.2, 0.28), (0.02, 0.02, 0.04), cy=0.4)
    embers(c, tm, (0.9, 0.95, 1), up=False)
    # city silhouette
    c.move_to(0, 760)
    sky = [(0, 640), (60, 640), (60, 600), (110, 600), (110, 660), (160, 660), (180, 470), (200, 660),
           (250, 660), (250, 580), (300, 580), (300, 620), (360, 620), (360, 520), (378, 430), (396, 520), (396, 640),
           (460, 640), (460, 590), (520, 590), (520, 650), (576, 650), (576, 760)]
    for p in sky: c.line_to(*p)
    c.close_path(); c.set_source_rgb(0.05, 0.05, 0.08); c.fill()
    c.rectangle(0, 760, W, H - 760); c.set_source_rgb(0.85, 0.88, 0.95); c.fill()
    # scale with bread
    sx, sy = W/2, 880
    c.rectangle(sx - 130, sy - 10, 260, 16); outline_fill(c, (0.6, 0.6, 0.65), lw=3)
    c.rectangle(sx - 90, sy + 6, 180, 70); outline_fill(c, (0.45, 0.45, 0.5), lw=3)
    pop = ease(lt/0.3)
    c.save(); c.translate(sx, sy - 10); c.scale(pop, pop)
    c.move_to(-45, 0); c.line_to(-45, -40); c.curve_to(-45, -70, 45, -70, 45, -40); c.line_to(45, 0); c.close_path()
    outline_fill(c, (0.45, 0.32, 0.22), lw=4)
    c.restore()
    c.select_font_face(TITLE_FONT); c.set_font_size(30); c.set_source_rgb(1, 0.95, 0.85)
    t = "125 г"; e = c.text_extents(t); c.move_to(sx - e.x_advance/2, sy + 52); c.show_text(t)
    label(c, "ПАЁК НА ДЕНЬ", W/2, 700, 17)

def sc_candles(c, lt, tm):
    bg(c, (0.25, 0.12, 0.05), (0.03, 0.01, 0.01))
    embers(c, tm)
    n = 15
    shown = int(n*ease(lt*1.3)) + 1
    for i in range(min(n, shown)):
        col_, row = i % 5, i // 5
        x = 90 + col_*99; y = 470 + row*160
        fl = 1 + 0.15*math.sin(tm*12 + i)
        glow(c, x, y - 40, 60, (1, 0.7, 0.3), 0.5)
        c.rectangle(x - 13, y - 25, 26, 90); outline_fill(c, (0.97, 0.94, 0.85), lw=3)
        c.save(); c.translate(x, y - 35); c.scale(1, fl)
        c.move_to(0, -26); c.curve_to(13, -8, 9, 10, 0, 10); c.curve_to(-9, 10, -13, -8, 0, -26); c.restore()
        c.set_source_rgb(1, 0.8, 0.3); c.fill()

def sc_globe(c, lt, tm):
    bg(c, (0.3, 0.15, 0.05), (0.04, 0.02, 0.01))
    rays(c, W/2, 560, 30, (1, 0.7, 0.3), 0.15, tm*0.1)
    embers(c, tm)
    # row of 11 people, one highlighted
    for i in range(11):
        row, col_ = (0, i) if i < 6 else (1, i - 6)
        n_in_row = 6 if row == 0 else 5
        x = W/2 + (col_ - (n_in_row - 1)/2)*82; y = 520 + row*190
        pop = ease((lt - i*0.035)/0.15)
        if pop <= 0: continue
        hl = (i == 10)
        colr = (0.9, 0.2, 0.15) if hl else (0.95, 0.88, 0.75)
        c.save(); c.translate(x, y); c.scale(pop*(1.15 if hl and lt > 0.6 else 1), pop)
        if hl and lt > 0.6: glow(c, 0, 0, 90, (1, 0.3, 0.2), 0.5)
        c.arc(0, -48, 20, 0, 6.29); outline_fill(c, colr, lw=3)
        c.move_to(-30, 50); c.curve_to(-30, -20, 30, -20, 30, 50); c.close_path(); outline_fill(c, colr, lw=3)
        c.restore()
    if lt > 0.6:
        label(c, "≈ 700 МЛН ЧЕЛОВЕК", W/2, 900, 19, red=True)

SCENES = [
    ("Голод убивает [медленно] и мучительно", sc_hook),
    ("Без еды человек живёт [30–60 дней]", sc_calendar),
    ("День 1: тело сжигает [глюкозу]", sc_glucose),
    ("Запасов гликогена хватает [на сутки]", sc_battery),
    ("Дни 2–3: в топку идёт [жир]", sc_fat),
    ("Печень варит [кетоны] — топливо для мозга", sc_ketones),
    ("Голод [стихает], приходит слабость", sc_tired),
    ("Жир кончается — тело ест [мышцы]", sc_muscle),
    ("А [сердце] — тоже мышца", sc_heart),
    ("Иммунитет [рушится]", sc_immune),
    ("Кожа сохнет, волосы [выпадают]", sc_hair),
    ("Тело [мёрзнет]: на тепло нет сил", sc_cold),
    ("Сердце [сбивается] с ритма", sc_arrhythmia),
    ("Финал — [остановка сердца] или инфекция", sc_flat),
    ("Ленинград, 1941: хлеба — [125 грамм] в день", sc_leningrad),
    ("Блокада унесла [сотни тысяч] жизней", sc_candles),
    ("Сегодня голодает [каждый 11-й] человек на Земле", sc_globe),
]
DUR = [2.9]*16 + [TOTAL - 2.9*16]

def frame(c, tm):
    acc = 0
    for i, (txt, fn) in enumerate(SCENES):
        if tm < acc + DUR[i] or i == len(SCENES) - 1: break
        acc += DUR[i]
    d = DUR[i]; st = tm - acc; lt = st/d
    c.save()
    # slight punch-in zoom on each cut
    z = 1.04 - 0.04*ease(st/0.35)
    c.translate(W/2, H/2); c.scale(z, z); c.translate(-W/2, -H/2)
    fn(c, lt, tm)
    c.restore()
    vignette(c)
    caption(c, txt, st)
    # flash at cut
    if st < 0.1: c.set_source_rgba(1, 0.9, 0.7, 0.35*(1 - st/0.1)); c.paint()
    if tm > TOTAL - 0.6: c.set_source_rgba(0, 0, 0, (tm - (TOTAL - 0.6))/0.6); c.paint()
    # progress bar
    c.rectangle(0, H - 8, W*tm/TOTAL, 8); c.set_source_rgb(*YEL); c.fill()

if __name__ == "__main__":
    out = sys.argv[1]
    only = float(sys.argv[2]) if len(sys.argv) > 2 else None
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, PW, PH)
    c = cairo.Context(surf); c.scale(SCALE, SCALE)
    if only is not None:
        frame(c, only); surf.write_to_png(out); sys.exit()
    p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{PW}x{PH}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18",
                          "-preset", "medium", out], stdin=subprocess.PIPE)
    for f in range(int(TOTAL*FPS)):
        c.set_operator(cairo.OPERATOR_SOURCE); c.set_source_rgb(0, 0, 0); c.paint(); c.set_operator(cairo.OPERATOR_OVER)
        frame(c, f/FPS); surf.flush()
        p.stdin.write(bytes(surf.get_data()))
    p.stdin.close(); p.wait()
