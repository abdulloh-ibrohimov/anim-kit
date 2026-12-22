import asyncio, edge_tts, json, subprocess, ssl
import edge_tts.network as EN
EN.SSL_CTX.load_verify_locations("/root/.ccr/ca-bundle.crt")
L=[("A","Voy, qanday chiroyli do'kon! Best Parfum!","+8%","+18Hz"),
("S","Assalomu alaykum! Best Parfumga xush kelibsiz! Men Saidakbar.","+4%","+4Hz"),
("A","Vaalaykum assalom! Men Adolatman. Sizda original atirlar bormi?","+4%","+14Hz"),
("S","Albatta! Bizda yuzdan ortiq brend bor. Hammasi original!","+4%","+6Hz"),
("A","Yuzdan ortiq? Hidlab ko'rsam bo'ladimi?","+4%","+22Hz"),
("S","Marhamat! Mana bunisini hidlab ko'ring.","+2%","+4Hz"),
("A","Mmm! Gap yo'q! Zo'r atir ekan!","+0%","+20Hz"),
("S","Bizda kosmetika ham bor: pomada, krem, tush va upa!","+2%","+6Hz"),
("A","Voy, hammasi juda chiroyli! Men shu atirni olaman. Mana, puli.","+4%","+16Hz"),
("S","Rahmat! Mana, paketga solib berdim. Yana keling!","+2%","+6Hz"),
("A","Men xohlaganimni topdim! Siz ham Best Parfumga keling!","+4%","+18Hz"),
("S","Best Parfum! Original atirlar va kosmetika. Sizni kutamiz!","+2%","+4Hz")]
V={"A":"uz-UZ-MadinaNeural","S":"uz-UZ-SardorNeural"}
async def one(i,l):
    w,t,r,p=l; c=edge_tts.Communicate(t.replace("'","ʻ"),V[w],rate=r,pitch=p,boundary="WordBoundary"); ws=[]
    with open(f"vo/{i}.mp3","wb") as f:
        async for m in c.stream():
            if m["type"]=="audio": f.write(m["data"])
            elif m["type"]=="WordBoundary": ws.append([m["text"],m["offset"]/1e7,(m["offset"]+m["duration"])/1e7])
    return dict(who=w,text=t,words=ws)
async def main():
    R=await asyncio.gather(*[one(i,l) for i,l in enumerate(L)])
    for i,r in enumerate(R):
        r["dur"]=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"vo/{i}.mp3"]))
        print(i,r["who"],round(r["dur"],2),r["words"])
    json.dump(R,open("vo/lines.json","w"),ensure_ascii=False)
asyncio.run(main())
