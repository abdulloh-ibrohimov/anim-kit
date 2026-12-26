#!/usr/bin/env python3
# «Город на Марсе»: n.mp3 — диктор (n.json — слова), r.mp3 — капитан по рации → паузы под действие → voice.mp3 и words.js
# python3 marsgorod/voice.py <папка>
import sys, os, json, subprocess, re, numpy as np
from scipy.signal import butter, sosfilt
D = sys.argv[1]; SR = 44100; H = os.path.dirname(os.path.abspath(__file__)); TEMPO = 1.055
def load(p, af="anull"): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-af",af,"-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32).copy()
n = load(D+"/n.mp3", f"atempo={TEMPO}"); W = [[a, b/TEMPO, c/TEMPO] for a, b, c in json.load(open(D+"/n.json"))]
clean, tag = [], False                                   # выкинуть теги [..], тире приклеить к предыдущему слову
for a, b, c in W:
    if a.startswith("["): tag = True
    if not tag:
        if a == "—": clean[-1][0] += " —"
        else: clean.append([a, b, c])
    if a.endswith("]"): tag = False
# пауза ПОСЛЕ слова: (начало слова, номер вхождения) → секунды
GAP = [("НЕТ!",1,.30),("город!",1,.35),("роботов.",1,.25),("двадцать!",1,.45),("Километр!",1,.35),("пещеру.",1,1.25),("льда!",1,.45),("он!",1,1.05),("роста.",1,.45),("минуту!",1,1.5),
       ("замер.",1,.35),("ДАВАЙ!",1,2.3),("готов!",1,.2),("кабину.",1,.4),("ВСТАТЬ!",1,1.25),("луч.",1,.55),("ОГОНЬ!",1,3.5),("Тишина.",1,.5),("голос...",1,4.55)]
cnt, out, words, sh, prev, rad = {}, [], [], 0., 0, None
r = load(D+"/r.mp3"); env = np.convolve(np.abs(n), np.ones(220)/220, "same")
for i, (a, b, c) in enumerate(clean):
    words.append([a, b+sh, c+sh]); cnt[a] = cnt.get(a, 0)+1
    for g, k, d in GAP:
        if g == a and cnt[a] == k:
            lo, hi = int((c-.03)*SR), int((clean[i+1][1]+.02)*SR); q = lo+int(np.argmin(env[lo:hi]))
            x = n[prev:q].copy(); f = 260; x[-f:] *= np.linspace(1, 0, f); x[:f] *= np.linspace(0, 1, f); out += [x, np.zeros(int(d*SR), np.float32)]; prev = q
            if a == "голос...": rad = c+sh+.35
            sh += int(d*SR)/SR
out.append(n[prev:]); v = np.concatenate(out)
# рация: полоса, лёгкий перегруз, щелчок и шипение
q = sosfilt(butter(4, [420, 3000], "band", fs=SR, output="sos"), r); q = np.tanh(q/np.abs(q).max()*2.6)*.42; rng = np.random.default_rng(1); hs = sosfilt(butter(2, [900, 5000], "band", fs=SR, output="sos"), rng.standard_normal(len(q)+int(.5*SR)))*.018
z = hs.copy(); j = int(.2*SR); z[j:j+len(q)] += q; k = int(.03*SR); z[:k] += rng.standard_normal(k)*np.linspace(.25, 0, k); z[-k:] += rng.standard_normal(k)*np.linspace(.3, 0, k)
i0 = int(rad*SR); v[i0:i0+len(z)] += z
RW = [["Марс,",.233,.88],["у",1.12,1.2],["вас",1.24,1.44],["там",1.493,1.6],["есть",1.68,1.84],["куда",1.92,2.08],["сесть?",2.16,2.88]]
i = [w[0] for w in words].index("голос...")+1; words[i:i] = [[a, b+rad+.2, c+rad+.2] for a, b, c in RW]
raw = (np.clip(v/np.abs(v).max()*.95, -1, 1)).astype(np.float32); subprocess.run(["ffmpeg","-y","-v","error","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-b:a","192k",D+"/voice.mp3"], input=raw.tobytes(), check=True)
open(H+"/words.js", "w").write("const WORDS="+json.dumps([[a, round(b, 3), round(c, 3)] for a, b, c in words], ensure_ascii=False)+";\n")
print(len(v)/SR); print(" ".join(f"{a}{b:.1f}" for a, b, c in words))
