# Ovoz: edge-tts (uz-UZ Madina/Sardor) + har qahramonga formant siljitish. python tts.py <dir>
import asyncio,edge_tts,json,subprocess,sys,os
import edge_tts.network as EN
if os.path.exists("/root/.ccr/ca-bundle.crt"): EN.SSL_CTX.load_verify_locations("/root/.ccr/ca-bundle.crt")
D=sys.argv[1]; os.makedirs(D+"/vo",exist_ok=True)
M,S="uz-UZ-MadinaNeural","uz-UZ-SardorNeural"
# ovoz, tezlik %, balandlik Hz, k = formant/pitch siljishi (asetrate), >1 — yoshroq/ingichkaroq
VO=dict(Saidakbar=(S,6,-4,.90),Aziz=(S,14,18,1.12),Hasan=(S,4,-2,1.0),Saloh=(S,-18,-14,1.05),
 Farida=(M,2,-10,.92),Guli=(M,14,24,1.10),Nodira=(M,8,6,1.0),Shahzoda=(M,22,34,1.17))
H="Hus-hus!"
# id, kim, matn, gapdan oldingi pauza
L=[("s1","Saidakbar","Qizlar! Nega savdo past?",2.45),("s1h","Saidakbar",H,.1),
("f1","Farida","O'zi odam kam!",.4),("f1h","Farida",H,.1),
("g0","Guli","Alo? Voy, rostdanmi?",.45),("g1","Guli","Hammasiga Aziz aybdor!",.85),("g1h","Guli",H,.1),
("s3","Saidakbar","Nodira opa qani?",1.1),("s3h","Saidakbar",H,.1),
("n1","Nodira","Man sotaman!",.6),("n1h","Nodira",H,.1),
("s4","Saidakbar","Nega odam kam?",.4),("s4h","Saidakbar",H,.1),
("n2","Nodira","O'zi man endi keldim!",.4),("n2h","Nodira",H,.1),
("s5","Saidakbar","Aziz! Tovar taxladizmi?",.55),("s5h","Saidakbar",H,.1),
("z1h","Shahzoda",H,1.9),("z1","Shahzoda","Svet yo'q!",.12),
("a1h","Aziz",H,.75),("a1","Aziz","Mani aybim yo'q!",.12),
("s6","Saidakbar","Hasan! Saloh qani?",.6),("s6h","Saidakbar",H,.1),
("h0","Hasan","Saloh haliyam uxlayotgan bo'ladi!",.6),("h0h","Hasan",H,.1),
("o1h","Saloh",H,2.1),
("a2","Aziz","Mani aybim yo'q! Hammasiga Guli aybdor!",1.2),("a2h","Aziz",H,.1),
("s7","Saidakbar","Hasan! Video qani?",.6),("s7h","Saidakbar",H,.1),
("h1","Hasan","Montaj qilyapman!",.6),("h1h","Hasan",H,.1)]
sem=asyncio.Semaphore(4)
async def one(i,who,t):
    v,r,p,k=VO[who]; key=f"{D}/vo/{i}"
    async with sem:
        for n in range(4):
            try:
                c=edge_tts.Communicate(t.replace("'","ʻ"),v,rate=f"{r-(30 if t==H else 0):+d}%",pitch=f"{p:+d}Hz",boundary="WordBoundary"); ws=[]
                with open(key+".mp3","wb") as f:
                    async for m in c.stream():
                        if m["type"]=="audio": f.write(m["data"])
                        elif m["type"]=="WordBoundary": ws.append([m["text"],m["offset"]/1e7,(m["offset"]+m["duration"])/1e7])
                break
            except Exception as e:
                if n==3: raise
                await asyncio.sleep(2)
    # balandlik+formant k marta, davomiylik o'zgarmaydi
    subprocess.check_call(["ffmpeg","-y","-v","error","-i",key+".mp3","-af",f"aresample=44100,asetrate={int(44100*k)},aresample=44100,atempo={1/k:.5f}","-ac","1",key+".wav"])
    return ws
async def main():
    jobs=[(i,w,t) for i,w,t,_ in L]+[("e_"+w,w,H) for w in VO]+[("l_"+w,w,"Ha-ha-ha-ha-ha! Ha-ha-ha!") for w in VO]
    R=await asyncio.gather(*[one(*j) for j in jobs])
    json.dump(dict(lines=[dict(id=i,who=w,text=t,gap=g) for i,w,t,g in L],who=list(VO),words={j[0]:r for j,r in zip(jobs,R)}),open(D+"/lines.json","w"),ensure_ascii=False)
    for j,r in zip(jobs,R): print(j[0],j[2],[(a,round(b,2),round(c,2)) for a,b,c in r])
if __name__=="__main__": asyncio.run(main())
