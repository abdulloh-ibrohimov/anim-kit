#!/usr/bin/env python3
# «Do'kon» 1-qism: alohida yozilgan replikalarni vaqt chizig'iga teradi.
# python3 voice.py <dir: s1.mp3 f.mp3 ... music_raw.mp3>  ->  <dir>/voice.mp3, <dir>/music.mp3, words.js, lines.js (lab harakati ENV, 30 fps)
import sys, os, json, subprocess, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, "..", "lib"))
from sfx import load, SR
# id: (boshlanish s, kim, [[so'z, start, end] fayl ichida])
L = {
 "s1": (1.15, "said", [["Farida!",.16,.84],["Bu",1.04,1.2],["kassami",1.24,1.76],["yo",1.84,1.92],["o'yinxonami?!",2,3.04]]),
 "f":  (5.2, "farida", [["Voy!",.24,.88],["Hozir,",1.2,1.84],["aka,",2,2.48],["oxirgi",2.64,3.04],["bosqich",3.12,3.52],["qoldi!",3.56,4.32]]),
 "s2": (11.9, "said", [["Qizlar,",.08,.72],["nega",.88,1.12],["ishlamayapsizlar?!",1.2,2.4]]),
 "n":  (14.8, "nodira", [["Ishlayapmiz-ku!",.08,1.32],["Ertalabdan",1.52,2.24],["beri",2.32,2.48],["tovar",2.56,2.8],["taxlaymiz!",2.88,3.76]]),
 "g":  (19.0, "guli", [["Bittasini",.08,.64],["taxlasak,",.76,1.44],["Aziz",1.52,1.76],["aka",1.84,2.08],["yana",2.16,2.48],["o'ntasini",2.52,3.04],["olib",3.16,3.28],["keladi!",3.36,4.08]]),
 "h":  (26.3, "hasan", [["Kamera,",.08,.68],["motor,",.8,1.4],["ketdik!",1.52,2.32]]),
 "sl1":(29.1, "saloh", [["Bu",.29,.35],["pomada",.4,.8],["bilan...",.88,1.4],["siz",1.6,1.92],["yulduzsiz!",2,3.2]]),
 "az": (32.8, "aziz", [["Tezroq",.08,.48],["oling,",.64,1.04],["qo'lim",1.08,1.36],["uzilib",1.44,1.76],["ketdi!",1.88,2.64]]),
 "sh": (39.6, "shahzoda", [["Saidakbar",.32,.88],["aka!",1.04,1.48],["Mani",1.76,1.96],["do'konimda",2,2.48],["svet",2.56,2.88],["yo'q!",2.96,3.36]]),
 "s3": (43.3, "said", [["Endi",.88,1.2],["shu",1.28,1.44],["yetmay",1.52,1.84],["turuvdi!",1.92,2.72]]),
 "sl2":(48.4, "saloh", [["Keling,",.08,.533],["opa!",.667,1],["Sizga",1.2,1.6],["qaysi",1.68,2],["krem",2.08,2.24],["kerak?",2.32,2.88]]),
 "s4": (57.2, "said", [["Xo'sh...",.24,1.6],["nega",1.76,2.08],["savdo",2.2,2.48],["kam?!",2.52,3.12]]),
}

def build(D, L, TOTAL, d, segs=None, tempo=1.0):
    """D — qism papkasi, L — replikalar, d — mp3 papkasi; segs=[(musiqadagi a, b, videodagi t)] — musiqani bo'laklab terish."""
    V = np.zeros((int(TOTAL*SR), 2)); words = []; lines = {}; env = {}
    act = lambda x: np.sqrt((x[np.abs(x).max(1) > .02]**2).mean())
    for k, (t0, who, ws) in L.items():
        a = load(os.path.join(d, k+".mp3")); a = a*(.13/act(a)); a = np.tanh(a*1.2)/1.2   # barcha ovozlar bir xil balandlikda
        i = int(t0*SR); V[i:i+len(a)] += a[:len(V)-i]
        end = t0+len(a)/SR; lines[k] = [t0, round(end, 2), who]; words += [[w, round(t0+s, 3), round(t0+e, 3)] for w, s, e in ws]
        n = int(len(a)/SR*30)+1; e = np.array([np.sqrt((a[int(j/30*SR):int((j+1.4)/30*SR)]**2).mean()) if int(j/30*SR) < len(a) else 0 for j in range(n)])
        env[k] = [round(float(x), 2) for x in np.clip(e/(np.percentile(e, 90)+1e-9), 0, 1)]
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f64le", "-ar", str(SR), "-ac", "2", "-i", "-", "-b:a", "256k", os.path.join(d, "voice.mp3")], input=V.tobytes(), check=True)
    if segs:
        m = load(os.path.join(d, "music_raw.mp3")); X = np.zeros_like(V); f = int(.06*SR)
        for a, b, t in segs:
            c = m[int(a*SR):int(b*SR)].copy(); r = np.linspace(0, 1, f)[:, None]; c[:f] *= r; c[-f:] *= r[::-1]; i = int(t*SR); n = min(len(c), len(X)-i); X[i:i+n] += c[:n]
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f64le", "-ar", str(SR), "-ac", "2", "-i", "-", "-b:a", "256k", os.path.join(d, "music.mp3")], input=X.tobytes(), check=True)
    else: subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", os.path.join(d, "music_raw.mp3"), "-af", f"atempo={tempo}", "-b:a", "256k", os.path.join(d, "music.mp3")], check=True)
    open(os.path.join(D, "words.js"), "w").write("const WORDS="+json.dumps(words, ensure_ascii=False)+";\n")
    open(os.path.join(D, "lines.js"), "w").write("const LINES="+json.dumps(lines)+";\nconst ENV="+json.dumps(env)+";\nconst TOTAL="+str(TOTAL)+";\n")
    print(lines)
if __name__ == "__main__": build(D, L, 69.0, sys.argv[1], tempo=.96)
