import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

// Combo lega (@ranzedit_08 "So Asu" reference layout) + typing sync + gag + JJ.
// Song: Kasih Aba-Aba — Naykilla, Tenxi & Jemsii, segment 01:30-02:07 (37s).
// Word onsets: faster-whisper medium on official MV audio, corrected to
// published lyrics (angkasa/gabisa). Beat: 150 BPM, phase abs 0.08 (spectral flux).

type W = {w: string; at: number};
type Phrase = {key: string; words: W[]};
const P = (key: string, s: string): Phrase => ({
  key,
  words: s.split(' ').map((x) => { const [w, at] = x.split('@'); return {w, at: parseFloat(at)}; }),
});
// times relative to segment start (90.00s)
const PHRASES: Phrase[] = [
  P('plan', 'dia@3.32 tanya@3.96 aku@4.60 punya@4.88 plan@5.32'),
  P('man', 'dia@5.68 tau@6.44 kalo@6.74 im@6.98 the@7.36 man@7.56'),
  P('pan', 'kamu@7.74 tinker@8.00 bell@8.56 aku@8.74 peter@9.06 pan@9.60'),
  P('cerpen', 'tapi@9.78 ini@10.06 nyata@10.34 no@10.84 bukan@11.02 cerpen@11.36'),
  P('ten', 'ini@11.86 bukan@12.18 cerpen@12.44 shes@12.92 ten@13.34 outta@13.48 ten@13.70'),
  P('yen', 'pilih@14.04 mau@14.44 mana@14.58 dollar@15.06 atau@15.44 yen@15.74'),
  P('japan', 'angkat@16.10 koper@16.66 kita@17.10 pergi@17.44 japan@17.66'),
  P('best', 'ill@18.10 give@18.56 you@18.66 the@18.88 best@19.04 that@19.18 i@19.38 can@19.64'),
  P('tengah', 'aku@19.76 mau@20.00 cari@20.26 jalan@21.00 tengah@21.38'),
  P('gabisa', 'buat@21.90 kamu@22.18 apa@22.42 yang@22.94 gabisa@23.22'),
  P('angkasa', 'ajak@24.12 kamu@24.54 ke@24.98 angkasa@25.32'),
  P('moon', 'go@26.14 to@26.62 the@26.76 moon@26.92 kita@27.08 berdansa@27.36'),
  P('best', 'aku@28.04 wish@28.44 you@28.80 best@29.34'),
  P('best', 'kamu@30.14 yang@30.48 the@30.78 best@31.32'),
  P('waktu', 'kata@32.26 mamaku@32.92 masih@34.28 muda@34.94 banyak@35.62 waktu@35.92'),
  P('ku', 'ku@36.86'),
];
const ALT: Record<string, string> = {
  dia:'kamu', tanya:'jawab', aku:'kamu', punya:'pinjam', plan:'cancel', tau:'lupa',
  kalo:'kecuali', im:'youre', the:'a', man:'boy', kamu:'dia', tinker:'tinker',
  bell:'alarm', peter:'peter', pan:'wajan', tapi:'dan', ini:'itu', nyata:'mimpi',
  no:'yes', bukan:'memang', cerpen:'novel', shes:'hes', ten:'zero', outta:'outta',
  pilih:'skip', mau:'gamau', mana:'sini', dollar:'rupiah', atau:'dan', yen:'won',
  angkat:'turun', koper:'tas', kita:'mereka', pergi:'pulang', japan:'korea',
  ill:'wont', give:'take', you:'me', best:'worst', that:'this', i:'you', can:'cant',
  cari:'hilang', jalan:'diam', tengah:'pinggir', buat:'rusak', apa:'siapa',
  yang:'dan', gabisa:'bisa', ajak:'tinggal', ke:'dari', angkasa:'bumi', go:'stay',
  to:'from', moon:'sun', berdansa:'duduk', wish:'hope', kata:'diam', mamaku:'papaku',
  masih:'udah', muda:'tua', banyak:'sedikit', waktu:'telat', ku:'kau',
};
const COLORS = ['#ff5c8a', '#39d0ff', '#ffe9b8', '#c792ea', '#7fdbca', '#ffb86b'];
const GREEN = '#3dff8e';
const PRE = [
  [{t:'use ',c:'#ff5c8a'},{t:'hati',c:'#39d0ff'},{t:'::{',c:'#89ddff'},{t:'Naykilla',c:GREEN},{t:', ',c:'#89ddff'},{t:'Tenxi',c:GREEN},{t:'};',c:'#89ddff'}],
  [{t:'async fn ',c:'#ff5c8a'},{t:'kasih_aba_aba',c:'#39d0ff'},{t:'() {',c:'#89ddff'}],
  [{t:'  let ',c:'#ff5c8a'},{t:'sinyal',c:'#ffe9b8'},{t:' = ',c:'#89ddff'},{t:'"aba_aba"',c:GREEN},{t:';',c:'#89ddff'}],
];
const BEAT0 = 0.08 - 90; // abs phase 0.08, 150bpm -> period 0.4
const clamp01 = (x:number)=>Math.min(1,Math.max(0,x));
const smooth = (x:number)=>{x=clamp01(x);return x*x*(3-2*x);};

export const KasihAba: React.FC = () => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig(); const t = frame / fps;
  const FS = 44, LH = 84, CW = 26.5;
  // active phrase
  let activeIdx = -1;
  PHRASES.forEach((p,i)=>{ if (t >= p.words[0].at - 0.05) activeIdx = i; });
  const active = activeIdx >= 0 ? PHRASES[activeIdx] : null;
  const aStart = active ? active.words[0].at : 0;
  const since = active ? Math.max(0, t - aStart) : 0;
  const nextStart = activeIdx+1 < PHRASES.length ? PHRASES[activeIdx+1].words[0].at : 37;
  const pp = active ? clamp01(since / Math.max(0.8, nextStart - aStart)) : clamp01(t/3.3);

  // ---- JJ envelope from real beat grid ----
  const beatFloat = (t - BEAT0) / 0.4;
  const beatIdx = Math.floor(beatFloat);
  const bt = (beatFloat - beatIdx) * 0.4; // seconds since beat
  const tier = ((beatIdx % 8) + 8) % 8 === 0 ? 'A' : (((beatIdx % 2)+2)%2===0 ? 'B' : 'C');
  const peak = tier==='A' ? 1.46 : tier==='B' ? 1.18 : 1.03;
  // zoom: 55% attack on beat frame, full peak +2 frames (0.033s), exp decay
  const attack = bt < 0.033 ? 0.55 + 0.45*smooth(bt/0.033) : Math.exp(-(bt-0.033)/(tier==='A'?0.13:0.10));
  const jjZoom = 1 + (peak-1) * attack;
  const hit = Math.exp(-bt/0.07); // flash/shake/chromatic peak on beat
  const flash = tier==='A' ? 0.20*hit : tier==='B' ? 0.10*hit : 0.03*hit;
  const shakeAmp = tier==='A' ? 20 : tier==='B' ? 10 : 0;
  const shakeX = shakeAmp*hit*Math.sin(t*97), shakeY = shakeAmp*0.7*hit*Math.cos(t*83);
  const chroma = (tier==='A'?15:tier==='B'?7:0)*hit;
  const jjBlur = tier==='A' ? 1.6*Math.exp(-Math.pow((bt-0.033)/0.03,2)) : 0;

  // ---- cinematic camera (lega preserved: base < 1) ----
  const dolly = 0.90 + 0.10*smooth(pp);
  const endPull = t > 35.6 ? 1 - 0.14*smooth((t-35.6)/1.3) : 1;
  const intro = 0.86 + 0.14*smooth(t/3.0);
  const scale = dolly * endPull * intro * jjZoom;
  const tiltY = -7 + 9*smooth(pp) + 2*Math.sin(t*0.5);
  const tiltZ = -1.6 + 1.2*Math.sin(pp*Math.PI);
  const rotX = 6 + 3*Math.sin(pp*Math.PI);
  const whipP = active ? Math.max(0, 1 - since/0.32) : 0;
  const whipX = (activeIdx%2===0?1:-1) * 90 * whipP*whipP;
  const whipBlur = 5*whipP;
  const fadeIn = interpolate(t,[0,0.6],[0,1],{extrapolateRight:'clamp'});

  // current word + gag
  let curWord = '', curAt = 0;
  if (active) active.words.forEach(w=>{ if (t>=w.at){curWord=w.w;curAt=w.at;} });
  const gagAlt = ALT[curWord];
  const gagIn = curWord ? clamp01((t-curAt-0.10)/0.16) : 0;
  const accent = activeIdx % 3 === 0 ? '#3dff8e' : activeIdx % 3 === 1 ? '#ff2e88' : '#00c2ff';

  const typed = (p: Phrase) => p.words.map((w,i)=>{
    const nxt = i+1<p.words.length ? p.words[i+1].at : w.at+0.45;
    const dur = Math.max(0.10, Math.min(0.55, nxt-w.at));
    const pr = clamp01((t-w.at)/dur);
    const txt = (i===0?'':'_') + w.w;
    return txt.slice(0, Math.floor(pr*txt.length + (pr>0?0.999:0)));
  });
  const cursorChars = active ? typed(active).join('').length : 0;
  const activeText = active ? '  '+typed(active).join('') : '';

  // visible window: pre lines then phrases, active near slot 5
  const lines: {kind:string; idx:number}[] = [];
  PRE.forEach((_,i)=>lines.push({kind:'pre',idx:i}));
  PHRASES.forEach((_,i)=>{ if (t >= PHRASES[i].words[0].at-0.05) lines.push({kind:'ph',idx:i}); });
  const activeSlot = lines.length-1;
  const scroll = Math.max(0, activeSlot-5) * LH;

  return (
    <AbsoluteFill style={{background:'#05070f', overflow:'hidden'}}>
      <div style={{position:'absolute',inset:0,
        background:'radial-gradient(ellipse 90% 55% at 30% 34%, #101a33 0%, #05070f 62%)'}}/>
      <div style={{position:'absolute',left:-360,top:60,width:1100,height:900,borderRadius:'50%',
        background:`radial-gradient(ellipse at center, ${accent} 0%, transparent 62%)`,
        opacity:0.10+0.05*hit}}/>
      {/* thin hearts in the empty right/bottom space */}
      {Array.from({length:14}).map((_,i)=>{
        const x=640+((i*173)%420), y=1150+((i*397+ t*(12+(i%5)*4))%760);
        return <div key={i} style={{position:'absolute',left:x,top:1920-y,
          color:`rgba(255,120,170,${0.10+0.10*Math.sin(t*1.7+i*2)})`,
          fontSize:13+(i%4)*5, transform:`rotate(${Math.sin(t*0.8+i)*16}deg)`}}>{i%4===0?'♥':'♡'}</div>;
      })}
      {/* code block: lega, left-upper, left edge slightly cropped */}
      <div style={{position:'absolute',left:-30,top:340,width:820,opacity:fadeIn,
        transformOrigin:'320px 330px',
        transform:`perspective(1500px) translate(${whipX+shakeX}px,${shakeY}px) scale(${scale}) rotateX(${rotX}deg) rotateY(${tiltY}deg) rotateZ(${tiltZ}deg)`,
        filter:`blur(${Math.min(3,whipBlur+jjBlur).toFixed(2)}px)`,
        fontFamily:"'DejaVu Sans Mono',monospace"}}>
        <div style={{display:'flex',gap:18,alignItems:'center',fontSize:26,marginLeft:70,marginBottom:8,
          opacity:0.98,transform:`translateX(${(-whipX*0.35).toFixed(1)}px)`}}>
          <span style={{display:'flex',gap:8}}>
            <span style={{width:17,height:17,borderRadius:'50%',background:'#ff5f57',boxShadow:'0 0 12px #ff5f5788'}}/>
            <span style={{width:17,height:17,borderRadius:'50%',background:'#febc2e',boxShadow:'0 0 12px #febc2e88'}}/>
            <span style={{width:17,height:17,borderRadius:'50%',background:'#28c840',boxShadow:'0 0 12px #28c84088'}}/>
          </span>
          <span style={{color:'#e2e8f0',background:'rgba(30,41,59,0.85)',border:`1px solid ${accent}66`,
            borderBottom:`3px solid ${accent}`,padding:'5px 14px',borderRadius:'8px 8px 0 0'}}>kasih-aba-aba.ts ●</span>
          <span style={{color:'#94a3b8',padding:'5px 10px'}}>jay.rs</span>
        </div>
        <div style={{position:'absolute',left:16,top:64,width:100,fontSize:17,lineHeight:1.75,
          color:'#475569',opacity:0.85,transform:`translateX(${(-whipX*0.2).toFixed(1)}px)`,
          borderRight:'1px solid rgba(100,116,139,0.25)',paddingRight:10,textAlign:'left'}}>
          <div style={{color:'#64748b',letterSpacing:2}}>EXPLORER</div>
          <div>▾ src</div>
          <div style={{color:'#e2e8f0'}}>  aba.ts</div>
          <div>  jay.rs</div>
          <div>  hati.ts</div>
          <div>▸ public</div>
          <div>  package.json</div>
        </div>
        <div style={{fontSize:23,color:'#64748b',marginLeft:70,marginBottom:26}}>
          cerminretak › src › aba.rs › async fn kasih_aba_aba()
        </div>
        <div style={{position:'relative',height:LH*8,overflow:'visible'}}>
          <div style={{transform:`translateY(${-scroll}px)`}}>
          {lines.map((ln,slot)=>{
            const isActive = ln.kind==='ph' && ln.idx===activeIdx;
            const dist = Math.abs(slot-activeSlot);
            const op = isActive?1:dist===1?0.62:dist===2?0.30:dist===3?0.10:0;
            const blur = isActive?0:dist===1?2.6:dist===2?6:11;
            return (
              <div key={slot} style={{height:LH,display:'flex',alignItems:'center',whiteSpace:'pre',
                paddingLeft:70,position:'relative',opacity:op,
                fontSize:FS,fontWeight:600}}>
                {isActive && <div style={{position:'absolute',left:-120,right:-180,top:6,bottom:6,
                  background:`linear-gradient(90deg, ${accent}30, rgba(15,23,42,0.55) 45%, transparent)`,
                  borderLeft:`6px solid ${accent}`}}/>}
                <span style={{position:'relative',display:'flex',alignItems:'center'}}>
                {ln.kind==='pre'
                  ? PRE[ln.idx].map((tok,j)=><span key={j} style={{color:tok.c,
                      textShadow:tok.c===GREEN?`0 0 18px ${GREEN}88`:'none'}}>{tok.t}</span>)
                  : <>
                      <span style={{color:'#89ddff'}}>{'  '}</span>
                      {PHRASES[ln.idx].words.map((w,j)=>{
                        const show = typed(PHRASES[ln.idx])[j];
                        if (!show) return null;
                        const isKey = w.w===PHRASES[ln.idx].key;
                        const c = isKey?GREEN:COLORS[(ln.idx+j)%COLORS.length];
                        const sq = isActive && isKey && show.includes(w.w);
                        return <span key={j} style={{color:c,
                          textShadow:isActive?`${chroma.toFixed(1)}px 0 rgba(255,0,92,0.6), ${(-chroma).toFixed(1)}px 0 rgba(0,229,255,0.6), 0 0 16px ${c}`:'none',
                          ...(sq?{textDecoration:'underline wavy #ef4444 4px',textUnderlineOffset:13}:{})}}>{show}</span>;
                      })}
                      {isActive && <span style={{color:'#89ddff'}}>{t> (active!.words[active!.words.length-1].at+0.4)?'();':''}</span>}
                      {isActive && <span style={{display:'inline-block',width:9,height:66,marginLeft:9,
                        background:'#fff',opacity:Math.floor(t*1.6)%2===0?1:0.35,
                        boxShadow:`0 0 30px #fff, 0 0 80px ${accent}`}}/>}
                    </>}
                </span>
              </div>
            );
          })}
          </div>
          {active && <>
            <div style={{position:'absolute',left:40,right:-60,top:Math.min(activeSlot,5)*LH+LH+2,height:3,
              background:`linear-gradient(90deg, transparent, ${accent}, transparent)`,
              boxShadow:`0 0 24px ${accent}, 0 0 60px ${accent}88`,opacity:0.55+0.35*hit,
              transform:`translateX(${(whipX*0.6).toFixed(1)}px)`}}/>
            <div style={{position:'absolute',left:70,top:Math.min(activeSlot,5)*LH+LH+8,
              fontSize:FS,fontWeight:600,whiteSpace:'pre',color:'rgba(226,232,240,0.75)',
              transform:`translate(${(whipX*0.8).toFixed(1)}px,52px) scaleY(-1)`,transformOrigin:'top',
              filter:'blur(1.8px)',opacity:0.55,height:52,overflow:'hidden',
              textShadow:`0 0 30px ${accent}99`,
              WebkitMaskImage:'linear-gradient(to bottom, rgba(0,0,0,0.95), transparent)',
              maskImage:'linear-gradient(to bottom, rgba(0,0,0,0.95), transparent)'}}>{activeText}</div>
          </>}
          {/* autocomplete gag popup, every phrase */}
          {active && gagAlt && gagIn>0 && (
            <div style={{position:'absolute',left:Math.min(430,90+cursorChars*CW*0.55),
              top:Math.min(activeSlot,5)*LH+LH+74,
              background:'rgba(10,16,30,0.96)',border:`2px solid ${accent}`,borderRadius:14,
              padding:'12px 20px',fontSize:33,lineHeight:1.45,whiteSpace:'pre',zIndex:5,
              boxShadow:`0 24px 60px rgba(0,0,0,0.85), 0 0 40px ${accent}66`,
              opacity:gagIn,transform:`translateY(${(1-gagIn)*12}px) scale(${1+0.10*Math.sin(gagIn*Math.PI)})`,
              transformOrigin:'left top'}}>
              <div style={{color:'#ffe9b8'}}>{curWord} <span style={{color:'#f87171'}}>{'-> Err'}</span></div>
              <div style={{color:'#cbd5e1'}}>{gagAlt} <span style={{color:'#34d399'}}>{'-> Always'}</span></div>
            </div>
          )}
        </div>
              <div style={{marginLeft:70,marginTop:26,width:640,opacity:0.92,
          transform:`translateX(${(whipX*0.5).toFixed(1)}px)`}}>
          <div style={{display:'flex',gap:22,fontSize:19,letterSpacing:1.5,color:'#64748b',
            borderTop:'1px solid rgba(100,116,139,0.35)',paddingTop:12}}>
            <span>PROBLEMS</span><span>OUTPUT</span><span>DEBUG CONSOLE</span>
            <span style={{color:'#e2e8f0',borderBottom:`2px solid ${accent}`,paddingBottom:3}}>TERMINAL</span>
          </div>
          <div style={{fontSize:25,marginTop:14,color:'#cbd5e1',whiteSpace:'pre'}}>
            <span style={{color:'#3dff8e'}}>$</span>{' bun run kasih-aba-aba.ts'}
            <span style={{display:'inline-block',width:8,height:26,marginLeft:8,verticalAlign:'-4px',
              background:'#e2e8f0',opacity:Math.floor(t*1.6)%2===0?0.9:0.25}}/>
          </div>
          <div style={{fontSize:21,marginTop:8,color:'#475569',whiteSpace:'pre'}}>
            {'  ✓ compiled in '}{(0.8+0.4*Math.abs(Math.sin(Math.floor(t*2)))).toFixed(1)}{'s — aba-aba ready'}
          </div>
        </div>
      </div>
      {Array.from({length:42}).map((_,i)=>{
        const x=(i*397)%1080, y=(i*613)%1920;
        return <div key={'s'+i} style={{position:'absolute',left:x,top:y,width:3,height:3,borderRadius:'50%',
          background:'#dbeafe',opacity:0.10+0.14*Math.abs(Math.sin(t*0.7+i*1.9)),
          boxShadow:'0 0 8px #93c5fd',pointerEvents:'none'}}/>;
      })}
      <div style={{position:'absolute',left:-80,right:-80,top:1210,height:2,pointerEvents:'none',
        background:`linear-gradient(90deg, transparent, ${accent}cc, transparent)`,
        boxShadow:`0 0 30px ${accent}88`,opacity:0.28+0.25*hit,filter:'blur(1px)',
        transform:`translateX(${(whipX*1.6).toFixed(1)}px) rotate(${(tiltZ*0.6).toFixed(2)}deg)`}}/>
      {/* flash + vignette + grain */}
      <AbsoluteFill style={{background:'#fff',opacity:flash,pointerEvents:'none'}}/>
      <AbsoluteFill style={{pointerEvents:'none',
        background:'radial-gradient(ellipse 105% 90% at 50% 46%, transparent 55%, rgba(0,0,0,0.62) 100%)'}}/>
      {Array.from({length:36}).map((_,i)=>{
        const x=(i*613+Math.floor(t*24)*37)%1080, y=(i*389+Math.floor(t*24)*53)%1920;
        return <div key={i} style={{position:'absolute',left:x,top:y,width:2,height:2,
          background:'#fff',opacity:0.05,pointerEvents:'none'}}/>;
      })}
    </AbsoluteFill>
  );
};
