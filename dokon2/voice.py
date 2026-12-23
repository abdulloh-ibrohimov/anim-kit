#!/usr/bin/env python3
# «Do'kon» 2-qism replikalari. python3 dokon2/voice.py <a1..a12.mp3, music_raw.mp3 papkasi>
import sys, os, importlib.util
D = os.path.dirname(os.path.abspath(__file__)); sp = importlib.util.spec_from_file_location("v1", os.path.join(D, "..", "dokon", "voice.py")); v = importlib.util.module_from_spec(sp); sp.loader.exec_module(v)
L = {
 "a1": (1.0, "said", [["Kim",.08,.24],["osdi",.32,.56],["buni?!",.64,1.12],["Hozir",1.36,1.76],["topaman!",1.84,2.56]]),
 "a2": (6.6, "farida", [["Men",.24,.48],["emas!",.72,1.2],["Men",1.44,1.68],["kassada...",1.84,2.68],["ishlayotgandim!",2.88,4.08]]),
 "a3": (12.0, "guli", [["Biz",.08,.32],["tovar",.36,.64],["taxlayotgandik!",.72,2.0]]),
 "a4": (14.5, "nodira", [["Aziz",.08,.48],["eshikdan",.6,1.04],["yuz",1.12,1.36],["marta",1.44,1.68],["kirib",1.76,1.92],["chiqdi!",1.96,2.72]]),
 "a5": (17.7, "aziz", [["Men",.32,.56],["qutidan",.72,1.12],["boshqa",1.2,1.44],["narsani",1.48,1.84],["ko'rmayman-ku!",1.88,2.96]]),
 "a6": (22.4, "hasan", [["To'xtanglar!",.14,.92],["Kameram",1.12,1.6],["ertalabdan",1.72,2.16],["yozib",2.24,2.56],["turibdi!",2.6,3.36]]),
 "a7": (34.6, "saloh", [["Hojayin...",.24,1.36],["bu",1.68,1.84],["o'zingiz-ku!",1.92,3.04]]),
 "a8": (40.1, "said", [["Xo'sh...",.64,1.44],["kim",1.68,1.84],["menga",1.92,2.16],["eshikni",2.28,2.56],["sekin",2.64,2.96],["yop",3.0,3.2],["demadi?!",3.28,4.0]]),
 "a9": (46.7, "shahzoda", [["Ochildik!",.08,.96],["Kelinglar!",1.12,2.08]]),
 "a10": (51.2, "farida", [["Voy,",.24,.76],["navbat!",.96,1.72],["Telefonim",2.0,2.48],["qani?!",2.56,3.28]]),
 "a11": (60.6, "shahzoda", [["Aytdim-ku,",.08,.92],["svet",1.04,1.36],["yo'q",1.4,1.6],["deb!",1.76,2.08]]),
 "a12": (63.4, "said", [["Sveeet!",.23,1.04]]),
}
v.build(D, L, 68.0, sys.argv[1], segs=[(0,2.3,0),(6.4,30,2.2),(30,38.6,25.7),(40,50.8,34.2),(50.7,64.9,45.1),(68,73.8,59.3),(82,85.2,64.9)])
