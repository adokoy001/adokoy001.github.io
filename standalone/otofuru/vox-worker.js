/* 歌声の波形を作る（OtoSing）。Worker として読むと、画面を止めずに裏で作る。ふつうの script として読むと、OtoFuruVox という関数だけができる（Worker が使えないときの代わり）。
   中身は、TextScore 2.1.0 が曲を鳴らす前にしていること（voxTrack）と同じ：歌声のトラックの音符と設定を、歌声の芯 OtoSing.singNotes に渡す。
   返すのは、トラックごとの {idx, name, sr, pcm}。pcm の 0 秒が、曲の 0 秒（swing は見ていない） */
(function(root){
'use strict';
const VOX_INST={voice:'onna',voicem:'otoko',voiceh:'tenor',voicek:'kodomo'}, VOX_PRE=0.45;
function OtoFuruVox(TS,OV,text){
  const sg=TS.parse(text), spb=60/sg.tempo, out=[];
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
    out.push({idx:t.idx,name:t.name,sr:OV.OtoSing.SR,pcm:OV.OtoSing.singNotes(N,o)});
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
