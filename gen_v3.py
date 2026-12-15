#!/usr/bin/env python3
"""V3: gaya kita (BagindasV7/Ecko clean) + lapisan 3D noctvyn2 + JJ tier.
Tes 8s: t 18.0-26.0 segmen. Data frasa/onset/ALT dari v2 (Whisper)."""
import re, shutil, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
shutil.copy('src/KasihAba.tsx','src/KasihAba-v2.tsx.bak')

PHRASES=[
 ('plan','dia@3.32 tanya@3.96 aku@4.60 punya@4.88 plan@5.32'),
 ('man','dia@5.68 tau@6.44 kalo@6.74 im@6.98 the@7.36 man@7.56'),
 ('pan','kamu@7.74 tinker@8.00 bell@8.56 aku@8.74 peter@9.06 pan@9.60'),
 ('cerpen','tapi@9.78 ini@10.06 nyata@10.34 no@10.84 bukan@11.02 cerpen@11.36'),
 ('ten','ini@11.86 bukan@12.18 cerpen@12.44 shes@12.92 ten@13.34 outta@13.48 ten@13.70'),
 ('yen','pilih@14.04 mau@14.44 mana@14.58 dollar@15.06 atau@15.44 yen@15.74'),
 ('japan','angkat@16.10 koper@16.66 kita@17.10 pergi@17.44 japan@17.66'),
 ('best','ill@18.10 give@18.56 you@18.66 the@18.88 best@19.04 that@19.18 i@19.38 can@19.64'),
 ('tengah','aku@19.76 mau@20.00 cari@20.26 jalan@21.00 tengah@21.38'),
 ('gabisa','buat@21.90 kamu@22.18 apa@22.42 yang@22.94 gabisa@23.22'),
 ('angkasa','ajak@24.12 kamu@24.54 ke@24.98 angkasa@25.32'),
 ('moon','go@26.14 to@26.62 the@26.76 moon@26.92 kita@27.08 berdansa@27.36'),
 ('best','aku@28.04 wish@28.44 you@28.80 best@29.34'),
 ('best','kamu@30.14 yang@30.48 the@30.78 best@31.32'),
 ('waktu','kata@32.26 mamaku@32.92 masih@34.28 muda@34.94 banyak@35.62 waktu@35.92'),
 ('ku','ku@36.86'),
]
ALT={'dia':'kamu','tanya':'jawab','aku':'kamu','punya':'pinjam','plan':'cancel','tau':'lupa','kalo':'kecuali','im':'youre','the':'a','man':'boy','kamu':'dia','tinker':'tinker','bell':'alarm','peter':'peter','pan':'wajan','tapi':'dan','ini':'itu','nyata':'mimpi','no':'yes','bukan':'memang','cerpen':'novel','shes':'hes','ten':'zero','outta':'outta','pilih':'skip','mau':'gamau','mana':'sini','dollar':'rupiah','atau':'dan','yen':'won','angkat':'turun','koper':'tas','kita':'mereka','pergi':'pulang','japan':'korea','ill':'wont','give':'take','you':'me','best':'worst','that':'this','i':'you','can':'cant','cari':'hilang','jalan':'diam','tengah':'pinggir','buat':'rusak','apa':'siapa','yang':'dan','gabisa':'bisa','ajak':'tinggal','ke':'dari','angkasa':'bumi','go':'stay','to':'from','moon':'sun','berdansa':'duduk','wish':'hope','kata':'diam','mamaku':'papaku','masih':'udah','muda':'tua','banyak':'sedikit','waktu':'telat','ku':'kau'}
COLORS=['KW','FN','TEAL','VAR','PINK','STR']
pre=[
 "  {indent:0,pre:true,tokens:[{t:'use ',c:KW},{t:'hati',c:VAR},{t:'::{',c:PUN},{t:'Naykilla',c:PINK},{t:', ',c:PUN},{t:'Tenxi',c:TEAL},{t:'}',c:PUN}]},",
 "  {indent:1,pre:true,tokens:[{t:'// by Jay',c:COM}]},",
 "  {indent:0,pre:true,tokens:[{t:'async fn ',c:KW},{t:'kasih_aba_aba',c:FN},{t:'() {',c:PUN}]},",
 "  {indent:1,pre:true,tokens:[{t:'let ',c:KW},{t:'sinyal',c:VAR},{t:' = ',c:PUN},{t:'\\\"aba_aba\\\"',c:STR},{t:';',c:PUN}]},",
]
lines=list(pre)
for li,(key,s) in enumerate(PHRASES):
    ws=[x.split('@') for x in s.split(' ')]
    parts=[]
    for j,(w,at) in enumerate(ws):
        at=float(at); nxt=float(ws[j+1][1]) if j+1<len(ws) else at+0.45
        dur=max(0.08,round(min(0.55,nxt-at),2))
        txt=w if j==0 else '_'+w
        col='PINK' if w==key else COLORS[(li+j)%len(COLORS)]
        parts.append("{t:'%s',c:%s,at:%.2f,dur:%.2f}"%(txt,col,at,dur))
    parts.append("{t:'();',c:PUN,at:%.2f,dur:0.30}"%(float(ws[-1][1])+0.42))
    lines.append("  {indent:1,squiggle:'%s',tokens:[%s]},"%(key,",".join(parts)))
lines.append("  {indent:0,tokens:[{t:'}',c:PUN,at:36.95,dur:0.08}]},")
lines_block="const LINES: Line[] = [\n"+"\n".join(lines)+"\n];"

beats=[]; b=0.08-90
while b<37.5:
    if b>=-0.5: beats.append(round(b,3))
    b+=0.4
beats_block="const BEATS:number[]=["+", ".join(str(x) for x in beats)+"];"
alt_block="const ALT:Record<string,string>={"+",".join(f"{k}:'{v}'" for k,v in ALT.items())+"};"
sections="""const SECTIONS=[
  {from:0.00, accent:'#00e5a0',accent2:'#f59e0b',tiltY:-8, tiltZ:-2.4,rotX:8, anchorX:600,anchorY:720,heart:'rgba(0,229,160,'},
  {from:11.86, accent:'#ff2e88',accent2:'#ff7a18',tiltY:-15,tiltZ:-4.2,rotX:11,anchorX:690,anchorY:880,heart:'rgba(255,46,136,'},
  {from:19.76, accent:'#ff2e4d',accent2:'#fbbf24',tiltY:-16,tiltZ:-4.4,rotX:12,anchorX:700,anchorY:890,heart:'rgba(255,46,77,'},
  {from:28.04, accent:'#00c2ff',accent2:'#ff2e88',tiltY:10, tiltZ:2.8, rotX:5, anchorX:580,anchorY:760,heart:'rgba(0,194,255,'},
];"""

src=open('../cowok-red-flag-reff/src/BagindasV7.tsx').read()
src=re.sub(r"const LINES: Line\[\] = \[.*?\n\];",lines_block,src,flags=re.S)
src=re.sub(r"const BEATS:number\[\]=\[.*?\];",beats_block,src,flags=re.S)
src=re.sub(r"const ALT:Record<string,string>=\{.*?\};",alt_block,src,flags=re.S)
src=re.sub(r"const SECTIONS=\[.*?\n\];",sections,src,flags=re.S)
def rep(old,new):
    global src
    assert old in src, f"tidak ketemu: {old[:80]}"
    src=src.replace(old,new)

rep("export const MitsugoBagindas60sV7","export const KasihAba")
# tes 8s offset
rep("const t=frame/fps;","const t=frame/fps+18.0; // TES 8s: segmen 18.0-26.0")
rep("▣ dna.rs","▣ naykilla.rs"); rep("▣ qory.rs","▣ tenxi.rs")
rep("cerminretak › src › redflag.rs › async fn cowok_red_flag()",
    "cerminretak › src › aba.rs › async fn kasih_aba_aba()")
rep("const endPull=t>18.55?lerp(1,0.78,smooth(Math.min(1,(t-18.55)/1.35))):1;",
    "const endPull=t>25.35?lerp(1,0.86,smooth(Math.min(1,(t-25.35)/0.6))):1;")
# confetti payoff kata kita
rep("{tb:5.22,ox:540,oy:740,n:26,power:430},{tb:6.54,ox:560,oy:720,n:20,power:360},{tb:15.32,ox:580,oy:750,n:38,power:500},{tb:18.96,ox:560,oy:720,n:34,power:470}",
    "{tb:19.04,ox:540,oy:740,n:22,power:400},{tb:23.22,ox:560,oy:720,n:26,power:430},{tb:25.32,ox:580,oy:750,n:38,power:500}")
rep("tok.t.includes('redflag')||tok.t.includes('mood')||tok.t.includes('superman')",
    "tok.t.includes('angkasa')||tok.t.includes('gabisa')||tok.t.includes('japan')")
rep("tok.t.includes('mami')||tok.t.includes('hop')||tok.t.includes('stop')||tok.t.includes('flew')",
    "tok.t.includes('best')||tok.t.includes('tengah')||tok.t.includes('moon')||tok.t.includes('waktu')")

# ---- JJ tier A/B/C (150bpm, tier A tiap 8 beat) di atas punch sinematik ----
rep("""  const punch=1+0.085*downPulsePre+0.030*beatPulsePre; // BUMBU: zoom punch lebih nendang di beat, puncak di frame beat
  const rgbSplit=3.5*downPulsePre+1.2*beatPulsePre; // BUMBU: RGB split sesaat di beat kuat""",
"""  // JJ tier: A tiap 8 beat zoom ekstrem, B beat genap, C micro; puncak +2 frame
  const beatFloat=(t-(0.08-90))/0.4, beatIdx=Math.floor(beatFloat), bt=(beatFloat-beatIdx)*0.4;
  const tier=((beatIdx%8)+8)%8===0?'A':(((beatIdx%2)+2)%2===0?'B':'C');
  const jjPeak=tier==='A'?1.30:tier==='B'?1.13:1.025;
  const jjAttack=bt<0.033?0.55+0.45*Math.min(1,bt/0.033):Math.exp(-(bt-0.033)/(tier==='A'?0.13:0.10));
  const jjZoom=1+(jjPeak-1)*jjAttack;
  const jjHit=Math.exp(-bt/0.07);
  const jjFlash=tier==='A'?0.16*jjHit:tier==='B'?0.07*jjHit:0.02*jjHit;
  const punch=jjZoom; // JJ menggantikan punch lama, kamera sinematik tetap di baseScale
  const rgbSplit=(tier==='A'?13:tier==='B'?6:0)*jjHit;""")
rep("const shakeX=downPulsePre*9*Math.sin(t*95)+beatPulsePre*3.5*Math.sin(t*121);",
    "const shakeX=(tier==='A'?18:tier==='B'?9:0)*jjHit*Math.sin(t*95);")
rep("const shakeY=downPulsePre*6*Math.cos(t*83);",
    "const shakeY=(tier==='A'?12:tier==='B'?6:0)*jjHit*Math.cos(t*83);")
# flash JJ
rep("      {/* vignette sinematik tetap (tidak berdenyut) */}",
    "      <AbsoluteFill style={{background:'#ffffff',opacity:jjFlash,pointerEvents:'none'}}/>\n      {/* vignette sinematik tetap (tidak berdenyut) */}")

# ---- LAPISAN 3D noctvyn2: perspective lebih kuat + preserve-3d + translateZ lapis ----
rep("transform:`perspective(1600px) translate(${tx+shakeX}px,${ty+shakeY}px) scale(${scale*rampScale}) rotateX(${rotX}deg) rotateY(${tiltY}deg) rotateZ(${tiltZ+shakeR+camRoll}deg)`",
    "transform:`perspective(1050px) translate(${tx+shakeX}px,${ty+shakeY}px) scale(${scale*rampScale}) rotateX(${rotX+3}deg) rotateY(${tiltY*1.25}deg) rotateZ(${tiltZ+shakeR+camRoll}deg)`,transformStyle:'preserve-3d'")
# tab bar lapis depan (parallax), breadcrumb tengah
rep("<div style={{display:'flex',gap:26,alignItems:'center',fontSize:29,marginBottom:10,filter:'blur(0.4px)',opacity:0.95}}>",
    "<div style={{display:'flex',gap:26,alignItems:'center',fontSize:29,marginBottom:10,filter:'blur(0.4px)',opacity:0.95,transform:'translateZ(85px)'}}>")
rep("<div style={{fontSize:25,color:'#64748b',marginBottom:34}}>",
    "<div style={{fontSize:25,color:'#64748b',marginBottom:34,transform:'translateZ(45px)'}}>")
# gag popup lapis paling depan
rep("transform:`translateY(${(1-gagIn)*14}px) scale(${gagPop})`,",
    "transform:`translateZ(130px) translateY(${(1-gagIn)*14}px) scale(${gagPop})`,")
# garis tepi menyala + lantai glow di bawah refleksi (di dalam bidang, lapis belakang)
rep("""          {gagAlt&&gagStyle!==2&&(""",
"""          <div style={{position:'absolute',left:-160,right:-420,top:(activeIdx+1)*LH+52,height:3,
            background:`linear-gradient(90deg, transparent, ${accent}, transparent)`,
            boxShadow:`0 0 26px ${accent}, 0 0 70px ${accent}88`,opacity:0.5+0.4*jjHit,
            transform:'translateZ(-40px)',pointerEvents:'none'}}/>
          {gagAlt&&gagStyle!==2&&(""")
# bintang kecil jarang (void noctvyn2) + terminal vibe tipis bawah-kiri
rep("      {/* FOREGROUND defocus:",
"""      {Array.from({length:42}).map((_,i)=>{
        const x=(i*397)%1080, y=(i*613)%1920;
        return <div key={'st'+i} style={{position:'absolute',left:x+parBgX*0.15,top:y,width:3,height:3,borderRadius:'50%',
          background:'#dbeafe',opacity:0.10+0.14*Math.abs(Math.sin(t*0.7+i*1.9)),
          boxShadow:'0 0 8px #93c5fd',pointerEvents:'none'}}/>;
      })}
      <div style={{position:'absolute',left:44,bottom:52,fontFamily:"'DejaVu Sans Mono',monospace",
        fontSize:24,color:'rgba(148,163,184,0.55)',whiteSpace:'pre',pointerEvents:'none',
        transform:`translateX(${parBgX*0.25}px)`,textShadow:'0 0 18px rgba(0,0,0,0.9)'}}>
        <span style={{color:'rgba(61,255,142,0.65)'}}>$</span>{' bun run kasih-aba-aba.ts'}
      </div>
      {/* FOREGROUND defocus:""")

open('src/KasihAba.tsx','w').write(src)
print('OK v3 tes8s generator, beats',len(beats))
