#!/usr/bin/env python3
# «Do'kon» 5-qism replikalari. python3 dokon5/voice.py <c1..c10.mp3, music_raw.mp3 papkasi>
import sys, os, importlib.util
D = os.path.dirname(os.path.abspath(__file__)); sp = importlib.util.spec_from_file_location("v1", os.path.join(D, "..", "dokon", "voice.py")); v = importlib.util.module_from_spec(sp); sp.loader.exec_module(v)
L = {
 "c1": (1.6, "said", [["Nega",.16,.48],["menga",.52,.8],["qarshi",.84,1.12],["do'kon",1.16,1.44],["ochding?!",1.56,2.08]]),
 "c2": (4.7, "abduloh", [["Bolaligimda",.16,.72],["velosipedimni",.8,1.44],["bermagansan!",1.52,2.56]]),
 "c3": (16.9, "abduloh", [["Bugun",.4,.88],["kim",.96,1.2],["ko'p",1.28,1.44],["sotsa,",1.48,2.24],["ikkala",2.32,2.64],["do'kon",2.72,2.96],["o'shaniki!",3.04,3.84]]),
 "c4": (21.9, "said", [["Kelishdik!",.08,1.04]]),
 "c5": (24.9, "aziz", [["Voy,",.24,.88],["endi",.96,1.2],["qayerga",1.36,1.76],["tashiyman?",1.8,2.8]]),
 "c6": (48.2, "saloh", [["Buvijon,",.16,.88],["bizga",1.04,1.36],["keling!",1.48,2.08]]),
 "c7": (54.3, "oyi", [["Yana",.24,.56],["urishyapsizlarmi?!",.6,1.92]]),
 "c8": (57.0, "said", [["Oyi?!",.24,1.12]]),
 "c9": (57.12, "abduloh", []),
 "c10": (64.0, "farida", [["Demak...",.24,1.4],["endi",1.6,1.92],["hojayin",2.04,2.48],["menmi?",2.56,3.36]]),
}
v.build(D, L, 70.0, sys.argv[1])
