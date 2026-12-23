#!/usr/bin/env python3
# «Do'kon» 4-qism replikalari. python3 dokon4/voice.py <c1..c12.mp3, music_raw.mp3 papkasi>
import sys, os, importlib.util
D = os.path.dirname(os.path.abspath(__file__)); sp = importlib.util.spec_from_file_location("v1", os.path.join(D, "..", "dokon", "voice.py")); v = importlib.util.module_from_spec(sp); sp.loader.exec_module(v)
L = {
 "c1": (2.0, "said", [["Bitta",.16,.48],["ham",.56,.72],["klient",.8,1.12],["yo'q!",1.2,1.68],["Josus",2.0,2.4],["yuboramiz!",2.44,3.28]]),
 "c2": (10.0, "saloh", [["Zo'r,",.22,.64],["hojayin!",.72,1.44],["O'zingiz",1.68,2.32],["borasiz!",2.44,3.28]]),
 "c3": (17.3, "guli", [["Hech",.16,.4],["kim",.56,.72],["tanimaydi!",.8,1.84]]),
 "c4": (21.7, "opa", [["Assalomu",.21,.52],["alaykum,",.56,.92],["Saidakbar!",.96,1.92]]),
 "c5": (33.6, "said", [["To'xta...",.08,.92],["Bu",1.2,1.28],["mening",1.36,1.68],["tovarim-ku!",1.72,2.64]]),
 "c6": (38.6, "aziz", [["Tovar",.08,.4],["keldi!",.44,1.04],["Qayerga",1.2,1.6],["qo'yay?",1.64,2.08]]),
 "c7": (41.4, "said", [["Aziz?!",.08,1.04]]),
 "c8": (43.2, "aziz", [["Voy...",.16,1.2],["men",1.32,1.44],["bir",1.68,1.84],["haftadan",1.92,2.32],["beri",2.4,2.56],["adashib",2.64,2.96],["yuribmanmi?",3.0,3.92]]),
 "c9": (52.5, "abduloh", [["Tekin",.16,.96],["tovar",1.04,1.28],["uchun",1.36,1.6],["rahmat...",1.68,2.6],["qo'shni!",2.8,3.68]]),
 "c10": (56.8, "said", [["Kimsan",.08,.56],["o'zi?!",.64,1.36]]),
 "c11": (58.6, "abduloh", [["Tanimadingmi...",.08,1.68],["aka?",1.84,3.04]]),
 "c12": (62.1, "said", [["Ukam?!",.16,1.84]]),
}
v.build(D, L, 70.0, sys.argv[1])
