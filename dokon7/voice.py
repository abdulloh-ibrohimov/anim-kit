#!/usr/bin/env python3
# «Do'kon» 7-qism replikalari. python3 dokon7/voice.py <tek1..has.mp3, music_raw.mp3 papkasi>
import sys, os, importlib.util
D = os.path.dirname(os.path.abspath(__file__)); sp = importlib.util.spec_from_file_location("v1", os.path.join(D, "..", "dokon", "voice.py")); v = importlib.util.module_from_spec(sp); sp.loader.exec_module(v)
L = {
 "tek1": (1.5, "tek", [["Hojayin",.16,.72],["sizmi?",.8,1.48],["Nega",1.76,2.0],["fartukdasiz?",2.04,3.04]]),
 "said1": (4.9, "said", [["Bu...",.48,1.36],["yangi",1.52,1.84],["moda!",1.92,2.64]]),
 "tek2": (17.0, "tek", [["Chang!",.08,.56],["Jarima!",.88,1.76]]),
 "said2": (20.0, "said", [["Asosiy",.08,.8],["do'kon...",.92,1.92],["ana",2.08,2.24],["u!",2.32,2.96]]),
 "tek3": (31.2, "tek", [["Bu",.08,.16],["yerda",.28,.56],["kim",.64,.88],["hojayin?",.96,1.76]]),
 "abd": (34.9, "abduloh", [["Hojayin...",.16,1.16],["akam!",1.44,2.64]]),
 "nod": (47.7, "nodira", [["Avval",.208,.4],["choy",.56,.8],["iching,",.92,1.24],["o'g'lim.",1.28,2.0]]),
 "has": (61.4, "hasan", [["Bo'ldi!",.16,.72],["Internetga",.88,1.52],["qo'ydim!",1.56,2.32]]),
}
v.build(D, L, 70.0, sys.argv[1])
