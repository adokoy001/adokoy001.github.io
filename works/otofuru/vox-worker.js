/* 歌声の波形を作る（OtoSing）。Worker として読むと、画面を止めずに裏で作る。ふつうの script として読むと、OtoFuruVox という関数だけができる（Worker が使えないときの代わり）。
   中身は、TextScore 2.1.0 が曲を鳴らす前にしていること（voxTrack）と同じ：歌声のトラックの音符と設定を、歌声の芯 OtoSing.singNotes に渡す。
   返すのは、トラックごとの {idx, name, sr, pcm}。pcm の 0 秒が、曲の 0 秒（swing は見ていない）
   合唱：譜面に「// ensemble 名前=人数 名前=人数 …」というコメントの行があると、その歌声のトラックを、その人数（2〜4）で歌わせて、1本に足す。
   人ごとに、高さ（±10セントまで）、入りの時刻（±14ミリ秒まで。音符ごとにも少しずらす）、声の大きさ（size。±4%）、ゆらしの速さと深さを、少しずつ変える。
   歌声の芯は同じ入力から同じ音を作るので、こうしてずらさないと、何人ぶん足しても1人の声のままになる。(推定) ずらす量は、聴かずに決めた見積もり
   人数のあとに v をつけると（sop=2v）、声楽のようなビブラート：短い音符でもゆらし、つながった音符のあいだでも止めない（深さは、トラックの vib=） */
(function(root){
'use strict';
const VOX_INST={voice:'onna',voicem:'otoko',voiceh:'tenor',voicek:'kodomo'}, VOX_PRE=0.45;
// 人ごとのずらし方：[高さ（セント）, 入りの時刻（秒）, 声の大きさの倍率, ゆらしの速さ（Hz）, ゆらしの深さの倍率]
const ENS_SET={2:[[-7,-0.010,0.975,5.3,0.9],[8,0.012,1.03,5.9,1.1]],
  3:[[0,0,1,5.5,1],[-9,0.014,0.965,5.1,0.85],[10,-0.011,1.04,6.0,1.15]],
  4:[[-4,0,0.99,5.5,1],[6,0.009,1.025,5.8,1.1],[-10,0.014,0.96,5.1,0.85],[10,-0.012,1.045,6.1,1.15]]};
function ensembleOf(text){ const E={}, m=/^[ \t]*\/\/[ \t]*ensemble[ \t]+(.+)$/m.exec(text); if(m) for(const kv of m[1].trim().split(/\s+/)){ const x=/^(\w+)=([1-4])(v?)$/.exec(kv); if(x) E[x[1]]={n:+x[2],v:!!x[3]} } return E }
function OtoFuruVox(TS,OV,text){
  const sg=TS.parse(text), spb=60/sg.tempo, out=[], ENS=ensembleOf(text);
  for(const t of sg.tracks){
    if(!VOX_INST[t.inst]) continue;
    const evs=sg.events.filter(e=>e.track===t); if(!evs.length) continue;
    const N=evs.map((e,i)=>{ const nx=evs[i+1], t0=e.t*spb, join=!!nx&&nx.t-(e.t+e.d)<1e-6, end=join?nx.t*spb:t0+e.d*spb, B=e.bend;
      return Object.assign({t:t0,dur:Math.max(0.03,end-t0),midi:Math.max.apply(null,e.notes)+12*t.oct+t.tr+(t.det||0)/100,m:e.ly||null,vel:e.vel,join,
        bend:B&&B.amt?{amt:B.amt,at:B.at*spb,dur:B.dur!=null?B.dur*spb:Math.max(0.01,(e.d-B.at)*spb)}:null},e.va||{}) });
    const o={voice:VOX_INST[t.inst],vib:t.vib!=null?t.vib:1,expr:t.expr!=null?t.expr:1,breath:t.breath!=null?t.breath:1,glide:t.glide||0,room:VOX_PRE-0.02,reg:t.reg!=null?t.reg:null,shout:t.shout||0,
      rough:t.rough!=null?t.rough:null,edge:t.edge||0,whisper:t.whisper||0,artic:t.artic!=null?t.artic:null,onset:t.onset!=null?t.onset:null,air:t.air||0};
    const D0=t.as?null:t.inst==='voice'?{size:1.25}:t.inst==='voicek'?{size:1.45}:null;
    if(t.as||t.dims||D0){ const R=OV.singVoice(t.as||o.voice,Object.assign({},D0,t.dims)); o.voice=R.voice; for(const k in R.add) if(t[k]==null) o[k]=R.add[k] }
    if(t.nat) o.nat={dip:t.nat,prep:t.nat};
    if(t.bvow) o.bvow=t.bvow; if(t.inhale!=null) o.inhale=t.inhale; if(t.batk) o.batk=t.batk; if(t.oldpuff) o.oldpuff=true;
    const en=ENS[t.name], set=en&&ENS_SET[en.n], VB=!!(en&&en.v);
    if(!set){ out.push({idx:t.idx,name:t.name,sr:OV.OtoSing.SR,pcm:OV.OtoSing.singNotes(N,o)}); continue }
    const base=t.as||VOX_INST[t.inst], size0=(t.dims&&t.dims.size)||(D0&&D0.size)||(OV.OtoSing.VOICES[base]?OV.OtoSing.VOICES[base].neut[1]/1700:1), parts=[];
    set.forEach((v,k)=>{
      const T0=N.map((e,i)=>Math.max(0,e.t+v[1]+(((i*7919+k*104729)%1000)/1000-0.5)*0.012));                    // 入りの時刻：人ごとのずれ＋音符ごとの小さなずれ（決まった数の並びから。乱数は使わない）
      const Nk=N.map((e,i)=>Object.assign({},e,{t:T0[i],dur:Math.max(0.03,e.join&&i+1<N.length?T0[i+1]-T0[i]:e.dur),cent:(e.cent||0)+v[0],vibRate:e.vibRate||v[3]},VB?{vib:e.vib!=null?e.vib:1,vibDelay:e.vibDelay!=null?e.vibDelay:0.06}:null));
      const R=OV.singVoice(base,Object.assign({},D0,t.dims,{size:Math.min(1.7,Math.max(0.7,size0*v[2]))})), ok=Object.assign({},o,{voice:R.voice,vib:o.vib*v[4]},VB?{vibLeg:1}:null);
      for(const key in R.add) if(t[key]==null&&key!=='vib') ok[key]=R.add[key];
      parts.push(OV.OtoSing.singNotes(Nk,ok)) });
    const len=Math.max.apply(null,parts.map(p=>p.length)), pcm=new Float32Array(len), g=1/Math.sqrt(parts.length);   // 足して、人数の平方根で割る（声がそろっていない所の大きさを、1人のときと同じくらいにする）
    for(const p of parts) for(let i=0;i<p.length;i++) pcm[i]+=p[i]*g;
    out.push({idx:t.idx,name:t.name,sr:OV.OtoSing.SR,pcm});
  }
  return out;
}
root.OtoFuruVox=OtoFuruVox;
if(typeof importScripts==='function'&&typeof document==='undefined'){
  importScripts('otostudio.js'+(self.location&&self.location.search||''));   // ページがファイル名に版の印（?v=…）をつけているときは、同じ印で読む
  root.onmessage=e=>{ const id=e.data&&e.data.id;
    try{ const r=OtoFuruVox(root.TextScore,root.OtoVoice,e.data.text); root.postMessage({id,lines:r},r.map(x=>x.pcm.buffer)) }
    catch(err){ root.postMessage({id,error:String(err&&err.message||err)}) } };
}
})(typeof self!=='undefined'?self:this);
