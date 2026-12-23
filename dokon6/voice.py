#!/usr/bin/env python3
# «Do'kon» 6-qism replikalari. python3 dokon6/voice.py <far1..tek.mp3, music_raw.mp3 papkasi>
import sys, os, importlib.util
D = os.path.dirname(os.path.abspath(__file__)); sp = importlib.util.spec_from_file_location("v1", os.path.join(D, "..", "dokon", "voice.py")); v = importlib.util.module_from_spec(sp); sp.loader.exec_module(v)
L = {
 "far1": (1.0, "farida", [["Bugundan",.16,.64],["hojayin...",.72,1.68],["MEN!",1.92,2.64]]),
 "far2": (10.3, "farida", [["Birinchi",.16,.56],["qoida:",.6,1.28],["hamma",1.36,1.84],["telefon",1.92,2.4],["o'ynaydi!",2.44,3.36]]),
 "far3": (21.1, "farida", [["Kech",.08,.32],["qoldingiz!",.4,1.12],["Pol",1.28,1.52],["yuvinglar!",1.6,2.4]]),
 "said": (24.0, "said", [["Bu",.16,.24],["mening",.32,.72],["do'konim-ku!",.76,1.76]]),
 "abd1": (28.7, "abduloh", [["Menga",.24,.64],["o'tinglar...",.68,1.56],["maosh",1.84,2.4],["ikki",2.48,2.72],["barobar!",2.8,3.6]]),
 "nod": (44.3, "nodira", [["Men",.16,.32],["ketmayman.",.4,1.32],["Choyim",1.68,2.0],["sovib",2.12,2.4],["qoladi.",2.44,3.12]]),
 "abd2": (53.1, "abduloh", [["Nega",.16,.4],["ishlamayapsizlar?!",.48,1.84]]),
 "sal": (55.4, "saloh", [["Birinchi",.16,.48],["qoida,",.56,1.12],["hojayin!",1.28,2.4]]),
 "tek": (61.4, "tek", [["Tekshiruv!",.137,.76],["Hujjatlar",.96,1.36],["qani?",1.44,2.08]]),
 "far4": (66.1, "farida", [["Hojayin...",.32,1.28],["u!",1.52,2.08]]),
}
v.build(D, L, 70.0, sys.argv[1])
