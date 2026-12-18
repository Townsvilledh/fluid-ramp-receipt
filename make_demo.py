import json, subprocess, textwrap, os
from PIL import Image, ImageDraw, ImageFont
os.chdir(os.path.dirname(os.path.abspath(__file__)))
samples = [
 ("THE PROBLEM", "A ramp quote says ZERO FEE.\nBut the rate is hiding the cost.", None),
 ("PASTE THE QUOTE", "Pay 17500 NGN, receive 10 USDT,\nfee 0, P2P rate 1550", samples_q := "Pay 17500 NGN, receive 10 USDT, fee 0, P2P rate 1550"),
 ("THE RECEIPT", None, samples_q),
 ("A FAIR QUOTE", "Pay 16000 NGN, receive 10 USDT,\nfee 0, P2P rate 1550", "Pay 16000 NGN, receive 10 USDT, fee 0, P2P rate 1550"),
 ("SMALL MONEY", "Pay 1000 NGN, receive 0.6 USDT,\nP2P rate 1550", "Pay 1000 NGN, receive 0.6 USDT, P2P rate 1550"),
 ("FLUID LAW", "$1 minimum globally.\nAll-in at most 4% over local P2P.\nFluid Ramp Receipt prints the truth.", None),
]
def judge(q):
    out = subprocess.check_output(["node","-e",f"console.log(JSON.stringify(require('./verdict.js').judge({json.dumps(q)})))"])
    return json.loads(out)
F="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"; FR="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
os.makedirs("frames",exist_ok=True)
for i,(title,body,q) in enumerate(samples):
    img=Image.new("RGB",(1280,720),(0,0,0)); d=ImageDraw.Draw(img)
    d.rectangle([0,0,1280,10],fill=(247,147,26))
    d.text((70,60),title,font=ImageFont.truetype(F,54),fill=(247,147,26))
    y=170
    lines=[]
    if body: lines=body.split("\n")
    if q:
        v=judge(q)
        if body is None or i!=1:
            col=(61,220,132) if v["ok"] else (255,82,82)
            d.text((70,y),v["headline"].replace("✅","").replace("❌",""),font=ImageFont.truetype(F,44),fill=col); y+=80
            if v.get("allInCostPct") is not None:
                d.text((70,y),f"True all-in cost: {v['allInCostPct']:.2f}%",font=ImageFont.truetype(F,40),fill=(255,255,255)); y+=70
            for c in v["checks"]:
                mark="PASS" if c["pass"] else "FAIL" if c["pass"] is False else "?"
                for ln in textwrap.wrap(f"{mark} {c['name']} — {c['detail']}",58):
                    d.text((70,y),ln,font=ImageFont.truetype(FR,30),fill=(220,220,220)); y+=42
                y+=14
    for ln in lines:
        d.text((70,y),ln,font=ImageFont.truetype(FR,40),fill=(255,255,255)); y+=58
    d.text((70,650),"Fluid Ramp Receipt — Ethuram, music producer and founder of Fluid wallet",font=ImageFont.truetype(FR,24),fill=(140,140,140))
    img.save(f"frames/{i}.png")
    if i==2: img.save("screenshot-bad-quote.png")
    if i==3: img.save("screenshot-fair-quote.png")
print("frames done")
