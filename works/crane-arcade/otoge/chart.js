/*! オトフルの譜面づくり — 曲（TextScore.parse で読んだもの）から、ノーツの並びを作る。依存なし
 *  OtoFuruChart.build(曲, 'easy'|'normal'|'hard') → [{b:拍, t:秒, lane:0〜3, end:長いしずくの終わり（秒。なければ 0）, grp:[鳴らすトラックの idx], snd:[鳴らす音符], gEnd:音の終わり（秒）}]
 *  OtoFuruChart.level(ノーツ) → むずかしさの目安（1〜15。1秒あたりの数から。人が遊んで決めた値ではない）
 *  OtoFuruChart.pulses(曲) → {k:[キックの時刻], s:[スネア・クラップの時刻]}（絵を曲に合わせて光らせるため）
 *
 *  ノーツの作り方
 *   ・曲の melody のトラックの音符が、ノーツになる（高さが上がれば右のレーンへ、下がれば左へ）。ドラムのトラックを melody にした曲では、キック・スネア・タムがノーツになる
 *   ・やさしい：拍の頭だけ（曲に easyGrid があれば、その拍数ごと。1拍ごとに音符が並ぶ速い曲のため）。ふつう：0.145 秒より詰まった音符は間引く。むずかしい：0.078 秒より詰まった音符は間引く
 *     曲に tri があれば（3連符で流れる曲）、ふつうでは、3連符のまんなかの音符も間引く（タ・タタ・タタ…の形になる。間引いた音符は、その前のノーツが連れて鳴らす）
 *     （詰まった2つのうち、拍の頭に近いほうを残す。間引いた音符は、その前のノーツが連れて鳴らす）
 *   ・むずかしい：extra のトラック（伴奏）の音符も、ノーツにする
 *     曲に extraGridN があれば（旋律がまばらな曲）、ふつうでも、extra のトラックの音符を、その升目（拍。むずかしいより粗くする）でノーツにする
 *   ・layer のトラックは、ノーツにはしないが、旋律のノーツを叩いたときに、いっしょに鳴る（重ねる音色）
 */
(function(root){
'use strict';
const GAP={easy:0,normal:0.145,hard:0.078};
const DRUM={k:36,l:38,s:40,c:41,x:42,p:43,q:44,t:45,w:47,v:48}, HIT=['s','k','c','t','l','p','q','w','v','x'];   // ドラムの文字を、レーン決めのための「高さ」にする（キックは左寄り、スネアは右寄り）
const isNum=e=>typeof e.notes[0]==='number';
function pitchOf(e){ if(isNum(e)) return Math.max.apply(null,e.notes); if(e.vel<0.5) return -1; for(const d of HIT) if(e.notes.indexOf(d)>=0) return DRUM[d]; return -1 }
const strength=b=>{ const f=Math.abs(b-Math.round(b)); return f<1e-6?3:Math.abs(f-0.5)<1e-6?2:1 };
const nominal=e=>e.tn!=null?e.tn:e.t;

function build(S,diff){
  const P=S.parsed, SPB=S.spb, mel=new Set(S.melody), byName=n=>P.tracks.find(t=>t.name===n);
  const lay=(S.layer||[]).map(byName).filter(Boolean).map(t=>t.idx), gap=GAP[diff]||0;
  // 1. ノーツにする音符をえらぶ
  const cand=[]; for(const e of P.events){ if(!mel.has(e.track.name)) continue; const p=pitchOf(e); if(p>=0) cand.push({e,p}) }
  cand.sort((a,b)=>a.e.t-b.e.t);
  const K=[];
  for(const c of cand){ const e=c.e, L=K[K.length-1];
    if(diff==='easy'&&(strength(nominal(e))<3||(S.easyGrid&&Math.abs(nominal(e)/S.easyGrid-Math.round(nominal(e)/S.easyGrid))>1e-6))) continue;   // 曲に easyGrid があれば（1拍ごとに音符が並ぶ速い曲）、やさしいでは、その拍数ごとの音符だけ
    if(diff==='normal'&&S.tri){ const f=nominal(e)-Math.floor(nominal(e)+1e-6); if(Math.abs(f-1/3)<0.02) continue }   // 3連符のまんなか
    if(L){ const dt=(e.t-L.e.t)*SPB; if(dt<1e-6) continue;                         // 同じ時刻に2つあれば、先のものだけ
      if(dt<gap){ const LL=K[K.length-2];                                         // 詰まっている：拍の頭に近いほうを残す
        if(strength(nominal(e))>strength(nominal(L.e))&&(!LL||(e.t-LL.e.t)*SPB>=gap)) K[K.length-1]=c; continue } }
    K.push(c) }
  // 2. レーンを決める（高さの動きに沿って。長押し中のレーンは避ける）
  const holdMin=diff==='easy'?2:1.5, N=[], holdEnd=[-9,-9,-9,-9];
  const free=(lane,t)=>holdEnd[lane]<t-1e-6;
  const place=(want,t,dir)=>{ if(free(want,t)) return want;
    for(let k=1;k<4;k++){ for(const s of dir>=0?[1,-1]:[-1,1]){ const l=want+s*k; if(l>=0&&l<4&&free(l,t)) return l } } return -1 };
  let lane=1, prev=null, prevT=-9, rep=0, rdir=0, flip=1, pdir=0, pd='', pt=-9, pl=-1; const spread=!!S.spread, sweep=S.sweep||(S.spread===2?0.12:0);
  for(const c of K){ const e=c.e, p=c.p; let dir=0;
    if(prev!=null){ const d=p-prev; dir=Math.sign(d);
      if(d===0){ if(++rep>=(spread&&(e.t-prevT)*SPB<0.12?1:2)){ if(spread){ if(!rdir) rdir=lane<2?1:-1; lane+=rdir; if(lane<=0||lane>=3) rdir=-rdir } else lane+=lane<2?1:-1; rep=0 } }   // 同じ高さが続くとき：2つごとに隣へ。曲に spread があれば、端で折り返して4つのレーンを行き来し、0.12 秒より詰まった連打は1つごとに隣へ移す（同じ音の連打が多い曲のため）
      else{ rep=0; rdir=0; const k=Math.abs(d)>=5?2:1;
        if(sweep&&(e.t-prevT)*SPB<sweep){ const o=lane; if(dir!==pdir) flip=1; lane=o+flip*dir*k;                  // sweep（秒）のある曲の、それより詰まった走句（spread が 2 の曲は 0.12 秒）：端に当たったら折り返して、同じ向きの音階が4つのレーンを行き来するようにする（端で2つのレーンを往復しない）。跳んだ先が同じレーンになる所は、隣へ
          if(lane>3||lane<0){ lane=lane>3?6-lane:-lane; if(lane===o) lane=o+flip*dir; flip=-flip } }
        else{ flip=1; lane+=dir*k; if(lane>3) lane=6-lane; if(lane<0) lane=-lane }
        pdir=dir } }
    prev=p; prevT=e.t; let want=lane;
    if(!isNum(e)){ const d=HIT.find(x=>e.notes.indexOf(x)>=0), dbl=pd===d&&e.t-pt<=0.5+1e-6, on=strength(nominal(e))===3;   // ドラム：キックは左の2つ、スネアは右の2つ。拍の頭は内側、ほかは外側。詰まった連打は、2つのレーンを行き来する
      const pair=d==='k'?[1,0]:d==='l'?[0,1]:d==='t'?[3,2]:[2,3]; want=dbl?(pl===pair[0]?pair[1]:pair[0]):(d==='k'||d==='s'||d==='c')&&!on?pair[1]:pair[0]; pd=d; pt=e.t }
    const l=place(want,e.t,dir); if(l<0) continue; lane=l; pl=l;
    const n={b:e.t,t:e.t*SPB,lane:l,end:0,grp:[e.track.idx].concat(lay)};
    if(isNum(e)&&e.d>=holdMin&&e.d*SPB>=0.5){ n.end=(e.t+e.d-0.25)*SPB; holdEnd[l]=e.t+e.d-0.25+0.26 }
    N.push(n) }
  // 3. むずかしい：伴奏のトラックの音符も、ノーツにする（同じ時刻に鳴るトラックは、まとめて1つ）
  const xgrid=diff==='hard'?(S.extraGrid||0.5):diff==='normal'?(S.extraGridN||0):0;
  if(xgrid&&S.extra&&S.extra.length){
    const xt=S.extra.map(byName).filter(Boolean), xs=new Set(xt), grid=xgrid, T=new Map();
    for(const e of P.events){ if(!xs.has(e.track)||!isNum(e)) continue; const b=nominal(e); if(Math.abs(b/grid-Math.round(b/grid))>1e-6||e.t>=P.length-0.5) continue;
      const k=e.t.toFixed(4); if(!T.has(k)) T.set(k,{t:e.t,b,grp:[]}); const g=T.get(k).grp; if(g.indexOf(e.track.idx)<0) g.push(e.track.idx) }
    const xe=[...T.values()].sort((a,b)=>a.t-b.t);
    const at=new Map(N.map(n=>[n.b.toFixed(4),n])), holds=N.filter(n=>n.end), busy=(l,b)=>holds.some(h=>h.lane===l&&b>h.b-0.3&&b<h.end/SPB+0.3);
    const near=b=>{ let bl=-1,bd=9; for(const n of N){ const d=Math.abs(n.b-b); if(d<bd){bd=d;bl=n.lane} } return bd<0.6?bl:-1 };
    const tight=b=>{ for(const n of N){ const d=Math.abs(n.b-b)*SPB; if(d>1e-6&&d<GAP[diff]) return true } return false };
    const X=[], CAND=[[0,3,1,2],[2,1,3,0],[3,0,2,1],[1,2,0,3]]; let k=0, pl=-1, pb=-9;
    for(const x of xe){ const m=at.get(x.t.toFixed(4));
      if(m){ if(Math.abs(x.b/S.meter-Math.round(x.b/S.meter))>1e-6) continue; const l=3-m.lane; if(!busy(l,x.t)) X.push({b:x.t,t:x.t*SPB,lane:l,end:0,grp:x.grp}); continue }   // 小節の頭で旋律と重なる所は、同時押し
      if(tight(x.t)) continue;                                                     // 旋律のノーツに詰まりすぎる所には、置かない
      const cand=CAND[k++%4], avoid=x.t-pb<0.6?pl:-1, nb=near(x.t); let l=cand.find(c=>!busy(c,x.t)&&c!==avoid&&c!==nb); if(l==null) l=cand.find(c=>!busy(c,x.t)&&c!==avoid); if(l==null) continue;
      X.push({b:x.t,t:x.t*SPB,lane:l,end:0,grp:x.grp}); pl=l; pb=x.t }
    N.push.apply(N,X);
  }
  N.sort((a,b)=>a.t-b.t||a.lane-b.lane);
  // 4. ノーツごとに、鳴らす音を決める：そのトラックの、このノーツから（同じ組の）次のノーツの手前までの音符
  const bend=root.OtoLite&&root.OtoLite.bendOf, by=new Map(), vox=t=>/^voice/.test(t.inst);
  for(const n of N){ const k=n.grp.join(','); if(!by.has(k)) by.set(k,[]); by.get(k).push(n) }
  for(const L of by.values()){ const T=L[0].grp.map(i=>P.tracks.find(t=>t.idx===i)), EV=T.map(t=>P.events.filter(e=>e.track===t));
    L.forEach((n,i)=>{ const nb=i+1<L.length?L[i+1].b:Infinity; let end=n.b; n.snd=[];
      T.forEach((t,j)=>{ for(const e of EV[j]){ if(e.t<n.b-1e-6||e.t>=nb-1e-6) continue; end=Math.max(end,e.t+e.d);
        if(!vox(t)) n.snd.push({idx:t.idx,notes:e.notes,dur:e.d*SPB,vel:e.vel||1,dt:(e.t-n.b)*SPB,pb:bend&&isNum(e)?bend(t,e,e.d*SPB):null}) } });
      n.gEnd=end*SPB }) }
  return N;
}
function level(N){ if(N.length<2) return 1; const span=Math.max(8,N[N.length-1].t-N[0].t), avg=N.length/span; let peak=0, j=0;
  for(let i=0;i<N.length;i++){ while(N[i].t-N[j].t>4) j++; peak=Math.max(peak,(i-j+1)/4) }
  return Math.max(1,Math.min(15,Math.round(1.1*avg+0.7*peak))) }
function stats(N){ if(!N.length) return {n:0}; const span=Math.max(8,N[N.length-1].t-N[0].t); let peak=0, j=0, mg=9;
  for(let i=0;i<N.length;i++){ while(N[i].t-N[j].t>4) j++; peak=Math.max(peak,(i-j+1)/4); if(i&&N[i].t-N[i-1].t>1e-6) mg=Math.min(mg,N[i].t-N[i-1].t) }
  return {n:N.length,avg:+(N.length/span).toFixed(2),peak:+peak.toFixed(2),minGap:+mg.toFixed(3),holds:N.filter(n=>n.end).length,lanes:[0,1,2,3].map(l=>N.filter(n=>n.lane===l).length),level:level(N)} }
function pulses(S){ const k=[], s=[]; for(const e of S.parsed.events){ if(e.track.inst!=='drums'||e.vel<0.5) continue; const t=e.t*S.spb;
    if(e.notes.indexOf('k')>=0) k.push(t); if(e.notes.indexOf('s')>=0||e.notes.indexOf('c')>=0) s.push(t) }
  k.sort((a,b)=>a-b); s.sort((a,b)=>a-b); return {k,s} }

const API={build,level,stats,pulses,GAP};
root.OtoFuruChart=API; if(typeof module==='object'&&module.exports) module.exports=API;
})(typeof self!=='undefined'?self:this);
