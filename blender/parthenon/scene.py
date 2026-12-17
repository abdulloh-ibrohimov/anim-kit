# Parthenon build-up. Blender (bpy) scene + per-frame animation (EEVEE on GPU, Cycles fallback).
# blender -b -P scene.py -- OUTDIR f0 f1 [step]      or      -- OUTDIR t 1.5 9.6 ...
import bpy, math, random, sys, json, os, time
try: bpy.context.preferences.view.use_translate_new_dataname = False
except Exception: pass
import numpy as np
from mathutils import Vector, Matrix, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 24
VO = 0.3
RAW = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))
WORDS = [(w, a + VO, b + VO) for w, a, b in RAW]
def WT(word, k=0):
    return [a for w, a, b in WORDS if w.strip("«»!?.,…:") == word][k]
def WE(word, k=0):
    return [b for w, a, b in WORDS if w.strip("«»!?.,…:") == word][k]

# ---------------------------------------------------------------- timeline
T_QUARRY = WT("начинаешь")
T_BLOCK = WT("глыбы")
T_OX = WT("волы")
T_HILL = WT("вершине") - 0.1
T_LEVEL = WT("выравниваешь")
T_STEP1 = WT("ступень")
T_STEP2 = WT("ступенью")
T_STEP3 = WT("укладываешь")
T_COLS = WT("Потом")
T_DRUMS = WT("барабанов")
T_CRANE = WT("поднимаешь")
T_COINS = WT("кладёшь")
T_TRICK = WT("тут")
T_FAT = WT("толще")
T_TILT = WT("наклонена")
T_FLOOR = WT("пол")
T_FAR = WT("издалека")
T_EVEN = WT("идеально")
T_BEAMS = WT("Сверху")
T_FRIEZE = WT("фриз")
T_PROC = WT("праздничное")
T_PED = WT("треугольных")
T_GODS = WT("встают")
T_PAINT = WT("раскрашиваешь")
T_BLUE = WT("синий")
T_RED = WT("красный")
T_GOLD = WT("золотой")
T_INSIDE = WT("Внутри")
T_ATH = WT("Афину")
T_IVORY = WT("слоновой")
T_15 = WT("Всего")
T_READY = WT("Парфенон")
T_2000 = WT("Он")
T_BALL = WT("пока")
T_HIT = WE("ядро") + 0.05
TOTAL = T_HIT + 2.1

def cl(x, a=0.0, b=1.0): return max(a, min(b, x))
def ss(x): x = cl(x); return x*x*(3 - 2*x)
def eo(x): x = cl(x); return 1 - (1 - x)**3
def ei(x): x = cl(x); return x**3
def eio(x): x = cl(x); return 4*x**3 if x < .5 else 1 - (-2*x + 2)**3/2
def eback(x, s=1.9): x = cl(x) - 1; return x*x*((s + 1)*x + s) + 1
def ebounce(x):
    x = cl(x)
    if x < 0.72: return (x/0.72)**2
    y = (x - 0.86)/0.14; return 1 - 0.06*(1 - y*y)
def lerp(a, b, t): return a + (b - a)*t
def vlerp(a, b, t): return Vector(a).lerp(Vector(b), t)

rnd = random.Random(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene

# ---------------------------------------------------------------- materials
def PBSDF(nt):
    for n in nt.nodes:
        if n.type == "BSDF_PRINCIPLED": return n
    p = nt.nodes.new("ShaderNodeBsdfPrincipled"); o = [n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"]
    o = o[0] if o else nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(p.outputs[0], o.inputs[0]); return p
MATS = {}
def mat(name, col, rough=0.7, metal=0.0, emit=None, alpha=1.0, noise=None, sss=0.0):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; p = PBSDF(nt)
    p.inputs["Base Color"].default_value = (*col, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    if emit:
        p.inputs["Emission Color"].default_value = (*emit[0], 1); p.inputs["Emission Strength"].default_value = emit[1]
    if alpha < 1:
        p.inputs["Alpha"].default_value = alpha
        try: m.surface_render_method = "BLENDED"
        except Exception: pass
        try: m.blend_method = "BLEND"
        except Exception: pass
    if noise:
        tc = nt.nodes.new("ShaderNodeTexCoord"); nz = nt.nodes.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = noise[0]; nz.inputs["Detail"].default_value = 6
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].color = (*[c*noise[1] for c in col], 1)
        ramp.color_ramp.elements[1].color = (*[min(1, c*noise[2]) for c in col], 1)
        nt.links.new(tc.outputs["Object"], nz.inputs["Vector"]); nt.links.new(nz.outputs["Fac"], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], p.inputs["Base Color"])
    MATS[name] = m
    return m
def M(x, rough=0.7):
    if isinstance(x, bpy.types.Material): return x
    return mat("c%.3f_%.3f_%.3f" % tuple(x), x, rough)

MARBLE = (0.93, 0.9, 0.83)
M_MARB = mat("marble", MARBLE, 0.45, noise=(0.8, 0.9, 1.04))
M_MARB2 = mat("marble2", (0.86, 0.83, 0.76), 0.5, noise=(1.2, 0.88, 1.05))
M_QMARB = mat("qmarble", (0.9, 0.87, 0.8), 0.5, noise=(0.25, 0.72, 1.08))
M_QCUT = mat("qcut", (0.4, 0.37, 0.32), 0.8)
M_LIME = mat("lime", (0.78, 0.68, 0.5), 0.85, noise=(1.0, 0.85, 1.1))
M_ROCK = mat("rock", (0.6, 0.53, 0.44), 0.9, noise=(0.15, 0.78, 1.15))
M_ROCK2 = mat("rock2", (0.52, 0.46, 0.38), 0.9, noise=(0.4, 0.8, 1.15))
M_GROUND = mat("ground", (0.47, 0.42, 0.28), 0.95, noise=(0.02, 0.8, 1.15))
M_ROAD = mat("road", (0.66, 0.56, 0.4), 0.95, noise=(0.5, 0.85, 1.1))
M_CHAR = mat("char", (0.12, 0.1, 0.09), 0.9, noise=(1.5, 0.5, 2.6))
M_WOOD = mat("wood", (0.52, 0.34, 0.18), 0.8, noise=(3.0, 0.75, 1.2))
M_WOOD2 = mat("wood2", (0.38, 0.24, 0.12), 0.85, noise=(4.0, 0.7, 1.2))
M_ROPE = mat("rope", (0.62, 0.52, 0.34), 0.9)
M_IRON = mat("iron", (0.3, 0.3, 0.32), 0.4, metal=0.8)
M_DARK = mat("dark", (0.04, 0.035, 0.03), 0.9)
M_ROOF = mat("roofred", (0.68, 0.3, 0.17), 0.8, noise=(2.0, 0.8, 1.15))
M_WALLH = [mat("hw%d" % i, c, 0.85, noise=(1.0, 0.85, 1.1)) for i, c in enumerate([(0.9, 0.82, 0.66), (0.88, 0.7, 0.52), (0.82, 0.77, 0.68), (0.93, 0.87, 0.74)])]
M_TREE = mat("tree", (0.16, 0.26, 0.12), 0.9, noise=(2.0, 0.7, 1.3))
M_HILL = mat("hill", (0.42, 0.4, 0.3), 0.95, noise=(0.004, 0.8, 1.2))
M_DUST = mat("dust", (0.78, 0.72, 0.62), 1.0, alpha=0.16)
M_SMOKE = mat("smoke", (0.08, 0.07, 0.07), 1.0, alpha=0.55)
M_FIRE1 = mat("fire1", (1.0, 0.3, 0.03), 1.0, emit=((1.0, 0.12, 0.0), 2.2))
M_FIRE2 = mat("fire2", (1.0, 0.45, 0.05), 1.0, emit=((1.0, 0.38, 0.03), 3.5))
M_EMBER = mat("ember", (1.0, 0.5, 0.1), 1.0, emit=((1.0, 0.35, 0.04), 12.0))
M_WHITE = mat("eyew", (0.95, 0.95, 0.95), 0.3)
M_PUP = mat("pupil", (0.02, 0.02, 0.03), 0.2)
M_IRIS = mat("iris", (0.2, 0.38, 0.55), 0.3)
M_MOUTH = mat("mouth", (0.35, 0.08, 0.06), 0.5)
M_GOLDM = mat("goldmetal", (1.0, 0.6, 0.16), 0.28, metal=1.0)
M_IVORY = mat("ivory", (0.96, 0.86, 0.7), 0.35, noise=(3.0, 0.95, 1.03))
M_RED = mat("redline", (0.9, 0.05, 0.03), 0.4, emit=((1.0, 0.05, 0.02), 4.0))
M_BALL = mat("ball", (0.05, 0.05, 0.05), 0.35, metal=0.6)
M_FLASH = mat("flash", (1, 0.9, 0.7), 1.0, emit=((1.0, 0.85, 0.6), 60.0))
M_OXB = mat("oxbrown", (0.45, 0.28, 0.16), 0.8)
M_OXW = mat("oxwhite", (0.86, 0.8, 0.7), 0.8)
M_HORN = mat("horn", (0.9, 0.85, 0.7), 0.5)
M_LAMP = mat("lamp", (1.0, 0.7, 0.3), 1.0, emit=((1.0, 0.6, 0.2), 25.0))

# paintable materials: marble -> paint, wiped along world X; value nodes updated per frame
PAINT = {"blue": [], "red": [], "gold": []}
def pmat(name, paint, group, rough=0.5, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; p = PBSDF(nt)
    p.inputs["Roughness"].default_value = rough
    geo = nt.nodes.new("ShaderNodeNewGeometry"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(geo.outputs["Position"], sep.inputs[0])
    W = nt.nodes.new("ShaderNodeValue"); W.name = "W"; W.outputs[0].default_value = 100.0
    A = nt.nodes.new("ShaderNodeValue"); A.name = "A"; A.outputs[0].default_value = 1.0
    sub = nt.nodes.new("ShaderNodeMath"); sub.operation = "SUBTRACT"
    nt.links.new(sep.outputs[0], sub.inputs[0]); nt.links.new(W.outputs[0], sub.inputs[1])
    mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY_ADD"; mul.use_clamp = True
    nt.links.new(sub.outputs[0], mul.inputs[0]); mul.inputs[1].default_value = 0.6; mul.inputs[2].default_value = 0.5
    mul2 = nt.nodes.new("ShaderNodeMath"); mul2.operation = "MULTIPLY"; mul2.use_clamp = True
    nt.links.new(mul.outputs[0], mul2.inputs[0]); nt.links.new(A.outputs[0], mul2.inputs[1])
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
    mix.inputs[6].default_value = (*MARBLE, 1); mix.inputs[7].default_value = (*paint, 1)
    nt.links.new(mul2.outputs[0], mix.inputs[0]); nt.links.new(mix.outputs[2], p.inputs["Base Color"])
    if metal:
        mm = nt.nodes.new("ShaderNodeMath"); mm.operation = "MULTIPLY"; mm.inputs[1].default_value = metal
        nt.links.new(mul2.outputs[0], mm.inputs[0]); nt.links.new(mm.outputs[0], p.inputs["Metallic"])
        rr = nt.nodes.new("ShaderNodeMapRange"); rr.inputs[3].default_value = rough; rr.inputs[4].default_value = 0.25
        nt.links.new(mul2.outputs[0], rr.inputs[0]); nt.links.new(rr.outputs[0], p.inputs["Roughness"])
    PAINT[group].append(m)
    return m
P_BLUE = pmat("p_blue", (0.08, 0.2, 0.62), "blue")
P_BLUE2 = pmat("p_blue2", (0.12, 0.3, 0.7), "blue")
P_RED = pmat("p_red", (0.7, 0.08, 0.05), "red")
P_RED2 = pmat("p_red2", (0.8, 0.25, 0.1), "red")
P_GOLD = pmat("p_gold", (1.0, 0.74, 0.25), "gold", 0.5, metal=1.0)
P_SKIN = pmat("p_skin", (0.85, 0.6, 0.45), "red")
def set_paint(group, w, amt):
    for m in PAINT[group]:
        m.node_tree.nodes["W"].outputs[0].default_value = w
        m.node_tree.nodes["A"].outputs[0].default_value = amt

# ---------------------------------------------------------------- mesh builder
_CUBE_V = np.array([(x, y, z) for x in (-.5, .5) for y in (-.5, .5) for z in (-.5, .5)], float)
_CUBE_F = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
_SPH = {}
def _sphere(seg, ring):
    if (seg, ring) in _SPH: return _SPH[(seg, ring)]
    V = [(0, 0, -.5)]
    for i in range(1, ring):
        th = -math.pi/2 + i/ring*math.pi
        for j in range(seg):
            ph = j/seg*2*math.pi
            V.append((.5*math.cos(th)*math.cos(ph), .5*math.cos(th)*math.sin(ph), .5*math.sin(th)))
    V.append((0, 0, .5)); top = len(V) - 1
    F = []
    for j in range(seg): F.append((0, 1 + (j + 1) % seg, 1 + j))
    for i in range(ring - 2):
        for j in range(seg):
            a0 = 1 + i*seg + j; a1 = 1 + i*seg + (j + 1) % seg
            F.append((a0, a1, a1 + seg, a0 + seg))
    base = 1 + (ring - 2)*seg
    for j in range(seg): F.append((base + j, base + (j + 1) % seg, top))
    _SPH[(seg, ring)] = (np.array(V, float), F); return _SPH[(seg, ring)]
def _cone(seg, r1, r2, h, flutes=0):
    def rr(r, j):
        if not flutes: return r
        return r*(0.94 if j % 2 else 1.0)
    V = [(rr(r1, j)*math.cos(j/seg*2*math.pi), rr(r1, j)*math.sin(j/seg*2*math.pi), -h/2) for j in range(seg)] + \
        [(rr(r2, j)*math.cos(j/seg*2*math.pi), rr(r2, j)*math.sin(j/seg*2*math.pi), h/2) for j in range(seg)]
    F = [(j, (j + 1) % seg, seg + (j + 1) % seg, seg + j) for j in range(seg)]
    F.append(tuple(range(seg - 1, -1, -1))); F.append(tuple(range(seg, 2*seg)))
    return np.array(V, float), F

class MB:
    def __init__(self): self.V = []; self.F = []; self.FM = []; self.FS = []; self.n = 0; self.mats = []
    def mi(self, m):
        if m not in self.mats: self.mats.append(m)
        return self.mats.index(m)
    def _put(self, V, F, M4, m, smooth):
        Vh = np.c_[V, np.ones(len(V))] @ np.array(M4).T
        self.V.append(Vh[:, :3]); i = self.mi(m)
        for f in F: self.F.append([self.n + k for k in f]); self.FM.append(i); self.FS.append(smooth)
        self.n += len(V)
    def box(self, c, s, m, rz=0.0, rx=0.0, ry=0.0):
        Mx = Matrix.Translation(Vector(c)) @ Euler((rx, ry, rz)).to_matrix().to_4x4() @ Matrix.Diagonal((*s, 1))
        self._put(_CUBE_V, _CUBE_F, Mx, m, False)
    def sph(self, c, s, m, seg=12, ring=8, smooth=True, rz=0.0, rx=0.0, ry=0.0):
        V, F = _sphere(seg, ring)
        Mx = Matrix.Translation(Vector(c)) @ Euler((rx, ry, rz)).to_matrix().to_4x4() @ Matrix.Diagonal((*s, 1))
        self._put(V, F, Mx, m, smooth)
    def cyl(self, c, r1, r2, h, m, seg=12, rx=0.0, ry=0.0, rz=0.0, smooth=False, flutes=0):
        V, F = _cone(seg, r1, r2, h, flutes); Mx = Matrix.Translation(Vector(c)) @ Euler((rx, ry, rz)).to_matrix().to_4x4()
        self._put(V, F, Mx, m, smooth)
    def seg(self, a, b, r, m, seg=6):
        a, b = Vector(a), Vector(b); d = b - a
        q = d.to_track_quat("Z", "Y"); V, F = _cone(seg, r, r, d.length)
        Mx = Matrix.Translation((a + b)/2) @ q.to_matrix().to_4x4()
        self._put(V, F, Mx, m, False)
    def quad(self, pts, m):
        self.V.append(np.array(pts, float)); i = self.mi(m)
        self.F.append(list(range(self.n, self.n + len(pts)))); self.FM.append(i); self.FS.append(False); self.n += len(pts)
    def prism(self, pts2d, z0, z1, m, M4=None):
        """extrude polygon (x,y) list from z0 to z1"""
        n = len(pts2d)
        V = [(x, y, z0) for x, y in pts2d] + [(x, y, z1) for x, y in pts2d]
        F = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2*n))] + [(j, (j + 1) % n, n + (j + 1) % n, n + j) for j in range(n)]
        self._put(np.array(V, float), F, M4 or Matrix.Identity(4), m, False)
    def obj(self, name, coll=None):
        me = bpy.data.meshes.new(name)
        V = np.concatenate(self.V) if self.V else np.zeros((0, 3))
        me.from_pydata(V.tolist(), [], self.F)
        me.polygons.foreach_set("material_index", self.FM)
        me.polygons.foreach_set("use_smooth", self.FS)
        for m in self.mats: me.materials.append(m)
        me.update()
        ob = bpy.data.objects.new(name, me); (coll or scn.collection).objects.link(ob)
        return ob

def link(ob): scn.collection.objects.link(ob); return ob
def inst(src, name, loc=(0, 0, 0), rz=0.0):
    ob = bpy.data.objects.new(name, src.data); link(ob)
    ob.location = loc; ob.rotation_euler = (0, 0, rz)
    return ob
def set_pivot(ob, piv):
    piv = Vector(piv); ob.data.transform(Matrix.Translation(-piv)); ob.location = piv
def face_to(x, y, tx, ty): return math.atan2(-(tx - x), (ty - y))

# ---------------------------------------------------------------- people
SKINS = [(0.86, 0.62, 0.46), (0.74, 0.5, 0.35), (0.6, 0.4, 0.27), (0.92, 0.72, 0.58)]
TUNICS = [(0.75, 0.2, 0.15), (0.2, 0.35, 0.7), (0.88, 0.84, 0.72), (0.3, 0.52, 0.3), (0.82, 0.58, 0.18), (0.55, 0.3, 0.6),
          (0.94, 0.93, 0.88), (0.5, 0.33, 0.2)]
HAIRS = [(0.08, 0.05, 0.03), (0.22, 0.13, 0.06), (0.42, 0.28, 0.12), (0.12, 0.12, 0.12), (0.6, 0.58, 0.55)]
def person_mesh(mb, skin, tunic, hair, eyes=True, o=Vector((0, 0, 0)), rz=0.0, arms_up=0, lod=0, sc=1.0, beard=False, skin2=None):
    """stylised person, front = +Y, feet at o.z"""
    R = Euler((0, 0, rz)).to_matrix()
    def P(x, y, z): return o + R @ (Vector((x, y, z))*sc)
    def S(*s): return tuple(v*sc for v in s)
    ms, mt, mh = M(skin, 0.6), M(tunic, 0.8), M(hair, 0.7)
    mleg = M(skin2) if skin2 is not None else ms
    for sx in (-1, 1):
        mb.box(P(sx*0.12, 0, 0.3), S(0.2, 0.22, 0.6), mleg, rz)
        mb.box(P(sx*0.12, 0.05, 0.04), S(0.22, 0.32, 0.08), M_WOOD2, rz)
    base = 0.6
    mb.box(P(0, 0, base + 0.42), S(0.56, 0.32, 0.86), mt, rz)               # chiton
    mb.box(P(0, 0, base + 0.12), S(0.62, 0.38, 0.3), mt, rz)
    mb.box(P(0.1, 0.0, base + 0.55), S(0.62, 0.36, 0.22), mt, rz, ry=0.5)   # himation sash
    for sx in (-1, 1):
        up = arms_up == 2 or (arms_up == 1 and sx == 1)
        if up: mb.box(P(sx*0.38, 0.05, base + 1.12), S(0.16, 0.17, 0.62), ms, rz)
        else: mb.box(P(sx*0.37, 0, base + 0.5), S(0.16, 0.17, 0.62), ms, rz)
        if not up: mb.box(P(sx*0.37, 0, base + 0.76), S(0.19, 0.2, 0.2), mt, rz)
    hz = base + 1.15
    mb.sph(P(0, 0, hz), S(0.42, 0.4, 0.46), ms, 12 if lod == 0 else 8, 8 if lod == 0 else 6)
    mb.sph(P(0, -0.04, hz + 0.1), S(0.45, 0.43, 0.34), mh, 12 if lod == 0 else 8, 6)
    if beard: mb.sph(P(0, 0.12, hz - 0.17), S(0.34, 0.22, 0.24), mh, 10, 6)
    if eyes:
        for sx in (-1, 1):
            mb.sph(P(sx*0.1, 0.17, hz + 0.02), S(0.12, 0.08, 0.13), M_WHITE, 10, 6)
            mb.sph(P(sx*0.1, 0.205, hz + 0.01), S(0.06, 0.04, 0.07), M_PUP, 8, 6)
        if not beard: mb.box(P(0, 0.195, hz - 0.12), S(0.13, 0.03, 0.03), M_MOUTH, rz)
        mb.sph(P(0, 0.205, hz - 0.04), S(0.07, 0.07, 0.07), ms, 8, 6)
def rand_look(): return rnd.choice(SKINS), rnd.choice(TUNICS), rnd.choice(HAIRS)

class Rig:
    """articulated person: body + arm/leg objects pivoting; front = +Y"""
    def __init__(self, name, skin, tunic, hair, tool=None, beard=False, cloak=None):
        mb = MB(); ms, mt, mh = M(skin, 0.6), M(tunic, 0.8), M(hair, 0.7)
        mb.box(Vector((0, 0, 1.2)), (0.56, 0.32, 0.72), mt); mb.box(Vector((0, 0, 0.9)), (0.62, 0.38, 0.22), mt)
        mb.box(Vector((0, 0, 0.98)), (0.6, 0.36, 0.05), mat("belt", (0.3, 0.18, 0.08), 0.5))
        if cloak: mb.box(Vector((0.08, -0.02, 1.22)), (0.64, 0.38, 0.3), M(cloak), ry=0.55)
        hz = 1.8
        mb.sph(Vector((0, 0, hz)), (0.44, 0.42, 0.48), ms, 16, 12)
        mb.sph(Vector((0, -0.04, hz + 0.1)), (0.47, 0.45, 0.36), mh, 16, 8)
        if beard: mb.sph(Vector((0, 0.13, hz - 0.17)), (0.36, 0.24, 0.26), mh, 12, 8)
        for sx in (-1, 1):
            mb.sph(Vector((sx*0.1, 0.18, hz + 0.02)), (0.13, 0.08, 0.15), M_WHITE, 12, 8)
            mb.sph(Vector((sx*0.1, 0.212, hz + 0.01)), (0.075, 0.04, 0.085), M_IRIS, 10, 8)
            mb.sph(Vector((sx*0.1, 0.224, hz + 0.01)), (0.04, 0.03, 0.05), M_PUP, 8, 6)
            mb.box(Vector((sx*0.1, 0.2, hz + 0.13)), (0.12, 0.03, 0.03), mh)
        if not beard: mb.box(Vector((0, 0.205, hz - 0.13)), (0.15, 0.03, 0.04), M_MOUTH)
        mb.sph(Vector((0, 0.22, hz - 0.04)), (0.08, 0.08, 0.08), ms, 8, 6)
        self.body = mb.obj(name)
        self.legs = []
        for sx in (-1, 1):
            lb = MB(); lb.box(Vector((0, 0, -0.4)), (0.21, 0.23, 0.8), ms); lb.box(Vector((0, 0.06, -0.8)), (0.24, 0.34, 0.08), M_WOOD2)
            lg = lb.obj(name + "_leg"); lg.location = (sx*0.12, 0, 0.82); self.legs.append(lg)
        self.arms = []
        for sx in (-1, 1):
            ab = MB(); ab.box(Vector((0, 0, -0.3)), (0.17, 0.18, 0.62), ms); ab.box(Vector((0, 0, -0.08)), (0.2, 0.21, 0.2), mt)
            ab.sph(Vector((0, 0, -0.64)), (0.2, 0.2, 0.2), ms, 8, 6)
            if tool == "hammer" and sx == 1:
                ab.box(Vector((0, 0.3, -0.66)), (0.05, 0.62, 0.05), M_WOOD); ab.box(Vector((0, 0.6, -0.66)), (0.13, 0.14, 0.32), M_IRON)
            if tool == "stick" and sx == 1:
                ab.box(Vector((0, 0.2, -0.3)), (0.04, 0.04, 1.6), M_WOOD2, rx=-0.35)
            a = ab.obj(name + "_arm"); a.location = (sx*0.38, 0, 1.48); self.arms.append(a)
        self.root = bpy.data.objects.new(name + "_root", None); link(self.root)
        for p in [self.body] + self.legs + self.arms: p.parent = self.root
    def pose(self, loc, rz, swing=(0, 0), leg=(0, 0), bob=0.0, lean=0.0, scale=1.0, spread=(0, 0)):
        self.root.location = (loc[0], loc[1], loc[2] + bob); self.root.rotation_euler = (lean, 0, rz)
        self.root.scale = (scale,)*3
        for a, s, sp, sx in zip(self.arms, swing, spread, (-1, 1)): a.rotation_euler = (s, sx*sp, 0)
        for l, s in zip(self.legs, leg): l.rotation_euler = (s, 0, 0)
    def hide(self, h):
        for p in [self.body] + self.legs + self.arms: p.hide_render = h
    def walk(self, t, ph=0.0, amp=0.45, speed=7.0):
        s = math.sin(t*speed + ph)*amp
        return dict(swing=(s*0.8, -s*0.8), leg=(-s, s), bob=0.05*abs(math.sin(t*speed + ph)))

class Ox:
    def __init__(self, name, mbody):
        mb = MB()
        mb.box(Vector((0, 0, 1.25)), (1.0, 2.5, 1.05), mbody); mb.sph(Vector((0, 0.1, 1.05)), (1.05, 2.3, 0.9), mbody, 12, 8)
        mb.box(Vector((0, 0.7, 1.75)), (0.85, 0.8, 0.35), mbody)                  # hump
        mb.box(Vector((0, 1.55, 1.45)), (0.5, 0.6, 0.55), mbody, rx=0.5)           # neck
        mb.box(Vector((0, 1.95, 1.35)), (0.55, 0.62, 0.62), mbody)                 # head
        mb.box(Vector((0, 2.3, 1.18)), (0.46, 0.22, 0.38), M_OXW)                  # muzzle
        for sx in (-1, 1):
            mb.box(Vector((sx*0.08, 2.42, 1.16)), (0.07, 0.03, 0.06), M_DARK)
            mb.seg((sx*0.25, 1.95, 1.62), (sx*0.62, 1.98, 1.85), 0.05, M_HORN)
            mb.seg((sx*0.62, 1.98, 1.85), (sx*0.66, 2.1, 2.08), 0.035, M_HORN)
            mb.box(Vector((sx*0.36, 1.85, 1.5)), (0.25, 0.08, 0.14), mbody)
            mb.sph(Vector((sx*0.22, 2.2, 1.45)), (0.16, 0.1, 0.16), M_WHITE, 10, 6)
            mb.sph(Vector((sx*0.24, 2.245, 1.44)), (0.08, 0.05, 0.09), M_PUP, 8, 6)
        mb.seg((0, -1.25, 1.55), (0, -1.45, 0.75), 0.04, mbody)
        self.body = mb.obj(name)
        self.legs = []
        for lx, ly in [(-0.32, 0.95), (0.32, 0.95), (-0.32, -0.95), (0.32, -0.95)]:
            lb = MB(); lb.box(Vector((0, 0, -0.42)), (0.24, 0.26, 0.85), mbody); lb.box(Vector((0, 0, -0.84)), (0.26, 0.28, 0.08), M_DARK)
            l = lb.obj(name + "_leg"); l.location = (lx, ly, 0.86); self.legs.append(l)
        self.root = bpy.data.objects.new(name + "_root", None); link(self.root)
        for p in [self.body] + self.legs: p.parent = self.root
    def pose(self, loc, rz, t, walking=True):
        self.root.location = loc; self.root.rotation_euler = (0, 0, rz)
        for k, l in enumerate(self.legs):
            ph = [0, math.pi, math.pi, 0][k]
            l.rotation_euler = (0.35*math.sin(t*5 + ph) if walking else 0, 0, 0)
        self.body.location.z = 0.03*abs(math.sin(t*5)) if walking else 0
    def hide(self, h):
        for p in [self.body] + self.legs: p.hide_render = h

# ---------------------------------------------------------------- world: sky, sun, ground, Acropolis hill, city
sky = bpy.data.worlds.new("sky"); scn.world = sky; sky.use_nodes = True
BG = [n for n in sky.node_tree.nodes if n.type == "BACKGROUND"][0]
SKY = sky.node_tree.nodes.new("ShaderNodeTexSky")
for tp in ("NISHITA", "MULTIPLE_SCATTERING"):
    try: SKY.sky_type = tp; break
    except Exception: pass
try: SKY.sun_disc = False
except Exception: pass
SKY.sun_elevation = math.radians(35); SKY.sun_rotation = math.radians(150)
sky.node_tree.links.new(SKY.outputs["Color"], BG.inputs["Color"]); BG.inputs["Strength"].default_value = 0.3

bpy.ops.object.light_add(type="SUN"); SUN = bpy.context.object
SUN.data.energy = 3.5; SUN.data.angle = math.radians(2.0)

ZG = -70.0          # plain below the hill
mb = MB(); mb.box(Vector((0, 0, ZG - 0.05)), (9000, 9000, 0.1), M_GROUND); GROUND = mb.obj("ground")

def hill_ring(rx, ry, z, cx=8.0, k=0):
    r2 = random.Random(5 + k); pts = []
    for j in range(72):
        a = j/72*2*math.pi
        f = 1 + 0.06*math.sin(3*a + 1) + 0.04*math.sin(7*a) + r2.uniform(-0.015, 0.015)
        pts.append((cx + rx*f*math.cos(a), ry*f*math.sin(a), z))
    return pts
rings = [hill_ring(118, 60, 0.0, k=0), hill_ring(126, 66, -6, k=1), hill_ring(150, 85, -30, k=2), hill_ring(200, 125, -55, k=3), hill_ring(250, 170, ZG - 0.5, k=4)]
hm = MB()
hm.quad(rings[0], M_ROCK)
for a, b in zip(rings[:-1], rings[1:]):
    for j in range(72):
        j2 = (j + 1) % 72
        hm.quad([a[j], b[j], b[j2], a[j2]], M_ROCK if a is rings[0] else M_ROCK2)
HILL = hm.obj("acropolis_hill")
for p in HILL.data.polygons: p.use_smooth = False

# city of Athens around the hill base (gap toward +X for the quarry road)
city = [MB(), MB(), MB()]
def house(mb, cx, cy, w, d, h, m, rz, zb=ZG):
    R = Euler((0, 0, rz)).to_matrix(); o = Vector((cx, cy, zb))
    mb.box(o + Vector((0, 0, h/2)), (w, d, h), m, rz)
    for s in (-1, 1):
        mb.box(o + R @ Vector((0, s*d*0.26, h + 0.45)), (w + 0.4, d*0.58, 0.18), M_ROOF, rz, rx=s*0.42)
    mb.box(o + R @ Vector((0, -d/2 - 0.02, 1.0)), (1.0, 0.08, 2.0), M_WOOD2, rz)
    for k in range(int(w // 2.4)):
        mb.box(o + R @ Vector((-w/2 + 1.2 + k*2.4, -d/2 - 0.02, h*0.62)), (0.6, 0.06, 0.7), M_DARK, rz)
nh = 0
for k in range(900):
    a = rnd.uniform(0, 2*math.pi); r = rnd.uniform(1.0, 2.4)
    x, y = 8 + 260*r*math.cos(a), 175*r*math.sin(a)
    if x > 150 and abs(y) < 22: continue
    if math.hypot(x - 620, y) < 160: continue
    house(city[k % 3], x, y, rnd.uniform(6, 11), rnd.uniform(5, 9), rnd.uniform(3.5, 7), rnd.choice(M_WALLH), rnd.uniform(-0.3, 0.3) + (a if k % 2 else 0))
    nh += 1
for i, c in enumerate(city): c.obj("city%d" % i)
TREES = MB()
for k in range(420):
    a = rnd.uniform(0, 2*math.pi); r = rnd.uniform(0.95, 3.4)
    x, y = 8 + 260*r*math.cos(a), 175*r*math.sin(a)
    if x > 150 and abs(y) < 14: continue
    if math.hypot(x - 620, y) < 150: continue
    s = rnd.uniform(0.8, 1.4)
    TREES.sph(Vector((x, y, ZG + 3.2*s)), (4.2*s, 4.2*s, 3.4*s), M_TREE, 8, 6, smooth=False)
    TREES.cyl(Vector((x, y, ZG + 0.9*s)), 0.3, 0.22, 1.8*s, M_WOOD2, 6)
TREES.obj("trees")
# distant mountains
mm = MB()
for k in range(16):
    a = k/16*2*math.pi + rnd.uniform(-0.1, 0.1); r = rnd.uniform(2400, 3600)
    mm.cyl(Vector((r*math.cos(a), r*math.sin(a), ZG + 90)), rnd.uniform(600, 1100), rnd.uniform(40, 160), rnd.uniform(180, 420), M_HILL, 14)
MOUNT = mm.obj("mountains")
# road from the quarry to the hill
rm = MB(); rm.box(Vector((370, 0, ZG + 0.03)), (460, 6, 0.06), M_ROAD); ROAD = rm.obj("road")

# ---------------------------------------------------------------- the old burned temple (S1)
Z0 = 2.1            # stylobate top of the new temple
XC, YC = 33.0, 13.7
COLS = []
for j in range(8): COLS.append((XC, -YC + j*2*YC/7))
for i in range(1, 17): COLS.append((XC - i*2*XC/16, YC))
for j in range(1, 8): COLS.append((-XC, YC - j*2*YC/7))
for i in range(1, 16): COLS.append((-XC + i*2*XC/16, -YC))
NCOL = len(COLS)      # 46, perimeter order

rm = MB()
rm.box(Vector((-2, 0, 0.55)), (60, 24, 1.1), M_LIME)
for (x, y) in COLS[::2]:
    x *= 0.86; y *= 0.8; x -= 2
    n = rnd.randint(1, 6)
    for k in range(n):
        rr = 0.8 - k*0.03
        rm.cyl(Vector((x + rnd.uniform(-.05, .05), y, 1.1 + 0.42 + k*0.84)), rr, rr - 0.02, 0.84, M_CHAR if rnd.random() < 0.7 else M_MARB2, 20, flutes=1,
               ry=rnd.uniform(-0.03, 0.03), rz=rnd.uniform(0, 1))
for k in range(22):
    x, y = rnd.uniform(-34, 30), rnd.uniform(-16, 16)
    z = 1.1 + 0.75 if abs(x + 2) < 30 and abs(y) < 12 else 0.75
    rm.cyl(Vector((x, y, z)), 0.75, 0.75, 0.84, M_CHAR if k % 3 else M_MARB2, 20, rx=math.pi/2, rz=rnd.uniform(0, 3.14), flutes=1)
for k in range(30):
    x, y = rnd.uniform(-30, 26), rnd.uniform(-11, 11)
    rm.box(Vector((x, y, 1.3)), (rnd.uniform(0.8, 2.5), rnd.uniform(0.5, 1.2), rnd.uniform(0.3, 0.6)), M_CHAR, rz=rnd.uniform(0, 3), rx=rnd.uniform(-.2, .2))
for k in range(6):   # broken wall stubs
    x = -20 + k*8
    for sy in (-1, 1):
        rm.box(Vector((x, sy*7.5, 1.1 + 1.2)), (rnd.uniform(3, 6), 0.9, rnd.uniform(1.0, 3.2)), M_CHAR if k % 2 else M_LIME, rz=rnd.uniform(-.05, .05))
RUINS = rm.obj("ruins")
FIRES = []
FIRE_POS = [(-24, -8), (-14, 6), (-6, -9), (4, 3), (12, -6), (20, 8), (26, -2), (-28, 5), (-2, 10), (16, 0), (8, -11), (-18, -2)]
for k, (x, y) in enumerate(FIRE_POS):
    fm = MB()
    for q in range(9):
        a = rnd.uniform(0, 6.3); rr = rnd.uniform(0, 1.1); hh = rnd.uniform(1.4, 3.6); rad = rnd.uniform(0.25, 0.6)
        fm.cyl(Vector((rr*math.cos(a), rr*math.sin(a), hh/2)), rad, 0.02, hh, M_FIRE2 if q % 3 == 0 else M_FIRE1, 7,
               rx=rnd.uniform(-0.15, 0.15), ry=rnd.uniform(-0.15, 0.15))
    fm.cyl(Vector((0, 0, 0.35)), 1.3, 0.6, 0.7, M_FIRE2, 10)
    f = fm.obj("fire%d" % k); f.location = (x, y, 1.1); FIRES.append((f, rnd.uniform(0, 6), rnd.uniform(1.0, 1.8)))
FIRE_LIGHTS = []
for k, (x, y) in enumerate(FIRE_POS[:8]):
    bpy.ops.object.light_add(type="POINT", location=(x, y, 3.0)); L = bpy.context.object
    L.data.energy = 9000; L.data.color = (1.0, 0.45, 0.15); L.data.shadow_soft_size = 1.2
    FIRE_LIGHTS.append((L, rnd.uniform(0, 6)))
def smoke_mat():
    m = bpy.data.materials.new("smokevol"); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes):
        if n.type != "OUTPUT_MATERIAL": nt.nodes.remove(n)
    out = [n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"][0]
    pv = nt.nodes.new("ShaderNodeVolumePrincipled"); pv.inputs["Color"].default_value = (0.12, 0.1, 0.09, 1)
    tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.name = "MAP"
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 2.2; nz.inputs["Detail"].default_value = 4
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"]); nt.links.new(mp.outputs["Vector"], nz.inputs["Vector"])
    sep = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Object"], sep.inputs[0])
    gz = nt.nodes.new("ShaderNodeMapRange"); gz.inputs[1].default_value = 0.2; gz.inputs[2].default_value = 1.0; gz.inputs[3].default_value = 1.0; gz.inputs[4].default_value = 0.0
    nt.links.new(sep.outputs[2], gz.inputs[0])
    rad = nt.nodes.new("ShaderNodeVectorMath"); rad.operation = "LENGTH"
    xy = nt.nodes.new("ShaderNodeCombineXYZ"); nt.links.new(sep.outputs[0], xy.inputs[0]); nt.links.new(sep.outputs[1], xy.inputs[1]); nt.links.new(xy.outputs[0], rad.inputs[0])
    gr = nt.nodes.new("ShaderNodeMapRange"); gr.inputs[1].default_value = 0.25; gr.inputs[2].default_value = 1.0; gr.inputs[3].default_value = 1.0; gr.inputs[4].default_value = 0.0
    nt.links.new(rad.outputs["Value"], gr.inputs[0])
    nr = nt.nodes.new("ShaderNodeMapRange"); nr.inputs[1].default_value = 0.42; nr.inputs[2].default_value = 0.75; nr.inputs[3].default_value = 0.0; nr.inputs[4].default_value = 1.0
    nt.links.new(nz.outputs["Fac"], nr.inputs[0])
    m1 = nt.nodes.new("ShaderNodeMath"); m1.operation = "MULTIPLY"; nt.links.new(nr.outputs[0], m1.inputs[0]); nt.links.new(gz.outputs[0], m1.inputs[1])
    m2 = nt.nodes.new("ShaderNodeMath"); m2.operation = "MULTIPLY"; nt.links.new(m1.outputs[0], m2.inputs[0]); nt.links.new(gr.outputs[0], m2.inputs[1])
    m3 = nt.nodes.new("ShaderNodeMath"); m3.operation = "MULTIPLY"; m3.inputs[1].default_value = 0.9; nt.links.new(m2.outputs[0], m3.inputs[0])
    nt.links.new(m3.outputs[0], pv.inputs["Density"]); nt.links.new(pv.outputs[0], out.inputs["Volume"])
    return m
M_SMOKEV = smoke_mat()
SMOKE = []
for k, (x, y) in enumerate([(-22, -4), (-6, 2), (10, -3), (24, 4)]):
    sb = MB(); sb.cyl(Vector((0, 0, 0.5)), 1.0, 1.0, 1.0, M_SMOKEV, 16); s = sb.obj("smoke%d" % k)
    s.location = (x, y, 2.0); s.scale = (9, 9, 34); SMOKE.append(s)
EMBERS = []
for k in range(50):
    eb = MB(); eb.sph(Vector((0, 0, 0)), (0.12, 0.12, 0.12), M_EMBER, 6, 4); e = eb.obj("ember%d" % k)
    x, y = FIRE_POS[k % len(FIRE_POS)]
    EMBERS.append((e, Vector((x + rnd.uniform(-1, 1), y + rnd.uniform(-1, 1), 2)), rnd.uniform(0, 1), rnd.uniform(-1, 1)))

for (lx, ly, lz, le) in [(1.6, -25.2, 1.4, 700), (0, -24.5, 4.5, 4000), (-6, -26, 2.5, 2500), (6, -27, 2.5, 2500)]:
    bpy.ops.object.light_add(type="POINT", location=(lx, ly, lz)); L = bpy.context.object
    L.data.energy = le; L.data.color = (1.0, 0.5, 0.2); L.data.shadow_soft_size = 1.5
    FIRE_LIGHTS.append((L, rnd.uniform(0, 6)))
HERO = Rig("hero", SKINS[1], (0.92, 0.9, 0.84), HAIRS[0], beard=True, cloak=(0.15, 0.3, 0.65))
CROWD1 = []
for k in range(46):
    row = k // 12; col = k % 12
    x = -11 + col*2.0 + rnd.uniform(-0.4, 0.4) + (row % 2)*1.0
    y = -31 - row*1.8 + rnd.uniform(-0.3, 0.3)
    cm = MB(); person_mesh(cm, *rand_look(), eyes=True, o=Vector((0, 0, 0)), arms_up=1 if k % 7 == 0 else 0, beard=k % 3 == 0)
    ob = cm.obj("crowd1_%d" % k); ob.location = (x, y, 0); ob.rotation_euler = (0, 0, face_to(x, y, 0, -22))
    CROWD1.append((ob, rnd.uniform(0, 6)))

# rough rocks on the plateau (levelled in S3)
ROCKS = []
for k in range(26):
    x, y = rnd.uniform(-44, 44), rnd.uniform(-22, 22)
    if abs(x + 2) < 31 and abs(y) < 13: continue
    rb = MB(); s = rnd.uniform(1.5, 3.5)
    rb.sph(Vector((0, 0, 0)), (s*rnd.uniform(1, 2), s, s*0.8), M_ROCK2, 8, 6, smooth=False, rz=rnd.uniform(0, 3))
    r = rb.obj("rock%d" % k); r.location = (x, y, 0); ROCKS.append(r)
DUST = []
for k in range(24):
    db = MB(); db.sph(Vector((0, 0, 0)), (1, 1, 1), M_DUST, 12, 8); d = db.obj("dust%d" % k)
    DUST.append((d, Vector((rnd.uniform(-40, 40), rnd.uniform(-20, 20), rnd.uniform(0.5, 3))), rnd.uniform(3, 6), rnd.uniform(0, 0.8)))

# ---------------------------------------------------------------- quarry on Mt. Pentelikon (S2), local origin QO
QO = Vector((620.0, 0.0, ZG))
def Q(x, y, z): return QO + Vector((x, y, z))
qm = MB()
for (x0, z0, z1) in [(10, 0, 5), (16, 5, 10), (22, 10, 16), (28, 16, 24), (34, 24, 34)]:
    qm.box(Q((x0 + 70)/2, 0, (z0 + z1)/2), (70 - x0, 90, z1 - z0), M_QMARB)
for (x0, z0, z1) in [(10, 0, 5), (16, 5, 10), (22, 10, 16), (28, 16, 24)]:
    for k in range(-9, 10):                                   # vertical saw cuts on each face
        qm.box(Q(x0 - 0.01, k*3.0 + 1.0 + rnd.uniform(-0.6, 0.6), (z0 + z1)/2), (0.06, 0.05, z1 - z0), M_QCUT)
    qm.box(Q(x0 - 0.01, 0, (z0 + z1)/2 + rnd.uniform(-0.8, 0.8)), (0.06, 90, 0.04), M_QCUT)
for k in range(-12, 13):                                      # half-cut blocks on terraces
    for (x0, z0) in [(10, 5), (16, 10), (22, 16)]:
        if rnd.random() < 0.45:
            qm.box(Q(x0 + 2.2 + rnd.uniform(0, 1.5), k*3.2 + rnd.uniform(-0.3, 0.3), z0 + 0.8), (2.8, 1.5, 1.6), M_QMARB, rz=rnd.uniform(-0.05, 0.05))
for k in range(40):
    qm.box(Q(rnd.uniform(-4, 9), rnd.uniform(-30, 30), 0.15), (rnd.uniform(0.3, 1.2), rnd.uniform(0.3, 1.0), rnd.uniform(0.2, 0.5)), M_QMARB, rz=rnd.uniform(0, 3))
qm.box(Q(-60, 0, 0.02), (140, 70, 0.04), M_ROAD)
QUARRY = qm.obj("quarry")
bm_ = MB(); bm_.box(Vector((0, 0, 0)), (3.0, 1.6, 1.6), M_QMARB); BLOCK = bm_.obj("block")
for k in range(-6, 7):
    bm_ = MB()
WORKERS = []
for k, (x, y, z) in enumerate([(12.8, -9, 5), (12.6, -4.5, 5), (13.0, 3.5, 5), (12.8, 8.5, 5), (18.8, -6, 10), (19.0, 5, 10), (24.6, 0.5, 16)]):
    w = Rig("worker%d" % k, rnd.choice(SKINS), rnd.choice([(0.85, 0.8, 0.68), (0.6, 0.45, 0.3), (0.75, 0.3, 0.2)]), rnd.choice(HAIRS), tool="hammer", beard=k % 2 == 0)
    WORKERS.append((w, Q(x, y, z), rnd.uniform(0, 6)))
# sled + oxen + driver
sm = MB()
for sy in (-0.7, 0.7): sm.box(Vector((0, sy, 0.15)), (3.8, 0.22, 0.3), M_WOOD2)
for sx in (-1.5, -0.5, 0.5, 1.5): sm.box(Vector((sx, 0, 0.34)), (0.25, 1.8, 0.12), M_WOOD)
sm.box(Vector((-2.6, 0, 0.6)), (2.2, 0.14, 0.14), M_WOOD2)                     # pole to the yoke
sm.box(Vector((-3.7, 0, 1.75)), (0.16, 2.6, 0.18), M_WOOD)                       # yoke
sm.seg((-1.6, 0, 0.6), (-3.7, 0, 1.7), 0.06, M_ROPE)
SLED = sm.obj("sled")
OXEN = [Ox("ox0", M_OXW), Ox("ox1", M_OXB)]
DRIVER = Rig("driver", SKINS[2], (0.7, 0.55, 0.3), HAIRS[1], tool="stick", beard=True)

# ---------------------------------------------------------------- new temple: foundation, 3 steps (curvable), columns from drums
def grid_box(mb, x0, x1, y0, y1, z0, z1, nx, ny, m):
    xs = np.linspace(x0, x1, nx + 1); ys = np.linspace(y0, y1, ny + 1)
    for z, up in ((z1, True), (z0, False)):
        for i in range(nx):
            for j in range(ny):
                q = [(xs[i], ys[j], z), (xs[i + 1], ys[j], z), (xs[i + 1], ys[j + 1], z), (xs[i], ys[j + 1], z)]
                mb.quad(q if up else q[::-1], m)
    for i in range(nx):
        mb.quad([(xs[i], y0, z0), (xs[i + 1], y0, z0), (xs[i + 1], y0, z1), (xs[i], y0, z1)], m)
        mb.quad([(xs[i + 1], y1, z0), (xs[i], y1, z0), (xs[i], y1, z1), (xs[i + 1], y1, z1)], m)
    for j in range(ny):
        mb.quad([(x0, ys[j + 1], z0), (x0, ys[j], z0), (x0, ys[j], z1), (x0, ys[j + 1], z1)], m)
        mb.quad([(x1, ys[j], z0), (x1, ys[j + 1], z0), (x1, ys[j + 1], z1), (x1, ys[j], z1)], m)
def curve(x, y): return (1 - (x/37.0)**2)*(1 - 0.55*(y/18.0)**2)
CURV = 2.0
fm = MB(); fm.box(Vector((0, 0, -0.45)), (76, 38, 2.1), M_LIME); FOUND = fm.obj("foundation")
set_pivot(FOUND, (0, 0, -1.5))
STEPS = []
for k, (hx, hy) in enumerate([(36.25, 16.95), (35.5, 16.2), (34.75, 15.45)]):
    sm = MB(); z0, z1 = 0.6 + k*0.5, 0.6 + (k + 1)*0.5
    grid_box(sm, -hx, hx, -hy, hy, z0 - (0.3 if k == 0 else 0.0), z1, 36, 8, M_MARB)
    ob = sm.obj("step%d" % k)
    ob.shape_key_add(name="Basis"); kb = ob.shape_key_add(name="curve")
    for v, d in zip(ob.data.vertices, kb.data):
        d.co = v.co + Vector((0, 0, CURV*curve(v.co.x, v.co.y)))
    set_pivot(ob, (0, 0, z0))
    STEPS.append(ob)
RED_LINE = MB(); RED_LINE.box(Vector((0, -17.2, Z0 + 0.12)), (74, 0.2, 0.2), M_RED)
for x in (-33.0, 33.0, -20.625, 20.625):
    pass
REDL = RED_LINE.obj("redline")

NDR = 11; CH = 9.55; DH = CH/NDR; R0, R1 = 0.95, 0.74
dm = MB(); dm.cyl(Vector((0, 0, 0)), 1.0, 1.0, DH - 0.012, M_MARB, 40, flutes=1); DRUM_SRC = dm.obj("drum_src")
DRUM_SRC.hide_render = True; DRUM_SRC.location = (0, 0, -500)
cm = MB()
cm.cyl(Vector((0, 0, 0.22)), 0.76, 1.06, 0.44, M_MARB, 32)
cm.box(Vector((0, 0, 0.62)), (2.15, 2.15, 0.36), M_MARB)
cm.cyl(Vector((0, 0, 0.03)), 0.77, 0.77, 0.06, M_MARB2, 32)
CAP_SRC = cm.obj("cap_src"); CAP_SRC.hide_render = True; CAP_SRC.location = (0, 0, -500)
DRUMS = []      # [col][k] -> object
CAPS = []
for ci, (x, y) in enumerate(COLS):
    DRUMS.append([inst(DRUM_SRC, "d%d_%d" % (ci, k)) for k in range(NDR)])
    for k, d in enumerate(DRUMS[-1]): d.rotation_euler = (0, 0, rnd.uniform(0, 0.15))
    CAPS.append(inst(CAP_SRC, "cap%d" % ci))
# build order: by distance from the camera corner (SE = +x, -y)
CSTAR = 0      # corner column (XC, -YC), the crane column
RANK = sorted(range(NCOL), key=lambda c: math.hypot(COLS[c][0] - XC, COLS[c][1] + YC))
RANKOF = {c: r for r, c in enumerate(RANK)}
def nA(c):
    r = RANKOF[c]
    if c == CSTAR: return 5
    if r < 7: return NDR
    if r < 16: return 4 + (r % 4)
    if r < 26: return 1 + (r % 3)
    return 0
T_A0 = T_COLS + 0.35
T_C0 = T_COINS + 0.1
def drum_time(c, k):
    r = RANKOF[c]
    if k < nA(c): return T_A0 + r*0.075 + k*0.13
    if c == CSTAR and k == nA(c): return None          # crane drum
    return T_C0 + (r/NCOL)*0.85 + (k - nA(c))*0.085
CRANE_DONE = T_COINS - 0.15

def col_tf(c, h, E1, E2, E3):
    """position of the column axis at height h (from stylobate), its tilt rotation and radius"""
    x, y = COLS[c]
    zb = Z0 + CURV*curve(x, y)*E3
    d = Vector((-x, -y, 0)); d.normalize()
    ang = 0.14*E2
    pos = Vector((x, y, zb)) + d*math.sin(ang)*h + Vector((0, 0, math.cos(ang)*h))
    rot = Matrix.Rotation(ang, 4, Vector((-d.y, d.x, 0)))
    H = CH
    r = lerp(R0, R1, h/H)*(1 + 0.38*E1*math.sin(math.pi*cl(h/H)))
    return pos, rot, r

# prostyle porches, cella walls, interior columns (grow up together)
pc = MB()
for sx in (-1, 1):
    pc.box(Vector((sx*27.3, 0, Z0 + 0.25)), (2.6, 21, 0.5), M_MARB)
    for j in range(6):
        y = -8.6 + j*3.44
        pc.cyl(Vector((sx*27.3, y, Z0 + 0.5 + 4.4)), 0.82, 0.66, 8.8, M_MARB, 32, flutes=1)
        pc.cyl(Vector((sx*27.3, y, Z0 + 0.5 + 8.8 + 0.2)), 0.68, 0.9, 0.4, M_MARB, 24)
        pc.box(Vector((sx*27.3, y, Z0 + 0.5 + 8.8 + 0.55)), (1.9, 1.9, 0.3), M_MARB)
    pc.box(Vector((sx*27.3, 0, Z0 + 0.5 + 9.9)), (1.8, 20.5, 1.4), M_MARB)
PORCH = pc.obj("porches"); set_pivot(PORCH, (0, 0, Z0))
WT_ = 1.0; WX0, WX1, WY = -23.5, 23.5, 9.8; WTOP = 12.45
wm = MB()
for sy in (-1, 1): wm.box(Vector((0, sy*WY, (Z0 + WTOP)/2)), (WX1 - WX0, WT_, WTOP - Z0), M_MARB)
wm.box(Vector((WX0, 0, (Z0 + WTOP)/2)), (WT_, 2*WY, WTOP - Z0), M_MARB)
for sy in (-1, 1): wm.box(Vector((WX1, sy*(WY + 2.5)/2 + sy*0.0, (Z0 + WTOP)/2)), (WT_, WY - 2.5 + 0.5, WTOP - Z0), M_MARB)
wm.box(Vector((WX1, 0, (Z0 + 10.6 + WTOP)/2)), (WT_, 5.2, WTOP - Z0 - 10.6 + 0.01), M_MARB)  # lintel over the door
wm.box(Vector((-9.5, 0, (Z0 + WTOP)/2)), (WT_, 2*WY, WTOP - Z0), M_MARB)                      # wall between rooms
for j in range(12):
    for sy in (-1, 1):
        x = -6.5 + j*2.45
        wm.cyl(Vector((x, sy*6.0, Z0 + 4.5)), 0.5, 0.42, 9.0, M_MARB, 20, flutes=1)
        wm.box(Vector((x, sy*6.0, Z0 + 9.15)), (1.1, 1.1, 0.3), M_MARB)
for j in range(5):
    wm.cyl(Vector((-7.8, -6.0 + j*3.0, Z0 + 4.5)), 0.5, 0.42, 9.0, M_MARB, 20, flutes=1)
    wm.box(Vector((-7.8, -6.0 + j*3.0, Z0 + 9.15)), (1.1, 1.1, 0.3), M_MARB)
for sy in (-1, 1): wm.box(Vector((5.0, sy*6.0, Z0 + 9.5)), (25.5, 0.9, 0.5), M_MARB)
wm.box(Vector((WX1 - 0.4, 0, Z0 + 0.06)), (0.2, 5.0, 0.12), M_GOLDM)
WALLS = wm.obj("cella"); set_pivot(WALLS, (0, 0, Z0))
CELLA_CEIL = MB(); CELLA_CEIL.box(Vector((0, 0, 14.2)), (WX1 - WX0 + 1, 2*WY + 1, 0.3), M_WOOD2)
for i in range(-11, 12):
    CELLA_CEIL.box(Vector((i*2.0, 0, 13.95)), (0.35, 2*WY, 0.35), mat("beam", (0.25, 0.13, 0.06), 0.8))
CEIL = CELLA_CEIL.obj("ceiling")

# ---------------------------------------------------------------- entablature per perimeter segment
ZA0 = Z0 + CH + 0.8        # architrave bottom (top of capital) = 12.45
ZA1 = ZA0 + 1.35
ZF1 = ZA1 + 1.35
ZC1 = ZF1 + 0.6
ARCH, FRIEZE = [], []
def side_frame(a, b):
    a, b = Vector((*a, 0)), Vector((*b, 0)); t = (b - a); L = t.length; t.normalize()
    n = Vector((t.y, -t.x, 0))          # outward for the CW... check below
    mid = (a + b)/2
    if n.dot(mid) < 0: n = -n
    return a, b, t, n, L
for i in range(NCOL):
    a, b, t, n, L = side_frame(COLS[i], COLS[(i + 1) % NCOL])
    rz = math.atan2(t.y, t.x)
    mid = (a + b)/2
    am = MB()
    am.box(Vector((0, 0, 0)), (L + 0.02, 1.8, 1.35), M_MARB, 0)
    am.box(Vector((0, -0.93, 0.6)), (L, 0.06, 0.15), P_RED2)            # taenia band
    for s in (0.0, 0.5):
        am.cyl(Vector((-L/2 + s*L + L*0.0, -0.95, -0.05)), 0.5, 0.5, 0.06, P_GOLD, 20, rx=math.pi/2)
    o = am.obj("arch%d" % i); o.location = (mid.x, mid.y, (ZA0 + ZA1)/2); o.rotation_euler = (0, 0, rz if n.dot(Vector((-math.sin(rz), math.cos(rz), 0))) < 0 else rz + math.pi)
    ARCH.append(o)
    fm = MB()
    fm.box(Vector((0, 0.1, 0)), (L + 0.02, 1.4, 1.35), M_MARB)
    for s in (0.0, 0.5):
        x = -L/2 + s*L
        fm.box(Vector((x, -0.68, 0)), (0.86, 0.12, 1.35), P_BLUE)
        for g in (-0.2, 0.0, 0.2): fm.box(Vector((x + g, -0.745, -0.05)), (0.07, 0.03, 1.1), M_DARK)
        mx = x + L*0.25
        fm.box(Vector((mx, -0.62, 0)), (L*0.5 - 0.9, 0.05, 1.2), P_RED)
        person_mesh(fm, P_SKIN, P_BLUE2 if (i + int(s*2)) % 2 else P_RED2, (0.2, 0.12, 0.06), eyes=False, o=Vector((mx - 0.18, -0.72, -0.62)), rz=0.3, lod=1, sc=0.58, arms_up=1)
        person_mesh(fm, P_SKIN, P_GOLD, (0.2, 0.12, 0.06), eyes=False, o=Vector((mx + 0.22, -0.72, -0.62)), rz=-0.3, lod=1, sc=0.55, arms_up=2)
    fm.box(Vector((0, -0.4, 0.98)), (L + 0.03, 2.6, 0.6), M_MARB)                      # cornice
    fm.box(Vector((0, -1.71, 0.98)), (L + 0.03, 0.04, 0.42), P_RED)                     # painted band on cornice
    for g in range(4): fm.box(Vector((-L/2 + (g + 0.5)*L/4, -1.3, 0.64)), (0.7, 0.7, 0.08), P_BLUE2)   # mutules
    o = fm.obj("frieze%d" % i); o.location = (mid.x, mid.y, (ZA1 + ZF1)/2); o.rotation_euler = ARCH[-1].rotation_euler.copy()
    FRIEZE.append(o)
# corner caps (fill the corner gaps)
for (x, y) in [(XC, YC), (XC, -YC), (-XC, YC), (-XC, -YC)]:
    pass

# cella frieze (Panathenaic procession) on top of the cella walls, figures walking toward the east
PROC = []
pm = MB()
for sy in (-1, 1):
    y = sy*(WY + WT_/2 + 0.03)
    pm.box(Vector((0, y, WTOP + 0.55)), (WX1 - WX0 + 1.0, 0.1, 1.1), P_BLUE)
    x = WX0 + 0.8; k = 0
    while x < WX1 - 0.6:
        ry_ = 0 if sy < 0 else math.pi
        if k % 4 == 1:   # horse + rider
            hb = Vector((x, y + sy*0.12, WTOP + 0.45))
            pm.box(hb, (1.0, 0.16, 0.32), P_RED2); pm.box(hb + Vector((0.55, 0, 0.18)), (0.32, 0.14, 0.22), P_RED2, ry=-0.5)
            for lx in (-0.38, 0.38): pm.box(hb + Vector((lx, 0, -0.3)), (0.08, 0.1, 0.36), P_RED2)
            person_mesh(pm, P_SKIN, P_BLUE2, (0.15, 0.1, 0.05), eyes=sy < 0, o=hb + Vector((-0.05, 0, 0.0)), rz=-math.pi/2, lod=1, sc=0.42)
            x += 1.6
        else:
            person_mesh(pm, P_SKIN, [P_RED, P_GOLD, P_RED2][k % 3], (0.15, 0.1, 0.05), eyes=sy < 0, o=Vector((x, y + sy*0.12, WTOP + 0.05)), rz=-math.pi/2,
                        lod=0 if sy < 0 else 1, sc=0.52, arms_up=1 if k % 5 == 0 else 0, beard=k % 3 == 0)
            x += 0.95
        k += 1
pm.box(Vector((WX1 + 0.53, 0, WTOP + 0.55)), (0.1, 2*WY + 1, 1.1), P_BLUE)
for j in range(14):
    person_mesh(pm, P_SKIN, [P_RED, P_GOLD][j % 2], (0.15, 0.1, 0.05), eyes=True, o=Vector((WX1 + 0.62, -WY + 0.9 + j*1.42, WTOP + 0.05)), rz=-math.pi/2 + math.pi/2*0 + math.pi*0.5*0 + -math.pi/2*0 - math.pi/2 + math.pi, lod=1, sc=0.52)
pm.box(Vector((0, 0, WTOP + 1.2)), (WX1 - WX0 + 1.6, 2*WY + 2.2, 0.25), M_MARB)
PROCF = pm.obj("procession"); set_pivot(PROCF, (0, 0, WTOP))

# pediments with gods + raking cornices + roof
PEDH = 4.3; PW_ = YC + 1.75
PEDS, GODS = [], []
for sx in (-1, 1):
    pd = MB(); xf = sx*(XC + 0.85)
    tri = [(-PW_, 0), (PW_, 0), (0, PEDH)]
    Mx = Matrix.Translation(Vector((xf - sx*0.9, 0, ZC1))) @ Matrix.Rotation(math.pi/2, 4, "Z") @ Matrix.Rotation(math.pi/2, 4, "X")
    pd.prism([(x*0.97, y*0.93) for x, y in tri], -0.9, 0.0 if sx > 0 else 0.0, P_BLUE, Mx)
    for side in (-1, 1):   # raking cornices
        a = Vector((xf, side*(PW_ + 0.4), ZC1 + 0.1)); b = Vector((xf, 0, ZC1 + PEDH + 0.35))
        d = b - a; L = d.length; ang = math.atan2(d.z, abs(d.y))
        c = (a + b)/2
        pd.box(c + Vector((-sx*0.9, 0, 0)), (2.6, L + 0.4, 0.55), M_MARB, rx=-side*ang)
        pd.box(c + Vector((sx*0.41, 0, -0.05)), (0.04, L + 0.3, 0.36), P_RED, rx=-side*ang)
    pd.box(Vector((xf, 0, ZC1 + PEDH + 0.9)), (0.5, 1.2, 1.3), P_GOLD)                  # acroteria
    for side in (-1, 1): pd.box(Vector((xf, side*(PW_ + 0.2), ZC1 + 0.75)), (0.5, 1.0, 1.0), P_GOLD)
    po = pd.obj("pediment%d" % (sx > 0)); set_pivot(po, (xf, 0, ZC1)); PEDS.append(po)
    # gods: centre large standing, flanking seated/kneeling/reclining
    for j in range(-4, 5):
        y = j*2.9; hmax = PEDH*(1 - abs(y)/(PW_*0.97)) - 0.25
        sc = cl(hmax/2.35, 0.3, 1.65)
        g = MB()
        lying = abs(j) == 4
        person_mesh(g, P_SKIN, [P_RED, P_BLUE2, P_GOLD, P_RED2][(j + 4) % 4], (0.25, 0.15, 0.07) if j % 2 else (0.55, 0.42, 0.25), eyes=True,
                    o=Vector((0, 0, 0)), rz=0, sc=sc, arms_up=[0, 1, 2][abs(j) % 3], beard=abs(j) in (0, 2))
        if j == 0:
            g.sph(Vector((0, 0.05, 2.35*sc + 0.42*sc)), (0.55*sc, 0.5*sc, 0.4*sc), P_GOLD, 12, 6)
            g.cyl(Vector((0.5*sc, 0.1*sc, 1.3*sc)), 0.04, 0.04, 2.8*sc, P_GOLD, 6)
        go = g.obj("god%d_%d" % (sx > 0, j))
        go.location = (xf - sx*0.55, y, ZC1 + 0.02); go.rotation_euler = (0 if not lying else math.pi/2*0.9*(1 if j > 0 else -1)*0, 0, -sx*math.pi/2)
        if lying:
            go.rotation_euler = (0, sx*math.pi/2*(-1 if j > 0 else 1)*0.95, -sx*math.pi/2) if False else (math.copysign(1.35, j)*-sx*0 + 0, 0, -sx*math.pi/2)
            go.scale = (1, 1, 0.55)
        GODS.append((go, sx, j))
rf = MB()
RL = XC + 1.6
for side in (-1, 1):
    a0 = Vector((-RL, side*(PW_ + 0.4), ZC1 + 0.35)); b0 = Vector((-RL, 0, ZC1 + PEDH + 0.4))
    a1 = Vector((RL, side*(PW_ + 0.4), ZC1 + 0.35)); b1 = Vector((RL, 0, ZC1 + PEDH + 0.4))
    rf.quad([a0, a1, b1, b0] if side < 0 else [a1, a0, b0, b1], M_MARB2)
    for k in range(56):
        x = -RL + 0.6 + k*(2*RL - 1.2)/55
        p0 = Vector((x, side*(PW_ + 0.4), ZC1 + 0.47)); p1 = Vector((x, 0, ZC1 + PEDH + 0.52))
        rf.seg(p0, p1, 0.13, M_MARB, 6)
        rf.box(Vector((x, side*(PW_ + 0.55), ZC1 + 0.55)), (0.35, 0.12, 0.45), P_GOLD)    # antefixes
rf.box(Vector((0, 0, ZC1 + PEDH + 0.45)), (2*RL, 0.5, 0.3), M_MARB)
ROOF = rf.obj("roof"); set_pivot(ROOF, (0, 0, ZC1 + PEDH))

# ---------------------------------------------------------------- crane (S4)
crm = MB()
FEET = [Vector((38.6, -17.8, 0.6)), Vector((38.6, -9.6, 0.6))]
APEX = Vector((33.6, -13.7, Z0 + CH + 6.2))
for f in FEET: crm.seg(f, APEX, 0.17, M_WOOD2, 8)
crm.seg(FEET[0] + Vector((0, 0, 3)), FEET[1] + Vector((0, 0, 3)), 0.1, M_WOOD)
crm.cyl(APEX + Vector((0, 0, -0.1)), 0.35, 0.35, 0.25, M_WOOD, 12, rx=math.pi/2)
crm.seg(APEX, Vector((41.5, -13.7, 1.4)), 0.035, M_ROPE)                    # back rope to the winch
crm.cyl(Vector((41.5, -13.7, 1.2)), 0.45, 0.45, 2.6, M_WOOD, 14, rx=math.pi/2)
for sy in (-1.4, 1.4): crm.box(Vector((41.5, -13.7 + sy, 0.9)), (0.2, 0.2, 1.4), M_WOOD2)
CRANE = crm.obj("crane")
ropem = MB(); ropem.cyl(Vector((0, 0, -0.5)), 0.04, 0.04, 1.0, M_ROPE, 6); ROPE = ropem.obj("rope")
CRANE_DRUM = inst(DRUM_SRC, "crane_drum")
CRANE_W = [Rig("cw0", SKINS[0], (0.6, 0.45, 0.3), HAIRS[0], beard=True), Rig("cw1", SKINS[2], (0.75, 0.3, 0.2), HAIRS[1])]
HILLW = MB()
for k in range(16):
    a = k/16*2*math.pi; x, y = 42*math.cos(a), 23*math.sin(a)
    person_mesh(HILLW, *rand_look(), eyes=True, o=Vector((x, y, 0)), rz=face_to(x, y, 0, 0), arms_up=1 if k % 3 == 0 else 0, beard=k % 2 == 0)
HILLWORKERS = HILLW.obj("hillworkers")

# ---------------------------------------------------------------- Athena Parthenos
AX, AY = -4.0, 0.0
am = MB()
am.box(Vector((0, 0, 0.6)), (4.2, 8.0, 1.2), M_MARB2)
am.box(Vector((0, 0, 1.25)), (4.4, 8.2, 0.12), P_GOLD)
def AP(x, y, z): return Vector((x, y, z + 1.2))
am.cyl(AP(0, 0, 2.8), 1.75, 1.12, 5.6, M_GOLDM, 28)                          # peplos
for k in range(14):
    a = k/14*2*math.pi
    am.box(AP(1.45*math.cos(a), 1.45*math.sin(a), 2.6), (0.16, 0.16, 5.1), M_GOLDM, rz=a)
am.box(AP(0, 0, 6.8), (2.2, 1.35, 2.4), M_GOLDM)                              # torso
am.box(AP(0, 0.05, 7.2), (2.3, 1.45, 1.1), mat("aegis", (0.85, 0.6, 0.2), 0.3, metal=0.9))
am.sph(AP(0, 0.72, 7.2), (0.45, 0.2, 0.45), M_IVORY, 12, 8)                   # gorgoneion
am.box(AP(0, 0, 5.62), (2.0, 1.25, 0.18), mat("belt2", (0.55, 0.3, 0.1), 0.4, metal=0.6))
am.cyl(AP(0, 0, 8.3), 0.35, 0.32, 0.6, M_IVORY, 16)                           # neck
HZ = 9.15
am.sph(AP(0, 0, HZ), (1.25, 1.2, 1.45), M_IVORY, 24, 16)                      # head
for sx in (-1, 1):
    am.sph(AP(sx*0.3, 0.5, HZ + 0.05), (0.36, 0.22, 0.32), M_WHITE, 14, 8)
    am.sph(AP(sx*0.3, 0.6, HZ + 0.03), (0.2, 0.08, 0.2), M_IRIS, 12, 8)
    am.sph(AP(sx*0.3, 0.635, HZ + 0.03), (0.1, 0.05, 0.11), M_PUP, 10, 6)
    am.box(AP(sx*0.3, 0.52, HZ + 0.33), (0.34, 0.06, 0.06), mat("brow", (0.45, 0.3, 0.12), 0.6))
am.sph(AP(0, 0.62, HZ - 0.15), (0.18, 0.18, 0.3), M_IVORY, 10, 6)
am.box(AP(0, 0.58, HZ - 0.47), (0.35, 0.05, 0.06), mat("lips", (0.7, 0.3, 0.25), 0.5))
am.sph(AP(0, -0.05, HZ + 0.35), (1.38, 1.35, 1.15), M_GOLDM, 24, 12)        # helmet
for sx in (-1, 1): am.box(AP(sx*0.62, 0.18, HZ - 0.25), (0.14, 0.75, 0.9), M_GOLDM)
for k, (cx, hgt) in enumerate([(0, 1.25), (-0.5, 0.9), (0.5, 0.9)]):
    am.box(AP(cx, -0.1, HZ + 0.95 + hgt/2), (0.16, 1.6, hgt), mat("crest", (0.75, 0.08, 0.05), 0.7) if k == 0 else M_GOLDM)
am.box(AP(0, -0.1, HZ + 1.0), (0.3, 1.2, 0.25), M_GOLDM)
for k in range(6):                                                           # hair down the back
    am.box(AP(-0.5 + k*0.2, -0.65, HZ - 1.2), (0.15, 0.1, 1.4), mat("hair_a", (0.7, 0.5, 0.15), 0.3, metal=0.9))
# right arm forward holding Nike, left arm down to the shield
am.box(AP(1.25, 0.25, 7.3), (0.5, 0.6, 1.3), M_IVORY, rx=-0.4)
am.box(AP(1.3, 1.1, 6.75), (0.45, 1.6, 0.45), M_IVORY)
am.sph(AP(1.3, 1.95, 6.8), (0.5, 0.5, 0.42), M_IVORY, 10, 8)
nk = MB()
person_mesh(am, M_GOLDM, M_GOLDM, M_GOLDM, eyes=True, o=AP(1.3, 2.05, 7.0), rz=0, sc=0.85)
for sx in (-1, 1): am.box(AP(1.3 + sx*0.55, 1.85, 8.3), (0.9, 0.08, 1.2), M_GOLDM, ry=sx*0.5)
am.box(AP(-1.3, 0.1, 6.6), (0.5, 0.55, 2.6), M_IVORY, ry=-0.15)
am.cyl(AP(-2.35, 0.4, 2.6), 2.1, 2.1, 0.25, M_GOLDM, 32, ry=math.pi/2)        # shield
am.cyl(AP(-2.5, 0.4, 2.6), 1.75, 1.75, 0.08, mat("shieldblue", (0.1, 0.22, 0.6), 0.4), 32, ry=math.pi/2)
am.sph(AP(-2.55, 0.4, 2.6), (0.18, 0.8, 0.8), M_IVORY, 12, 8)
am.cyl(AP(-1.75, -0.9, 6.0), 0.08, 0.08, 12.0, M_GOLDM, 8, ry=0.03)           # spear
am.cyl(AP(-1.7, -0.9, 12.3), 0.18, 0.0, 0.9, M_GOLDM, 8)
for k in range(10):                                                          # sacred serpent coils
    a = k*0.8
    am.sph(AP(-1.7 + 0.9*math.cos(a), 0.4 + 0.9*math.sin(a) - 0.0, 0.25 + k*0.18), (0.45, 0.45, 0.35), mat("snake", (0.25, 0.42, 0.2), 0.4), 10, 6)
ATHENA = am.obj("athena"); ATHENA.location = (AX, AY, Z0); ATHENA.rotation_euler = (0, 0, -math.pi/2)
IN_LIGHTS = []
for (x, y, z, e, c) in [(8, -4.5, 8, 1300, (1, 0.62, 0.3)), (8, 4.5, 8, 1300, (1, 0.62, 0.3)), (2.5, 0, 13.6, 700, (1, 0.75, 0.45)), (6, 0, 3, 900, (1, 0.55, 0.25))]:
    bpy.ops.object.light_add(type="POINT", location=(x, y, z)); L = bpy.context.object
    L.data.energy = e; L.data.color = c; L.data.shadow_soft_size = 1.5; IN_LIGHTS.append(L)
LAMPS = MB()
for x in range(-4, 21, 6):
    for sy in (-1, 1):
        LAMPS.cyl(Vector((x, sy*7.6, Z0 + 1.0)), 0.25, 0.4, 2.0, M_GOLDM, 10)
        LAMPS.sph(Vector((x, sy*7.6, Z0 + 2.25)), (0.5, 0.5, 0.6), M_LAMP, 8, 6)
LAMPO = LAMPS.obj("lamps")

# ---------------------------------------------------------------- finale crowd + cannonball
CROWD2 = MB()
for k in range(90):
    if k < 50:
        x, y = rnd.uniform(37.5, 52), rnd.uniform(-16, 16)
    else:
        x, y = rnd.uniform(-30, 30), rnd.uniform(-26, -18.5)
    person_mesh(CROWD2, *rand_look(), eyes=True, o=Vector((x, y, 0.0)), rz=face_to(x, y, 0, 0) + rnd.uniform(-0.3, 0.3), arms_up=1 if k % 4 == 0 else (2 if k % 9 == 0 else 0), lod=1)
CROWD2O = CROWD2.obj("crowd2")
bb = MB(); bb.sph(Vector((0, 0, 0)), (2.8, 2.8, 2.8), M_BALL, 20, 12); BALL = bb.obj("ball")
TRAIL = []
for k in range(14):
    tb = MB(); tb.sph(Vector((0, 0, 0)), (1, 1, 1), M_EMBER if k < 5 else M_SMOKE, 10, 6); TRAIL.append(tb.obj("trail%d" % k))
fb = MB(); fb.sph(Vector((0, 0, 0)), (1, 1, 1), M_FLASH, 24, 16); FLASH = fb.obj("flash")
bpy.ops.object.light_add(type="POINT", location=(10, -30, 22)); FLASHL = bpy.context.object; FLASHL.data.color = (1, 0.75, 0.45)
BALL_A = Vector((-70, -75, 62)); BALL_B = Vector((2.0, -4.0, 17.0))
T_B0, T_B1 = T_HIT - 2.4, T_HIT

# ---------------------------------------------------------------- camera
bpy.ops.object.camera_add(); CAM = bpy.context.object; scn.camera = CAM
CAM.data.clip_end = 8000; CAM.data.clip_start = 0.1; CAM.data.sensor_fit = "VERTICAL"; CAM.data.sensor_height = 24
def QV(x, y, z): return tuple(QO + Vector((x, y, z)))
SHOTS = [
    # hook: behind the hero, the burning ruins
    (0.0, [(0.0, (0.9, -29.5, 1.3), (-0.6, -6, 5.0), 22), (2.3, (0.6, -27.2, 1.7), (-0.4, -6, 5.6), 22)]),
    # the hero's face, ruins burning behind him
    (2.3, [(2.3, (0.6, -24.5, 2.0), (0, -22, 1.95), 30), (4.4, (0.9, -24.1, 1.95), (0, -22, 1.95), 32)]),
    # over his shoulder: all of Athens looking at you
    (4.4, [(4.4, (0.9, -20.4, 2.6), (0, -33, 1.3), 24), (T_QUARRY, (1.6, -19.0, 5.0), (0, -35, 0.5), 22)]),
    # quarry
    (T_QUARRY, [(T_QUARRY, QV(-14, -15, 9.0), QV(18, 0, 7), 22), (T_BLOCK, QV(-6, -10, 6.5), QV(13, 0, 5.0), 22), (T_OX - 0.05, QV(-3.5, -9.0, 4.0), QV(6, 0, 2.5), 22)]),
    # oxen dragging the block, then rise and look toward the city
    (T_OX, [(T_OX, QV(-4.0, -9.5, 2.2), QV(-0.5, 0, 1.3), 22), (T_OX + 2.2, QV(-8.0, -9.5, 2.4), QV(-4.0, 0, 1.3), 22),
            (T_HILL, QV(-16, -12, 9.0), (0, 0, 8), 24)]),
    # the hill: levelling, foundation, steps
    (T_HILL, [(T_HILL, (78, -82, 52), (0, 0, -2), 22), (T_STEP1 - 0.2, (64, -66, 36), (0, 0, 0), 22), (T_COLS, (56, -56, 24), (0, 0, 1), 22)]),
    # columns grow: wide
    (T_COLS, [(T_COLS, (56, -56, 24), (0, 0, 3), 22), (T_DRUMS - 0.2, (50, -44, 13), (8, -4, 5), 22)]),
    # crane close-up at the corner column
    (T_DRUMS - 0.2, [(T_DRUMS - 0.2, (45.5, -26.0, 5.0), (34.5, -13.7, 8.5), 22), (CRANE_DONE, (43.0, -24.0, 8.0), (33.5, -13.7, 8.0), 22)]),
    # like coins: everything stacks
    (CRANE_DONE, [(CRANE_DONE, (66, -64, 30), (0, 0, 4), 22), (T_TRICK, (58, -58, 22), (0, 0, 6), 22)]),
    # the trick: bulge (corner close-up)
    (T_TRICK, [(T_TRICK, (44, -27, 3.0), (33, -13.7, 7.0), 22), (T_TILT - 0.1, (41.5, -25.0, 4.0), (33, -13.7, 7.0), 22)]),
    # inward tilt: front facade
    (T_TILT - 0.1, [(T_TILT - 0.1, (82, 0, 7.5), (33, 0, 7.5), 24), (T_FLOOR - 0.1, (76, 0, 7.5), (33, 0, 7.5), 24)]),
    # curved floor: low side view
    (T_FLOOR - 0.1, [(T_FLOOR - 0.1, (0, -80, 3.2), (0, 0, 3.4), 16), (T_FAR, (0, -74, 3.4), (0, 0, 3.4), 16)]),
    # from afar it looks straight
    (T_FAR, [(T_FAR, (0, -74, 3.4), (0, 0, 3.4), 16), (T_BEAMS, (34, -190, 30), (0, 0, 5.0), 22)]),
    # architrave
    (T_BEAMS, [(T_BEAMS, (70, -58, 26), (0, 0, 9), 22), (T_FRIEZE - 0.1, (62, -50, 22), (0, 0, 11), 22)]),
    # frieze close
    (T_FRIEZE - 0.1, [(T_FRIEZE - 0.1, (47, -31, 15.5), (33, -13.7, 14), 22), (T_PROC - 0.25, (44, -28, 16.5), (30, -13.7, 14), 22)]),
    # inside the colonnade along the procession frieze
    (T_PROC - 0.25, [(T_PROC - 0.25, (24, -11.9, 10.8), (6, -10.6, 13.0), 20), (T_PED - 0.15, (8, -11.9, 11.2), (-12, -10.6, 13.0), 20)]),
    # east pediment and gods
    (T_PED - 0.15, [(T_PED - 0.15, (84, -6, 3.0), (33, 0, 17.5), 22), (T_PAINT - 0.3, (74, -9, 5.0), (33, 0, 17.0), 22)]),
    # painting
    (T_PAINT - 0.3, [(T_PAINT - 0.3, (66, -46, 12), (22, 0, 13), 22), (T_INSIDE, (58, -40, 14), (20, 0, 13.5), 22)]),
    # inside, Athena
    (T_INSIDE, [(T_INSIDE, (21.5, 0.5, 3.2), (AX, 0, 7.0), 20), (T_ATH + 1.4, (16.5, 1.2, 4.2), (AX, 0, 9.0), 20),
                (T_15 - 0.05, (3.2, 1.6, 9.6), (AX, 0, 12.0), 22)]),
    # finished: sunset
    (T_15, [(T_15, (66, -40, 5.0), (0, 0, 10), 20), (T_2000, (40, -66, 14), (0, 0, 9), 20)]),
    # centuries pass + the cannonball
    (T_2000, [(T_2000, (92, -98, 26), (0, 0, 8), 22), (T_B1 - 0.9, (84, -90, 22), (0, 0, 8), 22), (T_B1, (52, -56, 14), (0, 0, 9), 22),
              (TOTAL, (50, -54, 14), (0, 0, 9), 22)]),
]
def camera(t):
    si = 0
    for i, (ts, _) in enumerate(SHOTS):
        if t >= ts: si = i
    keys = SHOTS[si][1]
    if t <= keys[0][0]: k0 = k1 = keys[0]; u = 0
    elif t >= keys[-1][0]: k0 = k1 = keys[-1]; u = 0
    else:
        for i in range(len(keys) - 1):
            if keys[i][0] <= t < keys[i + 1][0]: break
        k0, k1 = keys[i], keys[i + 1]
        u = eio((t - k0[0])/(k1[0] - k0[0])) if len(keys) > 2 else ss((t - k0[0])/(k1[0] - k0[0]))
    loc = vlerp(k0[1], k1[1], u); tgt = vlerp(k0[2], k1[2], u); lens = lerp(k0[3], k1[3], u)
    sh = 0.0
    if T_HIT - 0.02 < t < T_HIT + 1.2: sh = 0.8*(1 - (t - T_HIT)/1.2)
    if T_C0 < t < T_C0 + 2.0: sh = max(sh, 0.04)
    loc = loc + Vector((math.sin(t*37)*sh, math.cos(t*29)*sh, math.sin(t*23)*sh*0.6))
    CAM.location = loc
    d = tgt - loc; CAM.rotation_euler = d.to_track_quat("-Z", "Y").to_euler(); CAM.data.lens = lens

# ---------------------------------------------------------------- lighting per scene
def sun_set(elev, rot, energy, col, skys):
    e, r = math.radians(elev), math.radians(rot)
    d = Vector((math.cos(e)*math.cos(r), math.cos(e)*math.sin(r), math.sin(e)))
    SUN.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
    SUN.data.energy = energy; SUN.data.color = col
    SKY.sun_elevation = max(math.radians(-3), e); SKY.sun_rotation = r - math.pi/2
    BG.inputs["Strength"].default_value = skys
def lighting(t):
    if t < T_QUARRY:
        sun_set(2.0, 95, 0.8, (1.0, 0.45, 0.25), 0.12)
    elif t < T_PAINT - 0.3:
        sun_set(40, -55, 3.6, (1.0, 0.93, 0.84), 0.3)
    elif t < T_15:
        sun_set(16, -40, 3.3, (1.0, 0.8, 0.6), 0.28)
    elif t < T_2000:
        sun_set(6, -30, 3.0, (1.0, 0.66, 0.42), 0.26)
    else:
        u = cl((t - T_2000)/(T_BALL - 0.3 - T_2000))
        if u < 1:
            ph = u*3.0*2*math.pi
            el = 16*math.sin(ph + 0.2) + 19
            day = cl((el - 6)/12)
            sun_set(el, -30 + u*1080, 0.6 + 2.6*day, (lerp(0.55, 1.0, day), lerp(0.65, 0.85, day), lerp(1.0, 0.7, day)), 0.1 + 0.2*day)
        else:
            sun_set(3, -150, 2.2, (1.0, 0.5, 0.3), 0.18)

# ---------------------------------------------------------------- per-frame state
def popz(ob, t, t0, dur=0.4, back=True):
    if t < t0: ob.hide_render = True; return False
    ob.hide_render = False; u = (t - t0)/dur
    ob.scale = (1, 1, max(0.01, eback(u) if back else eo(u)))
    return True
def state(t):
    camera(t); lighting(t)
    # ---- S1 fire
    s1 = t < T_QUARRY + 0.05
    ruins_z = -9.0*ei(cl((t - T_HILL - 0.2)/1.3))
    RUINS.hide_render = t > T_LEVEL + 0.8
    RUINS.location.z = ruins_z
    for f, ph, sc in FIRES:
        f.hide_render = t > T_HILL + 0.3
        fl = 1 + 0.25*math.sin(t*13 + ph) + 0.15*math.sin(t*23 + ph*2)
        f.scale = (sc*(1 + 0.1*math.sin(t*17 + ph)), sc*(1 + 0.1*math.cos(t*15 + ph)), sc*fl*(0.25 if t > T_QUARRY else 1))
        f.location.z = 1.1 + ruins_z
    for L, ph in FIRE_LIGHTS:
        L.hide_render = not s1
        if not hasattr(L, "_e0"): pass
        L.data.energy = L.get("e0", 0) or L.data.energy
        L["e0"] = L.get("e0", 0) or L.data.energy
        L.data.energy = L["e0"]*(1 + 0.25*math.sin(t*11 + ph) + 0.15*math.sin(t*27 + ph))
    for s in SMOKE: s.hide_render = t > T_HILL + 0.3
    M_SMOKEV.node_tree.nodes["MAP"].inputs["Location"].default_value = (0.0, 0.0, -t*0.035)
    for e, p, ph, dx in EMBERS:
        u = ((t*0.35 + ph) % 1.0)
        e.hide_render = not s1
        e.location = p + Vector((dx*u*3 + math.sin(t*3 + ph*9)*0.5, u*2, u*14))
    HERO.hide(not s1)
    HERO.pose((0, -22, 0), math.pi, swing=(0.15 + 0.05*math.sin(t*2), 0.15), leg=(0, 0), bob=0.01*math.sin(t*2.3))
    if 4.4 < t < T_QUARRY:
        HERO.pose((0, -22, 0), math.pi, swing=(0.2, 2.2*ss((t - 5.0)/0.5)), spread=(0, -0.25), bob=0.0)
    for ob, ph in CROWD1:
        ob.hide_render = not s1
        ob.location.z = 0.03*max(0, math.sin(t*2.5 + ph))
    # ---- S2 quarry
    s2 = T_QUARRY - 0.05 < t < T_HILL + 0.05
    for w, p, ph in WORKERS:
        w.hide(not s2)
        hit = max(0, math.sin(t*5.5 + ph))
        w.pose(p, -math.pi/2 + 0.25*math.sin(ph), swing=(0.3, 0.4 + 2.2*hit**0.6), leg=(0.15, -0.1), lean=0.15*hit)
    # block: slides out and is lowered onto the sled
    bu = cl((t - T_BLOCK - 0.1)/1.6)
    p0, p1, p2 = Q(14.6, 0, 5.8), Q(8.8, 0, 5.9), Q(4.2, 0, 1.25)
    if bu < 0.5: bp_ = p0.lerp(p1, ss(bu/0.5)); brot = 0
    else:
        v = ss((bu - 0.5)/0.5); bp_ = p1.lerp(p2, v) + Vector((0, 0, math.sin(v*math.pi)*1.0)); brot = 0.25*math.sin(v*math.pi)
    sled_x = -1.6*cl(t - T_OX - 0.15)**1.0 - 1.6*max(0, t - T_OX - 1.15)
    if t > T_OX + 0.15: bp_ = p2 + Vector((sled_x, 0, 0)); brot = 0
    BLOCK.location = bp_; BLOCK.rotation_euler = (0, brot, 0); BLOCK.hide_render = not s2
    SLED.location = Q(4.2 + sled_x, 0, 0); SLED.hide_render = not s2
    walking = t > T_OX + 0.1
    for k, ox in enumerate(OXEN):
        ox.hide(not s2); ox.pose(Q(4.2 + sled_x - 4.9, -0.95 + 1.9*k, 0), math.pi/2, t + k*0.4, walking)
    DRIVER.hide(not s2)
    dw = DRIVER.walk(t, 0.0) if walking else dict(swing=(0.1, 0.6), leg=(0, 0), bob=0)
    DRIVER.pose(Q(4.2 + sled_x - 4.0, -2.6, 0), math.pi/2 + 0.2, **dw)
    # ---- S3 levelling, foundation, steps
    for r in ROCKS:
        r.scale = (1, 1, max(0.01, 1 - eo((t - T_LEVEL - 0.1 - (r.location.x + 44)/88*0.6)/0.5)))
        r.hide_render = t > T_LEVEL + 1.4
    for d, p, size, dl in DUST:
        u = (t - T_HILL - 0.4 - dl)/2.4
        d.hide_render = not (0 < u < 1)
        if 0 < u < 1:
            s = size*eo(u*1.5); d.location = p + Vector((0, 0, u*2.5)); d.scale = (s, s, s*0.7)
    popz(FOUND, t, T_LEVEL + 0.45, 0.5, back=False)
    for k, (stp, ts) in enumerate(zip(STEPS, [T_STEP1, T_STEP2, T_STEP3])):
        popz(stp, t, ts - 0.05, 0.35)
    HILLWORKERS.hide_render = not (T_HILL < t < T_TRICK)
    # ---- the trick values
    E1 = ss((t - T_FAT + 0.1)/0.7); E2 = ss((t - T_TILT)/0.7); E3 = ss((t - T_FLOOR)/0.8)
    back = 1 - ss((t - T_EVEN)/0.9)
    E1 *= back; E2 *= back; E3 *= back
    for s in STEPS: s.data.shape_keys.key_blocks["curve"].value = E3
    REDL.hide_render = not (T_FLOOR - 0.1 < t < T_BEAMS)
    REDL.location.z = 0
    # ---- columns: drums
    for c in range(NCOL):
        last = -1e9
        for k, d in enumerate(DRUMS[c]):
            td = drum_time(c, k)
            if td is None: td = CRANE_DONE
            last = max(last, td)
            h = (k + 0.5)*DH
            pos, rot, r = col_tf(c, h, E1, E2, E3)
            if t < td - (0.0 if (c == CSTAR and k == nA(c)) else 0.3):
                d.hide_render = True; continue
            d.hide_render = False
            drop = 0.0
            if not (c == CSTAR and k == nA(c)):
                u = (t - td + 0.3)/0.3
                drop = (1 - ebounce(u))*4.5
            d.location = pos + Vector((0, 0, drop))
            d.rotation_euler = (rot @ Matrix.Rotation(k*0.37, 4, "Z")).to_euler()
            d.scale = (r, r, 1)
        cap = CAPS[c]
        tc = last + 0.12
        if t < tc: cap.hide_render = True
        else:
            cap.hide_render = False
            pos, rot, r = col_tf(c, CH, E1, E2, E3)
            u = eback((t - tc)/0.3)
            cap.location = pos + Vector((0, 0, (1 - u)*2.0)); cap.rotation_euler = rot.to_euler(); cap.scale = (1, 1, 1)
    # crane drum
    crane_vis = T_COLS < t < T_TRICK - 0.2
    CRANE.hide_render = not crane_vis; ROPE.hide_render = not crane_vis
    k = nA(CSTAR); pos, rot, r = col_tf(CSTAR, (k + 0.5)*DH, 0, 0, 0)
    cu = cl((t - T_CRANE + 0.6)/(CRANE_DONE - T_CRANE + 0.6))
    hz = lerp(-1.8, 5.5, ss(cl((t - T_COLS)/1.5))) if t < T_CRANE - 0.6 else lerp(5.5, 0.0, eio(cu))
    cdp = pos + Vector((0, 0, hz)) + Vector((0.06*math.sin(t*2.1), 0.04*math.sin(t*1.7), 0))
    if t < CRANE_DONE:
        CRANE_DRUM.hide_render = not crane_vis; CRANE_DRUM.location = cdp; CRANE_DRUM.scale = (r, r, 1)
        CRANE_DRUM.rotation_euler = (0.03*math.sin(t*1.3), 0.03*math.sin(t*1.1), t*0.2)
    else:
        CRANE_DRUM.hide_render = True
    top = cdp + Vector((0, 0, DH/2))
    ln = (APEX - top).length
    ROPE.location = APEX; ROPE.scale = (1, 1, ln); ROPE.rotation_euler = (APEX - top).to_track_quat("Z", "Y").to_euler()
    ROPE.hide_render = not crane_vis or t > CRANE_DONE + 0.3
    for i, w in enumerate(CRANE_W):
        w.hide(not crane_vis)
        pull = math.sin(t*4 + i*1.6)
        w.pose((42.8, -14.9 + 2.4*i, 0.6), math.pi/2 + (0.2 if i else -0.2), swing=(1.3 + 0.5*pull, 1.3 - 0.5*pull), leg=(0.3, -0.2), lean=-0.15)
    # porches, walls grow with the "coins"
    popz(PORCH, t, T_C0 + 0.3, 0.7, back=False)
    popz(WALLS, t, T_C0 + 0.5, 0.9, back=False)
    CEIL.hide_render = t < T_PED + 1.2
    # ---- entablature
    for i, o in enumerate(ARCH):
        t0 = T_BEAMS + 0.4 + i/NCOL*1.25
        if t < t0: o.hide_render = True; continue
        o.hide_render = False; u = (t - t0)/0.35
        o.location.z = (ZA0 + ZA1)/2 + (1 - ebounce(u))*4.0
    for i, o in enumerate(FRIEZE):
        t0 = T_FRIEZE + i/NCOL*1.1
        if t < t0: o.hide_render = True; continue
        o.hide_render = False; u = (t - t0)/0.35
        o.location.z = (ZA1 + ZF1)/2 + (1 - ebounce(u))*4.0
    popz(PROCF, t, T_FRIEZE + 0.6, 0.6, back=False)
    for p in PEDS: popz(p, t, T_PED, 0.45)
    for go, sx, j in GODS:
        t0 = T_GODS + (abs(j))*0.07 + (0 if sx > 0 else 0.5)
        if t < t0: go.hide_render = True; continue
        go.hide_render = False; s = max(0.01, eback((t - t0)/0.35))
        sz = 0.55 if abs(j) == 4 else 1.0
        go.scale = (s, s, s*sz)
    if t < T_PED + 1.0: ROOF.hide_render = True
    else:
        ROOF.hide_render = False; u = eo((t - T_PED - 1.0)/0.6)
        ROOF.location.z = ZC1 + PEDH + (1 - u)*10
    # ---- painting + ageing
    amt = 1 - ss((t - T_2000 - 0.4)/2.6)
    set_paint("blue", lerp(48, -48, ss((t - T_BLUE + 0.1)/0.9)), amt)
    set_paint("red", lerp(48, -48, ss((t - T_RED + 0.05)/0.9)), amt)
    set_paint("gold", lerp(48, -48, ss((t - T_GOLD + 0.0)/0.9)), amt)
    # ---- interior Athena
    inside = T_INSIDE - 0.05 < t < T_15
    au = eo((t - T_ATH + 0.7)/2.0)
    ATHENA.hide_render = t < T_INSIDE
    ATHENA.location.z = Z0 - (1 - au)*13.5
    for L in IN_LIGHTS: L.hide_render = not inside
    LAMPO.hide_render = t < T_INSIDE
    # ---- finale crowd
    CROWD2O.hide_render = not (T_15 < t < T_2000 + 1.2)
    # ---- cannonball
    bu = (t - T_B0)/(T_B1 - T_B0)
    BALL.hide_render = not (0 <= bu <= 1)
    def bpos(u):
        p = BALL_A.lerp(BALL_B, u); p.z += 14*math.sin(u*math.pi); return p
    if 0 <= bu <= 1:
        BALL.location = bpos(bu)
    for k, tr in enumerate(TRAIL):
        uu = bu - (k + 1)*0.012
        tr.hide_render = not (0 <= uu <= 1 and bu <= 1)
        if not tr.hide_render:
            tr.location = bpos(uu); s = (2.4 - k*0.08)*(1.0 if k < 5 else 1.4 + k*0.2); tr.scale = (s, s, s)
    fu = (t - T_HIT)/0.9
    FLASH.hide_render = not (0 <= fu <= 1)
    if 0 <= fu <= 1:
        s = 4 + 75*eo(fu*1.6); FLASH.location = (BALL_B.x, BALL_B.y, BALL_B.z - 2); FLASH.scale = (s, s, s*0.75)
    FLASHL.hide_render = not (0 <= fu <= 1.5)
    FLASHL.data.energy = 4e6*max(0, 1 - fu/1.5)

# ---------------------------------------------------------------- render setup
r = scn.render
ENGINE = os.environ.get("ENGINE", "EEVEE")
if ENGINE == "EEVEE":
    for e in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"):
        try: r.engine = e; break
        except Exception: pass
    ee = scn.eevee
    ee.taa_render_samples = int(os.environ.get("SAMPLES", "32"))
    for k, v in [("use_raytracing", True), ("use_shadows", True), ("shadow_ray_count", 2), ("shadow_step_count", 8),
                 ("use_fast_gi", True), ("fast_gi_resolution", "2"), ("ray_tracing_method", "SCREEN"), ("use_gtao", True)]:
        try: setattr(ee, k, v)
        except Exception: pass
    for k, v in [("volumetric_end", 120.0), ("volumetric_tile_size", "8"), ("volumetric_samples", 32)]:
        try: setattr(ee, k, v)
        except Exception: pass
    try: ee.ray_tracing_options.resolution_scale = "2"
    except Exception: pass
    for L in [o for o in bpy.data.objects if o.type == "LIGHT"]:
        try: L.data.use_shadow = True
        except Exception: pass
elif ENGINE == "WORKBENCH":
    r.engine = "BLENDER_WORKBENCH"; scn.display.shading.light = "STUDIO"; scn.display.shading.color_type = "MATERIAL"
else:
    r.engine = "CYCLES"
    scn.cycles.samples = int(os.environ.get("SAMPLES", "16")); scn.cycles.use_denoising = True
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for dt in ("OPTIX", "CUDA"):
            try:
                prefs.compute_device_type = dt; prefs.get_devices()
                for dv in prefs.devices: dv.use = True
                scn.cycles.device = "GPU"; break
            except Exception: pass
    except Exception: pass
RES = os.environ.get("RES", "1080x1920").split("x")
r.resolution_x, r.resolution_y = int(RES[0]), int(RES[1]); r.resolution_percentage = 100
r.image_settings.file_format = os.environ.get("FMT", "PNG")
if r.image_settings.file_format == "JPEG": r.image_settings.quality = 93
else: r.image_settings.compression = 15
scn.view_settings.view_transform = "AgX"
try: scn.view_settings.look = "AgX - Punchy"
except Exception:
    try: scn.view_settings.look = "Punchy"
    except Exception: pass
scn.view_settings.exposure = float(os.environ.get("EXPO", "-0.2"))
r.film_transparent = False
scn.render.fps = FPS

if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    out = argv[0]; args = argv[1:]
    os.makedirs(out, exist_ok=True)
    ext = ".jpg" if r.image_settings.file_format == "JPEG" else ".png"
    if args and args[0] == "t":
        frames = [(float(x), os.path.join(out, "t_%05.2f%s" % (float(x), ext))) for x in args[1:]]
    else:
        f0, f1 = int(args[0]), int(args[1]); step = int(args[2]) if len(args) > 2 else 1
        frames = [(f/FPS, os.path.join(out, "f_%05d%s" % (f, ext))) for f in range(f0, min(f1, int(TOTAL*FPS) + 1), step)]
    print("TOTAL", TOTAL, "frames", int(TOTAL*FPS) + 1, flush=True)
    for tm, path in frames:
        if os.path.exists(path) and not os.environ.get("OVERWRITE"): continue
        t0 = time.time()
        state(tm)
        r.filepath = path
        bpy.ops.render.render(write_still=True)
        print("DONE", path, round(time.time() - t0, 2), flush=True)
