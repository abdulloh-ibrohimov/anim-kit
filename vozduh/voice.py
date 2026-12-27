#!/usr/bin/env python3
# «Воздуха на час»: n.mp3 + n.json (слова) → паузы под действие, «Мы летим. Нас сто» по рации → voice.mp3 и words.js
# python3 vozduh/voice.py <папка>
import sys, os, json, subprocess, numpy as np
from scipy.signal import butter, sosfilt
D = sys.argv[1]; SR = 44100; H = os.path.dirname(os.path.abspath(__file__)); TEMPO = 1.03
n = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",D+"/n.mp3","-ac","1","-af",f"atempo={TEMPO}","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32).copy()
W = [[a, b/TEMPO, c/TEMPO] for a, b, c in json.load(open(D+"/n.json"))]
# рация: полоса, перегруз, шипение
i = [w[0] for w in W].index("«Мы"); a, b = int((W[i][1]-.02)*SR), int((W[i+3][2]+.03)*SR); q = n[a:b].copy(); pk = np.abs(q).max()
q = np.tanh(sosfilt(butter(4, [450, 2900], "band", fs=SR, output="sos"), q)/pk*3)*pk*.8+sosfilt(butter(2, [900, 5000], "band", fs=SR, output="sos"), np.random.default_rng(1).standard_normal(b-a))*.02; n[a:b] = q
# пауза ПОСЛЕ слова: (слово, номер вхождения) → секунды
GAP = [("ЧАС!",1,.25),("один.",1,.75),("корабля.",1,.35),("утра.",1,.45),("панели.",1,.25),("лампочка!",1,1.5),("лёд!",1,.15),("сверло.",1,.2),("Десять.",1,.15),("течёт!",1,1.5),("вниз.",1,.3),("трубкам.",1,.2),("Росток!",1,1.7),
       ("умирает!",1,.35),("поглубже.",1,.35),("Рубильник...",1,.55),("ДАВАЙ!",1,2.5),("палатка.",1,.2),("кирпич.",1,.3),("домов!",1,1.5),("куском.",1,.6),("уходит!",1,.2),("корабля...",1,.4),("ЗАКРЫВАЕШЬ!",1,.7),("Тишина.",1,.4),("шлем.",1,1.0)]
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
