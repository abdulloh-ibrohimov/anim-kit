#!/usr/bin/env python3
# «Танк из металлолома»: n.mp3 + n.json (слова) → паузы под действие → voice.mp3 и words.js
# python3 metall/voice.py <папка>
import sys, os, json, subprocess, numpy as np
D = sys.argv[1]; SR = 44100; H = os.path.dirname(os.path.abspath(__file__)); TEMPO = 1.03
n = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",D+"/n.mp3","-ac","1","-af",f"atempo={TEMPO}","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32).copy()
W = [[a, b/TEMPO, c/TEMPO] for a, b, c in json.load(open(D+"/n.json"))]
# пауза ПОСЛЕ слова: (слово, номер вхождения) → секунды
GAP = [("танк.",1,.3),("ржавый.",1,.15),("Удар!",1,.15),("удар!",1,.35),("Завёлся!",1,1.2),("насквозь.",1,.4),("котёл.",1,.4),("сталь.",1,1.35),("Стреляешь…",1,.45),("Держит!",1,.45),("трактора.",1,.15),("грязи.",1,.8),("рельсов.",1,.5),("Пошёл!",1,1.0),("сарай.",1,.3),("крепости.",1,.9),
       ("Выстрел!",1,.7),("улетает.",1,.9),("пружины.",1,.5),("Выстрел!",2,.5),("Стоит!",1,.8),("нет.",1,.2),("оси.",1,.5),("пять.",1,.7),("дрожит.",1,.5),("двадцать.",1,.4),("один.",1,.8),("сто.",1,.5),("Фары!",1,.4),("Гудок!",1,.9),("ВПЕРЁД!",1,1.5),
       ("Один!",1,.8),("Два!",1,.6),("Три!",1,.6),("Четыре!",1,.9),("горит.",1,.3),("снаряд.",1,.3),("танк.",2,.3),("мост.",1,.7),("ОГОНЬ!",1,3.2),("Тишина.",1,.8),("Утро.",1,.6),("прошли.",1,.9),("просто.",1,.8)]
cnt, out, words, sh, prev = {}, [], [], 0., 0; env = np.convolve(np.abs(n), np.ones(220)/220, "same")
for i, (a, b, c) in enumerate(W):
    words.append([a, round(b+sh, 3), round(c+sh, 3)]); cnt[a] = cnt.get(a, 0)+1
    for g, k, d in GAP:
        if g == a and cnt[a] == k:
            lo, hi = int((c-.04)*SR), int((W[i+1][1]+.02)*SR); q = lo+int(np.argmin(env[lo:hi]))
            x = n[prev:q].copy(); f = 260; x[-f:] *= np.linspace(1, 0, f); x[:f] *= np.linspace(0, 1, f); out += [x, np.zeros(int(d*SR), np.float32)]; prev = q; sh += int(d*SR)/SR
out.append(n[prev:]); v = np.concatenate(out); raw = np.clip(v/np.abs(v).max()*.95, -1, 1).astype(np.float32)
subprocess.run(["ffmpeg","-y","-v","error","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-b:a","192k",D+"/voice.mp3"], input=raw.tobytes(), check=True)
open(H+"/words.js", "w").write("const WORDS="+json.dumps(words, ensure_ascii=False)+";\n"); print(len(v)/SR); print(" ".join(f"{a}{b:.1f}" for a, b, c in words))
