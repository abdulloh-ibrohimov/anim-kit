#!/usr/bin/env python3
# «Do'kon» 3-qism replikalari. python3 dokon3/voice.py <b1..b13.mp3, music_raw.mp3 papkasi>
import sys, os, importlib.util
D = os.path.dirname(os.path.abspath(__file__)); sp = importlib.util.spec_from_file_location("v1", os.path.join(D, "..", "dokon", "voice.py")); v = importlib.util.module_from_spec(sp); sp.loader.exec_module(v)
L = {
 "b1": (.75, "said", [["Kim",.16,.4],["oyog'imni",.48,.88],["bosdi?!",1.0,1.76]]),
 "b2": (3.4, "aziz", [["Men...",.16,1.04],["ko'zoynagimni",1.12,1.76],["yo'qotdim!",1.8,2.8]]),
 "b3": (10.2, "aziz", [["Hojayin,",.08,.8],["qo'rqmang,",.88,1.6],["men",1.68,1.84],["yoningizdaman!",1.88,2.96]]),
 "b4": (14.2, "said", [["Men",.16,.32],["bu",.48,.56],["yoqdaman!",.64,1.68]]),
 "b5": (20.2, "saloh", [["Hammada",.16,.72],["svet",.8,1.12],["bor.",1.2,1.84],["Faqat",1.88,2.24],["bizda",2.32,2.64],["yo'q!",2.72,3.36]]),
 "b6": (29.7, "shahzoda", [["Mana!",.24,.92],["Bitta",1.12,1.44],["rozetkaga",1.52,2.08],["hammasi",2.16,2.64],["ulangan!",2.72,3.68]]),
 "b7": (34.3, "farida", [["Bu...",.24,.96],["zaryadkam.",1.2,1.96],["Uchtasi.",2.72,3.6]]),
 "b8": (38.6, "hasan", [["Chiroqlarim.",.08,1.0],["Video",1.2,1.52],["uchun!",1.64,2.08]]),
 "b9": (41.4, "nodira", [["Choynak.",.27,.92],["Choysiz",1.12,1.6],["ishlab",1.68,2.0],["bo'lmaydi!",2.04,2.96]]),
 "b10": (44.9, "guli", [["Hojayin...",.16,1.48],["bu-chi?",1.68,2.64]]),
 "b11": (48.0, "said", [["Bu...",.64,1.2],["soch",2.02,2.16],["uchun!",2.24,2.96]]),
 "b12": (53.2, "shahzoda", [["Uraaa!",.08,1.0],["Svet",1.12,1.44],["keldi!",1.52,2.4]]),
 "b13": (64.9, "said", [["Bu",.16,.32],["yana",.36,.64],["kim?!",.72,1.44]]),
}
v.build(D, L, 70.0, sys.argv[1])
