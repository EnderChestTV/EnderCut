{
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const cv=$('#cv'),g=cv.getContext('2d');
const mk=()=>{const c=document.createElement('canvas');return[c,c.getContext('2d')]};
const[frz,fg]=mk(),[cur,cg]=mk(),[bgc,bgg]=mk();bgc.width=96;bgc.height=54;frz.key=null;
const tlWrap=$('#tlWrap'),tlc=$('#tlc'),tg=tlc.getContext('2d'),space=$('#tlSpace');
const COLORS=['#8f3fd9','#23a291','#b8b35c','#c8458f','#5468e0','#d0763a'];
const S={tool:'sel',inP:null,outP:null,sources:[],clips:[],texts:[],ovs:[],auds:[],markers:[],luts:{},music:null,sel:null,tsel:null,osel:null,asel:null,msel:null,t:0,playing:false,pps:60,muted:false,tab:'media',prev:'media',bypass:false,scope:'wave',pick:false,duckV:1};
const OUT={abr:256,fmt:'mp4',aspect:'auto',res:0,fit:'fit',bg:'black',fps:30,br:24,listen:false,loud:false};
const GUT=56,PAD=GUT+12,RUL=24,TY=30,TH=22,OY=58,MH=30,AH=30,MAXL=4;let OH=30,CY=94,CH=94,MY=194,TLH=230,TLHR=230,NV=1,NA=0,dragLane=null;
let ac=null,monitor=null,dest=null,playIdx=0,busy=false,exporting=null,raf=0,result=null,drag=null,pdrag=null,TW=0,hideSel=false;
let hist=[],fut=[],uidN=0,pend=null,ACC2='#c56bff';
const SET_DEF={autoPlace:false,imgDur:4,freezeDur:2,sideW:0,stageH:0,tlH:230,store:'app',folder:'~/Documents/EnderCut',simple:false,askTpl:true,toured:false,segFps:15,accent:'ender',accColor:'#c56bff',theme:'ender',blur:26,glass:30,corner:1,hfont:'pixel',pq:1,vol:100,fx:true,newAspect:'auto',newBg:'black',newRes:0,newFps:30,newFmt:'mp4',snap:true,insert:'end',textDur:3,trDur:.5,fitImport:true,thumbs:true,waves:true};
const SET={...SET_DEF};try{Object.assign(SET,JSON.parse(localStorage.getItem('endercut.settings')||'{}'))}catch(e){}
const saveSet=()=>{try{localStorage.setItem('endercut.settings',JSON.stringify(SET))}catch(e){}};
const uid=()=>'c'+(++uidN);
const DLP=(window.claude&&window.claude.use)?window.claude.use('downloads').catch(()=>null):Promise.resolve(null);
// Im Windows-Starter (EnderCut.exe): regelmäßig ein Lebenszeichen schicken, damit sich der Starter beendet, wenn das Fenster zu ist
if(window.__ENDERCUT_EXE){const ping=()=>fetch('/__alive',{cache:'no-store'}).catch(()=>{});ping();setInterval(ping,10000)}
const SAMPLEP=(window.claude&&window.claude.use)?window.claude.use('sample').catch(()=>null):Promise.resolve(null);

/* ---------- catalogs ---------- */
const FILTERS=[
  {id:'none',n:'Original',f:''},
  {id:'vivid',n:'Lebendig',f:'saturate(1.45) contrast(1.08)'},
  {id:'cine',n:'Kino',f:'contrast(1.18) saturate(.82)',tint:'rgba(0,95,120,.25)'},
  {id:'retro',n:'Retro',f:'sepia(.4) saturate(1.25) contrast(1.05)'},
  {id:'bw',n:'S/W',f:'grayscale(1) contrast(1.12)'},
  {id:'cold',n:'Kalt',f:'saturate(1.05)',tint:'rgba(40,120,255,.28)'},
  {id:'warm',n:'Warm',f:'saturate(1.15)',tint:'rgba(255,140,40,.28)'},
  {id:'ender',n:'Ender',f:'saturate(1.1) contrast(1.06)',tint:'rgba(160,60,255,.34)'},
  {id:'nether',n:'Nether',f:'saturate(1.2) contrast(1.1)',tint:'rgba(255,50,20,.32)'},
  {id:'stone',n:'Endstein',f:'saturate(.8) brightness(1.05)',tint:'rgba(230,225,150,.3)'},
  {id:'night',n:'Nacht',f:'brightness(.8) saturate(.7) contrast(1.1)',tint:'rgba(20,30,120,.38)'},
  {id:'fade',n:'Verblasst',f:'contrast(.85) saturate(.75) brightness(1.08)'}];
const EFFECTS=[['none','Keiner','–'],['zoomin','Zoom rein','⊕'],['zoomout','Zoom raus','⊖'],['shake','Wackeln','≋'],['pulse','Puls','◉'],['glitch','Glitch','▚'],['vhs','VHS','▤'],['vignette','Vignette','◍'],['flash','Blitze','✦']];
const TRANS=[['none','Keiner','–'],['fade','Überblenden','◐'],['black','Über Schwarz','●'],['white','Weißblitz','○'],['wipe','Wischen','▶'],['slide','Schieben','⇠'],['zoom','Zoom','⊕'],['glitch','Glitch','▚']];
const ASPECTS={'16:9':16/9,'9:16':9/16,'1:1':1,'4:5':.8};
const SIZES={s:.055,m:.085,l:.13,xl:.2};
const POSY={oben:.13,mitte:.5,unten:.87};
const FONTS={pixel:['700','"Pixelify Sans",Manrope,sans-serif'],modern:['800','Manrope,system-ui,sans-serif'],comic:['400','Bangers,Impact,sans-serif']};
const EMOJI='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

/* ---------- helpers ---------- */
try{Object.defineProperties(HTMLImageElement.prototype,{videoWidth:{get(){return this.naturalWidth},configurable:true},videoHeight:{get(){return this.naturalHeight},configurable:true},readyState:{get(){return this.complete&&this.naturalWidth?4:0},configurable:true},paused:{get(){return true},configurable:true},ended:{get(){return false},configurable:true}});
  HTMLImageElement.prototype.pause=function(){};HTMLImageElement.prototype.play=function(){return Promise.resolve()}}catch(e){}
const isImg=el=>el&&el.tagName==='IMG';
const isStill=c=>!!(c&&(c.still||c.freeze));
async function seekTo(el,t){if(!el||isImg(el))return;if(Math.abs(el.currentTime-t)>.004||el.readyState<2){el.currentTime=t;await once(el,'seeked',1500)}}
const src=id=>S.sources.find(s=>s.id===id);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const sp=c=>c.speed||1;
const len=c=>(c.out-c.in)/sp(c);
const total=()=>S.clips.reduce((a,c)=>a+len(c),0);
const startOf=i=>{let a=0;for(let k=0;k<i&&k<S.clips.length;k++)a+=len(S.clips[k]);return a};
function locate(t){let a=0;for(let i=0;i<S.clips.length;i++){const c=S.clips[i],d=len(c);if(t<a+d||i===S.clips.length-1)return{i,c,start:a,local:clamp(t-a,0,d)};a+=d}return null}
const fmt=t=>{t=Math.max(0,t);const m=Math.floor(t/60),s=Math.floor(t%60),cs=Math.floor((t%1)*100);return m+':'+String(s).padStart(2,'0')+'.'+String(cs).padStart(2,'0')};
const fmtR=(t,st)=>{const m=Math.floor(t/60),s=t%60;return m+':'+(st<1?s.toFixed(st<.5?2:1).padStart(st<.5?5:4,'0'):String(Math.round(s)).padStart(2,'0'))};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>String(v).replace('.',',');
const clone=o=>JSON.parse(JSON.stringify(o));
function once(el,ev,ms=3000){return new Promise(r=>{let d=false;const f=()=>{if(d)return;d=true;el.removeEventListener(ev,f);r()};el.addEventListener(ev,f);setTimeout(f,ms)})}
let toastT=0;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),3200)}
const snap=()=>JSON.stringify({c:S.clips,t:S.texts,o:S.ovs,a:S.auds,m:S.markers});
const restore=j=>{const o=JSON.parse(j);S.clips=o.c;S.texts=o.t;S.ovs=o.o||[];S.auds=o.a||[];S.markers=o.m||[]};
let pendL='';
const H=(sn,l)=>{hist.push({s:sn,l:l||'Bearbeitung',at:Date.now()});if(hist.length>200)hist.shift();fut=[]};
const commit=(l)=>H(snap(),l);
const eS=(l)=>{if(!pend){pend=snap();pendL=l||'Einstellung geändert'}};
const eE=()=>{if(pend&&pend!==snap())H(pend,pendL);pend=null;ui()};
const stamp=()=>{const n=new Date(),p=v=>String(v).padStart(2,'0');return n.getFullYear()+'-'+p(n.getMonth()+1)+'-'+p(n.getDate())+'-'+p(n.getHours())+p(n.getMinutes())+p(n.getSeconds())};
const setRadio=(name,v)=>$$('input[name='+name+']').forEach(i=>i.checked=i.value===String(v));
function rnd(seed){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}

/* ---------- audio ---------- */
let bus=null,comp=null,post=null,analyser=null,lan=null;
function audio(){if(ac)return ac;try{ac=new AudioContext();bus=ac.createGain();post=ac.createGain();comp=ac.createDynamicsCompressor();comp.threshold.value=-22;comp.knee.value=10;comp.ratio.value=4;comp.attack.value=.004;comp.release.value=.2;
  monitor=ac.createGain();dest=ac.createMediaStreamDestination();analyser=ac.createAnalyser();analyser.fftSize=1024;routeComp();post.connect(monitor);monitor.gain.value=S.muted?0:SET.vol/100;monitor.connect(ac.destination);post.connect(dest);post.connect(analyser);
  const k1=ac.createBiquadFilter();k1.type='highshelf';k1.frequency.value=1681.97;k1.gain.value=4;const k2=ac.createBiquadFilter();k2.type='highpass';k2.frequency.value=38.13;k2.Q.value=.5;lan=ac.createAnalyser();lan.fftSize=2048;post.connect(k1);k1.connect(k2);k2.connect(lan);nrInit()}catch(e){ac=null}return ac}
function monGain(){if(monitor)monitor.gain.value=S.muted?0:SET.vol/100}
function routeComp(){if(!ac)return;try{bus.disconnect()}catch(e){}try{comp.disconnect()}catch(e){}if(OUT.loud){bus.connect(comp);comp.connect(post);post.gain.value=1.35}else{bus.connect(post);post.gain.value=1}}
let nrState=0;const nrHooked=[],dlNodes=[];const NR_LAT=1024;
const nrPost=m=>nrHooked.forEach(o=>{if(o.nr)try{o.nr.port.postMessage(m)}catch(e){}});
function setLatency(){const d=nrState===2?NR_LAT/ac.sampleRate:0;dlNodes.forEach(n=>{try{n.delayTime.value=d}catch(e){}})}
function nrInit(){if(nrState)return;if(!ac||!ac.audioWorklet){nrState=3;nrUi();return}nrState=1;ac.audioWorklet.addModule('denoise-worklet.js').then(()=>{nrState=2;nrHooked.forEach(upgradeNr);setLatency();nrUi()}).catch(()=>{nrState=3;nrUi()})}
function nrUi(){const off=nrState===3;['#cNr','#aNr'].forEach(id=>{const el=document.querySelector(id);if(el){el.disabled=off;const f=el.closest('.field');if(f)f.title=off?'Rauschunterdrückung braucht einen Webserver (siehe LIESMICH). Beim direkten Öffnen der Datei ist sie nicht verfügbar.':''}});$$('.nr-off').forEach(x=>x.hidden=!off)}
function upgradeNr(o){if(nrState!==2||o.nr||!o.nin)return;try{const w=new AudioWorkletNode(ac,'endercut-denoise',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2]});o.nin.disconnect();o.nin.connect(w);w.connect(o.hp);o.nr=w;if(o.nrVal!=null)w.parameters.get('amount').value=o.nrVal}catch(e){}}
function hook(o,eq){if(!audio())return;try{const n=ac.createMediaElementSource(o.el);o.g=ac.createGain();let head=n;
  if(eq){o.lo=ac.createBiquadFilter();o.lo.type='lowshelf';o.lo.frequency.value=180;o.hi=ac.createBiquadFilter();o.hi.type='highshelf';o.hi.frequency.value=4500;o.pr=ac.createBiquadFilter();o.pr.type='peaking';o.pr.frequency.value=2800;o.pr.Q.value=.9;o.pr.gain.value=0;o.hp=ac.createBiquadFilter();o.hp.type='highpass';o.hp.frequency.value=20;
    o.nin=ac.createGain();n.connect(o.nin);o.nin.connect(o.hp);nrHooked.push(o);upgradeNr(o);o.hp.connect(o.lo);o.lo.connect(o.hi);o.hi.connect(o.pr);head=o.pr}
  if(!eq){const dl=ac.createDelay(.1);head.connect(dl);head=dl;dlNodes.push(dl);setLatency()}
  head.connect(o.g);o.g.connect(bus)}catch(e){}}
function applyEq(s,c){if(!s||!s.lo)return;s.nrVal=c.nr||0;if(s.nr)s.nr.parameters.get('amount').value=s.nrVal;s.lo.gain.value=c.bass||0;s.hi.gain.value=c.treb||0;s.pr.gain.value=c.voice?5:0;s.hp.frequency.value=c.voice?90:20}
function unhook(o){if(!o)return;try{o.g&&o.g.disconnect()}catch(e){}try{o.nr&&o.nr.disconnect()}catch(e){}const i=nrHooked.indexOf(o);if(i>=0)nrHooked.splice(i,1)}
function setGain(o,v){if(o&&o.g)o.g.gain.setTargetAtTime(v,ac.currentTime,.02)}

/* ---------- import ---------- */
const newClip=(s,i,o)=>({id:uid(),src:s,in:i,out:o,speed:1,vol:1,mute:false,fin:0,fout:0,filter:'none',fx:'none',zoom:1,px:0,py:0,flip:false,br:1,ct:1,sa:1,tr:null});
async function addFiles(list,opt){
  const place=opt&&opt.place!=null?opt.place:!!SET.autoPlace;
  const files=[...list].filter(f=>/^(video|image)\//.test(f.type)||/\.(mp4|m4v|mov|webm|mkv|ogv|png|jpe?g|webp|gif|bmp)$/i.test(f.name));
  const audios=[...list].filter(f=>/^audio\//.test(f.type)||/\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(f.name));
  if(!place){for(const f of audios){const s=await loadAudio(f,f.name);if(s)storeMedia(s.id,f,s)}}
  else if(audios.length&&!files.length){if(!S.music&&audios.length===1){addMusic(audios[0]);return}for(const f of audios)await addAudioClip(f,opt&&opt.at);return}
  if(!files.length&&audios.length&&!place){renderMedia();openTab('media');toast(audios.length===1?'Audio liegt jetzt in den Medien. Zieh es in die Timeline.':audios.length+' Audiodateien liegen in den Medien.');return}
  if(!files.length){toast('Das ist keine Video-, Bild- oder Musikdatei.');return}
  const wasEmpty=!S.clips.length;
  let at=-1;if(SET.insert==='line'&&S.clips.length){const L=locate(S.t);at=L?L.i+1:-1}
  const added=[];for(const f of files){const im=/^image\//.test(f.type)||/\.(png|jpe?g|webp|gif|bmp)$/i.test(f.name),s=im?await loadImage(f,f.name):await loadSource(f,f.name);if(!s)continue;storeMedia(s.id,f,s);added.push(s);if(!place)continue;commit(im?'Bild importiert':'Video importiert');const c=im?Object.assign(newClip(s.id,0,+SET.imgDur||4),{still:true}):newClip(s.id,0,s.dur);if(opt&&opt.at!=null){const b=boundaryAt(opt.at);insertMain(b,c);shiftItems(b,len(c));opt.at=b+len(c)}else if(at>=0){S.clips.splice(at,0,c);at++}else S.clips.push(c)}
  if(!place&&added.length){renderMedia();openTab('media');dirty();toast(added.length===1?'„'+added[0].name+'“ liegt jetzt in den Medien. Zieh es nach unten in die Timeline.':added.length+' Dateien liegen jetzt in den Medien. Zieh sie nach unten in die Timeline.');if(!S.clips.length)showAt(0);return}
  if(S.clips.length&&(wasEmpty||SET.fitImport))fitZoom();if(wasEmpty)S.t=0;
  sizeCanvas();renderMedia();ui();showAt(S.t);
}
async function fixDur(el){if(!isFinite(el.duration)){await new Promise(r=>{const tm=setTimeout(r,4000);el.ondurationchange=()=>{if(isFinite(el.duration)){clearTimeout(tm);el.ondurationchange=null;r()}};el.currentTime=1e9});el.currentTime=0;await once(el,'seeked',1500)}}
async function loadByType(f,name,meta){const t=meta&&meta.type,s=await(t==='image'?loadImage(f,name,meta):t==='audio'?loadAudio(f,name,meta):loadSource(f,name,meta));if(s&&meta){if(meta.label)s.label=meta.label;if(meta.note)s.note=meta.note}return s}
async function loadImage(f,name,meta){
  const url=URL.createObjectURL(f),img=new Image();img.decoding='async';img.src=url;
  const ok=await new Promise(r=>{img.onload=()=>r(true);img.onerror=()=>r(false)});if(!ok||!img.naturalWidth){URL.revokeObjectURL(url);toast(name+': Dieses Bild kann nicht geladen werden.');return null}
  const s={id:meta?meta.id:uid(),type:'image',name,url,el:img,dur:3600,w:img.naturalWidth,h:img.naturalHeight,color:meta?meta.color:COLORS[S.sources.length%COLORS.length],thumbs:[],thumbStep:3600,peaks:null,peakRate:50,stored:!!(meta&&meta.stored)};
  const c=document.createElement('canvas');c.height=60;c.width=Math.max(1,Math.round(60*s.w/s.h));c.getContext('2d').drawImage(img,0,0,c.width,c.height);s.thumbs=[c];
  const i=S.sources.findIndex(o=>o.id===s.id);if(i>=0)S.sources[i]=s;else S.sources.push(s);return s}
async function loadSource(f,name,meta){
  const url=URL.createObjectURL(f),el=document.createElement('video');
  el.preload='auto';el.playsInline=true;el.src=url;$('#vids').appendChild(el);
  const ok=await new Promise(r=>{el.onloadedmetadata=()=>r(true);el.onerror=()=>r(false)});
  if(!ok||!el.videoWidth){el.remove();URL.revokeObjectURL(url);toast(name+': Dieses Format kann der Browser nicht abspielen. Wandle es in MP4 um.');return null}
  await fixDur(el);
  const s={id:meta?meta.id:uid(),name,url,el,dur:el.duration||0,w:el.videoWidth,h:el.videoHeight,color:meta?meta.color:COLORS[S.sources.length%COLORS.length],thumbs:[],thumbStep:1,peaks:null,peakRate:50,stored:!!(meta&&meta.stored),file:f};
  hook(s,true);const i=S.sources.findIndex(o=>o.id===s.id);if(i>=0)S.sources[i]=s;else S.sources.push(s);
  makeThumbs(s);makePeaks(s,f);return s;
}
async function makeThumbs(s){
  const v=document.createElement('video');v.muted=true;v.preload='auto';v.src=s.url;
  await once(v,'loadeddata',5000);
  const n=Math.min(90,Math.max(6,Math.ceil(s.dur/2)));s.thumbStep=s.dur/n;
  const th=60,tw=Math.round(th*(s.w/s.h||16/9));
  for(let i=0;i<n;i++){
    v.currentTime=Math.min(s.dur-.05,(i+.5)*s.thumbStep);await once(v,'seeked',2000);
    const c=document.createElement('canvas');c.width=tw;c.height=th;c.getContext('2d').drawImage(v,0,0,tw,th);s.thumbs[i]=c;
    if(i%5===4)drawTL();if(i===Math.floor(n/3)&&S.tab==='media')renderMedia();
  }
  v.removeAttribute('src');v.load();drawTL();
}
async function makePeaks(o,f){
  if(!ac||f.size>500e6)return;
  try{
    const buf=await ac.decodeAudioData(await f.arrayBuffer());o.peakRate=50;
    const d=buf.getChannelData(0),step=Math.max(1,Math.floor(buf.sampleRate/o.peakRate)),p=new Float32Array(Math.ceil(d.length/step));
    let mx=0.0001;
    for(let i=0;i<p.length;i++){let m=0;const e=Math.min(d.length,(i+1)*step);for(let j=i*step;j<e;j+=3){const a=Math.abs(d[j]);if(a>m)m=a}p[i]=m;if(m>mx)mx=m}
    for(let i=0;i<p.length;i++)p[i]=Math.min(1,p[i]/mx);
    o.peaks=p;o.peakMax=mx;drawTL();
  }catch(e){}
}
async function loadAudio(f,name,meta){audio();const url=URL.createObjectURL(f),el=document.createElement('audio');el.preload='metadata';el.src=url;
  const ok=await new Promise(r=>{el.onloadedmetadata=()=>r(true);el.onerror=()=>r(false)});if(!ok){URL.revokeObjectURL(url);toast(name+': Diese Audiodatei kann der Browser nicht abspielen. Nimm MP3 oder WAV.');return null}await fixDur(el);
  const s={id:meta?meta.id:uid(),type:'audio',name,url,el,dur:el.duration||0,w:0,h:0,color:meta?meta.color:'#1e5a8a',thumbs:[],thumbStep:3600,peaks:null,peakRate:50,stored:!!(meta&&meta.stored),file:f};
  const i=S.sources.findIndex(o=>o.id===s.id);if(i>=0)S.sources[i]=s;else S.sources.push(s);makePeaks(s,f);return s}
async function addAudioClip(f,at){const s=await loadAudio(f,f.name);if(!s)return;storeMedia(s.id,f,s);placeAudio(s.id,at);toast('„'+f.name+'“ liegt jetzt auf einer Audiospur.')}
function placeAudio(id,at){const s=src(id);if(!s)return;if(S.playing)stop();const st=Math.max(0,at??S.t),d=s.dur;
  let lane=0;for(;lane<MAXL;lane++){if(!S.auds.some(a=>(a.lane||0)===lane&&a.start<st+d&&a.start+olen(a)>st))break}if(lane>=MAXL)lane=0;
  commit('Audio eingefügt');const a={id:uid(),src:id,lane,start:st,in:0,out:d,vol:1,fin:0,fout:0,mute:false,nr:0,voice:false};S.auds.push(a);selAud(a.id);ui();drawTL()}
async function addMusic(f){const m=await loadMusic(f,f.name);if(m){storeMedia('music',f,m);renderMedia();ui();toast('Musik läuft ab 0:00 unter deinem Video.')}}
async function loadMusic(f,name,meta){
  audio();const url=URL.createObjectURL(f),el=document.createElement('audio');el.preload='auto';el.src=url;$('#vids').appendChild(el);
  const ok=await new Promise(r=>{el.onloadedmetadata=()=>r(true);el.onerror=()=>r(false)});
  if(!ok){el.remove();toast(name+': Diese Musikdatei kann der Browser nicht abspielen. Nimm MP3 oder WAV.');return null}
  await fixDur(el);
  if(S.music){S.music.el.pause();setGain(S.music,0);S.music.el.remove()}
  const m={name,url,el,dur:el.duration||0,vol:meta?meta.vol:+$('#mVol').value/100,fade:meta?meta.fade:$('#mFade').checked,peaks:null,peakRate:50,stored:!!(meta&&meta.stored)};
  hook(m);S.music=m;setGain(m,0);makePeaks(m,f);
  $('#mVol').value=Math.round(m.vol*100);$('#mVolV').textContent=Math.round(m.vol*100)+' %';$('#mFade').checked=m.fade;
  return m;
}

/* ---------- color grading (WebGL 2) ---------- */
const VS=`#version 300 es
in vec2 p;out vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler3D;
uniform sampler2D t;uniform sampler3D lut;uniform sampler2D crv;uniform float lutOn,lutMix,lutN,crvOn;
uniform float hslOn,hslShow,hHue,hWidth,hSoft,hSatMin,hdHue,hdSat,hdLum;
uniform float expo,con,sat,temp,tint,hi,sh;uniform vec3 lift,gam,gain;
uniform float keyOn,keySim,keySoft;uniform vec3 keyCol;
in vec2 v;out vec4 o;
const vec3 W=vec3(.2126,.7152,.0722);
vec3 rgb2hsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);float e=1.0e-10;return vec3(abs(q.z+(q.w-q.y)/(6.*d+e)),d/(q.x+e),q.x);}
vec3 hsv2rgb(vec3 c){vec4 K=vec4(1.,2./3.,1./3.,3.);vec3 p=abs(fract(c.xxx+K.xyz)*6.-K.www);return c.z*mix(K.xxx,clamp(p-K.xxx,0.,1.),c.y);}
vec2 cbcr(vec3 c){float y=dot(c,vec3(.299,.587,.114));return vec2((c.b-y)*.565,(c.r-y)*.713);}
void main(){vec3 c=texture(t,v).rgb;float a=1.;
 if(keyOn>.5){float d=distance(cbcr(c),cbcr(keyCol));a=smoothstep(keySim,keySim+keySoft+.001,d);
  float sp=clamp(1.-d/(keySim+keySoft+.1),0.,1.);c=mix(c,vec3(dot(c,W)),sp*.9);}
 c*=exp2(expo);
 c*=vec3(1.+temp*.14,1.-tint*.1,1.-temp*.14);
 c=c*gain+lift*(1.-c);
 c=pow(max(c,vec3(0.)),1./max(gam,vec3(.05)));
 float L=dot(c,W);
 c+=sh*.3*(1.-smoothstep(0.,.55,L))+hi*.3*smoothstep(.45,1.,L);
 c=(c-.45)*con+.45;
 L=dot(c,W);c=mix(vec3(L),c,sat);
 c=clamp(c,0.,1.);
 if(hslOn>.5){vec3 h=rgb2hsv(c);float dh=abs(h.x-hHue);dh=min(dh,1.-dh);float w=1.-smoothstep(hWidth,hWidth+hSoft+.001,dh);w*=smoothstep(hSatMin,hSatMin+.08,h.y);
  if(hslShow>.5){o=vec4(vec3(w),1.);return;}
  c=mix(c,hsv2rgb(vec3(fract(h.x+hdHue+1.),clamp(h.y*hdSat,0.,1.),clamp(h.z*hdLum,0.,1.))),w);}
 if(lutOn>.5){vec3 s=texture(lut,c*((lutN-1.)/lutN)+.5/lutN).rgb;c=mix(c,s,lutMix);}
 if(crvOn>.5){vec3 q=c*(255./256.)+.5/256.;c=vec3(texture(crv,vec2(q.r,.5)).r,texture(crv,vec2(q.g,.5)).g,texture(crv,vec2(q.b,.5)).b);}
 o=vec4(c*a,a);}`;
function makeGrader(){
  const c=document.createElement('canvas');let gl=null;try{gl=c.getContext('webgl2',{premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false,alpha:true})}catch(e){}
  if(!gl)return null;
  const sh=(type,src)=>{const x=gl.createShader(type);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
  let pr;try{pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null}catch(e){console.warn(e);return null}
  gl.useProgram(pr);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
  const tp=(T,list)=>list.forEach(([k,v])=>gl.texParameteri(T,k,v));
  const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);tp(gl.TEXTURE_2D,[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]]);
  const U={};['crv','crvOn','hslOn','hslShow','hHue','hWidth','hSoft','hSatMin','hdHue','hdSat','hdLum','t','lut','lutOn','lutMix','lutN','expo','con','sat','temp','tint','hi','sh','lift','gam','gain','keyOn','keySim','keySoft','keyCol'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));
  gl.uniform1i(U.t,0);gl.uniform1i(U.lut,1);gl.uniform1i(U.crv,2);
  const ctex=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,ctex);tp(gl.TEXTURE_2D,[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));gl.activeTexture(gl.TEXTURE0);let ckey='';
  const lut3=(N,data)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_3D,t);tp(gl.TEXTURE_3D,[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_R,gl.CLAMP_TO_EDGE]]);
    gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,N,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.activeTexture(gl.TEXTURE0);return t};
  const dummy=lut3(1,new Uint8Array(4)),luts=new Map();
  function lutTex(id){if(luts.has(id))return luts.get(id);const L=S.luts[id];if(!L)return null;const N=L.size,n=N*N*N,d=new Uint8Array(n*4);
    for(let i=0;i<n;i++){d[i*4]=clamp(L.data[i*3]*255,0,255);d[i*4+1]=clamp(L.data[i*3+1]*255,0,255);d[i*4+2]=clamp(L.data[i*3+2]*255,0,255);d[i*4+3]=255}
    const o={t:lut3(N,d),N};luts.set(id,o);return o}
  return{render(el,P){
    const vw=el.videoWidth,vh=el.videoHeight;if(!vw||el.readyState<2)return null;
    const k=Math.min(1,3840/Math.max(vw,vh)),w=Math.round(vw*k),h=Math.round(vh*k);if(c.width!==w||c.height!==h){c.width=w;c.height=h}
    gl.viewport(0,0,w,h);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
    try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,el)}catch(e){return null}
    const f=(n,v)=>gl.uniform1f(U[n],v),f3=(n,v)=>gl.uniform3fv(U[n],v);
    f('expo',P.expo||0);f('con',P.con??1);f('sat',P.sat??1);f('temp',P.temp||0);f('tint',P.tint||0);f('hi',P.hi||0);f('sh',P.sh||0);
    f3('lift',P.lift||[0,0,0]);f3('gam',P.gam||[1,1,1]);f3('gain',P.gain||[1,1,1]);
    const lt=P.lut?lutTex(P.lut):null;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_3D,lt?lt.t:dummy);gl.activeTexture(gl.TEXTURE0);
    f('lutOn',lt?1:0);f('lutN',lt?lt.N:2);f('lutMix',P.lutMix??1);
    f('crvOn',P.crv?1:0);if(P.crv){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,ctex);if(P.crvKey!==ckey){ckey=P.crvKey;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,1,0,gl.RGBA,gl.UNSIGNED_BYTE,P.crv)}gl.activeTexture(gl.TEXTURE0)}
    const hs=P.hsl;f('hslOn',hs?1:0);if(hs){f('hslShow',hs.show&&!exporting?1:0);f('hHue',(hs.hue||0)/360);f('hWidth',(hs.width??20)/360);f('hSoft',(hs.soft??12)/360);f('hSatMin',hs.satMin??.15);f('hdHue',(hs.dHue||0)/360);f('hdSat',hs.dSat??1);f('hdLum',hs.dLum??1)}
    f('keyOn',P.key?1:0);if(P.key){f3('keyCol',P.key.col);f('keySim',P.key.sim);f('keySoft',P.key.soft)}
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return c}};
}
const gradeMain=makeGrader(),gradeOv=makeGrader();
function needGrade(c){const k=c.cc;if(!k)return false;if(k.hsl&&k.hsl.on)return true;if(curvesActive(k.curves))return true;if(k.lut&&S.luts[k.lut])return true;for(const n of['exp','temp','tint','hi','sh'])if(k[n])return true;if((k.con??1)!==1||(k.sat??1)!==1)return true;
  for(const w of['lift','gam','gain']){const q=k[w];if(q&&(q.x||q.y||q.m))return true}return false}
function wv(q,s){q=q||{};const a=Math.atan2(q.y||0,q.x||0),m=Math.min(1,Math.hypot(q.x||0,q.y||0));return[0,-2.0944,2.0944].map(o=>Math.cos(a+o)*m*s)}
function gradeP(c){const k=c.cc||{},L=k.lift||{},G=k.gam||{},N=k.gain||{};
  return{expo:k.exp||0,con:k.con??1,sat:k.sat??1,temp:k.temp||0,tint:k.tint||0,hi:k.hi||0,sh:k.sh||0,
    crv:curvesActive(k.curves)?curveLUT(k.curves):null,crvKey:JSON.stringify(k.curves||0),hsl:k.hsl&&k.hsl.on?k.hsl:null,
    lift:wv(L,.15).map(v=>v+(L.m||0)*.15),gam:wv(G,.45).map(v=>Math.max(.1,1+v+(G.m||0)*.5)),gain:wv(N,.4).map(v=>Math.max(0,1+v+(N.m||0)*.5)),lut:k.lut&&S.luts[k.lut]?k.lut:'',lutMix:k.lutMix??1}}
const DEFC=[[0,0],[1,1]];
function curvesActive(cv){if(!cv)return false;return['m','r','g','b'].some(k=>{const p=cv[k];return p&&(p.length!==2||p[0][0]!==0||p[0][1]!==0||p[1][0]!==1||p[1][1]!==1)})}
function mono(pts){const n=pts.length,xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);if(n<2)return x=>x;const d=[],m=[];for(let i=0;i<n-1;i++)d.push((ys[i+1]-ys[i])/((xs[i+1]-xs[i])||1e-6));
  m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:(d[i-1]+d[i])/2;
  for(let i=0;i<n-1;i++){if(d[i]===0){m[i]=m[i+1]=0;continue}const a=m[i]/d[i],b=m[i+1]/d[i],q=a*a+b*b;if(q>9){const t=3/Math.sqrt(q);m[i]=t*a*d[i];m[i+1]=t*b*d[i]}}
  return x=>{if(x<=xs[0])return ys[0];if(x>=xs[n-1])return ys[n-1];let i=0;while(x>xs[i+1])i++;const h=xs[i+1]-xs[i],t=(x-xs[i])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*ys[i]+(t3-2*t2+t)*h*m[i]+(-2*t3+3*t2)*ys[i+1]+(t3-t2)*h*m[i+1]}}
const cLutCache=new Map();
function curveLUT(cv){const key=JSON.stringify(cv);if(cLutCache.has(key))return cLutCache.get(key);const fm=mono(cv.m||DEFC),fr=mono(cv.r||DEFC),fg=mono(cv.g||DEFC),fb=mono(cv.b||DEFC),d=new Uint8Array(1024);
  for(let i=0;i<256;i++){const x=i/255;d[i*4]=clamp(fr(clamp(fm(x),0,1)),0,1)*255;d[i*4+1]=clamp(fg(clamp(fm(x),0,1)),0,1)*255;d[i*4+2]=clamp(fb(clamp(fm(x),0,1)),0,1)*255;d[i*4+3]=255}
  if(cLutCache.size>40)cLutCache.clear();cLutCache.set(key,d);return d}
function parseCube(t){let N=0;const d=[];for(const line of t.split(/\r?\n/)){const s=line.trim();if(!s||s[0]==='#')continue;if(/^LUT_3D_SIZE/i.test(s)){N=parseInt(s.split(/\s+/)[1]);continue}if(/^[A-Za-z_]/.test(s))continue;
  const v=s.split(/\s+/).map(Number);if(v.length>=3&&v.slice(0,3).every(isFinite))d.push(v[0],v[1],v[2])}
  if(!N||N>65||d.length<N*N*N*3)throw new Error('Das ist kein gültiger 3D-LUT (.cube).');return{size:N,data:new Float32Array(d.slice(0,N*N*N*3))}}

/* ---------- keyframes ---------- */
const EASE=[['ease','Weich'],['linear','Linear'],['in','Beschleunigen'],['out','Abbremsen'],['hold','Halten']];
function kv(o,k,st,def){const tr=o.kf&&o.kf[k];if(!tr||!tr.length)return o[k]??def;if(st<=tr[0].t)return tr[0].v;const L=tr[tr.length-1];if(st>=L.t)return L.v;
  for(let i=0;i<tr.length-1;i++){const a=tr[i],b=tr[i+1];if(st>=a.t&&st<=b.t){if(a.e==='hold')return a.v;let p=(st-a.t)/((b.t-a.t)||1);
    if(a.e==='ease'||!a.e)p=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;else if(a.e==='in')p=p*p*p;else if(a.e==='out')p=1-Math.pow(1-p,3);return a.v+(b.v-a.v)*p}}return L.v}
function setKv(o,k,st,v){const tr=o.kf&&o.kf[k];if(tr&&tr.length){const ex=tr.find(q=>Math.abs(q.t-st)<.02);if(ex)ex.v=v;else{tr.push({t:st,v,e:'ease'});tr.sort((a,b)=>a.t-b.t)}}else o[k]=v}
function togKey(o,k,st,def){o.kf=o.kf||{};const tr=o.kf[k]=o.kf[k]||[];const i=tr.findIndex(q=>Math.abs(q.t-st)<.02);
  if(i>=0){o[k]=tr[i].v;tr.splice(i,1);if(!tr.length)delete o.kf[k]}else{tr.push({t:st,v:kv(o,k,st,def),e:'ease'});tr.sort((a,b)=>a.t-b.t)}}
const allKeys=o=>{const t=new Set();if(o&&o.kf)Object.values(o.kf).forEach(tr=>tr.forEach(q=>t.add(+q.t.toFixed(3))));return[...t].sort((a,b)=>a-b)};
const clipSrcT=(c,lt)=>c.in+lt*sp(c);

/* ---------- overlays ---------- */
const olen=o=>o.out-o.in;
const ovEls=new Map();
const BLEND={normal:'source-over',multiply:'multiply',screen:'screen',overlay:'overlay',lighten:'lighten',darken:'darken'};
const ovAt=(o,t)=>t>=o.start&&t<o.start+olen(o);
function ovObj(o){let x=ovEls.get(o.id);const s=src(o.src);if(!s||!s.url)return null;
  if(!x||x.url!==s.url){if(x){x.el.pause();x.el.remove()}if(s.type==='image'){const el=new Image();el.src=s.url;x={el,url:s.url}}else{const el=document.createElement('video');el.preload='auto';el.playsInline=true;el.src=s.url;$('#vids').appendChild(el);x={el,url:s.url};hook(x)}ovEls.set(o.id,x)}
  return x}
function syncOvs(t,playing){const ids=new Set();
  for(const o of S.ovs){ids.add(o.id);let x=ovEls.get(o.id);if(!ovAt(o,t)||!playing){if(x&&!x.el.paused)x.el.pause();continue}
    x=ovObj(o);if(!x)continue;const want=o.in+(t-o.start);if(Math.abs(x.el.currentTime-want)>.15)x.el.currentTime=want;setGain(x,o.mute?0:o.vol??1);if(x.el.paused)x.el.play().catch(()=>{})}
  ovEls.forEach((x,id)=>{if(!ids.has(id)&&!x.el.paused)x.el.pause()});syncAuds(t,playing)}
const audEls=new Map();
const afade=(a,lt)=>{let k=1;if(a.fin)k=Math.min(k,clamp(lt/a.fin,0,1));if(a.fout)k=Math.min(k,clamp((olen(a)-lt)/a.fout,0,1));return k};
function audObj(a){let x=audEls.get(a.id);const s=src(a.src);if(!s||!s.url)return null;
  if(!x||x.url!==s.url){if(x){x.el.pause();x.el.remove()}const el=document.createElement('audio');el.preload='auto';el.src=s.url;$('#vids').appendChild(el);x={el,url:s.url};hook(x,true);audEls.set(a.id,x)}
  return x}
function syncAuds(t,playing){const ids=new Set();
  for(const a of S.auds){ids.add(a.id);let x=audEls.get(a.id);const on=t>=a.start&&t<a.start+olen(a);if(!on||!playing){if(x&&!x.el.paused)x.el.pause();continue}
    x=audObj(a);if(!x)continue;const lt=t-a.start,want=a.in+lt;if(Math.abs(x.el.currentTime-want)>.15)x.el.currentTime=want;
    applyEq(x,a);setGain(x,a.mute?0:Math.max(0,kv(a,'vol',want,a.vol??1))*afade(a,lt));if(x.el.paused)x.el.play().catch(()=>{})}
  audEls.forEach((x,id)=>{if(!ids.has(id)){if(!x.el.paused)x.el.pause();if(!S.auds.some(a=>a.id===id)){unhook(x);x.el.remove();audEls.delete(id)}}})}
function drawOvs(tl,W,H){
  for(const o of [...S.ovs].sort((p,q)=>(p.lane||0)-(q.lane||0))){if(!ovAt(o,tl))continue;const x=ovObj(o);if(!x||x.el.readyState<2||!x.el.videoWidth)continue;
    const os=o.in+(tl-o.start),sc=kv(o,'scale',os,.36),rot=kv(o,'rot',os,0),opa=kv(o,'opacity',os,1);
    const el=x.el,w=W*sc,h=w*el.videoHeight/el.videoWidth,cx=kv(o,'x',os,.76)*W,cy=kv(o,'y',os,.74)*H,x0=cx-w/2,y0=cy-h/2,rad=Math.min(w,h)*.08;
    let img=el;if(o.key&&o.key.on&&gradeOv){const r=gradeOv.render(el,{key:o.key});if(r)img=r}
    if(o.bg){const cut=segCut('o'+o.id,el,img,{edge:o.bgEdge??3,smooth:o.bgSmooth??.5});if(cut)img=cut}
    g.save();g.globalAlpha=clamp(opa,0,1);g.globalCompositeOperation=BLEND[o.blend]||'source-over';if(rot){g.translate(cx,cy);g.rotate(rot*Math.PI/180);g.translate(-cx,-cy)}if(o.round){g.beginPath();g.roundRect(x0,y0,w,h,rad);g.clip()}g.drawImage(img,x0,y0,w,h);g.restore();
    if(o.border){g.save();if(rot){g.translate(cx,cy);g.rotate(rot*Math.PI/180);g.translate(-cx,-cy)}g.strokeStyle=ACC2;g.lineWidth=Math.max(3,W*.004);g.beginPath();if(o.round)g.roundRect(x0,y0,w,h,rad);else g.rect(x0,y0,w,h);g.stroke();g.restore()}
    rects.push({id:o.id,type:'o',x0,y0,x1:x0+w,y1:y0+h});
    if(o.id===S.osel&&!exporting&&!hideSel&&!S.playing){g.save();g.strokeStyle=ACC2;g.lineWidth=Math.max(2,W*.002);g.setLineDash([W*.008,W*.006]);g.strokeRect(x0,y0,w,h);g.setLineDash([]);g.fillStyle=ACC2;const hs=Math.max(12,W*.014);g.fillRect(x0+w-hs/2,y0+h-hs/2,hs,hs);g.restore()}}
}

/* ---------- rendering ---------- */
function resOf(){if(+OUT.res)return +OUT.res;const s=(S.clips[0]&&src(S.clips[0].src))||S.sources.find(x=>!x.type||x.type==='video')||S.sources.find(x=>x.type!=='audio');return s&&s.w?clamp(Math.round(Math.min(s.w,s.h)/2)*2,360,2160):1080}
function brOf(){const[w,h]=outSize(true);const b=(+OUT.br||24)*Math.max(.6,(w*h)/(1920*1080))*(OUT.fps>=50?1.5:1);return Math.round(clamp(b,4,120)*1e6)}
function outSize(full){
  const s=(S.clips[0]&&src(S.clips[0].src))||S.sources.find(x=>x.type!=='audio');
  let r=ASPECTS[OUT.aspect];if(!r)r=s&&s.w?s.w/s.h:16/9;
  const R=resOf();let w,h;if(r>=1){h=R;w=R*r}else{w=R;h=R/r}
  const k=Math.min(1,3840/Math.max(w,h))*(full||exporting?1:clamp(+SET.pq||1,.25,1));return[Math.round(w*k/2)*2,Math.round(h*k/2)*2];
}
function sizeCanvas(full){const[w,h]=outSize(full);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;frz.key=null}showAt(S.t)}
function fade(c,local){const L=len(c);let a=1;if(c.fin>0)a=Math.min(a,local/c.fin);if(c.fout>0)a=Math.min(a,(L-local)/c.fout);return clamp(a,0,1)}
const filterStr=c=>{const F=FILTERS.find(x=>x.id===c.filter);let s=F?F.f:'';if(c.br&&c.br!==1)s+=' brightness('+c.br+')';if(c.ct&&c.ct!==1)s+=' contrast('+c.ct+')';if(c.sa!=null&&c.sa!==1)s+=' saturate('+c.sa+')';return s.trim()||'none'};
const keyOf=c=>c?[c.id,c.src,c.in.toFixed(3),c.out.toFixed(3),c.filter,c.fx,c.zoom,c.px,c.py,c.rot,c.op,JSON.stringify(c.kf||0),JSON.stringify(c.cc||0),c.flip,c.br,c.ct,c.sa,OUT.aspect,OUT.res,OUT.bg,OUT.fit,cv.width].join('|'):'';
function cover(ctx,el,W,H){const vw=el.videoWidth,vh=el.videoHeight,k=Math.max(W/vw,H/vh);ctx.drawImage(el,(W-vw*k)/2,(H-vh*k)/2,vw*k,vh*k)}
function draw(el,tl=S.t){g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  const W=cv.width,H=cv.height;
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';
  rects=[];
  if(!el||!el.videoWidth){g.clearRect(0,0,W,H);return}
  const L=locate(tl),c=L?L.c:{},local=L?L.local:0,p=L?local/Math.max(.001,len(c)):0,fx=c.fx,graded=!(S.bypass&&!exporting);
  let img=el;if(graded&&gradeMain&&L&&needGrade(c)){const r=gradeMain.render(el,gradeP(c));if(r)img=r}
  if(OUT.bg==='blur'){bgg.filter='blur(2px)';cover(bgg,el,96,54);bgg.filter='none';g.imageSmoothingEnabled=true;g.drawImage(bgc,-W*.05,-H*.05,W*1.1,H*1.1);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,0,W,H)}
  else{g.fillStyle=OUT.bg==='ender'?'#1d0e30':'#000';g.fillRect(0,0,W,H)}
  const st0=L?clipSrcT(c,local):0,mz=L?kv(c,'zoom',st0,1):1,mx=L?kv(c,'px',st0,0):0,my=L?kv(c,'py',st0,0):0,mr=L?kv(c,'rot',st0,0):0,mo=L?kv(c,'op',st0,1):1;
  const vw=el.videoWidth,vh=el.videoHeight,k=(OUT.fit==='fill'?Math.max(W/vw,H/vh):Math.min(W/vw,H/vh))*mz;
  let sc=1,ox=0,oy=0;
  if(fx==='zoomin')sc=1+.18*p;else if(fx==='zoomout')sc=1.18-.18*p;
  else if(fx==='shake'){sc=1.05;ox=(Math.sin(tl*53)+.5*Math.sin(tl*31))*W*.01;oy=Math.cos(tl*47)*H*.012}
  else if(fx==='pulse')sc=1+.07*Math.pow(Math.max(0,Math.sin(tl*Math.PI*2)),6);
  const dw=vw*k*sc,dh=vh*k*sc;
  let cut=null;if(L&&c.bg&&c.bg!=='none'){cut=segCut('c'+c.id,el,img,{edge:c.bgEdge??3,smooth:c.bgSmooth??.5})}
  g.save();g.globalAlpha=clamp(mo,0,1);g.translate(W/2+mx*W/2+ox,H/2+my*H/2+oy);if(mr)g.rotate(mr*Math.PI/180);if(c.flip)g.scale(-1,1);const fs0=filterStr(c);
  if(cut){if(c.bg==='blur'){g.filter=(fs0&&fs0!=='none'?fs0+' ':'')+'blur('+Math.max(4,Math.round(W/90))+'px)';g.drawImage(img,-dw/2,-dh/2,dw,dh)}g.filter=fs0;g.drawImage(cut,-dw/2,-dh/2,dw,dh)}else{g.filter=fs0;g.drawImage(img,-dw/2,-dh/2,dw,dh)}g.restore();g.filter='none';
  if(L){const cx=W/2+mx*W/2,cy=H/2+my*H/2,bw=vw*k,bh=vh*k;rects.push({id:c.id,type:'c',x0:cx-bw/2,y0:cy-bh/2,x1:cx+bw/2,y1:cy+bh/2,st:st0});
    if(S.sel===c.id&&S.selVid&&!exporting&&!hideSel&&!S.playing){const x0=Math.max(2,cx-bw/2),y0=Math.max(2,cy-bh/2),x1=Math.min(W-2,cx+bw/2),y1=Math.min(H-2,cy+bh/2);g.save();g.strokeStyle=ACC2;g.lineWidth=Math.max(2,W*.002);g.setLineDash([W*.008,W*.006]);g.strokeRect(x0,y0,x1-x0,y1-y0);g.setLineDash([]);g.fillStyle=ACC2;const hs=Math.max(12,W*.014);g.fillRect(x1-hs,y1-hs,hs,hs);if(Math.abs(mx)<.001){g.globalAlpha=.5;g.fillRect(W/2-1,0,2,H)}if(Math.abs(my)<.001){g.globalAlpha=.5;g.fillRect(0,H/2-1,W,2)}g.restore()}}
  if(graded&&c.cc&&c.cc.vig){const gr=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.hypot(W,H)*.55);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,'+(c.cc.vig*.85).toFixed(3)+')');g.fillStyle=gr;g.fillRect(0,0,W,H)}
  const F=FILTERS.find(x=>x.id===c.filter);if(F&&F.tint){g.globalCompositeOperation='soft-light';g.fillStyle=F.tint;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}
  if(fx==='glitch')glitch(tl,W,H,.45);
  else if(fx==='vhs')vhs(tl,W,H);
  else if(fx==='vignette'){const gr=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.32,W/2,H/2,Math.hypot(W,H)*.55);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.72)');g.fillStyle=gr;g.fillRect(0,0,W,H)}
  else if(fx==='flash'){const ph=(tl*2)%1;if(ph<.22){g.fillStyle='rgba(255,255,255,'+((.22-ph)*2.4).toFixed(3)+')';g.fillRect(0,0,W,H)}}
  if(L){
    const nx=S.clips[L.i+1];
    if(nx&&nx.tr&&nx.tr.type!=='none'&&len(c)-local<.3){if(frz.width!==W||frz.height!==H){frz.width=W;frz.height=H}fg.drawImage(cv,0,0);frz.key=keyOf(c)}
    if(L.i>0&&c.tr&&c.tr.type!=='none'&&local<c.tr.dur&&frz.key===keyOf(S.clips[L.i-1]))transition(c.tr.type,local/c.tr.dur,W,H,tl);
    const a=fade(c,local);if(a<1){g.fillStyle='rgba(0,0,0,'+(1-a).toFixed(3)+')';g.fillRect(0,0,W,H)}
  }
  drawOvs(tl,W,H);
  drawTexts(tl);
  if(S.tab==='color'&&!exporting)scopes(!S.playing);
}
function transition(type,p,W,H,tl){
  const e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
  if(type==='fade'){g.globalAlpha=1-e;g.drawImage(frz,0,0);g.globalAlpha=1}
  else if(type==='black'){if(p<.5){g.drawImage(frz,0,0);g.fillStyle='rgba(0,0,0,'+(p*2).toFixed(3)+')'}else g.fillStyle='rgba(0,0,0,'+((1-p)*2).toFixed(3)+')';g.fillRect(0,0,W,H)}
  else if(type==='white'){if(p<.35)g.drawImage(frz,0,0);const a=p<.35?p/.35:Math.max(0,1-(p-.35)/.65);g.fillStyle='rgba(255,255,255,'+a.toFixed(3)+')';g.fillRect(0,0,W,H)}
  else if(type==='wipe'){const x=Math.round(W*e);if(x<W)g.drawImage(frz,x,0,W-x,H,x,0,W-x,H);g.fillStyle=ACC2;g.fillRect(x-Math.max(2,W*.003),0,Math.max(4,W*.006),H)}
  else if(type==='slide'){if(cur.width!==W||cur.height!==H){cur.width=W;cur.height=H}cg.drawImage(cv,0,0);g.fillStyle='#000';g.fillRect(0,0,W,H);g.drawImage(frz,-W*e,0);g.drawImage(cur,W*(1-e),0)}
  else if(type==='zoom'){g.save();g.globalAlpha=1-e;const s=1+e*.6;g.translate(W/2,H/2);g.scale(s,s);g.drawImage(frz,-W/2,-H/2);g.restore();g.globalAlpha=1}
  else if(type==='glitch'){if(p<.5)g.drawImage(frz,0,0);glitch(tl,W,H,1)}
}
function glitch(tl,W,H,amt){
  const r=rnd(Math.floor(tl*14)*7919+3);if(r()>amt)return;
  for(let i=0;i<6;i++){const y=r()*H,h=Math.max(2,r()*H*.07),o=(r()-.5)*W*.08;g.drawImage(cv,0,y,W,h,o,y,W,h)}
  g.globalCompositeOperation='lighter';g.globalAlpha=.18;g.drawImage(cv,W*.006,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
}
let scan=null;
function vhs(tl,W,H){
  if(!scan){const[c,x]=mk();c.width=1;c.height=4;x.fillStyle='rgba(0,0,0,.3)';x.fillRect(0,0,1,2);scan=g.createPattern(c,'repeat')}
  g.globalCompositeOperation='lighter';g.globalAlpha=.12;g.drawImage(cv,Math.max(3,W*.003),0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  g.fillStyle=scan;g.fillRect(0,0,W,H);
  const y=((tl*.35)%1)*H;g.fillStyle='rgba(255,255,255,.07)';g.fillRect(0,y,W,H*.05);
  if(Math.floor(tl*1.5)%2===0){g.fillStyle='rgba(255,255,255,.88)';g.font='700 '+Math.round(H*.05)+'px monospace';g.textAlign='left';g.textBaseline='top';g.fillText('▶ PLAY',W*.05,H*.06)}
}
const[mc,mcx]=mk();
function drawMask(x,W,H){const w=Math.max(4,x.w*W),h=Math.max(4,x.h*H),x0=x.x*W-w/2,y0=x.y*H-h/2,k=H/1080,st=(x.str||20)*k;
  if(x.mask==='pixel'){const bw=Math.max(1,Math.round(w/Math.max(2,st))),bh=Math.max(1,Math.round(h/Math.max(2,st)));mc.width=bw;mc.height=bh;mcx.imageSmoothingEnabled=true;mcx.drawImage(cv,x0,y0,w,h,0,0,bw,bh);g.save();g.imageSmoothingEnabled=false;g.drawImage(mc,0,0,bw,bh,x0,y0,w,h);g.restore()}
  else{const pad=st*2;mc.width=Math.round(w+pad*2);mc.height=Math.round(h+pad*2);mcx.filter='none';mcx.drawImage(cv,x0-pad,y0-pad,mc.width,mc.height,0,0,mc.width,mc.height);g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();g.filter='blur('+st.toFixed(1)+'px)';g.drawImage(mc,x0-pad,y0-pad);g.restore();g.filter='none'}
  rects.push({id:x.id,type:'m',x0,y0,x1:x0+w,y1:y0+h});
  if(x.id===S.tsel&&!exporting&&!hideSel&&!S.playing){g.save();g.strokeStyle=ACC2;g.lineWidth=Math.max(2,W*.002);g.setLineDash([W*.008,W*.006]);g.strokeRect(x0,y0,w,h);g.setLineDash([]);g.fillStyle=ACC2;const hs=Math.max(12,W*.014);g.fillRect(x0+w-hs/2,y0+h-hs/2,hs,hs);g.restore()}}
function wrapLines(t,max){const out=[];for(const para of String(t).split('\n')){const words=para.split(/\s+/);let cur='';for(const w of words){const n=cur?cur+' '+w:w;if(g.measureText(n).width>max&&cur){out.push(cur);cur=w}else cur=n}out.push(cur)}return out}
let rects=[];
function drawTexts(t){
  const W=cv.width,H=cv.height;
  for(const x of S.texts)if(x.mask&&t>=x.start&&t<x.start+x.dur)drawMask(x,W,H);
  for(const x of S.texts){
    if(x.mask||t<x.start||t>=x.start+x.dur||!String(x.text).trim())continue;
    const still=x.id===S.tsel&&!S.playing&&!exporting&&!hideSel,age=still?Math.max(t-x.start,3):t-x.start,left=still?Math.max(x.start+x.dur-t,1):x.start+x.dur-t,anim=x.anim||'pop';
    const fs=Math.round(Math.min(H,W*1.2)*(SIZES[x.size]||SIZES.m)*(x.sticker?1.3:1));
    let a=clamp(left/.2,0,1),sc=1,dy=0,reveal=Infinity;
    if(anim==='pop'){const q=clamp(age/.28,0,1);a*=clamp(age/.12,0,1);sc=x.sticker?1+Math.sin(q*Math.PI)*.18-.18*(1-q):.85+.15*q}
    else if(anim==='slide'){const q=clamp(age/.35,0,1);a*=q;dy=Math.pow(1-q,3)*fs*1.2}
    else if(anim==='type')reveal=Math.floor(age*22);
    else if(anim==='bounce'){a*=clamp(age/.15,0,1);dy=-Math.abs(Math.sin(age*7))*fs*.25*Math.exp(-age*1.4)}
    const fnt=x.sticker?['400',EMOJI]:FONTS[x.font||'pixel']||FONTS.pixel;
    g.save();g.font=fnt[0]+' '+fs+'px '+fnt[1];g.textAlign='center';g.textBaseline='middle';
    const lines=x.sticker?[x.text]:wrapLines(x.text,W*.88),lh=fs*1.12,bh=lines.length*lh;
    const bw=Math.max(...lines.map(l=>g.measureText(l).width))+(x.box?fs*.8:fs*.2);
    const cx=(x.x!=null?x.x:.5)*W,cy=(x.y!=null?x.y:POSY[x.pos]||POSY.unten)*H;
    rects.push({id:x.id,type:'t',x0:cx-bw/2,y0:cy-bh/2-fs*.1,x1:cx+bw/2,y1:cy+bh/2+fs*.1});
    g.globalAlpha=a;g.translate(cx,cy+dy);g.scale(sc,sc);
    if(x.box){g.fillStyle='rgba(12,5,22,.78)';g.fillRect(-bw/2,-bh/2-fs*.22,bw,bh+fs*.44)}
    let shown=0;
    lines.forEach((l0,i)=>{let l=l0;if(reveal!==Infinity){l=l0.slice(0,Math.max(0,reveal-shown));shown+=l0.length}
      if(!l)return;const y=-bh/2+lh*(i+.5);
      if(reveal!==Infinity){g.textAlign='left';const lw=g.measureText(l0).width;g.translate(-lw/2,0)}
      if(!x.sticker){const o=Math.max(2,fs*.07);g.fillStyle='rgba(20,8,30,.85)';g.fillText(l,o,y+o);
        if(x.outline!==false){g.lineWidth=Math.max(2,fs*.1);g.strokeStyle='#14081e';g.lineJoin='round';g.strokeText(l,0,y)}
        g.fillStyle=x.color||'#e3dfa0';g.fillText(l,0,y)}
      else{g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=fs*.12;g.shadowOffsetY=fs*.05;g.fillText(l,0,y)}
      if(reveal!==Infinity){const lw=g.measureText(l0).width;g.translate(lw/2,0);g.textAlign='center'}});
    g.restore();
    if(x.id===S.tsel&&!exporting&&!hideSel&&!S.playing){const r=rects[rects.length-1];g.save();g.strokeStyle=ACC2;g.lineWidth=Math.max(2,W*.002);g.setLineDash([W*.008,W*.006]);g.strokeRect(r.x0,r.y0,r.x1-r.x0,r.y1-r.y0);g.restore()}
  }
}
let queue=[],seekBusy=false;
function buildQ(t){const L=locate(t),q=[];if(!L)return q;
  if(L.i>0&&L.c.tr&&L.c.tr.type!=='none'&&L.local<L.c.tr.dur){const pv=S.clips[L.i-1];if(frz.key!==keyOf(pv))q.push({el:src(pv.src).el,t:pv.freeze?pv.at:pv.out-.04*sp(pv),tl:L.start-.001})}
  for(const o of S.ovs)if(ovAt(o,t)){const x=ovObj(o);if(x)q.push({el:x.el,t:o.in+(t-o.start),noDraw:true})}
  q.push({el:src(L.c.src).el,t:L.c.freeze?L.c.at:L.c.in+L.local*sp(L.c),tl:t});return q}
function showAt(t){if(S.playing)return;if(!locate(t)){draw(null);return}queue=buildQ(t);pump()}
async function renderAt(t){for(const it of buildQ(t)){await seekTo(it.el,it.t);if(!it.noDraw)draw(it.el,it.tl)}}
function showSrc(id,t){const s=src(id);if(s){queue=[{el:s.el,t:clamp(t,0,s.dur-.01),tl:S.t,raw:true}];pump()}}
async function pump(){
  if(seekBusy)return;seekBusy=true;
  while(queue.length){const{el,t,tl,raw,noDraw}=queue.shift();await seekTo(el,t);if(noDraw)continue;if(!S.playing){if(raw){const W=cv.width,H=cv.height;g.fillStyle='#000';g.fillRect(0,0,W,H);const k=Math.min(W/el.videoWidth,H/el.videoHeight);g.drawImage(el,(W-el.videoWidth*k)/2,(H-el.videoHeight*k)/2,el.videoWidth*k,el.videoHeight*k)}else draw(el,tl)}}
  seekBusy=false;renderFilterThumbs();
}

/* ---------- playback ---------- */
function music(t,playing){const m=S.music;if(!m)return;if(!playing||t>=m.dur){m.el.pause();return}if(Math.abs(m.el.currentTime-t)>.08)m.el.currentTime=t;if(m.el.paused)m.el.play().catch(()=>{})}
function musicGain(){const m=S.music;if(!m)return;setGain(m,m.vol*(m.fade?clamp((total()-S.t)/2,0,1):1)*(m.duck?S.duckV:1))}
async function enter(t){nrPost({type:'reset'});
  const L=locate(t);if(!L)return;playIdx=L.i;const c=L.c,s=src(c.src);busy=true;
  S.sources.forEach(o=>{if(o!==s&&!o.el.paused)o.el.pause()});
  if(L.i>0&&c.tr&&c.tr.type!=='none'&&L.local<c.tr.dur){const pv=S.clips[L.i-1];if(frz.key!==keyOf(pv)){const pe=src(pv.src).el;await seekTo(pe,pv.freeze?pv.at:pv.out-.04*sp(pv));draw(pe,L.start-.001)}}
  if(!isImg(s.el)){s.el.pause();s.el.playbackRate=sp(c)}
  await seekTo(s.el,c.freeze?c.at:c.in+L.local*sp(c));S.stillT0=performance.now()-L.local*1000;
  if(s.g)s.g.gain.value=(c.mute?0:c.vol)*fade(c,L.local);applyEq(s,c);
  const acts=S.ovs.filter(o=>ovAt(o,t));await Promise.all(acts.map(o=>{const x=ovObj(o);if(!x)return null;x.el.pause();return seekTo(x.el,o.in+(t-o.start))}));
  S.t=t;draw(s.el);
  if(exporting&&S.playing&&exporting.rec.state==='paused')exporting.rec.resume();
  busy=false;
  if(S.playing){music(S.t,true);musicGain();syncOvs(S.t,true);S.stillT0=performance.now()-L.local*1000;if(!isStill(c)){try{await s.el.play()}catch(e){}}}
}
async function play(){if(!S.clips.length||S.playing)return;audio();try{await ac?.resume()}catch(e){}if(S.t>=total()-.03)S.t=0;if(S.t<.05)lReset();S.playing=true;ui();await enter(S.t);loop()}
function stop(){const was=S.playing;S.playing=false;cancelAnimationFrame(raf);S.sources.forEach(o=>o.el.pause());music(0,false);syncOvs(0,false);meter();if(was){ui();showAt(S.t)}}
function toggle(){S.playing?stop():play()}
function loop(){
  cancelAnimationFrame(raf);if(!S.playing)return;raf=requestAnimationFrame(loop);if(busy)return;
  const c=S.clips[playIdx];if(!c){stop();return}
  const s=src(c.src),still=isStill(c),local=still?clamp((performance.now()-S.stillT0)/1000,0,len(c)):clamp((s.el.currentTime-c.in)/sp(c),0,len(c)),ct=still?c.in+local:s.el.currentTime;
  S.t=startOf(playIdx)+local;draw(s.el);
  if(exporting&&exporting.end!=null&&S.t>=exporting.end-.01){s.el.pause();stop();finishExport();return}
  setGain(s,still?0:(c.mute?0:Math.max(0,kv(c,'vol',ct,c.vol)))*fade(c,local));
  if(S.music){if(S.music.duck){const pk=!still&&s.peaks?(s.peaks[Math.floor(ct*s.peakRate)]||0):0,tgt=!c.mute&&c.vol>0&&pk>.2?.28:1;S.duckV+=(tgt-S.duckV)*(tgt<S.duckV?.25:.04)}if(S.t<S.music.dur&&Math.abs(S.music.el.currentTime-S.t)>.3)S.music.el.currentTime=S.t;musicGain()}
  syncOvs(S.t,true);meter();lufsTick();
  if(still?local>=len(c)-.005:(ct>=c.out-.012*sp(c)||s.el.ended)){
    s.el.pause();
    if(playIdx<S.clips.length-1){if(exporting)exporting.rec.pause();if(S.music)S.music.el.pause();syncOvs(S.t,false);S.t=startOf(playIdx+1);enter(S.t)}
    else{S.t=total();stop();if(exporting)finishExport();return}
  }
  tick();
}
function setTime(t){S.t=clamp(t,0,total());if(S.playing){const c=S.clips[playIdx];c&&src(c.src).el.pause();enter(S.t)}else showAt(S.t);tick()}

/* ---------- edits ---------- */
const CLIPTABS=['fx','filter','trans','clip','color'];
function selClip(id){S.sel=id;S.tsel=null;S.osel=null;S.asel=null;S.msel=null;if(id&&!CLIPTABS.includes(S.tab))openTab('clip')}
function selOv(id){S.selVid=false;S.osel=id;S.asel=null;S.sel=null;S.tsel=null;S.msel=null;if(id)openTab('ov')}
function selAud(id){S.selVid=false;S.asel=id;S.osel=null;S.sel=null;S.tsel=null;S.msel=null;if(id)openTab('aud')}
function selText(id){S.selVid=false;S.tsel=id;S.sel=null;S.osel=null;S.asel=null;S.msel=null;const x=S.texts.find(k=>k.id===id);if(x)openTab(x.mask?'fx':x.sticker?'sticker':'text')}
function splitAt(t){const L=locate(t);if(!L)return null;const d=len(L.c);if(L.local<.02||L.local>d-.02)return null;const cut=L.c.in+L.local*sp(L.c),b=clone(L.c);Object.assign(b,{id:uid(),in:cut,fin:0,tr:null});L.c.out=cut;L.c.fout=0;S.clips.splice(L.i+1,0,b);return{L,b}}
function split(){const so=S.ovs.find(o=>o.id===S.osel),sa=S.auds.find(o=>o.id===S.asel);if(so&&ovAt(so,S.t)){splitOv(so,S.t);return}if(sa&&S.t>sa.start&&S.t<sa.start+olen(sa)){splitAud(sa,S.t);return}
  const L=locate(S.t);if(!L)return;
  const d=len(L.c);if(L.local<.04||L.local>d-.04){toast('Setz die Linie in einen Clip, nicht auf eine Kante.');return}
  commit('Geschnitten');const{b}=splitAt(S.t);S.sel=b.id;S.tsel=null;
  if(S.playing&&playIdx===L.i)playIdx=L.i+1;
  ui();
}
function dup(){const i=S.clips.findIndex(c=>c.id===S.sel);if(i<0){toast('Klick erst einen Clip an.');return}if(S.playing)stop();commit('Clip dupliziert');const c=clone(S.clips[i]);c.id=uid();S.clips.splice(i+1,0,c);S.sel=c.id;after(startOf(i+1));toast('Clip dupliziert.')}
function del(){
  if(S.asel){commit('Audio gelöscht');S.auds=S.auds.filter(a=>a.id!==S.asel);S.asel=null;after();return}
  if(S.osel){commit('Overlay gelöscht');S.ovs=S.ovs.filter(o=>o.id!==S.osel);S.osel=null;after();return}
  if(S.msel){commit('Marker gelöscht');S.markers=S.markers.filter(m=>m.id!==S.msel);S.msel=null;ui();return}
  if(S.tsel){commit('Text gelöscht');S.texts=S.texts.filter(x=>x.id!==S.tsel);S.tsel=null;after();return}
  const i=S.clips.findIndex(c=>c.id===S.sel);if(i<0){toast('Klick erst einen Clip, Text oder Sticker an.');return}
  if(S.playing)stop();commit('Clip gelöscht');const st=startOf(i);S.clips.splice(i,1);if(S.clips[i]&&i===0)S.clips[0].tr=null;S.sel=S.clips[i]?S.clips[i].id:null;after(st);
}
function trimTo(side){
  const L=locate(S.t);if(!L)return;const d=len(L.c);
  if(L.local<.04||L.local>d-.04){toast('Die Linie steht auf einer Clipkante.');return}
  if(S.playing)stop();commit(side==='start'?'Anfang entfernt':'Ende entfernt');
  if(side==='start'){L.c.in+=L.local*sp(L.c);after(L.start)}else{L.c.out=L.c.in+L.local*sp(L.c);after(S.t)}
  S.sel=L.c.id;S.tsel=null;ui();
}
function addText(){
  if(!S.clips.length){toast('Füg erst ein Video hinzu.');return}
  if(S.playing)stop();commit('Text eingefügt');const T=total(),st=Math.min(S.t,Math.max(0,T-.5));
  const x={id:uid(),text:'Dein Text',start:st,dur:Math.min(+SET.textDur||3,Math.max(.5,T-st)),pos:'unten',x:.5,y:POSY.unten,size:'m',color:'#e3dfa0',box:false,font:'pixel',anim:'pop',outline:true};
  S.texts.push(x);selText(x.id);ui();showAt(S.t);
  setTimeout(()=>{const i=$('#tText');i.focus();i.select()},30);
}
function addSticker(e){
  if(!S.clips.length){toast('Füg erst ein Video hinzu.');return}
  if(S.playing)stop();commit('Sticker eingefügt');const T=total(),st=Math.min(S.t,Math.max(0,T-.5)),n=S.texts.filter(k=>k.sticker).length;
  const x={id:uid(),text:e,sticker:true,start:st,dur:Math.min(2.5,Math.max(.5,T-st)),x:clamp(.5+((n%3)-1)*.18,.1,.9),y:.42,size:'l',anim:'pop'};
  S.texts.push(x);S.tsel=x.id;S.sel=null;ui();showAt(S.t);
}
function after(t=S.t){if(S.playing)stop();S.t=clamp(t,0,total());if(!S.clips.some(c=>c.id===S.sel))S.sel=null;if(!S.texts.some(x=>x.id===S.tsel))S.tsel=null;if(!S.ovs.some(o=>o.id===S.osel))S.osel=null;if(!S.auds.some(a=>a.id===S.asel))S.asel=null;if(S.clips[0])S.clips[0].tr=null;sizeCanvas();ui();showAt(S.t)}
function undo(quiet){if(!hist.length)return;const h=hist.pop();fut.push({s:snap(),l:h.l,at:h.at});restore(h.s);if(!quiet)after()}
function redo(quiet){if(!fut.length)return;const f=fut.pop();hist.push({s:snap(),l:f.l,at:f.at});restore(f.s);if(!quiet)after()}
function removeMain(a,b){if(b<=a)return;splitAt(b);splitAt(a);let t=0;S.clips=S.clips.filter(c=>{const s0=t,e0=t+len(c);t=e0;return !(s0>=a-.001&&e0<=b+.001)});if(S.clips[0])S.clips[0].tr=null}
function boundaryAt(t){if(!S.clips.length)return 0;let a=0;for(const c of S.clips){const L0=len(c);if(t<a+L0)return t-a<L0/2?a:a+L0;a+=L0}return a}
function insertMain(t,c){if(!S.clips.length||t>=total()-.001){S.clips.push(c);return}splitAt(t);let a=0,i=0;for(;i<S.clips.length;i++){if(a>=t-.001)break;a+=len(S.clips[i])}S.clips.splice(i,0,c)}
function shiftItems(from,d){S.texts.forEach(x=>{if(x.start>=from-.001)x.start=Math.max(0,x.start+d)});S.ovs.forEach(o=>{if(o.start>=from-.001)o.start=Math.max(0,o.start+d)});S.auds.forEach(o=>{if(o.start>=from-.001)o.start=Math.max(0,o.start+d)});S.markers.forEach(m=>{if(m.t>=from-.001)m.t=Math.max(0,m.t+d)})}
function dropItemsIn(a,b){S.texts=S.texts.filter(x=>!(x.start>=a&&x.start<b));S.ovs=S.ovs.filter(o=>!(o.start>=a&&o.start<b));S.auds=S.auds.filter(o=>!(o.start>=a&&o.start<b));S.markers=S.markers.filter(m=>!(m.t>=a&&m.t<b))}
function setIO(w){if(!S.clips.length)return;if(w==='in'){S.inP=S.t;if(S.outP!=null&&S.outP<=S.inP)S.outP=null}else{S.outP=S.t;if(S.inP!=null&&S.inP>=S.outP)S.inP=null}drawTL();renderRange();toast(w==='in'?'In-Punkt bei '+fmt(S.t):'Out-Punkt bei '+fmt(S.t))}
const hasRange=()=>S.inP!=null&&S.outP!=null&&S.outP-S.inP>.05;
function extract(){if(!hasRange()){toast('Setz zuerst einen In-Punkt (I) und einen Out-Punkt (O).');return}if(S.playing)stop();const a=S.inP,b=Math.min(S.outP,total());commit('Bereich herausgenommen');removeMain(a,b);dropItemsIn(a,b);shiftItems(b,-(b-a));S.inP=S.outP=null;after(a);toast('Bereich von '+fmt(b-a)+' herausgenommen.')}
function renderRange(){const sel=$('#oScope'),cur=sel.value,c=S.clips.find(k=>k.id===S.sel)||(locate(S.t)||{}).c,i=c?S.clips.indexOf(c):-1;
  const opts=[['all','Ganzes Video ('+fmt(total())+')']];if(hasRange())opts.push(['range','Bereich In bis Out ('+fmt(Math.min(S.outP,total())-S.inP)+')']);
  if(c)opts.push(['clip','Nur Clip '+(i+1)+' ('+fmt(len(c))+')']);if(S.clips.length>1)opts.push(['each','Alle '+S.clips.length+' Clips einzeln (mehrere Dateien)']);
  sel.innerHTML=opts.map(([v,l])=>'<option value="'+v+'">'+esc(l)+'</option>').join('');sel.value=opts.some(o=>o[0]===cur)?cur:'all';sel.dataset.clip=c?c.id:'';scopeNote()}
function scopeNote(){const v=$('#oScope').value;$('#oScopeHint').textContent=v==='each'?'Jeder Clip wird nacheinander exportiert und einzeln gespeichert. Das dauert so lange wie das ganze Video.':v==='clip'?'Exportiert nur diesen Clip, mit Texten, Overlays und Ton an dieser Stelle.':'';$('#oScopeHint').hidden=!$('#oScopeHint').textContent}
function scopeRanges(){const v=$('#oScope').value,T=total();if(v==='range')return[{a:S.inP,b:Math.min(S.outP,T)}];
  if(v==='clip'){const id=$('#oScope').dataset.clip,i=S.clips.findIndex(k=>k.id===id);if(i>=0){const a=startOf(i);return[{a,b:a+len(S.clips[i]),n:i+1}]}}
  if(v==='each'){let a=0;return S.clips.map((c,i)=>{const r={a,b:a+len(c),n:i+1};a+=len(c);return r})}
  return[{a:0,b:T}]}
function setTool(t){S.tool=t;$$('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===t));const n={sel:'Auswahl',razor:'Klinge: Klick auf einen Clip schneidet ihn',slip:'Slip: Clip ziehen verschiebt den Inhalt',roll:'Rollen: Schnittkante zwischen zwei Clips ziehen',rate:'Tempo dehnen: Clipende ziehen'}[t];if(t!=='sel')toast(n)}
function addOverlay(id,at,lane){
  const s=src(id);if(!s)return;if(!S.clips.length){toast('Füg erst ein Hauptvideo hinzu. Overlays liegen darüber.');return}
  if(S.playing)stop();commit('Overlay eingefügt');const T=total(),st=at!=null?clamp(at,0,Math.max(0,T-.5)):(T-S.t>=2?S.t:0);
  const o={id:uid(),src:id,start:st,in:0,out:Math.min(s.type==='image'?Math.min(5,Math.max(.5,T-st)):s.dur,Math.max(.5,T-st)),x:.76,y:.74,scale:.36,opacity:1,blend:'normal',round:true,border:false,key:null,vol:1,mute:false,lane:lane||0};
  S.ovs.push(o);selOv(o.id);ui();showAt(S.t);toast('Overlay eingefügt. Zieh es im Video an seinen Platz.');
}
const MCOL=[ACC2,'#3fd6c0','#e3dfa0','#ff5a4f','#5aa0ff'];
function addMarker(){if(!S.clips.length)return;if(S.markers.some(m=>Math.abs(m.t-S.t)<.05)){toast('Hier ist schon ein Marker.');return}commit('Marker gesetzt');const m={id:uid(),t:S.t,color:MCOL[S.markers.length%MCOL.length]};S.markers.push(m);S.msel=m.id;S.sel=null;S.tsel=null;S.osel=null;ui();toast('Marker gesetzt. Mit ↑ und ↓ springst du zwischen Markern und Schnitten.')}
function jump(dir){const pts=[0,total()];let a=0;S.clips.forEach(c=>{a+=len(c);pts.push(a)});S.markers.forEach(m=>pts.push(m.t));pts.sort((x,y)=>x-y);
  const t=dir>0?pts.find(p=>p>S.t+.01):[...pts].reverse().find(p=>p<S.t-.01);if(t!=null){if(S.playing)stop();setTime(t);const m=S.markers.find(q=>Math.abs(q.t-t)<.001);S.msel=m?m.id:null;ui()}}
function normalize(c){const s=src(c.src);if(!s||!s.peaks||!s.peakMax)return false;let mx=0;const a=Math.floor(c.in*s.peakRate),b=Math.min(s.peaks.length,Math.ceil(c.out*s.peakRate));for(let i=a;i<b;i++)if(s.peaks[i]>mx)mx=s.peaks[i];
  const raw=mx*s.peakMax;if(raw<.001)return false;c.vol=clamp(Math.round(.89/raw*20)/20,.2,2);return true}
function addToEnd(id){const s=src(id);if(!s)return;commit('Video angehängt');S.clips.push(newClip(id,0,s.dur));after(S.t);toast(s.name+' hinten angehängt.')}

/* ---------- UI ---------- */
const PANES=['ai','media','music','text','sticker','fx','filter','color','trans','auto','format','clip','ov','aud'];
function openTab(n){if(n!=='clip'&&n!=='ov'&&n!=='aud')S.prev=n;S.tab=n;$$('.rail button').forEach(o=>o.setAttribute('aria-selected',o.dataset.tab===n));PANES.forEach(k=>$('#p-'+k).hidden=k!==n)}
function ui(){
  const has=S.clips.length>0;
  $('#empty').hidden=has;
  if(S.tab==='clip'&&!S.sel)openTab(S.prev||'media');
  if(S.tab==='ov'&&!S.ovs.some(o=>o.id===S.osel))openTab(S.prev||'media');
  if(S.tab==='aud'&&!S.auds.some(a=>a.id===S.asel))openTab(S.prev||'music');
  $('#playIcon').innerHTML=S.playing?'<path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/>':'<path d="M8 5v14l11-7z" fill="currentColor"/>';
  $('#bPlay').setAttribute('aria-label',S.playing?'Pause':'Abspielen');
  ['#bPlay','#bStart','#bEnd','#bSplit','#bQ','#bW','#bFit','#exportTop','#bShot','#bAddText','#bMarker'].forEach(q=>$(q).disabled=!has);
  $('#bDel').disabled=!S.sel&&!S.tsel&&!S.osel&&!S.msel&&!S.asel;
  const n=S.clips.length,nt=S.texts.length;
  $('#tlInfo').textContent=n?n+(n===1?' Clip':' Clips')+(nt?' · '+nt+(nt===1?' Text/Sticker':' Texte/Sticker'):'')+(S.ovs.length?' · '+S.ovs.length+' Overlay'+(S.ovs.length>1?'s':''):'')+(S.markers.length?' · '+S.markers.length+' Marker':'')+(S.auds.length?' · '+S.auds.length+' Audio':'')+(S.music?' · Musik':'')+' · '+fmt(total())+' lang':'noch leer';
  $('#bUndo').disabled=!hist.length;$('#bRedo').disabled=!fut.length;
  renderClip();renderText();renderSticker();renderFx();renderFilter();renderColor();renderTrans();renderFormat();renderOv();renderAud();renderAudio();tick();dirty();
}
function tick(){
  followHead();
  if(!S.playing&&!drag){if(S.tab==='clip')renderMotion('clip');else if(S.tab==='ov')renderMotion('ov')}
  $('#tc').innerHTML=fmt(S.t)+' <span>/ '+fmt(total())+'</span>';
  if(S.playing){const px=PAD+S.t*S.pps-tlWrap.scrollLeft;if(px>TW-60||px<GUT)tlWrap.scrollLeft=S.t*S.pps-60}
  if(exporting){const a=exporting.a||0,E=(exporting.end??total()),T=Math.max(.01,E-a),d=clamp(S.t-a,0,T);$('#runBar').style.width=(d/T*100).toFixed(1)+'%';$('#runTxt').textContent=(exporting.gif?'Bild '+(exporting.frame||0)+' · ':'')+fmt(d)+' von '+fmt(T)+(exporting.gif?'':' · noch etwa '+Math.max(0,Math.ceil(T-d))+' s')}
  drawTL();
}
const srcName=s=>s?(s.label||s.name):'?';
let medId=null;
function editMedia(id){const s=src(id);if(!s)return;medId=id;$('#medFile').textContent=s.name;$('#medLabel').value=s.label||'';$('#medNote').value=s.note||'';$('#mMed').hidden=false;setTimeout(()=>$('#medLabel').focus(),30)}
$('#medSave').onclick=()=>{const s=src(medId);if(s){s.label=$('#medLabel').value.trim().slice(0,60);s.note=$('#medNote').value.trim().slice(0,300);dirty();renderMedia();drawTL();toast('Gespeichert. Die KI kennt jetzt „'+srcName(s)+'“.')}$('#mMed').hidden=true};
$('#medCancel').onclick=()=>{$('#mMed').hidden=true};$('#medLabel').addEventListener('keydown',e=>{if(e.key==='Enter')$('#medSave').click()});
function renderMedia(){
  $('#mediaHint').hidden=S.sources.length>0;
  const used=id=>S.clips.some(c=>c.src===id)||S.ovs.some(o=>o.src===id)||S.auds.some(a=>a.src===id);
  $('#mediaList').innerHTML=S.sources.map(s=>{const info=s.type==='image'?'Bild · '+s.w+'×'+s.h:s.type==='audio'?'Audio · '+fmt(s.dur):fmt(s.dur)+' · '+s.w+'×'+s.h,
    btns=s.type==='audio'?'<button class="btn" data-aud="'+s.id+'">+ An der Linie</button>':(s.type==='image'?'':'<button class="btn" data-srcv="'+s.id+'" title="Quelle ansehen, In/Out setzen und einfügen">Ansehen</button>')+'<button class="btn" data-add="'+s.id+'">+ Hinten</button><button class="btn" data-ov="'+s.id+'">+ Overlay</button>';
    const th=s.thumbs&&s.thumbs[0]?'<canvas class="mthumb" data-th="'+s.id+'" width="64" height="36"></canvas>':'<i class="sw" style="background:'+s.color+'"></i>';
    return '<li class="two-b mcard" draggable="true" data-drag="'+s.id+'" title="In die Timeline ziehen">'+th+'<div><b title="'+esc(s.name)+'">'+esc(srcName(s))+'</b><span>'+info+(used(s.id)?'':' · <em class="unused">nicht benutzt</em>')+'</span>'+(s.note?'<span class="mnote">„'+esc(s.note)+'“</span>':'')+'</div><button class="ibtn sm medit" data-medit="'+s.id+'" title="Name und Beschreibung für die KI" aria-label="Name und Beschreibung bearbeiten"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></button><div class="bb">'+btns+'</div></li>'}).join('');
  $$('#mediaList canvas[data-th]').forEach(cv2=>{const s=src(cv2.dataset.th),t=s&&s.thumbs[Math.min(s.thumbs.length-1,Math.floor(s.thumbs.length/3))];if(t){const x=cv2.getContext('2d'),k=Math.max(64/t.width,36/t.height);x.drawImage(t,(64-t.width*k)/2,(36-t.height*k)/2,t.width*k,t.height*k)}});
  $('#mediaClean').hidden=!S.sources.some(x=>!used(x.id));
  const m=S.music;$('#mBox').hidden=!m;$('#musicHint').hidden=!!m;$('#bMusic').lastChild.textContent=m?'Andere Musik wählen':'Musik hinzufügen';
  if(m){$('#mName').textContent=m.name;$('#mName').title=m.name;$('#mInfo').textContent=fmt(m.dur)+' · ab 0:00'}
}
const curClip=()=>S.clips.find(k=>k.id===S.sel);
function target(){if(!S.clips.length)return null;const L=locate(S.t),c=L&&L.c;if(c&&S.sel!==c.id){S.sel=c.id;if(!S.texts.some(x=>x.id===S.tsel&&x.mask))S.tsel=null}return c}
const tgtLabel=c=>{const i=S.clips.indexOf(c);return 'Für <b>Clip '+(i+1)+' von '+S.clips.length+'</b> · '+esc(src(c.src).name)};
function renderClip(){
  const c=curClip();$('#clipEmpty').hidden=!!c;$('#clipForm').hidden=!c;if(!c)return;
  $('#cName').textContent=src(c.src).name;$('#cInfo').textContent='Länge '+fmt(len(c));
  const sv=(id,v,txt)=>{if(document.activeElement!==$(id))$(id).value=v;$(id+'V').textContent=txt};
  sv('#cVol',Math.round(c.vol*100),Math.round(c.vol*100)+' %');$('#cMute').checked=!!c.mute;
  setRadio('spd',sp(c));if(![.5,1,1.5,2].includes(sp(c)))$('#cInfo').textContent+=' · Tempo '+num(+sp(c).toFixed(2))+'×';$('#cFin').value=String(c.fin||0);$('#cFout').value=String(c.fout||0);
  sv('#cBass',c.bass||0,(c.bass>0?'+':'')+(c.bass||0)+' dB');sv('#cTreb',c.treb||0,(c.treb>0?'+':'')+(c.treb||0)+' dB');$('#cVoice').checked=!!c.voice;sv('#cNr',Math.round((c.nr||0)*100),c.nr?Math.round(c.nr*100)+' %':'Aus');const vk=!!(c.kf&&c.kf.vol&&c.kf.vol.length);$('#cVol').disabled=vk;$('#cVolV').textContent=vk?'per Keyframes':$('#cVolV').textContent;
  $('#cFlip').checked=!!c.flip;renderMotion('clip');
}
function renderText(){
  const x=S.texts.find(k=>k.id===S.tsel&&!k.sticker&&!k.mask);$('#tForm').hidden=!x;
  if(x){if(document.activeElement!==$('#tText'))$('#tText').value=x.text;if(document.activeElement!==$('#tDur'))$('#tDur').value=+x.dur.toFixed(2);
    setRadio('tpos',x.pos);setRadio('tsize',x.size);setRadio('tcol',x.color);setRadio('tfont',x.font||'pixel');$('#tAnim').value=x.anim||'pop';$('#tOutline').checked=x.outline!==false;$('#tBox').checked=!!x.box}
  const list=S.texts.filter(k=>!k.sticker&&!k.mask).sort((a,b)=>a.start-b.start);
  $('#tList').innerHTML=list.map(k=>'<li><button data-t="'+k.id+'" aria-current="'+(k.id===S.tsel)+'"><b>'+esc(k.text||'(leer)')+'</b><span>'+fmt(k.start)+' · '+num(+k.dur.toFixed(1))+' s</span></button></li>').join('');
  $('#tHint').hidden=list.length>2;
}
function renderSticker(){const x=S.texts.find(k=>k.id===S.tsel&&k.sticker);$('#sForm').hidden=!x;if(x){setRadio('ssize',x.size);$('#sAnim').value=x.anim||'pop'}}
function tiles(list,cur,dis){return list.map(([id,n,i])=>'<button data-v="'+id+'" aria-pressed="'+(cur===id)+'"'+(dis?' disabled':'')+'><i>'+i+'</i>'+n+'</button>').join('')}
function renderFx(){renderMask();renderBg();if(S.tab!=='fx')return;const c=target();$('#fxTarget').innerHTML=c?tgtLabel(c):'Füg erst ein Video hinzu.';$('#fxGrid').innerHTML=tiles(EFFECTS,c?c.fx||'none':'',!c);$('#fxAll').disabled=!c}
let fthumbKey='';
function renderFilter(){
  if(S.tab!=='filter')return;const c=target();$('#flTarget').innerHTML=c?tgtLabel(c):'Füg erst ein Video hinzu.';
  if(!$('#filterGrid').children.length)$('#filterGrid').innerHTML=FILTERS.map(f=>'<button data-v="'+f.id+'"><canvas width="112" height="63"></canvas>'+f.n+'</button>').join('');
  $$('#filterGrid button').forEach(b=>{b.setAttribute('aria-pressed',!!c&&(c.filter||'none')===b.dataset.v);b.disabled=!c});
  ['#cB','#cC','#cS','#flReset','#flAll'].forEach(q=>$(q).disabled=!c);
  if(c){const sv=(id,v)=>{if(document.activeElement!==$(id))$(id).value=Math.round(v*100);$(id+'V').textContent=Math.round(v*100)+' %'};sv('#cB',c.br||1);sv('#cC',c.ct||1);sv('#cS',c.sa!=null?c.sa:1)}
  renderFilterThumbs();
}
function renderFilterThumbs(){
  if(S.tab!=='filter')return;const c=curClip();if(!c)return;const el=src(c.src).el;if(!el.videoWidth||el.readyState<2)return;
  const key=c.id+'|'+el.currentTime.toFixed(1);if(key===fthumbKey)return;fthumbKey=key;
  $$('#filterGrid canvas').forEach((cn,i)=>{const F=FILTERS[i],x=cn.getContext('2d');x.filter=F.f||'none';cover(x,el,112,63);x.filter='none';if(F.tint){x.globalCompositeOperation='soft-light';x.fillStyle=F.tint;x.fillRect(0,0,112,63);x.globalCompositeOperation='source-over'}});
}
function renderTrans(){
  if(S.tab!=='trans')return;const c=target(),i=c?S.clips.indexOf(c):-1,ok=i>0;
  $('#trTarget').innerHTML=!c?'Füg erst ein Video hinzu.':ok?'Zwischen <b>Clip '+i+' und Clip '+(i+1)+'</b>':'Der erste Clip hat keinen Übergang. Klick einen Clip ab dem zweiten an.';
  $('#trGrid').innerHTML=tiles(TRANS,ok&&c.tr?c.tr.type:'none',!ok);
  setRadio('trd',ok&&c.tr?c.tr.dur:SET.trDur);$$('input[name=trd]').forEach(r=>r.disabled=!ok);$('#trAll').disabled=S.clips.length<2;
}
const CCS=[['#ccExp','exp',100,v=>(v>0?'+':'')+num(v.toFixed(2))],['#ccCon','con',100,v=>num(v.toFixed(2))],['#ccSat','sat',100,v=>num(v.toFixed(2))],['#ccTemp','temp',100,v=>Math.round(v*100)],['#ccTint','tint',100,v=>Math.round(v*100)],['#ccHi','hi',100,v=>Math.round(v*100)],['#ccSh','sh',100,v=>Math.round(v*100)],['#ccVig','vig',100,v=>Math.round(v*100)],['#ccLutMix','lutMix',100,v=>Math.round(v*100)+' %']];
const CCD={exp:0,con:1,sat:1,temp:0,tint:0,hi:0,sh:0,vig:0,lutMix:1};
function renderColor(){
  if(S.tab!=='color')return;const c=target();$('#ccTarget').innerHTML=c?tgtLabel(c):'Füg erst ein Video hinzu.';$('#ccNoGL').hidden=!!gradeMain;
  const k=(c&&c.cc)||{};
  CCS.forEach(([id,key,div,f])=>{const v=k[key]??CCD[key];if(document.activeElement!==$(id))$(id).value=Math.round(v*div);$(id+'V').textContent=f(v);$(id).disabled=!c||!gradeMain});
  $$('[data-wm]').forEach(i=>{const q=k[i.dataset.wm]||{};if(document.activeElement!==i)i.value=Math.round((q.m||0)*100);i.disabled=!c||!gradeMain});
  $$('.wheel canvas').forEach(cn=>drawWheel(cn,k[cn.dataset.w]||{}));
  $('#ccLut').innerHTML='<option value="">Keine LUT</option>'+Object.entries(S.luts).map(([id,l])=>'<option value="'+esc(id)+'">'+esc(l.name)+'</option>').join('');$('#ccLut').value=k.lut&&S.luts[k.lut]?k.lut:'';
  ['#ccLut','#ccReset','#ccAll','#ccBypass'].forEach(q=>$(q).disabled=!c||!gradeMain);
  $('#ccBypass').setAttribute('aria-pressed',S.bypass);$('#ccBypass').textContent=S.bypass?'Nachher zeigen':'Vorher zeigen';
  setRadio('scope',S.scope);scopes(true);drawCurve();renderHsl();
}
function drawWheel(cn,q){
  const x=cn.getContext('2d'),W=cn.width,cx=W/2,R=W/2-3;x.clearRect(0,0,W,W);
  const cg2=x.createConicGradient(0,cx,cx);['#ff4040','#ffff40','#40ff40','#40ffff','#4040ff','#ff40ff','#ff4040'].forEach((col,i)=>cg2.addColorStop(i/6,col));
  x.beginPath();x.arc(cx,cx,R,0,7);x.fillStyle=cg2;x.fill();x.beginPath();x.arc(cx,cx,R-6,0,7);x.fillStyle='#1b1029';x.fill();
  x.strokeStyle='rgba(255,255,255,.14)';x.beginPath();x.moveTo(cx-R+8,cx);x.lineTo(cx+R-8,cx);x.moveTo(cx,cx-R+8);x.lineTo(cx,cx+R-8);x.stroke();
  const px=cx+(q.x||0)*(R-10),py=cx+(q.y||0)*(R-10);x.beginPath();x.arc(px,py,5,0,7);x.fillStyle='#fff';x.fill();x.lineWidth=2;x.strokeStyle='#120a1d';x.stroke();
}
const scT=document.createElement('canvas'),scX=scT.getContext('2d',{willReadFrequently:true});scT.width=128;scT.height=72;let scN=0;
function scopes(force){
  if(S.tab!=='color')return;if(!force&&(++scN%3))return;const sc=$('#scope'),x=sc.getContext('2d'),W=sc.width,H=sc.height;
  x.globalCompositeOperation='source-over';x.fillStyle='#07030c';x.fillRect(0,0,W,H);x.strokeStyle='rgba(255,255,255,.09)';for(let i=1;i<4;i++){x.beginPath();x.moveTo(0,Math.round(H*i/4)+.5);x.lineTo(W,Math.round(H*i/4)+.5);x.stroke()}
  if(!S.clips.length)return;let d;try{scX.clearRect(0,0,128,72);scX.drawImage(cv,0,0,128,72);d=scX.getImageData(0,0,128,72).data}catch(e){return}
  if(S.scope==='hist'){const hs=[new Uint32Array(64),new Uint32Array(64),new Uint32Array(64)];for(let i=0;i<d.length;i+=4){hs[0][d[i]>>2]++;hs[1][d[i+1]>>2]++;hs[2][d[i+2]>>2]++}
    let mx=1;hs.forEach(h=>h.forEach(v=>{if(v>mx)mx=v}));x.globalCompositeOperation='lighter';
    [['rgba(255,70,70,.7)',0],['rgba(70,255,120,.7)',1],['rgba(80,140,255,.7)',2]].forEach(([col,k])=>{x.fillStyle=col;x.beginPath();x.moveTo(0,H);for(let i=0;i<64;i++)x.lineTo(i*W/63,H-Math.sqrt(hs[k][i]/mx)*H*.95);x.lineTo(W,H);x.fill()});x.globalCompositeOperation='source-over';return}
  const img=x.getImageData(0,0,W,H),p=img.data,parade=S.scope==='parade';
  const add=(X,Y,r,gg,b)=>{if(X<0||X>=W||Y<0||Y>=H)return;const j=(Y*W+X)*4;p[j]=Math.min(255,p[j]+r);p[j+1]=Math.min(255,p[j+1]+gg);p[j+2]=Math.min(255,p[j+2]+b)};
  for(let i=0;i<128*72;i++){const r=d[i*4],gg=d[i*4+1],b=d[i*4+2],col=i%128;
    if(parade){const X=Math.floor(col*W/3/128);add(X,Math.round((H-1)*(1-r/255)),90,10,10);add(X+Math.floor(W/3),Math.round((H-1)*(1-gg/255)),10,90,20);add(X+Math.floor(2*W/3),Math.round((H-1)*(1-b/255)),10,30,110)}
    else{const L=.2126*r+.7152*gg+.0722*b,X=col*2,Y=Math.round((H-1)*(1-L/255));add(X,Y,30,70,55);add(X+1,Y,30,70,55)}}
  x.putImageData(img,0,0);
}
function renderOv(){
  const o=S.ovs.find(k=>k.id===S.osel);if(!o)return;const s=src(o.src);
  $('#oName').textContent=srcName(s);$('#oInfo').textContent='Ab '+fmt(o.start)+' · Länge '+fmt(olen(o));
  const sv=(id,v,txt)=>{if(document.activeElement!==$(id))$(id).value=v;$(id+'V').textContent=txt};
  renderMotion('ov');
  $('#oBlend').value=o.blend||'normal';$('#oRound').checked=!!o.round;$('#oBorder').checked=!!o.border;
  const k=o.key||{};$('#oKey').checked=!!k.on;sv('#oSim',Math.round((k.sim??.12)*100),Math.round((k.sim??.12)*100));sv('#oSoft',Math.round((k.soft??.08)*100),Math.round((k.soft??.08)*100));
  $('#oKeySw').style.background=k.col?'rgb('+k.col.map(v=>Math.round(v*255)).join(',')+')':'#1fbf3a';
  sv('#oVol',Math.round((o.vol??1)*100),Math.round((o.vol??1)*100)+' %');$('#oMute').checked=!!o.mute;
  $('#oPick').setAttribute('aria-pressed',S.pick==='key');$('#oBg').checked=!!o.bg;$('#oBgFine').hidden=!o.bg;$('#oBgEdge').value=o.bgEdge??3;$('#oBgEdgeV').textContent=(o.bgEdge??3)+' px';$('#oBgSmooth').value=Math.round((o.bgSmooth??.5)*100);$('#oBgSmoothV').textContent=Math.round((o.bgSmooth??.5)*100)+' %';
}
function renderAudio(){$('#aLoud').checked=!!OUT.loud;$('#mDuck').checked=!!(S.music&&S.music.duck);$('#aNormAll').disabled=!S.clips.length}
const mbuf=new Float32Array(1024);let mpk=0;
function meter(){const cn=$('#meter'),x=cn.getContext('2d'),W=cn.width,H=cn.height;let v=0;
  if(S.playing&&analyser){analyser.getFloatTimeDomainData(mbuf);let pk=0;for(let i=0;i<mbuf.length;i++){const a=Math.abs(mbuf[i]);if(a>pk)pk=a}v=clamp((20*Math.log10(pk+1e-6)+48)/48,0,1)}
  mpk=Math.max(v,mpk-.015);x.fillStyle='#120a1d';x.fillRect(0,0,W,H);const gr=x.createLinearGradient(0,H,0,0);gr.addColorStop(0,'#2fb9a6');gr.addColorStop(.72,'#e3dfa0');gr.addColorStop(.92,'#ff5a4f');x.fillStyle=gr;x.fillRect(0,H-v*H,W,v*H);if(mpk>0){x.fillStyle='#fff';x.fillRect(0,Math.round(H-mpk*H),W,2)}}
function renderFormat(){setRadio('aspect',OUT.aspect);setRadio('bg',OUT.bg);setRadio('fit',OUT.fit)}

/* ---------- timeline ---------- */
let C={};
function readColors(){const p=$('#probe'),get=v=>{p.style.color='var('+v+')';return getComputedStyle(p).color};C={line:get('--line'),ink:get('--ink'),mute:get('--mute'),cut:ACC2,panel:get('--panel'),stone:get('--stone'),pearl:get('--pearl')}}
function rr(x,y,w,h,r){r=Math.min(r,w/2,h/2);tg.beginPath();tg.moveTo(x+r,y);tg.arcTo(x+w,y,x+w,y+h,r);tg.arcTo(x+w,y+h,x,y+h,r);tg.arcTo(x,y+h,x,y,r);tg.arcTo(x,y,x+w,y,r);tg.closePath()}
function cutText(t,max){if(tg.measureText(t).width<=max)return t;while(t.length>1&&tg.measureText(t+'…').width>max)t=t.slice(0,-1);return t.length>1?t+'…':''}
function layoutTL(){
  let mv=0,ma=-1;S.ovs.forEach(o=>{if((o.lane||0)>mv)mv=o.lane||0});S.auds.forEach(a=>{if((a.lane||0)>ma)ma=a.lane||0});
  if(dragLane&&dragLane.k==='o')mv=Math.max(mv,dragLane.l);if(dragLane&&dragLane.k==='a')ma=Math.max(ma,dragLane.l);
  NV=clamp(mv+1,1,MAXL);NA=ma<0?0:clamp(ma+1,1,MAXL);OH=NV>2?24:30;
  CY=OY+NV*(OH+4)+2;const audH=NA?NA*(AH+4)+4:0,fixed=CY+6+MH+6+audH;CH=Math.max(46,TLH-fixed);MY=CY+CH+6;TLHR=CY+CH+6+MH+6+audH;
  if(tlc.style.height!==TLHR+'px')tlc.style.height=TLHR+'px'}
const ovY=l=>OY+(NV-1-(l||0))*(OH+4),audY=l=>MY+MH+4+(l||0)*(AH+4);
function drawTL(){
  layoutTL();try{drawNav()}catch(e){}const dpr=devicePixelRatio||1,W=tlWrap.clientWidth,H=TLHR;TW=W;if(!W)return;
  if(tlc.width!==Math.round(W*dpr)||tlc.height!==Math.round(H*dpr)){tlc.width=Math.round(W*dpr);tlc.height=Math.round(H*dpr);tlc.style.width=W+'px'}
  const T=total();if(T&&S.pps<minPps()-1e-6){S.pps=minPps();$('#zoom').value=zFromPps(S.pps)}space.style.width=Math.max(W,T*S.pps+PAD*2+(T*S.pps>W-PAD-60?240:0))+'px';
  tg.setTransform(dpr,0,0,dpr,0,0);tg.clearRect(0,0,W,H);
  const x0=tlWrap.scrollLeft,X=t=>PAD+t*S.pps-x0;
  tg.font='500 12px "Pixelify Sans",Manrope,system-ui,sans-serif';tg.textBaseline='middle';tg.fillStyle=C.mute;tg.strokeStyle=C.line;tg.lineWidth=1;
  const steps=[.1,.25,.5,1,2,5,10,15,30,60,120,300,600],st=steps.find(s=>s*S.pps>=78)||600;
  const tA=Math.max(0,Math.floor((x0-PAD)/S.pps/st)*st),tB=(x0+W)/S.pps;
  tg.beginPath();
  for(let t=tA;t<=tB+st;t+=st){const x=Math.round(X(t))+.5;tg.moveTo(x,RUL-9);tg.lineTo(x,RUL);tg.fillText(fmtR(t,st),x+4,9);for(let k=1;k<4;k++){const xm=Math.round(X(t+st*k/4))+.5;tg.moveTo(xm,RUL-4);tg.lineTo(xm,RUL)}}
  tg.moveTo(0,RUL+.5);tg.lineTo(W,RUL+.5);tg.stroke();
  tg.fillStyle='rgba(255,255,255,.03)';[[TY,TH],...Array.from({length:NV},(_,l)=>[ovY(l),OH]),[CY,CH],[MY,MH],...Array.from({length:NA},(_,l)=>[audY(l),AH])].forEach(([y,h])=>{rr(GUT+6,y-2,W-GUT-12,h+4,10);tg.fill()});
  let a=0;
  S.clips.forEach(c=>{const d=len(c),x=X(a),w=d*S.pps;a+=d;if(x>W||x+w<0)return;clipDraw(c,src(c.src),x,CY,w,CH,W)});
  if(drag&&drag.type==='move'&&drag.moved){const xi=Math.round(X(startOf(drag.drop)));tg.fillStyle=C.cut;tg.fillRect(xi-2,CY-6,4,CH+12)}
  // transition markers
  a=0;S.clips.forEach((c,i)=>{if(i>0){const x=X(a);if(x>GUT-10&&x<W+10){const y=CY+CH-15,has=c.tr&&c.tr.type!=='none';tg.fillStyle=has?C.cut:'rgba(18,10,29,.88)';rr(x-9,y-9,18,18,3);tg.fill();tg.strokeStyle=has?'#fff':C.stone;tg.lineWidth=1.6;tg.beginPath();
    if(has){tg.moveTo(x-5,y-4);tg.lineTo(x+5,y+4);tg.lineTo(x+5,y-4);tg.lineTo(x-5,y+4);tg.closePath()}else{tg.moveTo(x-4,y);tg.lineTo(x+4,y);tg.moveTo(x,y-4);tg.lineTo(x,y+4)}tg.stroke();tg.lineWidth=1}}a+=len(c)});
  // overlays
  for(const o of S.ovs){const s=src(o.src);if(!s)continue;const OYl=ovY(o.lane);const xs=X(o.start),w=Math.max(6,olen(o)*S.pps);if(xs>W||xs+w<0)continue;
    tg.save();rr(xs,OYl,w,OH,8);tg.fillStyle=s.color;tg.fill();tg.clip();
    if(SET.thumbs&&s.thumbs.length){const tw=OH*(s.w/s.h||16/9);for(let j=Math.max(0,Math.floor(-xs/tw));xs+j*tw<Math.min(W,xs+w);j++){const t=o.in+(j*tw+tw/2)/S.pps,th=s.thumbs[Math.min(s.thumbs.length-1,Math.floor(t/s.thumbStep))];if(th)tg.drawImage(th,xs+j*tw,OYl,tw,OH)}}
    if(w>40){tg.font='700 11px Manrope,system-ui,sans-serif';const lb=cutText('▣ '+srcName(s)+(o.key&&o.key.on?' · Key':'')+(o.blend&&o.blend!=='normal'?' · '+o.blend:''),w-20);if(lb){const lw=tg.measureText(lb).width;tg.fillStyle='rgba(10,4,18,.72)';rr(xs+5,OYl+6,lw+10,17,2);tg.fill();tg.fillStyle='#fff';tg.fillText(lb,xs+10,OYl+15)}}
    if(w>26){tg.fillStyle='rgba(255,255,255,.95)';rr(xs+3,OYl+OH/2-8,3,16,1);tg.fill();rr(xs+w-6,OYl+OH/2-8,3,16,1);tg.fill()}
    tg.restore();if(o.id===S.osel){tg.strokeStyle='#fff';tg.lineWidth=2.5;rr(xs,OYl,w,OH,8);tg.stroke();tg.lineWidth=1}}
  // in/out
  if(hasRange()){const a=Math.max(GUT,X(S.inP)),b=X(Math.min(S.outP,T));if(b>a){tg.save();tg.fillStyle=C.cut;tg.globalAlpha=.16;tg.fillRect(a,RUL,b-a,H-RUL);tg.globalAlpha=1;tg.fillStyle=C.cut;tg.fillRect(a,RUL-6,b-a,6);const lb='Markiert '+fmt(S.outP-S.inP);tg.font='700 11px Manrope,sans-serif';const lw=tg.measureText(lb).width;if(b-a>lw+16){tg.fillStyle='rgba(10,4,18,.8)';rr(a+6,RUL+4,lw+12,18,4);tg.fill();tg.fillStyle='#fff';tg.fillText(lb,a+12,RUL+14)}tg.restore()}}
  if(S.inP!=null||S.outP!=null){const a=X(S.inP??0),b=X(S.outP??T);tg.fillStyle='rgba(255,255,255,.14)';tg.fillRect(Math.max(GUT,a),RUL-6,Math.max(0,b-Math.max(GUT,a)),6);tg.fillStyle='rgba(255,255,255,.05)';tg.fillRect(Math.max(GUT,a),RUL,Math.max(0,b-Math.max(GUT,a)),H-RUL);
    tg.fillStyle='#fff';tg.font='700 10px Manrope,sans-serif';if(S.inP!=null&&a>GUT){tg.fillRect(a,RUL-14,2,H);tg.fillText('I',a+4,RUL-9)}if(S.outP!=null&&b>GUT){tg.fillRect(b-2,RUL-14,2,H);tg.fillText('O',b-12,RUL-9)}}
  // keyframes of selection
  {const c=curClip(),o=S.ovs.find(k=>k.id===S.osel),dia=(x,y)=>{tg.beginPath();tg.moveTo(x,y-5);tg.lineTo(x+5,y);tg.lineTo(x,y+5);tg.lineTo(x-5,y);tg.closePath();tg.fill();tg.stroke()};tg.fillStyle='#fff';tg.strokeStyle='#1a0d26';tg.lineWidth=1.5;
    if(c){const i=S.clips.indexOf(c),st=startOf(i);allKeys(c).forEach(k=>{const tt=st+(k-c.in)/sp(c);if(tt>=st-.001&&tt<=st+len(c)+.001){const x=X(tt);if(x>GUT)dia(x,CY+CH*.6-8)}})}
    if(o)allKeys(o).forEach(k=>{const tt=o.start+(k-o.in);if(tt>=o.start&&tt<=o.start+olen(o)){const x=X(tt);if(x>GUT)dia(x,ovY(o.lane)+OH/2)}});tg.lineWidth=1}
  // markers
  for(const m of S.markers){const x=Math.round(X(m.t))+.5;if(x<GUT||x>W)continue;tg.fillStyle=m.color;tg.beginPath();tg.moveTo(x-5,11);tg.lineTo(x+5,11);tg.lineTo(x+5,19);tg.lineTo(x,24);tg.lineTo(x-5,19);tg.closePath();tg.fill();
    if(m.id===S.msel){tg.strokeStyle='#fff';tg.lineWidth=1.5;tg.stroke();tg.lineWidth=1}tg.globalAlpha=.35;tg.fillRect(x-.5,RUL,1,H-RUL);tg.globalAlpha=1}
  // texts and stickers
  for(const x of S.texts){const xs=X(x.start),w=Math.max(6,x.dur*S.pps);if(xs>W||xs+w<0)continue;
    tg.fillStyle=x.mask?'#8f8aa3':x.sticker?'#3fbfae':(x.color||'#e3dfa0');tg.globalAlpha=.92;rr(xs,TY,w,TH,7);tg.fill();tg.globalAlpha=1;
    if(w>24){tg.fillStyle='#1a0d26';tg.font='700 12px Manrope,system-ui,sans-serif,'+EMOJI;const lb=cutText(x.mask?(x.mask==='pixel'?'▦ Verpixeln':'◌ Weichzeichnen'):x.sticker?x.text:'T  '+x.text,w-12);if(lb)tg.fillText(lb,xs+6,TY+TH/2+.5)}
    if(x.id===S.tsel){tg.strokeStyle='#fff';tg.lineWidth=2;rr(xs,TY,w,TH,7);tg.stroke();tg.lineWidth=1}}
  // music
  if(S.music){const m=S.music,xs=X(0),w=m.dur*S.pps;tg.save();rr(xs,MY,w,MH,8);tg.fillStyle='#17695e';tg.fill();tg.clip();
    if(SET.waves&&m.peaks){tg.fillStyle='rgba(200,255,245,.85)';const mid=MY+MH/2,a0=Math.max(xs,0),a1=Math.min(xs+w,W);for(let px=a0;px<a1;px+=2){const t=(px-xs)/S.pps,v=m.peaks[Math.floor(t*m.peakRate)]||0,hh=Math.max(1,v*(MH-8));tg.fillRect(px,mid-hh/2,1.4,hh)}}
    const xe=X(T);if(xe<xs+w){tg.fillStyle='rgba(18,10,29,.72)';tg.fillRect(xe,MY,xs+w-xe,MH)}
    tg.font='700 11px Manrope,system-ui,sans-serif';const bx=Math.max(xs,GUT)+6,lb=cutText('♪ '+m.name+' · '+Math.round(m.vol*100)+' %',Math.min(w,W)-20);if(lb){const lw=tg.measureText(lb).width;tg.fillStyle='rgba(10,4,18,.72)';rr(bx,MY+8,lw+12,18,2);tg.fill();tg.fillStyle='#fff';tg.fillText(lb,bx+6,MY+17.5)}
    tg.restore()}
  // audio clips
  for(const ac2 of S.auds){const s=src(ac2.src);if(!s)continue;const y=audY(ac2.lane),xs=X(ac2.start),w=Math.max(6,olen(ac2)*S.pps);if(xs>W||xs+w<0)continue;
    tg.save();rr(xs,y,w,AH,8);tg.fillStyle=ac2.mute?'#3a3346':'#1e5a8a';tg.fill();tg.clip();
    if(SET.waves&&s.peaks){tg.fillStyle='rgba(205,232,255,.85)';const mid=y+AH/2,a0=Math.max(xs,GUT),a1=Math.min(xs+w,W);for(let px=a0;px<a1;px+=2){const lt=(px-xs)/S.pps,st=ac2.in+lt,v=(s.peaks[Math.floor(st*s.peakRate)]||0)*Math.min(2,kv(ac2,'vol',st,ac2.vol??1))*afade(ac2,lt),hh=Math.max(1,Math.min(1,v)*(AH-8));tg.fillRect(px,mid-hh/2,1.4,hh)}}
    if(ac2.fin){tg.fillStyle='rgba(0,0,0,.35)';tg.beginPath();tg.moveTo(xs,y);tg.lineTo(xs+ac2.fin*S.pps,y);tg.lineTo(xs,y+AH);tg.closePath();tg.fill()}
    if(ac2.fout){const xe=xs+w;tg.fillStyle='rgba(0,0,0,.35)';tg.beginPath();tg.moveTo(xe,y);tg.lineTo(xe-ac2.fout*S.pps,y);tg.lineTo(xe,y+AH);tg.closePath();tg.fill()}
    if(w>40){tg.font='700 11px Manrope,system-ui,sans-serif';const lb=cutText('♫ '+srcName(s)+(ac2.nr?' · Entrauscht':'')+(ac2.mute?' · stumm':''),w-20);if(lb){const lw=tg.measureText(lb).width;tg.fillStyle='rgba(10,4,18,.72)';rr(xs+5,y+6,lw+10,17,2);tg.fill();tg.fillStyle='#fff';tg.fillText(lb,xs+10,y+15)}}
    if(w>26){tg.fillStyle='rgba(255,255,255,.95)';rr(xs+3,y+AH/2-8,3,16,1);tg.fill();rr(xs+w-6,y+AH/2-8,3,16,1);tg.fill()}
    tg.restore();if(ac2.id===S.asel){tg.strokeStyle='#fff';tg.lineWidth=2.5;rr(xs,y,w,AH,8);tg.stroke();tg.lineWidth=1;
      tg.fillStyle='#fff';tg.strokeStyle='#1a0d26';allKeys(ac2).forEach(k=>{const tt=ac2.start+(k-ac2.in);if(tt>=ac2.start&&tt<=ac2.start+olen(ac2)){const x=X(tt);if(x>GUT){tg.beginPath();tg.moveTo(x,y+AH/2-5);tg.lineTo(x+5,y+AH/2);tg.lineTo(x,y+AH/2+5);tg.lineTo(x-5,y+AH/2);tg.closePath();tg.fill();tg.stroke()}}})}}
  if(dragLane){const y=dragLane.k==='o'?ovY(dragLane.l):audY(dragLane.l),hh=dragLane.k==='o'?OH:AH;tg.strokeStyle=C.cut;tg.setLineDash([5,4]);rr(GUT+6,y-2,W-GUT-12,hh+4,10);tg.stroke();tg.setLineDash([])}
  if(dropHint){const x=X(dropHint.t);tg.save();tg.fillStyle=C.cut;tg.globalAlpha=.9;if(dropHint.k==='c'){tg.fillRect(x-2,CY-4,4,CH+8)}else{const y=dropHint.k==='o'?(dropHint.l>=NV?OY-6:ovY(dropHint.l)):(dropHint.l>=NA?audY(NA):audY(dropHint.l)),hh=dropHint.k==='o'?OH:AH;tg.globalAlpha=.35;tg.fillRect(x,y,Math.max(40,3*S.pps),hh);tg.globalAlpha=.9;tg.fillRect(x-1,y-2,3,hh+4)}tg.restore()}
  if(!S.clips.length){tg.save();tg.fillStyle=C.mute;tg.font='700 14px Manrope,system-ui,sans-serif';tg.textAlign='center';tg.fillText(S.sources.length?'Zieh Videos oder Bilder aus den Medien hierher':'Füg links unter „Medien“ Videos hinzu und zieh sie hierher',(GUT+W)/2,CY+CH/2+5);tg.restore()}
  // playhead
  const px=Math.round(X(S.t))+.5;
  if(px>GUT){tg.save();tg.shadowColor=C.cut;tg.shadowBlur=8;tg.strokeStyle=C.cut;tg.lineWidth=2;tg.beginPath();tg.moveTo(px,6);tg.lineTo(px,H);tg.stroke();tg.restore();tg.lineWidth=1;
    tg.fillStyle=C.cut;tg.beginPath();tg.moveTo(px-6,1);tg.lineTo(px+6,1);tg.lineTo(px+6,7);tg.lineTo(px,13);tg.lineTo(px-6,7);tg.closePath();tg.fill()}
  // track labels
  tg.fillStyle='rgba(20,12,34,.94)';tg.fillRect(0,0,GUT,H);tg.fillStyle='rgba(255,255,255,.09)';tg.fillRect(GUT,0,1,H);
  tg.textAlign='center';tg.font='700 11px Manrope,system-ui,sans-serif';
  [['Text',TY+TH/2,S.texts.length],...Array.from({length:NV},(_,l)=>[NV>1?'V'+(l+2):'Overlay',ovY(l)+OH/2,S.ovs.some(o=>(o.lane||0)===l)]),['Video',CY+CH/2,S.clips.length],['Musik',MY+MH/2,S.music],...Array.from({length:NA},(_,l)=>['A'+(l+1),audY(l)+AH/2,S.auds.some(a=>(a.lane||0)===l)])].forEach(([l,y,on])=>{tg.fillStyle=on?C.stone:C.mute;tg.fillText(l,GUT/2,y+.5)});
  tg.textAlign='start';
}
function clipDraw(c,s,x,y,w,h,W){
  const ghost=drag&&drag.type==='move'&&drag.moved&&drag.id===c.id,k=sp(c);
  tg.save();tg.globalAlpha=ghost?.35:1;rr(x+1,y,Math.max(2,w-2),h,9);tg.fillStyle=s.color;tg.fill();tg.clip();
  const vh=Math.round(h*.6);
  if(SET.thumbs&&s.thumbs.length){const r=s.w&&s.h?s.w/s.h:16/9,tw=vh*r,k0=Math.max(0,Math.floor(-x/tw));
    for(let j=k0;x+j*tw<Math.min(W,x+w);j++){const t=c.freeze?c.at:c.in+(j*tw+tw/2)/S.pps*k,th=s.thumbs[Math.min(s.thumbs.length-1,Math.floor(t/s.thumbStep))];if(th)tg.drawImage(th,x+j*tw,y,tw,vh)}}
  const F=FILTERS.find(q=>q.id===c.filter);if(F&&F.tint){tg.fillStyle=F.tint;tg.fillRect(x,y,w,vh)}
  const wy=y+vh,wh=h-vh;tg.fillStyle='rgba(0,0,0,.30)';tg.fillRect(x,wy,w,wh);
  if(SET.waves&&s.peaks&&!c.mute&&!isStill(c)){tg.fillStyle='rgba(255,255,255,.88)';const mid=wy+wh/2,xs=Math.max(x,0),xe=Math.min(x+w,W),vs=Math.min(1.6,c.vol);
    for(let px=xs;px<xe;px+=2){const t=c.in+(px-x)/S.pps*k,v=s.peaks[Math.floor(t*s.peakRate)]||0,hh=Math.max(1,Math.min(wh-4,v*(wh-8)*vs));tg.fillRect(px,mid-hh/2,1.4,hh)}}
  if(c.fin>0){const fw=c.fin*S.pps,gr=tg.createLinearGradient(x,0,x+fw,0);gr.addColorStop(0,'rgba(0,0,0,.75)');gr.addColorStop(1,'rgba(0,0,0,0)');tg.fillStyle=gr;tg.fillRect(x,y,fw,h)}
  if(c.fout>0){const fw=c.fout*S.pps,gr=tg.createLinearGradient(x+w-fw,0,x+w,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.75)');tg.fillStyle=gr;tg.fillRect(x+w-fw,y,fw,h)}
  if(w>40){tg.font='700 11px Manrope,system-ui,sans-serif';
    const tags=(c.freeze?' · ❄ Standbild':c.still?' · Bild':'')+(k!==1&&!isStill(c)?' · '+num(k)+'×':'')+(c.mute?' · stumm':c.vol!==1?' · '+Math.round(c.vol*100)+' %':'')+((c.fx&&c.fx!=='none')||(c.filter&&c.filter!=='none')?' · ✦':'')+(needGrade(c)?' · ◐':'')+(c.bass||c.treb||c.voice?' · EQ':'');
    const label=cutText(srcName(s)+' · '+fmt(len(c))+tags,w-26);if(label){const lw=tg.measureText(label).width;tg.fillStyle='rgba(10,4,18,.72)';rr(x+6,y+5,lw+12,18,2);tg.fill();tg.fillStyle='#fff';tg.fillText(label,x+12,y+14.5)}}
  if(w>26){tg.fillStyle='rgba(255,255,255,.95)';rr(x+4,y+vh/2-11,4,22,2);tg.fill();rr(x+w-8,y+vh/2-11,4,22,2);tg.fill()}
  tg.restore();
  if(S.sel===c.id){tg.strokeStyle='#fff';tg.lineWidth=2.5;rr(x+1,y,Math.max(2,w-2),h,9);tg.stroke();tg.lineWidth=1}
}
function hit(ex,ey){
  if(ex<GUT)return{zone:'none',t:0};
  const x=ex+tlWrap.scrollLeft-PAD,t=x/S.pps;
  if(ey<RUL){const m=S.markers.find(q=>Math.abs(q.t*S.pps-x)<7&&ey>8);if(m)return{zone:'marker',m,t};return{zone:'ruler',t}}
  if(ey>=OY-3&&ey<=OY+NV*(OH+4)){const ln=clamp(NV-1-Math.floor((ey-OY+2)/(OH+4)),0,NV-1);for(let i=S.ovs.length-1;i>=0;i--){const o=S.ovs[i];if((o.lane||0)!==ln)continue;const x1=o.start*S.pps,x2=x1+Math.max(6,olen(o)*S.pps);
      if(x>=x1&&x<=x2){const e=Math.min(7,(x2-x1)/3);return{zone:x<x1+e?'oL':x>x2-e?'oR':'obody',o,t}}}return{zone:'empty',t}}
  if(ey>=TY-3&&ey<=TY+TH+3){for(let i=S.texts.length-1;i>=0;i--){const k=S.texts[i],x1=k.start*S.pps,x2=x1+Math.max(6,k.dur*S.pps);
      if(x>=x1&&x<=x2){const e=Math.min(7,(x2-x1)/3);return{zone:x<x1+e?'tL':x>x2-e?'tR':'tbody',k,t}}}return{zone:'empty',t}}
  if(ey>=CY-3&&ey<=CY+CH+3){
    if(ey>=CY+CH-26){let a=0;for(let i=0;i<S.clips.length;i++){if(i>0&&Math.abs(x-a*S.pps)<11)return{zone:'trans',i,c:S.clips[i],t};a+=len(S.clips[i])}}
    let a=0;
    for(let i=0;i<S.clips.length;i++){const c=S.clips[i],d=len(c),x1=a*S.pps,x2=(a+d)*S.pps;a+=d;
      if(x>=x1&&x<=x2){const e=Math.min(9,(x2-x1)/3);if(x<x1+e)return{zone:'L',i,c,t};if(x>x2-e)return{zone:'R',i,c,t};return{zone:'body',i,c,t}}}}
  if(NA&&ey>=MY+MH+2&&ey<=audY(NA-1)+AH+3){const ln=clamp(Math.floor((ey-MY-MH-2)/(AH+4)),0,NA-1);for(let i=S.auds.length-1;i>=0;i--){const a=S.auds[i];if((a.lane||0)!==ln)continue;const x1=a.start*S.pps,x2=x1+Math.max(6,olen(a)*S.pps);if(x>=x1&&x<=x2){const e=Math.min(7,(x2-x1)/3);return{zone:x<x1+e?'aL':x>x2-e?'aR':'abody',a,t}}}return{zone:'empty',t}}
  return{zone:'empty',t};
}
function laneAt(k,ey){const id=drag&&drag.id,mx=list=>list.reduce((m,o)=>o.id===id?m:Math.max(m,o.lane||0),-1);if(k==='o'){if(ey<OY)return Math.min(MAXL-1,mx(S.ovs)+1);return clamp(NV-1-Math.floor((ey-OY+2)/(OH+4)),0,NV-1)}const top=MY+MH+2;if(ey<top)return 0;return clamp(Math.floor((ey-top)/(AH+4)),0,Math.min(MAXL-1,mx(S.auds)+1))}
function snapT(t,skipId){
  if(!SET.snap)return t;
  const th=8/S.pps;let best=t,bd=th;
  const cand=[S.t,0,total()];let a=0;S.clips.forEach(c=>{a+=len(c);cand.push(a)});S.texts.forEach(k=>{if(k.id!==skipId)cand.push(k.start,k.start+k.dur)});S.ovs.forEach(o=>{if(o.id!==skipId)cand.push(o.start,o.start+olen(o))});S.auds.forEach(a=>{if(a.id!==skipId)cand.push(a.start,a.start+olen(a))});S.markers.forEach(m=>cand.push(m.t));
  for(const c of cand){const d=Math.abs(c-t);if(d<bd){bd=d;best=c}}return best;
}
tlc.addEventListener('pointerdown',e=>{
  if(exporting||e.button>0)return;const h=hit(e.offsetX,e.offsetY);if(h.zone==='none')return;tlc.setPointerCapture(e.pointerId);const sn=snap();
  if(h.zone==='ruler'){drag={type:'scrub'};setTime(h.t)}
  else if(h.zone==='empty'){if(S.playing)stop();drag={type:'mark',a:snapT(h.t),x:e.clientX,moved:false,t:h.t}}
  else if(h.zone==='marker'){S.msel=h.m.id;S.sel=null;S.tsel=null;S.osel=null;drag=null;setTime(h.m.t);ui();return}
  else if(h.zone[0]==='o'){if(S.playing)stop();drag={type:h.zone,id:h.o.id,x:e.clientX,y:e.clientY,start:h.o.start,in:h.o.in,out:h.o.out,lane:h.o.lane||0,snap:sn,t:h.t,moved:false};selOv(h.o.id)}
  else if(h.zone[0]==='a'){if(S.playing)stop();drag={type:h.zone,id:h.a.id,x:e.clientX,y:e.clientY,start:h.a.start,in:h.a.in,out:h.a.out,lane:h.a.lane||0,snap:sn,t:h.t,moved:false};selAud(h.a.id)}
  else if(h.zone==='trans'){S.sel=h.c.id;S.tsel=null;openTab('trans');drag=null;setTime(startOf(h.i)+.01);ui();return}
  else if(S.tool==='razor'&&(h.zone==='L'||h.zone==='R'||h.zone==='body')){if(S.playing)stop();const{b}=(()=>{commit('Mit Klinge geschnitten');return splitAt(h.t)||{}})();if(b){S.sel=b.id;after(h.t)}else{hist.pop();toast('Zu nah an der Kante.')}drag=null;return}
  else if(S.tool==='slip'&&(h.zone==='body'||h.zone==='L'||h.zone==='R')){if(S.playing)stop();drag={type:'slip',id:h.c.id,x:e.clientX,in:h.c.in,out:h.c.out,snap:sn};selClip(h.c.id)}
  else if(S.tool==='roll'&&((h.zone==='L'&&h.i>0)||(h.zone==='R'&&h.i<S.clips.length-1))){if(S.playing)stop();const ia=h.zone==='L'?h.i-1:h.i,A=S.clips[ia],B=S.clips[ia+1];drag={type:'roll',a:A.id,b:B.id,x:e.clientX,aOut:A.out,bIn:B.in,snap:sn};selClip(B.id)}
  else if(S.tool==='rate'&&h.zone==='R'){if(S.playing)stop();drag={type:'rate',id:h.c.id,x:e.clientX,len:len(h.c),snap:sn};selClip(h.c.id)}
  else if(h.zone==='L'||h.zone==='R'){if(S.playing)stop();drag={type:h.zone,id:h.c.id,x:e.clientX,in:h.c.in,out:h.c.out,snap:sn};selClip(h.c.id)}
  else if(h.zone==='body'){drag={type:'move',id:h.c.id,from:h.i,x:e.clientX,moved:false,snap:sn,t:h.t,drop:h.i};selClip(h.c.id)}
  else{drag={type:h.zone,id:h.k.id,x:e.clientX,start:h.k.start,dur:h.k.dur,snap:sn,t:h.t,moved:false};selText(h.k.id)}
  ui();
});
tlc.addEventListener('pointermove',e=>{
  if(!drag){const h=hit(e.offsetX,e.offsetY);if(S.tool!=='sel'&&/^(L|R|body)$/.test(h.zone)){tlc.style.cursor=S.tool==='razor'?'crosshair':S.tool==='slip'?'ew-resize':(S.tool==='roll'||S.tool==='rate')&&h.zone!=='body'?'col-resize':'not-allowed';return}tlc.style.cursor=h.zone==='none'?'default':h.zone==='trans'||h.zone==='marker'?'pointer':/^(L|R|tL|tR|oL|oR)$/.test(h.zone)?'ew-resize':/body$/.test(h.zone)?'grab':'pointer';return}
  const dt=(e.clientX-(drag.x||0))/S.pps,T=total();
  if(drag.type==='scrub'){setTime(hit(Math.max(GUT,e.offsetX),0).t);return}
  if(drag.type==='mark'){if(Math.abs(e.clientX-drag.x)>4)drag.moved=true;if(!drag.moved)return;const t=clamp(snapT(hit(Math.max(GUT,e.offsetX),0).t),0,total());S.inP=Math.min(drag.a,t);S.outP=Math.max(drag.a,t);drawTL();return}
  if(drag.type[0]==='o'||drag.type[0]==='a'){const isA=drag.type[0]==='a',o=(isA?S.auds:S.ovs).find(q=>q.id===drag.id);if(!o)return;if(Math.abs(e.clientX-drag.x)>3||Math.abs(e.clientY-drag.y)>6)drag.moved=true;const L0=drag.out-drag.in;
    if(drag.type==='obody'||drag.type==='abody'){let ns=snapT(drag.start+dt,o.id);const ne=snapT(drag.start+dt+L0,o.id);if(ns===drag.start+dt&&ne!==drag.start+dt+L0)ns=ne-L0;o.start=clamp(ns,0,Math.max(0,T-.2));if(Math.abs(e.clientY-drag.y)>6){const l=laneAt(isA?'a':'o',e.offsetY);o.lane=l;dragLane={k:isA?'a':'o',l}}}
    else if(drag.type==='oL'||drag.type==='aL'){let ds=snapT(drag.start+dt,o.id)-drag.start;ds=clamp(ds,Math.max(-drag.in,-drag.start),L0-.2);o.start=drag.start+ds;o.in=drag.in+ds}
    else{const ne=snapT(drag.start+L0+dt,o.id);o.out=clamp(drag.in+(ne-drag.start),drag.in+.2,src(o.src).dur)}
    S.t=clamp(drag.type==='oR'||drag.type==='aR'?o.start+olen(o)-.02:o.start,0,T);showAt(S.t);ui();return}
  if(drag.type[0]==='t'){const k=S.texts.find(q=>q.id===drag.id);if(!k)return;if(Math.abs(e.clientX-drag.x)>3)drag.moved=true;
    if(drag.type==='tbody'){let ns=snapT(drag.start+dt,k.id);const ne=snapT(drag.start+dt+k.dur,k.id);if(ns===drag.start+dt&&ne!==drag.start+dt+k.dur)ns=ne-k.dur;k.start=clamp(ns,0,Math.max(0,T-.2))}
    else if(drag.type==='tL'){const ns=clamp(snapT(drag.start+dt,k.id),0,drag.start+drag.dur-.3);k.dur=drag.start+drag.dur-ns;k.start=ns}
    else k.dur=clamp(snapT(drag.start+drag.dur+dt,k.id)-k.start,.3,Math.max(.3,T-k.start+5));
    S.t=clamp(drag.type==='tR'?k.start+k.dur-.02:k.start,0,T);showAt(S.t);ui();return}
  if(drag.type==='roll'){const A=S.clips.find(q=>q.id===drag.a),B=S.clips.find(q=>q.id===drag.b);if(!A||!B)return;let d=dt;const sa=src(A.src),lo=Math.max((A.in+.1-drag.aOut)/sp(A),(0-drag.bIn)/sp(B)),hi=Math.min((sa.dur-drag.aOut)/sp(A),(B.out-.1-drag.bIn)/sp(B));d=clamp(d,lo,hi);A.out=drag.aOut+d*sp(A);B.in=drag.bIn+d*sp(B);showSrc(A.src,A.out-.02);ui();return}
  const c=S.clips.find(q=>q.id===drag.id);
  if(drag.type==='slip'){const L0=drag.out-drag.in,sd=src(c.src).dur;const ni=clamp(drag.in-dt*sp(c),0,Math.max(0,sd-L0));c.in=ni;c.out=ni+L0;showSrc(c.src,c.in);ui();return}
  if(drag.type==='rate'){const nl=Math.max(.1,drag.len+dt);c.speed=+clamp((c.out-c.in)/nl,.1,10).toFixed(3);ui();return}
  if(drag.type==='L'){c.in=clamp(drag.in+dt*sp(c),0,c.out-.1);showSrc(c.src,c.in);ui()}
  else if(drag.type==='R'){c.out=clamp(drag.out+dt*sp(c),c.in+.1,src(c.src).dur);showSrc(c.src,c.out-.02);ui()}
  else if(drag.type==='move'){
    if(Math.abs(e.clientX-drag.x)>5)drag.moved=true;
    if(drag.moved){tlc.style.cursor='grabbing';const t=hit(e.offsetX,0).t;let k=0;S.clips.forEach((q,j)=>{if(t>startOf(j)+len(q)/2)k=j+1});drag.drop=k;drawTL()}
  }
});
function endDrag(){
  dragLane=null;if(!drag)return;
  if(drag.type==='mark'){const d=drag;drag=null;if(!d.moved){S.sel=null;S.tsel=null;S.osel=null;S.asel=null;if(hasRange()&&!(d.t>=S.inP&&d.t<=S.outP)){S.inP=S.outP=null;renderRange()}setTime(d.t);ui()}else{if(!hasRange()){S.inP=S.outP=null}renderRange();ui();if(hasRange())toast('Bereich markiert ('+fmt(S.outP-S.inP)+'). Rechtsklick für Aktionen, oder sag der KI, was damit passieren soll.')}return}const d=drag;drag=null;const changed=snap()!==d.snap;
  if(d.type==='L'||d.type==='R'){if(changed)H(d.snap,'Clip getrimmt');after()}
  else if(['slip','roll','rate'].includes(d.type)){if(changed)H(d.snap,{slip:'Slip',roll:'Schnitt gerollt',rate:'Tempo gedehnt'}[d.type]);after()}
  else if(d.type==='move'){
    if(d.moved){let to=d.drop;if(to>d.from)to--;if(to!==d.from){H(d.snap,'Clip verschoben');const[m]=S.clips.splice(d.from,1);S.clips.splice(to,0,m);after(startOf(to))}else drawTL()}
    else setTime(d.t);
  }
  else if(d.type&&(d.type[0]==='t'||d.type[0]==='o'||d.type[0]==='a')){dragLane=null;if(changed)H(d.snap,d.type[0]==='t'?'Text verschoben':d.type[0]==='a'?'Audio verschoben':'Overlay verschoben');else setTime(d.t)}
  ui();
}
tlc.addEventListener('pointerup',endDrag);tlc.addEventListener('pointercancel',endDrag);
tlWrap.addEventListener('scroll',drawTL);
tlWrap.addEventListener('wheel',e=>{
  const k=e.deltaMode===1?40:e.deltaMode===2?tlWrap.clientWidth*.9:1,dx=e.deltaX*k,dy=e.deltaY*k; // Mausrad in Zeilen (Firefox) oder Seiten umrechnen
  if(e.ctrlKey||e.metaKey||e.altKey){e.preventDefault();zoomBy(Math.exp(-dy*.002),e.clientX-tlWrap.getBoundingClientRect().left)}
  else{e.preventDefault();tlWrap.scrollLeft+=Math.abs(dy)>Math.abs(dx)?dy*1.5:dx}
},{passive:false});
// Mittlere Maustaste oder Leertaste + Ziehen: Timeline verschieben
let pan=null,spaceDown=false;
addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&e.target===document.body)spaceDown=true});addEventListener('keyup',e=>{if(e.code==='Space')spaceDown=false});
tlc.addEventListener('pointerdown',e=>{if(e.button===1||(e.button===0&&spaceDown&&!S.playing)){e.preventDefault();e.stopImmediatePropagation();pan={x:e.clientX,s:tlWrap.scrollLeft};tlc.setPointerCapture(e.pointerId);tlc.style.cursor='grabbing'}},true);
tlc.addEventListener('pointermove',e=>{if(pan){e.stopImmediatePropagation();tlWrap.scrollLeft=pan.s-(e.clientX-pan.x)}},true);
const endPan=e=>{if(pan){e.stopImmediatePropagation();pan=null;tlc.style.cursor=''}};tlc.addEventListener('pointerup',endPan,true);tlc.addEventListener('pointercancel',endPan,true);
tlc.addEventListener('auxclick',e=>{if(e.button===1)e.preventDefault()});
// Übersicht unter der Timeline: ganzes Projekt, sichtbarer Ausschnitt zum Ziehen
const nav=$('#tlNav'),nx=nav.getContext('2d');let navDrag=null;
function drawNav(){const T=total(),dpr=devicePixelRatio||1,W=nav.clientWidth,H=nav.clientHeight;if(!W)return;if(nav.width!==Math.round(W*dpr)||nav.height!==Math.round(H*dpr)){nav.width=Math.round(W*dpr);nav.height=Math.round(H*dpr)}
  nx.setTransform(dpr,0,0,dpr,0,0);nx.clearRect(0,0,W,H);nx.fillStyle='rgba(255,255,255,.05)';nx.beginPath();nx.roundRect(0,0,W,H,6);nx.fill();if(!T)return;
  const sx=t=>t/T*W;let a=0;S.clips.forEach(c=>{const L0=len(c),s0=src(c.src);nx.fillStyle=c.id===S.sel?'#fff':(s0&&s0.color)||C.cut;nx.globalAlpha=c.id===S.sel?.9:.75;nx.fillRect(sx(a)+.5,5,Math.max(1,sx(L0)-1),H-10);a+=L0});nx.globalAlpha=1;
  nx.fillStyle=C.cut;S.markers.forEach(m=>nx.fillRect(sx(m.t),2,1,H-4));
  const v0=(tlWrap.scrollLeft-PAD)/S.pps,v1=v0+(tlWrap.clientWidth)/S.pps,x0=clamp(sx(v0),0,W),x1=clamp(sx(v1),0,W);
  nx.strokeStyle='#fff';nx.lineWidth=2;nx.fillStyle='rgba(255,255,255,.14)';nx.beginPath();nx.roundRect(x0+1,1,Math.max(8,x1-x0-2),H-2,5);nx.fill();nx.stroke();
  nx.fillStyle=C.pearl||'#3fd6c0';nx.fillRect(sx(S.t)-1,0,2,H)}
function navTo(e,keep){const T=total();if(!T)return;const r=nav.getBoundingClientRect(),t=(e.clientX-r.left)/r.width*T,vw=tlWrap.clientWidth/S.pps;const v0=keep!=null?t-keep:t-vw/2;tlWrap.scrollLeft=Math.max(0,v0*S.pps+PAD);drawTL()}
nav.addEventListener('pointerdown',e=>{const T=total();if(!T)return;const r=nav.getBoundingClientRect(),t=(e.clientX-r.left)/r.width*T,v0=(tlWrap.scrollLeft-PAD)/S.pps,v1=v0+tlWrap.clientWidth/S.pps;navDrag=t>=v0&&t<=v1?t-v0:null;if(navDrag==null){navTo(e);navDrag=tlWrap.clientWidth/S.pps/2}nav.setPointerCapture(e.pointerId)});
nav.addEventListener('pointermove',e=>{if(navDrag!=null)navTo(e,navDrag)});nav.addEventListener('pointerup',()=>navDrag=null);nav.addEventListener('pointercancel',()=>navDrag=null);
nav.addEventListener('wheel',e=>{e.preventDefault();zoomBy(Math.exp(-(e.deltaMode===1?e.deltaY*40:e.deltaY)*.002))},{passive:false});
const MAXPPS=400,minPps=()=>{const T=total();return T?clamp((tlWrap.clientWidth-PAD-40)/T,.02,MAXPPS):4};
const ppsFromZ=z=>{const m=minPps();return m*Math.pow(MAXPPS/m,z/100)},zFromPps=p=>{const m=minPps();return m>=MAXPPS?0:clamp(Math.log(p/m)/Math.log(MAXPPS/m)*100,0,100)};
function followHead(){if(!S.playing||exporting||pan||navDrag!=null)return;const x=PAD+S.t*S.pps-tlWrap.scrollLeft,w=tlWrap.clientWidth;if(x>w-60||x<GUT){tlWrap.scrollLeft=Math.max(0,PAD+S.t*S.pps-w*.25)}}
function setPps(p,anchor){const ax=anchor??TW/2,t=(tlWrap.scrollLeft+ax-PAD)/S.pps;S.pps=clamp(p,minPps(),MAXPPS);$('#zoom').value=zFromPps(S.pps);drawTL();tlWrap.scrollLeft=Math.max(0,t*S.pps+PAD-ax);drawTL()}
function zoomBy(f,anchor){setPps(S.pps*f,anchor)}
function fitZoom(){const T=total();if(!T)return;S.pps=minPps();$('#zoom').value=zFromPps(S.pps);tlWrap.scrollLeft=0;drawTL()}

/* ---------- drag texts in the preview ---------- */
function toCanvas(e){const r=cv.getBoundingClientRect(),W=cv.width,H=cv.height,s=Math.min(r.width/W,r.height/H),ox=(r.width-W*s)/2,oy=(r.height-H*s)/2;return[(e.clientX-r.left-ox)/s,(e.clientY-r.top-oy)/s,s]}
function rectAt(x,y,s){const m=10/s;return[...rects].reverse().find(q=>x>=q.x0-m&&x<=q.x1+m&&y>=q.y0-m&&y<=q.y1+m)}
const pk=document.createElement('canvas'),pkx=pk.getContext('2d',{willReadFrequently:true});pk.width=pk.height=1;
function pickKey(x,y){const o=S.ovs.find(k=>k.id===S.osel),r=o&&rects.find(q=>q.id===o.id);S.pick=false;
  if(!o||!r||x<r.x0||x>r.x1||y<r.y0||y>r.y1){toast('Klick auf das Overlay selbst, um eine Farbe zu wählen.');renderOv();return}
  const el=ovObj(o).el,u=(x-r.x0)/(r.x1-r.x0),v=(y-r.y0)/(r.y1-r.y0);pkx.drawImage(el,u*el.videoWidth,v*el.videoHeight,1,1,0,0,1,1);const d=pkx.getImageData(0,0,1,1).data;
  commit();o.key={on:true,col:[d[0]/255,d[1]/255,d[2]/255],sim:o.key?.sim??.12,soft:o.key?.soft??.08};ui();showAt(S.t);toast('Farbe entfernt. Mit „Toleranz“ machst du es genauer.')}
cv.addEventListener('pointerdown',e=>{
  if(exporting||!S.clips.length)return;const[x,y,s]=toCanvas(e);
  if(S.pick==='key'){pickKey(x,y);return}
  if(S.pick==='hsl'){pickHsl(x,y);return}
  const r=rectAt(x,y,s);
  if(!r){if(S.tsel||S.osel||S.selVid){S.tsel=null;S.osel=null;S.selVid=false;ui();showAt(S.t)}return}
  if(S.playing)stop();
  if(r.type==='c'){const c=S.clips.find(q=>q.id===r.id);if(!c)return;if(S.sel!==c.id||!S.selVid){selClip(c.id)}S.selVid=true;S.tsel=null;S.osel=null;
    const W=cv.width,H=cv.height,x1=Math.min(W-2,r.x1),y1=Math.min(H-2,r.y1),hs=Math.max(22/s,W*.02),corner=Math.abs(x-x1)<hs&&Math.abs(y-y1)<hs,cx=(r.x0+r.x1)/2,cy=(r.y0+r.y1)/2;
    pdrag={kind:'c',mode:corner?'scale':'move',id:c.id,st:r.st,sx:x,sy:y,ox:kv(c,'px',r.st,0),oy:kv(c,'py',r.st,0),oz:kv(c,'zoom',r.st,1),cx,cy,d0:Math.hypot(x-cx,y-cy)||1,snap:snap()};cv.setPointerCapture(e.pointerId);ui();showAt(S.t);return}
  S.selVid=false;
  if(r.type==='o'){const o=S.ovs.find(q=>q.id===r.id);if(!o)return;selOv(o.id);const hs=18/s,corner=Math.abs(x-r.x1)<hs&&Math.abs(y-r.y1)<hs;
    const os=o.in+clamp(S.t-o.start,0,olen(o)),ox=kv(o,'x',os,.76),oy=kv(o,'y',os,.74);pdrag={kind:'o',mode:corner?'scale':'move',id:o.id,sx:x,sy:y,ox,oy,os:kv(o,'scale',os,.36),st:os,d0:Math.hypot(x-ox*cv.width,y-oy*cv.height)||1,snap:snap()}}
  else if(r.type==='m'){const k=S.texts.find(q=>q.id===r.id);if(!k)return;selText(k.id);const hs=18/s,corner=Math.abs(x-r.x1)<hs&&Math.abs(y-r.y1)<hs;pdrag={kind:'m',mode:corner?'size':'move',id:k.id,sx:x,sy:y,ox:k.x,oy:k.y,snap:snap()}}
  else{const k=S.texts.find(q=>q.id===r.id);if(!k)return;selText(k.id);pdrag={kind:'t',id:k.id,sx:x,sy:y,ox:k.x!=null?k.x:.5,oy:k.y!=null?k.y:POSY[k.pos]||POSY.unten,snap:snap()}}
  cv.setPointerCapture(e.pointerId);ui();showAt(S.t);
});
cv.addEventListener('pointermove',e=>{
  const[x,y,s]=toCanvas(e);
  if(!pdrag){if(S.pick){cv.style.cursor='crosshair';return}const r=S.clips.length&&rectAt(x,y,s);cv.style.cursor=!r?'default':r.type==='c'?(S.selVid&&S.sel===r.id&&Math.abs(x-Math.min(cv.width-2,r.x1))<Math.max(22/s,cv.width*.02)&&Math.abs(y-Math.min(cv.height-2,r.y1))<Math.max(22/s,cv.width*.02)?'nwse-resize':'grab'):(r.type==='o'||r.type==='m')&&Math.abs(x-r.x1)<18/s&&Math.abs(y-r.y1)<18/s?'nwse-resize':'move';return}
  if(pdrag.kind==='c'){const c=S.clips.find(q=>q.id===pdrag.id);if(!c)return;
    if(pdrag.mode==='scale')setKv(c,'zoom',pdrag.st,clamp(pdrag.oz*Math.hypot(x-pdrag.cx,y-pdrag.cy)/pdrag.d0,.2,4));
    else{let nx=pdrag.ox+(x-pdrag.sx)/(cv.width/2),ny=pdrag.oy+(y-pdrag.sy)/(cv.height/2);if(Math.abs(nx)<.025)nx=0;if(Math.abs(ny)<.025)ny=0;setKv(c,'px',pdrag.st,clamp(nx,-1,1));setKv(c,'py',pdrag.st,clamp(ny,-1,1))}
    frz.key=null;try{renderMotion('clip')}catch(e){}showAt(S.t);return}
  if(pdrag.kind==='m'){const k=S.texts.find(q=>q.id===pdrag.id);if(!k)return;if(pdrag.mode==='size'){k.w=clamp(Math.abs(x-k.x*cv.width)*2/cv.width,.02,1);k.h=clamp(Math.abs(y-k.y*cv.height)*2/cv.height,.02,1)}else{k.x=clamp(pdrag.ox+(x-pdrag.sx)/cv.width,0,1);k.y=clamp(pdrag.oy+(y-pdrag.sy)/cv.height,0,1)}showAt(S.t);return}
  if(pdrag.kind==='o'){const o=S.ovs.find(q=>q.id===pdrag.id);if(!o)return;
    if(pdrag.mode==='scale'){setKv(o,'scale',pdrag.st,clamp(pdrag.os*Math.hypot(x-pdrag.ox*cv.width,y-pdrag.oy*cv.height)/pdrag.d0,.05,1.5))}
    else{let nx=pdrag.ox+(x-pdrag.sx)/cv.width,ny=pdrag.oy+(y-pdrag.sy)/cv.height;if(Math.abs(nx-.5)<.015)nx=.5;if(Math.abs(ny-.5)<.015)ny=.5;setKv(o,'x',pdrag.st,clamp(nx,-.2,1.2));setKv(o,'y',pdrag.st,clamp(ny,-.2,1.2))}
    renderOv();renderMotion('ov');showAt(S.t);return}
  const k=S.texts.find(q=>q.id===pdrag.id);if(!k)return;
  let nx=pdrag.ox+(x-pdrag.sx)/cv.width,ny=pdrag.oy+(y-pdrag.sy)/cv.height;
  if(Math.abs(nx-.5)<.015)nx=.5;if(Math.abs(ny-.5)<.015)ny=.5;
  k.x=clamp(nx,0,1);k.y=clamp(ny,0,1);k.pos='frei';showAt(S.t);
});
const endP=()=>{if(!pdrag)return;if(snap()!==pdrag.snap)H(pdrag.snap,pdrag.kind==='c'?(pdrag.mode==='scale'?'Video skaliert':'Video verschoben'):pdrag.kind==='o'?'Overlay bewegt':'Text bewegt');pdrag=null;ui()};
let wheelSnap=null,wheelT=0;
cv.addEventListener('wheel',e=>{if(exporting||!S.clips.length||pdrag)return;const L=locate(S.t);if(!L)return;e.preventDefault();if(S.playing)stop();const c=L.c,st=clipSrcT(c,L.local);
  if(!wheelSnap)wheelSnap=snap();clearTimeout(wheelT);wheelT=setTimeout(()=>{if(snap()!==wheelSnap)H(wheelSnap,'Video skaliert');wheelSnap=null;ui()},400);
  if(S.sel!==c.id)selClip(c.id);S.selVid=true;setKv(c,'zoom',st,clamp(kv(c,'zoom',st,1)*Math.exp(-e.deltaY*.0015),.2,4));frz.key=null;try{renderMotion('clip')}catch(e){}showAt(S.t)},{passive:false});
cv.addEventListener('dblclick',e=>{const[x,y,s]=toCanvas(e),r=rectAt(x,y,s);if(!r||r.type!=='c')return;const c=S.clips.find(q=>q.id===r.id);if(!c)return;commit('Video zurückgesetzt');setKv(c,'px',r.st,0);setKv(c,'py',r.st,0);setKv(c,'zoom',r.st,1);frz.key=null;try{renderMotion('clip')}catch(e){}ui();showAt(S.t);toast('Position und Größe zurückgesetzt.')});
cv.addEventListener('pointerup',endP);cv.addEventListener('pointercancel',endP);

/* ---------- export ---------- */
const MIMES=[['mp4','video/mp4;codecs=avc1.640028,mp4a.40.2','MP4 (H.264)'],['mp4','video/mp4;codecs=avc1,mp4a.40.2','MP4 (H.264)'],['mp4','video/mp4','MP4'],['webm','video/webm;codecs=vp9,opus','WebM (VP9)'],['webm','video/webm;codecs=vp8,opus','WebM (VP8)'],['webm','video/webm','WebM']];
const avail={};
if(window.MediaRecorder)for(const[ext,m,l]of MIMES)if(!avail[ext]&&MediaRecorder.isTypeSupported(m))avail[ext]={m,l};
$('#oFmt').innerHTML=Object.entries(avail).map(([k,v])=>'<option value="'+k+'">'+v.l+'</option>').join('')+'<option value="gif">GIF (animiert, ohne Ton)</option>';
OUT.fmt=avail.mp4?'mp4':avail.webm?'webm':'';
function sizeNote(){const[w,h]=outSize(true);$('#oSize').textContent='Ergibt '+w+' × '+h+' Pixel im Format '+(OUT.aspect==='auto'?'wie das Original':OUT.aspect)+', '+OUT.fps+' fps, etwa '+Math.round(brOf()/1e6)+' Mbit/s.'}
let batch=null;
async function exportVideo(job){
  if(!S.clips.length){toast('Füg erst ein Video hinzu.');return}
  if(!job){const rs=scopeRanges();batch=rs.length>1?{list:rs,i:0,saved:0,failed:0}:null;job=rs[0]}
  if(OUT.fmt==='gif'){exportGif(job);return}
  const f=avail[OUT.fmt];if(!f){toast('Dein Browser kann hier kein Video aufnehmen. Nimm Chrome oder Edge.');return}
  stop();audio();try{await ac?.resume()}catch(e){}
  S.sel=null;S.tsel=null;sizeCanvas(true);draw(null);
  const tracks=[...cv.captureStream(OUT.fps).getVideoTracks()];tracks.forEach(t=>{try{t.contentHint='detail'}catch(e){}});if(dest)tracks.push(...dest.stream.getAudioTracks());
  let rec;try{rec=new MediaRecorder(new MediaStream(tracks),{mimeType:f.m,videoBitsPerSecond:brOf(),audioBitsPerSecond:(+OUT.abr||256)*1000})}catch(e){toast('Export konnte nicht starten: '+e.message);return}
  const chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  const a0=job.a,full=job.a<=0&&job.b>=total()-1e-3;
  exporting={rec,chunks,ext:OUT.fmt,mime:f.m,cancel:false,a:a0,end:full?null:job.b,n:job.n};$('#runTitle')&&($('#runTitle').textContent=batch?'Clip '+(batch.i+1)+' von '+batch.list.length+' wird exportiert …':'Video wird exportiert …');nrPost({type:'mode',export:true});
  if(monitor)monitor.gain.value=OUT.listen&&!S.muted?SET.vol/100:0;
  $('#mRun').hidden=false;
  rec.start(500);rec.pause();
  S.t=a0;S.playing=true;ui();lReset();await enter(a0);loop();
}
async function finishExport(){
  const ex=exporting;if(!ex)return;
  await new Promise(r=>{ex.rec.onstop=r;if(ex.rec.state!=='inactive')ex.rec.stop();else r()});
  exporting=null;nrPost({type:'mode',export:false});monGain();$('#mRun').hidden=true;sizeCanvas();
  if(ex.cancel){batch=null;toast('Export abgebrochen.');ui();return}
  if(ex.end!=null)ex.dur=ex.end-(ex.a||0);
  const blob=new Blob(ex.chunks,{type:ex.mime.split(';')[0]});
  if(result)URL.revokeObjectURL(result.url);
  const base=(curP&&curP.name||'endercut').replace(/[^\p{L}\p{N} _-]+/gu,'').trim().replace(/\s+/g,'-').slice(0,40)||'endercut';
  result={blob,url:URL.createObjectURL(blob),name:base+(ex.n&&(batch||ex.end!=null)?'-Clip-'+String(ex.n).padStart(2,'0'):'')+'-'+stamp().slice(0,-2)+'.'+ex.ext};
  if(batch){let ok=true;await saveBlob(result.name,result.blob,result.url,m=>{if(!/^Gespeichert|Falls kein Download/.test(m))ok=false});ok?batch.saved++:batch.failed++;batch.i++;
    if(batch.i<batch.list.length){exportVideo(batch.list[batch.i]);return}
    const b=batch;batch=null;$('#doneVid').hidden=false;$('#doneImg').hidden=true;$('#doneVid').src=result.url;$('#doneTxt').textContent=b.saved+' von '+b.list.length+' Clips gespeichert'+(b.failed?' ('+b.failed+' nicht gespeichert)':'')+'. Unten siehst du den letzten.';$('#saveMsg').textContent='';$('#mDone').hidden=false;ui();return}
  $('#doneVid').hidden=false;$('#doneImg').hidden=true;$('#doneVid').src=result.url;$('#doneTxt').textContent=result.name+' · '+fmt(ex.dur??total())+' · '+(blob.size/1048576).toFixed(1)+' MB';
  $('#saveMsg').textContent='';$('#mDone').hidden=false;ui();
}
async function saveBlob(name,blob,url,msg){
  const dl=await DLP;
  if(dl){try{await dl.save({filename:name,data:blob});msg('Gespeichert. Du findest die Datei in deinem Download-Ordner.')}
    catch(e){msg(e&&e.code==='declined'?'Speichern abgebrochen.':'Speichern ging nicht ('+(e&&(e.message||e.code))+').')}}
  else{const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();msg('Falls kein Download startet: Rechtsklick → „Speichern unter …“.')}
}
function saveResult(){if(result)saveBlob(result.name,result.blob,result.url,m=>$('#saveMsg').textContent=m)}
function snapshot(){
  if(!S.clips.length)return;if(S.playing)stop();hideSel=true;sizeCanvas(true);
  const L=locate(S.t);if(L){const el=src(L.c.src).el;draw(el)}hideSel=false;
  cv.toBlob(b=>{sizeCanvas();showAt(S.t);if(!b){toast('Standbild ging nicht.');return}const u=URL.createObjectURL(b);saveBlob('endercut-standbild-'+stamp()+'.png',b,u,toast)},'image/png');
}

/* ---------- test video ---------- */
async function demo(){
  if(!window.MediaRecorder){toast('Dein Browser kann kein Testvideo erzeugen.');return}
  const b=$('#demoBtn');b.disabled=true;b.textContent='Erzeuge … 6 s';
  audio();try{await ac.resume()}catch(e){}
  const[c,x]=mk();c.width=1280;c.height=720;
  const ad=ac.createMediaStreamDestination(),osc=ac.createOscillator(),gn=ac.createGain();gn.gain.value=0;osc.connect(gn).connect(ad);osc.start();
  const t0a=ac.currentTime+.05;for(let i=0;i<6;i++){osc.frequency.setValueAtTime(440+i*110,t0a+i);gn.gain.setValueAtTime(.35,t0a+i);gn.gain.setValueAtTime(0,t0a+i+.18)}
  const mime=['video/webm;codecs=vp8,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m))||'';
  const r=new MediaRecorder(new MediaStream([...c.captureStream(30).getVideoTracks(),...ad.stream.getAudioTracks()]),mime?{mimeType:mime}:{});
  const ch=[];r.ondataavailable=e=>{if(e.data.size)ch.push(e.data)};
  const scenes=[['Szene A','#5a1f8f'],['Szene B','#1f7f72'],['Szene C','#8a8440']];
  const t0=performance.now();r.start(200);
  await new Promise(res=>{(function f(){const t=(performance.now()-t0)/1000,sc=scenes[Math.min(2,Math.floor(t/2))];
    x.fillStyle=sc[1];x.fillRect(0,0,1280,720);x.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<8;i++)x.fillRect(((i*180+t*240)%1440)-160,0,80,720);
    x.fillStyle='#fff';x.font='800 120px Manrope,sans-serif';x.textAlign='center';x.fillText(sc[0],640,330);
    x.font='700 64px Manrope,sans-serif';x.fillText(t.toFixed(2)+' s',640,450);
    x.fillStyle='#b24bf3';x.fillRect(0,690,1280*Math.min(1,t/6),30);
    b.textContent='Erzeuge … '+Math.max(0,Math.ceil(6-t))+' s';
    if(t<6)requestAnimationFrame(f);else res()})()});
  r.stop();await once(r,'stop',3000);osc.stop();
  b.disabled=false;b.textContent='Testvideo erzeugen';
  await addFiles([new File(ch,'testvideo.webm',{type:'video/webm'})],{place:true});
}

/* ---------- projects ---------- */
let DESK=null;const DESKP=(window.claude&&window.claude.use)?window.claude.use('desktop').then(d=>(DESK=d)).catch(()=>null):Promise.resolve(null);
const fsName=k=>k.replace(/[:\\/]/g,'_');
function makeFSDB(root){const fs=DESK.fs,base=root.trim().replace(/[\\/]+$/,'')||'~/Documents/EnderCut',P=(...a)=>a.join('/'),pd=id=>P(base,id),mk=k=>{const[i,...r]=k.split(':');return[i,fsName(r.join(':'))]};
  const F={db:true,kind:'folder',root:base,
    async open(){await fs.mkdir(base,{recursive:true})},
    async all(){const out=[];let es=[];try{es=await fs.readdir(base)}catch(e){return out}for(const e of es){if(!e.isDirectory)continue;try{out.push(JSON.parse(await fs.readFile(P(base,e.name,'project.json'),'utf8')))}catch(x){}}return out},
    async get(id){return JSON.parse(await fs.readFile(P(pd(id),'project.json'),'utf8'))},
    async put(p){await fs.mkdir(P(pd(p.id),'media'),{recursive:true});const t=P(pd(p.id),'project.json.tmp');await fs.writeFile(t,JSON.stringify(p),'utf8');await fs.rename(t,P(pd(p.id),'project.json'))},
    async del(id){try{await DESK.shell.trashItem(pd(id))}catch(e){await fs.rm(pd(id),{recursive:true,force:true})}},
    async putMedia(k,b){const[i,n]=mk(k);await fs.mkdir(P(pd(i),'media'),{recursive:true});await fs.writeFile(P(pd(i),'media',n),new Uint8Array(await b.arrayBuffer()))},
    async getMedia(k){const[i,n]=mk(k);try{return new Blob([await fs.readFile(P(pd(i),'media',n))])}catch(e){return undefined}},
    async delMedia(k){const[i,n]=mk(k);try{await fs.rm(P(pd(i),'media',n),{force:true})}catch(e){}},
    async delMediaOf(id){try{await fs.rm(P(pd(id),'media'),{recursive:true,force:true})}catch(e){}},
    async clearAll(){let es=[];try{es=await fs.readdir(base)}catch(e){}for(const e of es)if(e.isDirectory&&/^p[a-z0-9]+$/.test(e.name))await F.del(e.name)}};
  return F}
async function migrate(from,to){const ps=await from.all();let n=0;for(const p of ps){await to.put(p);
  const keys=[...(p.sources||[]).filter(x=>x.stored).map(x=>x.id),...(p.music&&p.music.stored?['music']:[]),...(p.luts||[]).map(l=>'lut:'+l.id)];
  for(const k of keys){try{const b=await from.getMedia(p.id+':'+k);if(b)await to.putMedia(p.id+':'+k,b)}catch(e){}}n++;toast('Kopiere Projekte … '+n+' von '+ps.length)}return n}
const DEF_OUT={...OUT};
let view='home',curP=null,loading=false,saveT=0,projects=[],missing=[];
const IDB={db:null,kind:'app',
  clearAll(){return Promise.all([IDB.tx('projects','readwrite',s=>s.clear()),IDB.tx('media','readwrite',s=>s.clear())])},
  open(){return new Promise((res,rej)=>{let q;try{q=indexedDB.open('endercutt',1)}catch(e){rej(e);return}
    q.onupgradeneeded=()=>{const d=q.result;if(!d.objectStoreNames.contains('projects'))d.createObjectStore('projects',{keyPath:'id'});if(!d.objectStoreNames.contains('media'))d.createObjectStore('media')};
    q.onsuccess=()=>{IDB.db=q.result;res()};q.onerror=()=>rej(q.error);q.onblocked=()=>rej(new Error('blocked'))})},
  tx(store,mode,fn){return new Promise((res,rej)=>{let t;try{t=IDB.db.transaction(store,mode)}catch(e){rej(e);return}const r=fn(t.objectStore(store));let out;if(r)r.onsuccess=()=>out=r.result;t.oncomplete=()=>res(out);t.onerror=t.onabort=()=>rej(t.error)})},
  all(){return IDB.tx('projects','readonly',s=>s.getAll())},
  get(id){return IDB.tx('projects','readonly',s=>s.get(id))},
  put(p){return IDB.tx('projects','readwrite',s=>s.put(p))},
  del(id){return IDB.tx('projects','readwrite',s=>s.delete(id))},
  putMedia(k,b){return IDB.tx('media','readwrite',s=>s.put(b,k))},
  getMedia(k){return IDB.tx('media','readonly',s=>s.get(k))},
  delMedia(k){return IDB.tx('media','readwrite',s=>s.delete(k))},
  delMediaOf(pid){return IDB.tx('media','readwrite',s=>s.delete(IDBKeyRange.bound(pid+':',pid+':￿')))}
};
let DB=IDB,storeWarn=false;
function storeMedia(key,f,o){
  if(!curP||!DB.db)return;const pid=curP.id;
  DB.putMedia(pid+':'+key,f).then(()=>{o.stored=true;if(curP&&curP.id===pid)dirty()}).catch(()=>{o.stored=false;toast(o.name+' ist zu groß zum Speichern. Beim nächsten Öffnen musst du die Datei neu auswählen.')});
}
function dirty(){if(!curP||loading)return;$('#saveState').textContent=DB.db?'Speichert …':'Wird nicht gespeichert';clearTimeout(saveT);if(DB.db)saveT=setTimeout(saveNow,700)}
function projThumb(){if(!S.clips.length)return null;try{if(!S.playing&&!exporting){const L=locate(S.t);if(L){hideSel=true;try{draw(src(L.c.src).el)}catch(e){}hideSel=false}}const c=document.createElement('canvas');c.width=320;c.height=Math.round(320*cv.height/cv.width);c.getContext('2d').drawImage(cv,0,0,c.width,c.height);const u=c.toDataURL('image/jpeg',.8);if(!S.playing&&!exporting)showAt(S.t);return u}catch(e){hideSel=false;return null}}
async function saveNow(){
  clearTimeout(saveT);if(!curP||!DB.db||loading)return;const p=curP;
  Object.assign(p,{updated:Date.now(),uidN,clips:S.clips,texts:S.texts,ovs:S.ovs,auds:S.auds,markers:S.markers,luts:Object.entries(S.luts).map(([id,l])=>({id,name:l.name,stored:!!l.stored})),out:{...OUT},dur:total(),nClips:S.clips.length,
    sources:S.sources.map(s=>({id:s.id,type:s.type||'video',name:s.name,label:s.label||'',note:s.note||'',w:s.w,h:s.h,dur:s.dur,color:s.color,stored:!!s.stored})),
    music:S.music?{name:S.music.name,vol:S.music.vol,fade:S.music.fade,duck:!!S.music.duck,stored:!!S.music.stored}:null});
  if(!S.playing){const th=projThumb();if(th)p.thumb=th}
  {const sn=snap();p.backups=p.backups||[];const last=p.backups[p.backups.length-1];if(S.clips.length&&(!last||(Date.now()-last.at>90e3&&last.s!==sn))){p.backups.push({at:Date.now(),s:sn,l:hist.length?hist[hist.length-1].l:'Gespeichert',n:S.clips.length,d:total()});if(p.backups.length>15)p.backups.splice(0,p.backups.length-15)}}
  try{await DB.put(JSON.parse(JSON.stringify(p)));if(curP===p)$('#saveState').textContent='Gespeichert'}catch(e){$('#saveState').textContent='Speichern fehlgeschlagen'}
}
function resetEditor(){
  stop();clearTimeout(saveT);
  S.sources.forEach(s=>{if(s.el){s.el.pause();setGain(s,0);unhook(s);if(s.el.remove)s.el.remove();s.el.removeAttribute&&s.el.removeAttribute('src')}if(s.url)URL.revokeObjectURL(s.url);s.file=null});
  if(S.music){S.music.el.pause();setGain(S.music,0);S.music.el.remove();URL.revokeObjectURL(S.music.url)}
  ovEls.forEach(x=>{x.el.pause();setGain(x,0);unhook(x);x.el.remove()});ovEls.clear();audEls.forEach(x=>{x.el.pause();setGain(x,0);unhook(x);x.el.remove()});audEls.clear();dlNodes.length=0;segClear();
  Object.assign(S,{inP:null,outP:null,sources:[],clips:[],texts:[],ovs:[],auds:[],asel:null,markers:[],luts:{},music:null,sel:null,tsel:null,osel:null,msel:null,t:0,bypass:false,pick:false,duckV:1});hist=[];fut=[];uidN=0;frz.key=null;
  Object.assign(OUT,DEF_OUT);syncOut();routeComp();openTab('media');renderMedia();draw(null);
}
function migrateOut(o){o={...o};if(o.preset&&!o.aspect){const m={'1920x1080':'16:9','1280x720':'16:9','2560x1440':'16:9','1080x1920':'9:16','1080x1080':'1:1'};o.aspect=m[o.preset]||'auto';o.res=o.preset==='1280x720'?720:o.preset==='2560x1440'?1440:1080}delete o.preset;return o}
function migrateClip(c){return Object.assign(newClip(c.src,c.in,c.out),c)}
function syncOut(){if(typeof routeComp==='function')routeComp();$('#oFmt').value=OUT.fmt;$('#oRes').value=String(+OUT.res||0);$('#oFps').value=String(OUT.fps);$('#oAbr').value=String(OUT.abr||256);OUT.br=[8,16,24,40].reduce((a,b)=>Math.abs(b-OUT.br)<Math.abs(a-OUT.br)?b:a);$('#oBr').value=String(OUT.br);renderFormat()}
function showView(v){if(v==='editor'&&view!=='editor'&&!SET.toured&&!tourQueued){tourQueued=true;setTimeout(()=>{if(view==='editor'&&$('#tour').hidden&&!SET.toured)tourStart()},900)}view=v;$('#home').hidden=v!=='home';$('#editor').hidden=v!=='editor';$('#edHead').hidden=v!=='editor';$('#edActs').hidden=v!=='editor';$('#homeActs').hidden=v==='editor';$('.brand small').hidden=v==='editor';
  document.title=v==='editor'&&curP?curP.name+' – EnderCut':'EnderCut – Video-Editor';if(v==='editor')requestAnimationFrame(()=>{drawTL();fitZoom()})}
const newId=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
async function newProject(files,aspect){
  if(aspect===undefined&&SET.askTpl&&!(files&&files.length)){const a=await pickTpl();if(a===null)return;aspect=a}
  resetEditor();let n=projects.length+1;const names=new Set(projects.map(p=>p.name));while(names.has('Projekt '+n))n++;
  Object.assign(OUT,{aspect:aspect||SET.newAspect,bg:SET.newBg,res:+SET.newRes,fps:+SET.newFps,fmt:avail[SET.newFmt]?SET.newFmt:OUT.fmt});syncOut();
  curP={id:newId(),name:'Projekt '+n,created:Date.now(),updated:Date.now(),sources:[],clips:[],texts:[],music:null,out:{...OUT},thumb:null,dur:0,nClips:0};
  $('#pName').value=curP.name;showView('editor');ui();
  if(DB.db){try{await DB.put(curP)}catch(e){}try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}}
  if(files&&files.length)addFiles(files,{place:true});
}
async function openProject(id){
  let p=null;try{p=await DB.get(id)}catch(e){}if(!p){toast('Projekt nicht gefunden.');return}
  resetEditor();curP=p;loading=true;$('#pName').value=p.name;showView('editor');$('#saveState').textContent='Lädt …';
  uidN=p.uidN||0;Object.assign(OUT,migrateOut(p.out||{}));syncOut();routeComp();missing=[];
  for(const m of p.sources||[]){let b=null;if(m.stored){try{b=await DB.getMedia(p.id+':'+m.id)}catch(e){}}
    const s=b?await loadByType(b,m.name,m):null;if(!s)missing.push(m)}
  S.clips=(p.clips||[]).map(migrateClip);S.texts=p.texts||[];S.ovs=p.ovs||[];S.auds=p.auds||[];S.markers=p.markers||[];
  for(const l of p.luts||[]){try{const b=await DB.getMedia(p.id+':lut:'+l.id);if(b){S.luts[l.id]={name:l.name,stored:true,...parseCube(await b.text())}}}catch(e){}}
  if(p.music){let b=null;if(p.music.stored){try{b=await DB.getMedia(p.id+':music')}catch(e){}}if(b){await loadMusic(b,p.music.name,p.music);S.music.duck=!!p.music.duck}else toast('Die Musik „'+p.music.name+'“ fehlt. Füg sie unter Musik neu hinzu.')}
  loading=false;renderMedia();sizeCanvas();ui();fitZoom();showAt(0);$('#saveState').textContent='Gespeichert';
  if(missing.length)showMissing();
}
function showMissing(){
  $('#missList').innerHTML=missing.map(m=>'<li><div><b>'+esc(m.name)+'</b><span>'+fmt(m.dur)+' · '+m.w+'×'+m.h+'</span></div><button class="btn" data-relink="'+m.id+'">Datei wählen</button></li>').join('');
  $('#mMissing').hidden=!missing.length;
}
let relinkId=null;
$('#missList').addEventListener('click',e=>{const b=e.target.closest('[data-relink]');if(!b)return;relinkId=b.dataset.relink;$('#relinkFile').click()});
$('#relinkFile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';const m=missing.find(x=>x.id===relinkId);if(!f||!m)return;
  const s=await loadByType(f,f.name,{...m,stored:false});if(!s)return;storeMedia(s.id,f,s);missing=missing.filter(x=>x!==m);showMissing();renderMedia();sizeCanvas();ui();showAt(S.t);if(!missing.length)toast('Alle Videos sind wieder da.')});
$('#bSkipMissing').onclick=()=>{const ids=new Set(missing.map(m=>m.id));commit();S.clips=S.clips.filter(c=>!ids.has(c.src));S.ovs=S.ovs.filter(o=>!ids.has(o.src));S.auds=S.auds.filter(a=>!ids.has(a.src));missing=[];showMissing();after(0)};
async function goHome(){
  if(exporting)return;stop();await saveNow();
  resetEditor();curP=null;missing=[];$('#mMissing').hidden=true;showView('home');renderHome();
}
const rtf=new Intl.RelativeTimeFormat('de',{numeric:'auto'});
function ago(ts){const d=(ts-Date.now())/1000,a=Math.abs(d);if(a<60)return 'gerade eben';if(a<3600)return rtf.format(Math.round(d/60),'minute');if(a<86400)return rtf.format(Math.round(d/3600),'hour');if(a<86400*30)return rtf.format(Math.round(d/86400),'day');return new Date(ts).toLocaleDateString('de-DE')}
const fmtBytes=b=>b>1e9?num((b/1e9).toFixed(1))+' GB':Math.max(1,Math.round(b/1e6))+' MB';
async function renderHome(){
  if(DB.db){try{projects=await DB.all()}catch(e){projects=[]}}
  projects.sort((a,b)=>b.updated-a.updated);
  const q=($('#pSearch').value||'').trim().toLowerCase(),list=q?projects.filter(p=>p.name.toLowerCase().includes(q)):projects;
  $('#hEmpty').hidden=projects.length>0;$('#pGrid').hidden=false;$('#pSearchWrap').hidden=projects.length<5;
  $('#hInfo').textContent=projects.length?projects.length+(projects.length===1?' Projekt':' Projekte')+' · zuletzt bearbeitet '+ago(projects[0].updated):'Leg los mit deinem ersten Video.';
  $('#pGrid').innerHTML='<button class="pnew" id="bNewTile"><span>+</span>Neues Projekt</button>'+list.map(p=>'<article class="pcard"><button class="pthumb" data-open="'+esc(p.id)+'" aria-label="'+esc(p.name)+' öffnen">'+(p.thumb&&/^data:image\//.test(p.thumb)?'<img src="'+esc(p.thumb)+'" alt="">':'<i class="ph"></i>')+'<span class="pdur">'+fmt(p.dur||0).slice(0,-3)+'</span></button><div class="pmeta"><b title="'+esc(p.name)+'">'+esc(p.name)+'</b><span>'+ago(p.updated)+' · '+(p.nClips||0)+((p.nClips||0)===1?' Clip':' Clips')+'</span></div><div class="pact"><button class="tbtn" data-ren="'+esc(p.id)+'">Umbenennen</button><button class="tbtn" data-del="'+esc(p.id)+'">Löschen</button></div></article>').join('')+(q&&!list.length?'<p class="hint">Kein Projekt heißt so.</p>':'');
  if(!DB.db){$('#hStore').textContent='Hier können keine Projekte gespeichert werden. Du kannst trotzdem schneiden und exportieren.'}
  else if(DB.kind==='folder'){$('#hStore').textContent='Projekte werden im Ordner „'+DB.root+'“ auf deinem PC gespeichert.'}
  else{let t=(storeWarn?'Dein Projekte-Ordner ist hier nicht erreichbar (nur in der installierten EnderCut-App). Hier siehst du die Projekte aus dem App-Speicher. ':'Projekte und ihre Videos werden in dieser App gespeichert.');try{const e=await navigator.storage.estimate();if(e&&e.usage)t+=' Belegt: '+fmtBytes(e.usage)+'.'}catch(e){}$('#hStore').textContent=t}
}
let dlg=null;
function ask({title,text,value,ok,danger}){return new Promise(res=>{
  $('#dTitle').textContent=title;$('#dText').textContent=text||'';$('#dText').hidden=!text;const inp=$('#dInput');inp.hidden=value===undefined;if(value!==undefined)inp.value=value;
  const okb=$('#dOk');okb.textContent=ok;okb.classList.toggle('danger',!!danger);$('#mDialog').hidden=false;setTimeout(()=>(value!==undefined?(inp.focus(),inp.select()):okb.focus()),20);
  dlg=v=>{$('#mDialog').hidden=true;dlg=null;res(v)}})}
$('#dOk').onclick=()=>dlg&&dlg($('#dInput').hidden?true:$('#dInput').value.trim());
$('#dCancel').onclick=()=>dlg&&dlg(null);
$('#dInput').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#dOk').click()}});
function closeDialogs(){if(dlg){dlg(null);return true}return false}
$('#pGrid').addEventListener('click',async e=>{
  const o=e.target.closest('[data-open]'),rn=e.target.closest('[data-ren]'),dl=e.target.closest('[data-del]');
  if(e.target.closest('#bNewTile')){newProject();return}
  if(o){openProject(o.dataset.open);return}
  if(rn){const p=projects.find(x=>x.id===rn.dataset.ren);if(!p)return;const v=await ask({title:'Projekt umbenennen',value:p.name,ok:'Speichern'});if(v){p.name=v.slice(0,60);try{await DB.put(p)}catch(e){}renderHome()}return}
  if(dl){const p=projects.find(x=>x.id===dl.dataset.del);if(!p)return;const v=await ask({title:'„'+p.name+'“ löschen?',text:'Das Projekt und die darin gespeicherten Videos werden aus EnderCut gelöscht. Deine Originaldateien auf dem PC bleiben. Das lässt sich nicht rückgängig machen.',ok:'Löschen',danger:true});
    if(v){try{await DB.del(p.id);await DB.delMediaOf(p.id)}catch(e){}renderHome();toast('Projekt gelöscht.')}}
});

/* ---------- wiring ---------- */
$('#file').addEventListener('change',e=>{addFiles(e.target.files);e.target.value=''});
$('#musicFile').addEventListener('change',e=>{if(e.target.files[0])addMusic(e.target.files[0]);e.target.value=''});
$('#demoBtn').addEventListener('click',demo);
let dragDepth=0;
addEventListener('dragenter',e=>{e.preventDefault();dragDepth++;$(view==='home'?'#home':'#stage').classList.add('over')});
addEventListener('dragleave',()=>{if(--dragDepth<=0){dragDepth=0;$('#stage').classList.remove('over');$('#home').classList.remove('over')}});
addEventListener('dragover',e=>e.preventDefault());
// Medien in die Timeline ziehen: Hauptspur (zwischen Clips), Overlay-Spuren oder Audiospuren
let dropHint=null;
function dropTarget(e,type){const r=tlc.getBoundingClientRect(),ey=e.clientY-r.top,x=e.clientX-r.left+tlWrap.scrollLeft-PAD,t=Math.max(0,x/S.pps);
  if(type==='audio'){const l=ey>MY+MH?laneAt('a',ey):0;return{k:'a',t,l}}
  if(ey>=OY-3&&ey<CY-2){return{k:'o',t,l:ey<OY?Math.min(MAXL-1,NV):clamp(NV-1-Math.floor((ey-OY+2)/(OH+4)),0,NV-1)}}
  return{k:'c',t:boundaryAt(t)}}
const dragSrc=e=>{const d=e.dataTransfer;return d&&[...d.types].includes('application/x-endercut-src')};
tlWrap.addEventListener('dragover',e=>{const isSrc=dragSrc(e),isFile=e.dataTransfer&&[...e.dataTransfer.types].includes('Files');if(!isSrc&&!isFile)return;e.preventDefault();e.stopPropagation();e.dataTransfer.dropEffect='copy';
  const type=isSrc?(window.__dragType||'video'):'video';dropHint=dropTarget(e,type);drawTL()});
tlWrap.addEventListener('dragleave',e=>{if(!tlWrap.contains(e.relatedTarget)){dropHint=null;drawTL()}});
tlWrap.addEventListener('drop',async e=>{e.preventDefault();e.stopPropagation();const hint=dropHint;dropHint=null;dragDepth=0;$('#stage').classList.remove('over');
  if(dragSrc(e)){const id=e.dataTransfer.getData('application/x-endercut-src'),s=src(id);if(s&&hint)placeSource(s,hint)}
  else if(e.dataTransfer.files.length){const t=hint?hint.t:S.t;await addFiles(e.dataTransfer.files,{place:true,at:t})}drawTL()});
function placeSource(s,h){if(S.playing)stop();
  if(s.type==='audio'){const st=Math.max(0,h.t);commit('Audio eingefügt');const a={id:uid(),src:s.id,lane:h.l||0,start:st,in:0,out:s.dur,vol:1,fin:0,fout:0,mute:false,nr:0,voice:false};S.auds.push(a);S.asel=a.id;S.osel=S.sel=S.tsel=null;ui();toast('„'+(s.label||s.name)+'“ auf Spur A'+((a.lane||0)+1)+' gelegt.');return}
  if(h.k==='o'){const keep=S.tab;addOverlay(s.id,h.t,h.l);if(keep==='media')openTab('media');return}
  const c=s.type==='image'?Object.assign(newClip(s.id,0,+SET.imgDur||4),{still:true}):newClip(s.id,0,s.dur);const wasEmpty=!S.clips.length;commit('In Timeline gezogen');insertMain(h.t,c);shiftItems(h.t,len(c));S.sel=c.id;if(wasEmpty){S.t=0;sizeCanvas()}after(S.t);if(wasEmpty)fitZoom();toast('„'+(s.label||s.name)+'“ eingefügt bei '+fmt(h.t)+'.')}
addEventListener('drop',e=>{e.preventDefault();dragDepth=0;$('#stage').classList.remove('over');$('#home').classList.remove('over');if(!e.dataTransfer.files.length)return;if(view==='home')newProject(e.dataTransfer.files);else addFiles(e.dataTransfer.files)});
$('#bPlay').onclick=toggle;$('#bStart').onclick=()=>setTime(0);$('#bEnd').onclick=()=>setTime(total());
$('#bSplit').onclick=split;$('#bDel').onclick=del;$('#bQ').onclick=()=>trimTo('start');$('#bW').onclick=()=>trimTo('end');
$('#bUndo').onclick=undo;$('#bRedo').onclick=redo;$('#bFit').onclick=fitZoom;$('#bShot').onclick=snapshot;
$('#zoom').oninput=e=>setPps(ppsFromZ(+e.target.value));
$('#bMute').onclick=()=>{S.muted=!S.muted;audio();monGain();$('#muteIcon').innerHTML=S.muted?'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6" stroke="currentColor" stroke-width="2"/>':'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2"/>'};
$('#mediaList').addEventListener('dragstart',e=>{const li=e.target.closest('[data-drag]');if(!li)return;const s=src(li.dataset.drag);window.__dragType=s&&s.type==='audio'?'audio':'video';e.dataTransfer.setData('application/x-endercut-src',li.dataset.drag);e.dataTransfer.effectAllowed='copy';li.classList.add('dragging')});
$('#mediaList').addEventListener('dragend',e=>{const li=e.target.closest('[data-drag]');if(li)li.classList.remove('dragging');dropHint=null;drawTL()});
$('#mediaList').addEventListener('click',e=>{const me=e.target.closest('[data-medit]');if(me){editMedia(me.dataset.medit);return}const au=e.target.closest('[data-aud]');if(au){placeAudio(au.dataset.aud);return}const sv=e.target.closest('[data-srcv]');if(sv){openSrc(sv.dataset.srcv);return}const b=e.target.closest('[data-add]');if(b)addToEnd(b.dataset.add);const o=e.target.closest('[data-ov]');if(o)addOverlay(o.dataset.ov)});
$$('.rail button').forEach(b=>b.onclick=()=>{openTab(b.dataset.tab);fthumbKey='';ui()});
$('#cClose').onclick=()=>{S.sel=null;ui()};
$('.side').addEventListener('change',e=>{if(e.target.matches('select,input[type=range]'))setTimeout(()=>e.target.blur(),0)});
// music
$('#mVol').oninput=e=>{const v=+e.target.value;$('#mVolV').textContent=v+' %';if(S.music){S.music.vol=v/100;if(S.playing)musicGain();drawTL();dirty()}};
$('#mFade').onchange=e=>{if(S.music){S.music.fade=e.target.checked;dirty()}};
$('#mDel').onclick=()=>{const m=S.music;if(!m)return;m.el.pause();setGain(m,0);m.el.remove();S.music=null;if(curP&&DB.db)DB.delMedia(curP.id+':music').catch(()=>{});renderMedia();ui();toast('Musik entfernt.')};
// clip props
const live=(id,fn,redraw=true)=>{$(id).addEventListener('input',e=>{const c=curClip();if(!c)return;eS();fn(c,+e.target.value);renderClip();renderFilter();drawTL();if(redraw)showAt(S.t)});$(id).addEventListener('change',eE)};
live('#cVol',(c,v)=>c.vol=v/100,false);
live('#cB',(c,v)=>c.br=v/100);live('#cC',(c,v)=>c.ct=v/100);live('#cS',(c,v)=>c.sa=v/100);
$('#cMute').onchange=e=>{const c=curClip();if(!c)return;eS();c.mute=e.target.checked;eE()};
$('#cFlip').onchange=e=>{const c=curClip();if(!c)return;eS();c.flip=e.target.checked;eE();showAt(S.t)};
$('#cReset').onclick=()=>{const c=curClip();if(!c)return;eS('Bewegung zurückgesetzt');Object.assign(c,{zoom:1,px:0,py:0,rot:0,op:1,flip:false});delete c.kf;eE();showAt(S.t)};
$$('input[name=spd]').forEach(r=>r.onchange=()=>{const c=curClip();if(!c)return;if(S.playing)stop();const L=locate(S.t),srcT=L&&L.c===c?c.in+L.local*sp(c):null;eS();c.speed=+r.value;eE();
  const i=S.clips.indexOf(c);after(srcT!==null?startOf(i)+(srcT-c.in)/sp(c):S.t)});
$('#cFin').onchange=e=>{const c=curClip();if(!c)return;eS();c.fin=Math.min(+e.target.value,len(c)/2);eE();showAt(S.t)};
$('#cFout').onchange=e=>{const c=curClip();if(!c)return;eS();c.fout=Math.min(+e.target.value,len(c)/2);eE();showAt(S.t)};
$('#cDel').onclick=del;$('#cDup').onclick=dup;
const curS=()=>{const c=curClip(),L=locate(S.t);return c&&L&&L.c===c?src(c.src):null};
live('#cBass',(c,v)=>{c.bass=v;applyEq(curS(),c)},false);live('#cTreb',(c,v)=>{c.treb=v;applyEq(curS(),c)},false);
$('#cVoice').onchange=e=>{const c=curClip();if(!c)return;eS();c.voice=e.target.checked;eE();applyEq(curS(),c)};
$('#cNr').addEventListener('input',e=>{const c=curClip();if(!c)return;eS('Rauschunterdrückung');c.nr=+e.target.value/100;applyEq(curS(),c);renderClip()});$('#cNr').addEventListener('change',eE);
$('#cEnh').onclick=()=>{const c=curClip();if(!c)return;const before=snap();c.nr=.6;c.voice=true;normalize(c);H(before,'Ton verbessert');applyEq(curS(),c);ui();toast('Rauschen reduziert, Stimme klarer, Lautstärke angeglichen.')};
$('#cNorm').onclick=()=>{const c=curClip();if(!c)return;const before=snap();if(normalize(c)){H(before,'Lautstärke angeglichen');ui();toast('Lautstärke auf '+Math.round(c.vol*100)+' % angeglichen.')}else toast('Der Ton wird noch analysiert oder der Clip ist stumm.')};
$('#aNormAll').onclick=()=>{const before=snap();let n=0;S.clips.forEach(c=>{if(normalize(c))n++});if(n){H(before,'Alle Clips angeglichen');ui();toast(n+' Clips gleich laut gemacht.')}else toast('Der Ton wird noch analysiert.')};
$('#aLoud').onchange=e=>{OUT.loud=e.target.checked;audio();routeComp();dirty()};
$('#mDuck').onchange=e=>{if(S.music){S.music.duck=e.target.checked;S.duckV=1;dirty()}else{e.target.checked=false;toast('Füg erst Musik hinzu.')}};
// color page
const ccSet=(fn)=>{const c=target();if(!c)return;eS();c.cc=c.cc||{};fn(c.cc);frz.key=null;showAt(S.t)};
CCS.forEach(([id,key,div,f])=>{$(id).addEventListener('input',e=>{const v=+e.target.value/div;ccSet(k=>k[key]=v);$(id+'V').textContent=f(v);drawTL()});$(id).addEventListener('change',eE)});
$$('[data-wm]').forEach(i=>{i.addEventListener('input',()=>ccSet(k=>{const q=k[i.dataset.wm]=k[i.dataset.wm]||{};q.m=+i.value/100}));i.addEventListener('change',eE)});
$$('.wheel canvas').forEach(cn=>{let on=false;const set=e=>{const r=cn.getBoundingClientRect(),R=r.width/2-3-10*r.width/cn.width;let x=(e.clientX-r.left-r.width/2)/R,y=(e.clientY-r.top-r.height/2)/R;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}
    ccSet(k=>{const q=k[cn.dataset.w]=k[cn.dataset.w]||{};q.x=+x.toFixed(3);q.y=+y.toFixed(3)});drawWheel(cn,(target().cc||{})[cn.dataset.w]||{})};
  cn.addEventListener('pointerdown',e=>{if(!target()||!gradeMain)return;on=true;cn.setPointerCapture(e.pointerId);set(e)});cn.addEventListener('pointermove',e=>{if(on)set(e)});
  const up=()=>{if(on){on=false;eE()}};cn.addEventListener('pointerup',up);cn.addEventListener('pointercancel',up);
  cn.addEventListener('dblclick',()=>{ccSet(k=>{const q=k[cn.dataset.w]=k[cn.dataset.w]||{};q.x=0;q.y=0});eE()})});
$$('input[name=scope]').forEach(r=>r.onchange=()=>{S.scope=r.value;scopes(true)});
$('#ccLut').onchange=e=>{ccSet(k=>k.lut=e.target.value);eE()};
$('#lutFile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const L=parseCube(await f.text()),id='L'+Date.now().toString(36);S.luts[id]={name:f.name.replace(/\.cube$/i,''),...L};storeMedia('lut:'+id,new Blob([await f.text()],{type:'text/plain'}),S.luts[id]);ccSet(k=>k.lut=id);eE();const dg=$('#ccLut').closest('details');if(dg)dg.open=true;toast('LUT „'+S.luts[id].name+'“ geladen.')}
  catch(err){toast(err.message)}});
$('#ccBypass').onclick=()=>{S.bypass=!S.bypass;frz.key=null;renderColor();showAt(S.t)};
$('#ccReset').onclick=()=>{const c=target();if(!c)return;eS();delete c.cc;eE();frz.key=null;showAt(S.t)};
$('#ccAll').onclick=()=>{const c=target();if(!c)return;commit();S.clips.forEach(k=>{k.cc=c.cc?clone(c.cc):undefined});frz.key=null;ui();showAt(S.t);toast('Farbe auf alle Clips übertragen.')};
// overlay panel
const curO=()=>S.ovs.find(k=>k.id===S.osel);
const olive=(id,fn)=>{$(id).addEventListener('input',e=>{const o=curO();if(!o)return;eS();fn(o,+e.target.value);renderOv();showAt(S.t)});$(id).addEventListener('change',eE)};
olive('#oVol',(o,v)=>o.vol=v/100);
olive('#oSim',(o,v)=>{o.key=o.key||{on:true,col:[.12,.75,.25],soft:.08};o.key.sim=v/100});olive('#oSoft',(o,v)=>{o.key=o.key||{on:true,col:[.12,.75,.25],sim:.12};o.key.soft=v/100});
const oset=(fn)=>{const o=curO();if(!o)return;eS();fn(o);eE();showAt(S.t)};
$('#oBlend').onchange=e=>oset(o=>o.blend=e.target.value);$('#oRound').onchange=e=>oset(o=>o.round=e.target.checked);$('#oBorder').onchange=e=>oset(o=>o.border=e.target.checked);$('#oMute').onchange=e=>oset(o=>o.mute=e.target.checked);
$('#oKey').onchange=e=>{if(!gradeOv){e.target.checked=false;toast('Green Screen braucht WebGL 2, das dein Gerät nicht hat.');return}oset(o=>{o.key=o.key||{col:[.12,.75,.25],sim:.12,soft:.08};o.key.on=e.target.checked})};
$$('[data-key]').forEach(b=>b.onclick=()=>{if(!gradeOv){toast('Green Screen braucht WebGL 2.');return}oset(o=>{o.key={on:true,col:b.dataset.key==='green'?[.12,.75,.25]:[.1,.3,.85],sim:o.key?.sim??.12,soft:o.key?.soft??.08}})});
$('#oPick').onclick=()=>{if(!gradeOv){toast('Green Screen braucht WebGL 2.');return}S.pick=S.pick==='key'?false:'key';renderOv();if(S.pick)toast('Klick im Video auf die Farbe, die verschwinden soll.')};
const clrK=(o,ks)=>{if(o.kf)ks.forEach(k=>delete o.kf[k])};
$('#oCorner').onclick=()=>oset(o=>{clrK(o,['x','y','scale']);o.scale=.36;o.x=.76;o.y=.74;o.round=true});$('#oFull').onclick=()=>oset(o=>{clrK(o,['x','y','scale','rot']);o.scale=1;o.x=.5;o.y=.5;o.rot=0;o.round=false});
$('#oDel').onclick=del;$('#oClose').onclick=()=>{S.osel=null;S.pick=false;ui();showAt(S.t)};
$('#bMarker').onclick=addMarker;
const PRE={yt:{aspect:'16:9',res:1080,fps:30,br:24},yt4k:{aspect:'16:9',res:2160,fps:30,br:24},tt:{aspect:'9:16',res:1080,fps:30,br:24},ig:{aspect:'4:5',res:1080,fps:30,br:24}};
$('#presets').addEventListener('click',e=>{const b=e.target.closest('[data-pre]');if(!b)return;Object.assign(OUT,PRE[b.dataset.pre]);syncOut();sizeCanvas();sizeNote();dirty();$$('#presets button').forEach(x=>x.style.borderColor=x===b?'var(--cut)':'');toast('Voreinstellung „'+b.textContent+'“ gewählt.')});
// effects, filters, transitions
$('#fxGrid').addEventListener('click',e=>{const b=e.target.closest('[data-v]');const c=target();if(!b||!c)return;eS();c.fx=b.dataset.v;eE();showAt(S.t);if(c.fx!=='none'&&!S.playing)toast('Drück Play, um den Effekt in Bewegung zu sehen.')});
$('#fxAll').onclick=()=>{const c=target();if(!c)return;commit();S.clips.forEach(k=>k.fx=c.fx);ui();showAt(S.t);toast('Effekt auf alle Clips angewendet.')};
$('#filterGrid').addEventListener('click',e=>{const b=e.target.closest('[data-v]');const c=target();if(!b||!c)return;eS();c.filter=b.dataset.v;eE();showAt(S.t)});
$('#flReset').onclick=()=>{const c=target();if(!c)return;eS();Object.assign(c,{filter:'none',br:1,ct:1,sa:1});eE();showAt(S.t)};
$('#flAll').onclick=()=>{const c=target();if(!c)return;commit();S.clips.forEach(k=>Object.assign(k,{filter:c.filter,br:c.br,ct:c.ct,sa:c.sa}));ui();showAt(S.t);toast('Filter auf alle Clips angewendet.')};
$('#trGrid').addEventListener('click',e=>{const b=e.target.closest('[data-v]');const c=target();if(!b||!c||S.clips.indexOf(c)<1)return;eS();const d=+($$('input[name=trd]').find(r=>r.checked)||{value:SET.trDur}).value;c.tr=b.dataset.v==='none'?null:{type:b.dataset.v,dur:Math.min(d,len(c)*.8)};eE();
  if(c.tr){const st=startOf(S.clips.indexOf(c));setTime(Math.max(0,st-.6));play()}});
$$('input[name=trd]').forEach(r=>r.onchange=()=>{const c=target();if(!c||!c.tr)return;eS();c.tr.dur=Math.min(+r.value,len(c)*.8);eE()});
$('#trAll').onclick=()=>{const c=target();const tr=c&&c.tr?c.tr:{type:'fade',dur:+SET.trDur||.5};commit();S.clips.forEach((k,i)=>{k.tr=i>0?{...tr,dur:Math.min(tr.dur,len(k)*.8)}:null});ui();toast('Übergang zwischen allen Clips gesetzt.')};
// format
$$('input[name=aspect]').forEach(r=>r.onchange=()=>{OUT.aspect=r.value;sizeCanvas();dirty()});
$$('input[name=bg]').forEach(r=>r.onchange=()=>{OUT.bg=r.value;frz.key=null;showAt(S.t);dirty()});
$$('input[name=fit]').forEach(r=>r.onchange=()=>{OUT.fit=r.value;frz.key=null;showAt(S.t);dirty()});
// text props
const curText=()=>S.texts.find(k=>k.id===S.tsel);
$('#bAddText').onclick=addText;
$('#tText').addEventListener('input',e=>{const x=curText();if(!x)return;eS();x.text=e.target.value;renderText();drawTL();showAt(S.t)});
$('#tText').addEventListener('change',eE);
$('#tDur').addEventListener('input',e=>{const x=curText(),v=+e.target.value;if(!x||!(v>=.3))return;eS();x.dur=Math.min(v,60);drawTL();showAt(S.t)});
$('#tDur').addEventListener('change',eE);
const tset=(k,v)=>{const x=curText();if(!x)return;eS();x[k]=v;eE();showAt(S.t)};
$$('input[name=tpos]').forEach(r=>r.onchange=()=>{const x=curText();if(!x)return;eS();x.pos=r.value;x.x=.5;x.y=POSY[r.value];eE();showAt(S.t)});
$$('input[name=tsize]').forEach(r=>r.onchange=()=>tset('size',r.value));
$$('input[name=tcol]').forEach(r=>r.onchange=()=>tset('color',r.value));
$$('input[name=tfont]').forEach(r=>r.onchange=()=>tset('font',r.value));
$('#tAnim').onchange=e=>{tset('anim',e.target.value);const x=curText();if(x){setTime(x.start);play()}};
$('#tOutline').onchange=e=>tset('outline',e.target.checked);
$('#tBox').onchange=e=>tset('box',e.target.checked);
$('#tDel').onclick=del;
$('#tList').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;const x=S.texts.find(k=>k.id===b.dataset.t);if(!x)return;selText(x.id);setTime(x.start+.01);ui()});
// stickers
$('#stkGrid').addEventListener('click',e=>{const b=e.target.closest('[data-stk]');if(b)addSticker(b.dataset.stk)});
$$('input[name=ssize]').forEach(r=>r.onchange=()=>tset('size',r.value));
$('#sAnim').onchange=e=>{tset('anim',e.target.value);const x=curText();if(x){setTime(x.start);play()}};
$('#sDel').onclick=del;
// export & modals
function openExport(scope){if(!S.clips.length){toast('Füg erst ein Video hinzu.');return}stop();sizeNote();renderRange();if(scope)$('#oScope').value=scope;else if(hasRange())$('#oScope').value='range';scopeNote();$('#mExport').hidden=false;$('#exportSide').focus()}
$('#exportTop').onclick=()=>openExport();$('#oScope').onchange=scopeNote;
$('#exportSide').onclick=()=>{$('#mExport').hidden=true;exportVideo()};$('#bExpCancel').onclick=()=>{$('#mExport').hidden=true};
$('#oFmt').onchange=e=>{OUT.fmt=e.target.value;dirty()};
$('#oRes').onchange=e=>{OUT.res=+e.target.value;sizeCanvas();sizeNote();dirty()};
$('#oFps').onchange=e=>{OUT.fps=+e.target.value;sizeNote();dirty()};$('#oAbr').onchange=e=>{OUT.abr=+e.target.value;dirty()};$('#oBr').onchange=e=>{OUT.br=+e.target.value;sizeNote();dirty()};$('#oListen').onchange=e=>OUT.listen=e.target.checked;
const menu=on=>{$('#moreMenu').hidden=!on;$('#bMore').setAttribute('aria-expanded',on)};
$('#bMore').onclick=e=>{e.stopPropagation();menu($('#moreMenu').hidden)};
$('#moreMenu').addEventListener('click',()=>menu(false));
document.addEventListener('click',e=>{if(!e.target.closest('.morew'))menu(false)});
$('#bCancel').onclick=()=>{if(exporting){exporting.cancel=true;if(!exporting.gif){stop();finishExport()}}};
$('#bClose').onclick=()=>{$('#mDone').hidden=true;$('#doneVid').pause()};
$('#bSave').onclick=saveResult;
const help=on=>{$('#mHelp').hidden=!on;if(on)$('#bHelpClose').focus()};
$('#bHelp').onclick=()=>help(true);$('#bHelpClose').onclick=()=>help(false);
$$('.modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m&&!['mRun','mMissing'].includes(m.id)){if(m.id==='mDialog'){closeDialogs();return}if(m.id==='mSet'){setOpen(false);return}m.hidden=true;$('#doneVid').pause()}}));
$('#bNew').onclick=()=>newProject();$('#bNew2').onclick=()=>newProject();
$('#homeFile').addEventListener('change',e=>{const f=[...e.target.files];e.target.value='';if(f.length)newProject(f)});
$('#pSearch').addEventListener('input',renderHome);
$('#bHome').onclick=goHome;
$('#pName').addEventListener('input',e=>{if(!curP)return;curP.name=e.target.value.trim()||'Ohne Namen';document.title=curP.name+' – EnderCut';dirty()});
$('#pName').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key==='Escape')e.target.blur()});
addEventListener('pagehide',()=>{saveNow()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow()});
addEventListener('keydown',e=>{
  if(!$('#tour').hidden){if(e.key==='Escape')tourEnd();else if(e.key==='Enter'||e.key==='ArrowRight'){e.preventDefault();tourNext()}return}
  if(!$('#ctx').hidden&&e.key==='Escape'){ctxClose();return}
  if(!$('#mCmd').hidden)return;
  if(!$('#mTpl').hidden){if(e.key==='Escape')tplDone(null);return}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();cmdOpen();return}
  if(!$('#mSet').hidden){if(e.key==='Escape')setOpen(false);return}
  if((e.ctrlKey||e.metaKey)&&e.key===','){e.preventDefault();setOpen(true);return}
  if(e.key==='Escape'&&!$('#mSrc').hidden){closeSrc();return}
  if(e.key==='Escape'&&!$('#mHist').hidden){$('#mHist').hidden=true;return}
  if(e.key==='Escape'){if(!$('#moreMenu').hidden){menu(false);return}if(!$('#mExport').hidden){$('#mExport').hidden=true;return}if(closeDialogs())return}
  if(view!=='editor'||!$('#mMissing').hidden)return;
  if(e.key==='Escape'){if(!$('#mHelp').hidden)help(false);else if(!$('#mDone').hidden){$('#mDone').hidden=true;$('#doneVid').pause()}else if(e.target.blur)e.target.blur();return}
  if(!$('#mSrc').hidden){srcKey(e);return}
  if(!$('#mHist').hidden){if(e.key==='Escape')$('#mHist').hidden=true;return}
  if(exporting||!$('#mDone').hidden||!$('#mHelp').hidden||!$('#mExport').hidden)return;
  if(e.target.closest&&e.target.closest('input:not([type=checkbox]):not([type=radio]),select,textarea'))return;
  if(e.key==='Escape'&&hasRange()){S.inP=S.outP=null;renderRange();drawTL();return}
  if(e.key==='?'){help(true);return}
  const k=e.key,mod=e.ctrlKey||e.metaKey;
  if(mod&&k.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();return}
  if(mod&&k.toLowerCase()==='y'){e.preventDefault();redo();return}
  if(mod&&k.toLowerCase()==='d'){e.preventDefault();dup();return}
  if(e.altKey&&k.toLowerCase()==='x'){e.preventDefault();S.inP=S.outP=null;drawTL();renderRange();return}
  if(mod||e.altKey)return;
  const map={F:freezeFrame,v:()=>setTool('sel'),V:()=>setTool('sel'),c:()=>setTool('razor'),C:()=>setTool('razor'),y:()=>setTool('slip'),Y:()=>setTool('slip'),n:()=>setTool('roll'),N:()=>setTool('roll'),r:()=>setTool('rate'),R:()=>setTool('rate'),i:()=>setIO('in'),I:()=>setIO('in'),o:()=>setIO('out'),O:()=>setIO('out'),"'":extract,m:addMarker,M:addMarker,b:split,B:split,ArrowUp:()=>jump(-1),ArrowDown:()=>jump(1),j:()=>setTime(S.t-5),J:()=>setTime(S.t-5),k:stop,K:stop,l:play,L:play,' ':toggle,s:split,S:split,t:addText,T:addText,Delete:del,Backspace:del,q:()=>trimTo('start'),Q:()=>trimTo('start'),w:()=>trimTo('end'),W:()=>trimTo('end'),
    ArrowLeft:()=>setTime(S.t-(e.shiftKey?1:1/30)),ArrowRight:()=>setTime(S.t+(e.shiftKey?1:1/30)),Home:()=>setTime(0),End:()=>setTime(total()),'+':()=>zoomBy(1.25),'=':()=>zoomBy(1.25),'-':()=>zoomBy(.8)};
  if(map[k]){e.preventDefault();map[k]()}
});
new ResizeObserver(()=>drawTL()).observe(tlWrap);
const recolor=()=>{readColors();drawTL();showAt(S.t)};
async function initHome(){try{await IDB.open()}catch(e){IDB.db=null}DB=IDB;
  if(SET.store==='folder'){showView('home');$('#hInfo').textContent='Projekte-Ordner wird geöffnet …';await Promise.race([DESKP,new Promise(r=>setTimeout(r,5000))]);let ok=false;
    if(DESK&&DESK.fs){try{if(await DESK.permissions.state('full-access')==='granted'){const F=makeFSDB(SET.folder);await F.open();DB=F;ok=true}}catch(e){}}storeWarn=!ok}
  showView('home');renderHome()}
if(document.fonts){['700 40px "Pixelify Sans"','800 40px Manrope','400 40px Bangers'].forEach(f=>document.fonts.load(f).catch(()=>{}));document.fonts.ready.then(recolor)}

/* ---------- motion UI ---------- */
const MSPEC={aud:[['vol','Lautstärke',0,200,100,1,v=>Math.round(v*100)+' %']],clip:[['vol','Lautstärke',0,200,100,1,v=>Math.round(v*100)+' %'],['px','Position X',-100,100,100,0,v=>Math.round(v*100)],['py','Position Y',-100,100,100,0,v=>Math.round(v*100)],['zoom','Größe',20,400,100,1,v=>Math.round(v*100)+' %'],['rot','Drehung',-180,180,1,0,v=>Math.round(v)+'°'],['op','Deckkraft',0,100,100,1,v=>Math.round(v*100)+' %']],
  ov:[['x','Position X',-20,120,100,.76,v=>Math.round(v*100)],['y','Position Y',-20,120,100,.74,v=>Math.round(v*100)],['scale','Größe',5,150,100,.36,v=>Math.round(v*100)+' %'],['rot','Drehung',-180,180,1,0,v=>Math.round(v)+'°'],['opacity','Deckkraft',0,100,100,1,v=>Math.round(v*100)+' %']]};
function mctx(kind){if(kind==='aud'){const a=S.auds.find(k=>k.id===S.asel);if(!a)return null;const lt=clamp(S.t-a.start,0,olen(a));return{o:a,src:a.in+lt,toT:s=>a.start+(s-a.in)}}
  if(kind==='clip'){const c=curClip();if(!c)return null;const i=S.clips.indexOf(c),st=startOf(i),lt=clamp(S.t-st,0,len(c));return{o:c,src:c.in+lt*sp(c),toT:s=>st+(s-c.in)/sp(c)}}
  const o=S.ovs.find(k=>k.id===S.osel);if(!o)return null;const lt=clamp(S.t-o.start,0,olen(o));return{o,src:o.in+lt,toT:s=>o.start+(s-o.in)}}
const MEL={clip:'#cMotion',ov:'#oMotion',aud:'#aMotion'};
function buildMotion(kind){const el=$(MEL[kind]);
  el.innerHTML=MSPEC[kind].map(([k,l,mn,mx])=>'<div class="mrow" data-k="'+k+'"><span>'+l+'</span><input type="range" min="'+mn+'" max="'+mx+'" aria-label="'+l+'"><output></output><button class="kfb" title="Keyframe an der Linie setzen oder entfernen" aria-label="Keyframe '+l+'">◆</button></div>').join('')
    +'<div class="kfnav" hidden><button class="btn" data-kn="-1" title="Zum vorigen Keyframe">◀</button><select aria-label="Bewegung zwischen Keyframes">'+EASE.map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select><button class="btn" data-kn="1" title="Zum nächsten Keyframe">▶</button></div>';
  MSPEC[kind].forEach(([k,l,mn,mx,sc,def])=>{const row=el.querySelector('[data-k="'+k+'"]'),inp=row.querySelector('input');
    inp.addEventListener('input',()=>{const m=mctx(kind);if(!m)return;eS('Bewegung geändert');setKv(m.o,k,m.src,+inp.value/sc);renderMotion(kind);frz.key=null;showAt(S.t);drawTL()});inp.addEventListener('change',eE);
    row.querySelector('.kfb').onclick=()=>{const m=mctx(kind);if(!m)return;if(S.playing)stop();eS('Keyframe');togKey(m.o,k,m.src,def);eE();renderMotion(kind);showAt(S.t)}});
  el.querySelectorAll('[data-kn]').forEach(b=>b.onclick=()=>{const m=mctx(kind);if(!m)return;const ks=allKeys(m.o).map(m.toT),d=+b.dataset.kn;const t=d>0?ks.find(x=>x>S.t+.01):[...ks].reverse().find(x=>x<S.t-.01);if(t!=null){if(S.playing)stop();setTime(t)}});
  el.querySelector('select').onchange=e=>{const m=mctx(kind);if(!m||!m.o.kf)return;eS('Keyframe-Kurve');Object.values(m.o.kf).forEach(tr=>tr.forEach(q=>{if(Math.abs(q.t-m.src)<.02)q.e=e.target.value}));eE()};
}
function renderMotion(kind){const el=$(MEL[kind]),m=mctx(kind);if(!m||!el.children.length)return;
  MSPEC[kind].forEach(([k,l,mn,mx,sc,def,f])=>{const row=el.querySelector('[data-k="'+k+'"]'),inp=row.querySelector('input'),v=kv(m.o,k,m.src,def);if(document.activeElement!==inp)inp.value=Math.round(v*sc);row.querySelector('output').textContent=f(v);
    const tr=m.o.kf&&m.o.kf[k],has=!!(tr&&tr.length),on=has&&tr.some(q=>Math.abs(q.t-m.src)<.02),b=row.querySelector('.kfb');b.classList.toggle('anim',has);b.setAttribute('aria-pressed',on)});
  const ks=allKeys(m.o),nav=el.querySelector('.kfnav');nav.hidden=!ks.length;const at=m.o.kf&&Object.values(m.o.kf).flat().find(q=>Math.abs(q.t-m.src)<.02);const sel=nav.querySelector('select');sel.disabled=!at;if(at)sel.value=at.e||'ease';
}
buildMotion('clip');buildMotion('ov');buildMotion('aud');

/* ---------- curves & HSL UI ---------- */
S.cch='m';
const CCOL={m:'#ffffff',r:'#ff5a5a',g:'#5aff8a',b:'#5a9bff'};
function curPts(c,ch){return(c&&c.cc&&c.cc.curves&&c.cc.curves[ch])||DEFC}
function drawCurve(){const cn=$('#curve'),x=cn.getContext('2d'),W=cn.width,H=cn.height,c=target();x.fillStyle='#07030c';x.fillRect(0,0,W,H);x.strokeStyle='rgba(255,255,255,.08)';x.lineWidth=1;
  for(let i=1;i<4;i++){x.beginPath();x.moveTo(W*i/4+.5,0);x.lineTo(W*i/4+.5,H);x.moveTo(0,H*i/4+.5);x.lineTo(W,H*i/4+.5);x.stroke()}
  x.strokeStyle='rgba(255,255,255,.15)';x.beginPath();x.moveTo(0,H);x.lineTo(W,0);x.stroke();
  ['m','r','g','b'].forEach(ch=>{const pts=curPts(c,ch),f=mono(pts),act=ch===S.cch;if(!act&&pts===DEFC)return;x.strokeStyle=CCOL[ch];x.globalAlpha=act?1:.35;x.lineWidth=act?2:1.2;x.beginPath();for(let i=0;i<=W;i++){const y=H-clamp(f(i/W),0,1)*H;i?x.lineTo(i,y):x.moveTo(i,y)}x.stroke();
    if(act){x.fillStyle=CCOL[ch];pts.forEach(p=>{x.beginPath();x.arc(p[0]*W,H-p[1]*H,5,0,7);x.fill();x.strokeStyle='#120a1d';x.lineWidth=2;x.stroke()})}});x.globalAlpha=1}
let cdrag=null;
function cpos(e){const cn=$('#curve'),r=cn.getBoundingClientRect();return[clamp((e.clientX-r.left)/r.width,0,1),clamp(1-(e.clientY-r.top)/r.height,0,1),r]}
$('#curve').addEventListener('pointerdown',e=>{const c=target();if(!c||!gradeMain)return;const[x,y,r]=cpos(e);eS('Kurve geändert');c.cc=c.cc||{};c.cc.curves=c.cc.curves||{};const pts=(c.cc.curves[S.cch]=clone(curPts(c,S.cch)));
  let i=pts.findIndex(p=>Math.hypot((p[0]-x)*r.width,(p[1]-y)*r.height)<12);if(i<0){pts.push([x,y]);pts.sort((a,b)=>a[0]-b[0]);i=pts.findIndex(p=>p[0]===x&&p[1]===y)}
  cdrag={i,pts};$('#curve').setPointerCapture(e.pointerId);drawCurve();showAt(S.t)});
$('#curve').addEventListener('pointermove',e=>{if(!cdrag)return;const[x,y]=cpos(e),p=cdrag.pts,i=cdrag.i,n=p.length;const lo=i===0?0:p[i-1][0]+.01,hi=i===n-1?1:p[i+1][0]-.01;p[i]=[i===0?0:i===n-1?1:clamp(x,lo,hi),y];drawCurve();showAt(S.t)});
const cup=()=>{if(cdrag){cdrag=null;eE()}};$('#curve').addEventListener('pointerup',cup);$('#curve').addEventListener('pointercancel',cup);
$('#curve').addEventListener('dblclick',e=>{const c=target();if(!c||!c.cc||!c.cc.curves)return;const[x,y,r]=cpos(e),pts=c.cc.curves[S.cch];if(!pts)return;const i=pts.findIndex(p=>Math.hypot((p[0]-x)*r.width,(p[1]-y)*r.height)<12);if(i>0&&i<pts.length-1){eS('Kurvenpunkt entfernt');pts.splice(i,1);eE();drawCurve();showAt(S.t)}});
$$('input[name=cch]').forEach(i=>i.onchange=()=>{S.cch=i.value;drawCurve()});
$('#curveReset').onclick=()=>{const c=target();if(!c||!c.cc)return;eS('Kurven zurückgesetzt');delete c.cc.curves;eE();drawCurve();showAt(S.t)};
const HSLS=[['#hHue','hue',1,v=>Math.round(v)+'°'],['#hWidth','width',1,v=>Math.round(v)+'°'],['#hSoft','soft',1,v=>Math.round(v)+'°'],['#hSatMin','satMin',100,v=>Math.round(v*100)],['#hdHue','dHue',1,v=>Math.round(v)+'°'],['#hdSat','dSat',100,v=>Math.round(v*100)+' %'],['#hdLum','dLum',100,v=>Math.round(v*100)+' %']];
const HSLD={on:false,hue:120,width:20,soft:12,satMin:.15,dHue:0,dSat:1,dLum:1,show:false};
function renderHsl(){const c=target(),h=Object.assign({},HSLD,(c&&c.cc&&c.cc.hsl)||{});$('#hOn').checked=!!h.on;$('#hShow').checked=!!h.show;
  HSLS.forEach(([id,k,sc,f])=>{if(document.activeElement!==$(id))$(id).value=Math.round(h[k]*sc);$(id+'V').textContent=f(h[k]);$(id).disabled=!c||!gradeMain});['#hOn','#hShow','#hPick'].forEach(q=>$(q).disabled=!c||!gradeMain);$('#hPick').setAttribute('aria-pressed',S.pick==='hsl')}
const hset=(fn,l)=>{const c=target();if(!c)return;eS(l||'HSL geändert');c.cc=c.cc||{};c.cc.hsl=Object.assign({},HSLD,c.cc.hsl||{});fn(c.cc.hsl);frz.key=null;showAt(S.t)};
HSLS.forEach(([id,k,sc,f])=>{$(id).addEventListener('input',e=>{hset(h=>{h[k]=+e.target.value/sc;if(k!=='dHue'&&k!=='dSat'&&k!=='dLum'||true)h.on=true});$(id+'V').textContent=f(+e.target.value/sc);$('#hOn').checked=true});$(id).addEventListener('change',eE)});
$('#hOn').onchange=e=>{hset(h=>h.on=e.target.checked);eE()};$('#hShow').onchange=e=>{hset(h=>{h.show=e.target.checked;if(h.show)h.on=true});eE()};
$('#hPick').onclick=()=>{S.pick=S.pick==='hsl'?false:'hsl';renderHsl();if(S.pick)toast('Klick im Video auf die Farbe, die du ändern willst.')};
function pickHsl(x,y){S.pick=false;const t=document.createElement('canvas').getContext('2d',{willReadFrequently:true});t.canvas.width=t.canvas.height=1;t.drawImage(cv,x,y,1,1,0,0,1,1);const[r,g2,b]=t.getImageData(0,0,1,1).data;
  const mx=Math.max(r,g2,b),mn=Math.min(r,g2,b),d=mx-mn;let h=0;if(d){if(mx===r)h=((g2-b)/d)%6;else if(mx===g2)h=(b-r)/d+2;else h=(r-g2)/d+4;h*=60;if(h<0)h+=360}
  if(d<15){toast('Diese Stelle ist fast grau. Wähl eine kräftigere Farbe.');renderHsl();return}hset(q=>{q.on=true;q.hue=Math.round(h)},'Farbe gewählt');eE();renderHsl();toast('Farbe gewählt. Jetzt Farbton, Sättigung oder Helligkeit ändern.')}

/* ---------- source monitor (3-point editing) ---------- */
let SRC=null;
function openSrc(id){const s=src(id);if(!s)return;if(S.playing)stop();SRC={s,i:null,o:null};const v=$('#srcVid');v.src=s.url;v.currentTime=0;v.muted=S.muted;$('#srcTitle').textContent=s.name;$('#mSrc').hidden=false;srcUI()}
function closeSrc(){const v=$('#srcVid');v.pause();v.removeAttribute('src');v.load();$('#mSrc').hidden=true;SRC=null}
function srcUI(){if(!SRC)return;const v=$('#srcVid'),d=SRC.s.dur,i=SRC.i??0,o=SRC.o??d;$('#srcTc').textContent=fmt(v.currentTime)+' / '+fmt(d);$('#srcRange').textContent='Bereich '+fmt(i)+' bis '+fmt(o)+' · '+fmt(o-i);
  $('#srcPlay').innerHTML=v.paused?'<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>':'<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>';
  const cn=$('#srcBar'),x=cn.getContext('2d'),W=cn.width=Math.round(cn.clientWidth*(devicePixelRatio||1))||600,H=cn.height=Math.round(28*(devicePixelRatio||1));x.fillStyle='rgba(255,255,255,.08)';x.fillRect(0,0,W,H);
  const th=SRC.s.thumbs;if(th.length){const tw=H*(SRC.s.w/SRC.s.h||16/9);for(let k=0;k*tw<W;k++){const t=(k*tw+tw/2)/W*d,img=th[Math.min(th.length-1,Math.floor(t/SRC.s.thumbStep))];if(img){x.globalAlpha=.55;x.drawImage(img,k*tw,0,tw,H)}}x.globalAlpha=1}
  x.fillStyle=ACC2;x.globalAlpha=.35;x.fillRect(i/d*W,0,(o-i)/d*W,H);x.globalAlpha=1;x.fillRect(i/d*W,0,3,H);x.fillRect(o/d*W-3,0,3,H);x.fillStyle='#fff';x.fillRect(v.currentTime/d*W-1,0,2,H)}
const srcClip=()=>{const d=SRC.s.dur,i=SRC.i??0,o=SRC.o??d;if(o-i<.1){toast('Der Bereich ist zu kurz.');return null}return newClip(SRC.s.id,i,o)};
function srcPut(mode){if(!SRC)return;const c=srcClip();if(!c)return;const L0=len(c),t=clamp(S.t,0,total());
  if(mode==='ov'){const id=SRC.s.id,i=SRC.i??0,o=SRC.o??SRC.s.dur;closeSrc();addOverlay(id);const ov=S.ovs[S.ovs.length-1];if(ov){ov.in=i;ov.out=Math.min(o,i+Math.max(.5,total()-ov.start));ui();showAt(S.t)}return}
  commit(mode==='ins'?'Eingefügt (3-Punkt)':mode==='over'?'Überschrieben (3-Punkt)':'Angehängt');
  if(mode==='end'){S.clips.push(c);closeSrc();after(total()-L0);toast('Ausschnitt hinten angehängt.');return}
  if(mode==='ins'){insertMain(t,c);shiftItems(t,L0)}else{removeMain(t,t+L0);insertMain(t,c)}
  S.sel=c.id;closeSrc();after(t);toast(mode==='ins'?'Eingefügt, der Rest ist nach hinten gerutscht.':'Ab der Linie überschrieben.')}
function srcKey(e){const v=$('#srcVid'),k=e.key;if(!SRC)return;
  if(k===' '){e.preventDefault();v.paused?v.play():v.pause()}else if(k==='i'||k==='I'){SRC.i=v.currentTime;if(SRC.o!=null&&SRC.o<=SRC.i)SRC.o=null}else if(k==='o'||k==='O'){SRC.o=v.currentTime;if(SRC.i!=null&&SRC.i>=SRC.o)SRC.i=null}
  else if(k===','){srcPut('ins');return}else if(k==='.'){srcPut('over');return}else if(k==='ArrowLeft'){v.currentTime=Math.max(0,v.currentTime-(e.shiftKey?1:1/30))}else if(k==='ArrowRight'){v.currentTime=Math.min(SRC.s.dur,v.currentTime+(e.shiftKey?1:1/30))}else return;
  e.preventDefault();srcUI()}
const sv0=$('#srcVid');['timeupdate','play','pause','seeked'].forEach(ev=>sv0.addEventListener(ev,srcUI));
$('#srcPlay').onclick=()=>{const v=$('#srcVid');v.paused?v.play():v.pause()};
$('#srcIn').onclick=()=>{SRC.i=$('#srcVid').currentTime;if(SRC.o!=null&&SRC.o<=SRC.i)SRC.o=null;srcUI()};$('#srcOut').onclick=()=>{SRC.o=$('#srcVid').currentTime;if(SRC.i!=null&&SRC.i>=SRC.o)SRC.i=null;srcUI()};
$('#srcIns').onclick=()=>srcPut('ins');$('#srcOver').onclick=()=>srcPut('over');$('#srcEnd').onclick=()=>srcPut('end');$('#srcOv').onclick=()=>srcPut('ov');$('#srcClose').onclick=closeSrc;
{let sd=false;const seek=e=>{const r=$('#srcBar').getBoundingClientRect();$('#srcVid').currentTime=clamp((e.clientX-r.left)/r.width,0,1)*SRC.s.dur};$('#srcBar').addEventListener('pointerdown',e=>{if(!SRC)return;sd=true;$('#srcBar').setPointerCapture(e.pointerId);seek(e)});$('#srcBar').addEventListener('pointermove',e=>{if(sd)seek(e)});$('#srcBar').addEventListener('pointerup',()=>sd=false)}

/* ---------- history panel ---------- */
function renderVers(){const b=(curP&&curP.backups)||[];$('#verList').innerHTML=b.length?[...b].map((v,i)=>({v,i})).reverse().map(({v,i})=>'<li><div><b>'+new Date(v.at).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+'</b><span>'+esc(v.l||'')+' · '+(v.n||0)+' Clips · '+fmt(v.d||0)+'</span></div><button class="btn" data-ver="'+i+'">Wiederherstellen</button></li>').join(''):'<li class="none">Noch keine Sicherung. EnderCut sichert beim Arbeiten alle paar Minuten automatisch eine Version.</li>'}
function renderHist(){renderVers();const n=hist.length,now=Date.now(),ago2=t=>{const s=Math.round((now-t)/1000);return s<60?'vor '+s+' s':'vor '+Math.round(s/60)+' min'};
  const rows=['<li><button data-h="0"'+(n===0?' aria-current="true"':'')+'><b>Anfang</b><span></span></button></li>'];
  hist.forEach((h,i)=>rows.push('<li><button data-h="'+(i+1)+'"'+(i+1===n?' aria-current="true"':'')+'><b>'+esc(h.l)+'</b><span>'+ago2(h.at)+'</span></button></li>'));
  [...fut].reverse().forEach((f,j)=>rows.push('<li><button class="fut" data-h="'+(n+j+1)+'"><b>'+esc(f.l)+'</b><span>rückgängig gemacht</span></button></li>'));
  $('#histList').innerHTML=rows.join('')}
function goHist(k){if(S.playing)stop();let n=hist.length;while(n>k&&hist.length){undo(true);n--}while(n<k&&fut.length){redo(true);n++}after();renderHist()}
$('#verList').addEventListener('click',async e=>{const b=e.target.closest('[data-ver]');if(!b||!curP)return;const v=curP.backups[+b.dataset.ver];if(!v)return;const ok=await ask({title:'Version wiederherstellen?',text:'Dein jetziger Stand bleibt im Verlauf, du kannst mit Strg+Z zurück.',ok:'Wiederherstellen'});if(!ok)return;commit('Version wiederhergestellt');restore(v.s);S.sel=S.tsel=S.osel=S.asel=null;after(0);$('#mHist').hidden=true;toast('Version vom '+new Date(v.at).toLocaleString('de-DE')+' wiederhergestellt.')});
$('#histList').addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(b)goHist(+b.dataset.h)});
$('#bHist').onclick=()=>{renderHist();$('#mHist').hidden=false};$('#histClose').onclick=()=>{$('#mHist').hidden=true};
$('#bIn').onclick=()=>setIO('in');$('#bOut').onclick=()=>setIO('out');$('#bExtract').onclick=extract;$('#bClearIO').onclick=()=>{S.inP=S.outP=null;drawTL();renderRange()};
$$('[data-tool]').forEach(b=>b.onclick=()=>setTool(b.dataset.tool));

/* ---------- subtitles ---------- */
const tsec=s=>{const p=s.replace(',','.').split(':').map(Number);return p.length===3?p[0]*3600+p[1]*60+p[2]:p[0]*60+p[1]};
function parseSubs(txt){const out=[],re=/((?:\d+:)?\d{1,2}:\d{2}[.,]\d{1,3})\s*-->\s*((?:\d+:)?\d{1,2}:\d{2}[.,]\d{1,3})/;
  for(const blk of txt.replace(/\r/g,'').split(/\n\s*\n/)){const lines=blk.split('\n');const i=lines.findIndex(l=>re.test(l));if(i<0)continue;const m=lines[i].match(re),text=lines.slice(i+1).join('\n').replace(/<[^>]+>/g,'').replace(/\{[^}]+\}/g,'').trim();if(text)out.push({a:tsec(m[1]),b:tsec(m[2]),text})}return out}
const srtT=t=>{t=Math.max(0,t);const h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=Math.floor(t%60),ms=Math.round((t%1)*1000)%1000,p=(v,n=2)=>String(v).padStart(n,'0');return p(h)+':'+p(m)+':'+p(s)+','+p(ms,3)};
$('#srtFile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(!S.clips.length){toast('Füg erst ein Video hinzu.');return}
  const subs=parseSubs(await f.text());if(!subs.length){toast('In der Datei wurden keine Untertitel gefunden.');return}commit('Untertitel importiert');
  subs.forEach(u=>S.texts.push({id:uid(),text:u.text,start:u.a,dur:Math.max(.3,u.b-u.a),pos:'unten',x:.5,y:.9,size:'s',color:'#ffffff',box:true,font:'modern',anim:'none',outline:false,cap:true}));
  ui();showAt(S.t);toast(subs.length+' Untertitel importiert.')});
$('#srtExport').onclick=async()=>{const list=S.texts.filter(x=>!x.sticker&&!x.mask).sort((a,b)=>a.start-b.start);if(!list.length){toast('Es gibt noch keine Texte zum Exportieren.');return}
  const srt=list.map((x,i)=>(i+1)+'\n'+srtT(x.start)+' --> '+srtT(x.start+x.dur)+'\n'+x.text).join('\n\n')+'\n',base=(curP&&curP.name||'endercut').replace(/[^\p{L}\p{N} _-]+/gu,'').trim().replace(/\s+/g,'-')||'endercut',blob=new Blob([srt],{type:'text/plain'});
  const dl=await DLP;if(dl){try{await dl.save({filename:base+'.srt',data:blob});toast('Untertitel gespeichert.')}catch(err){if(err&&err.code==='rejected_extension'){try{await dl.save({filename:base+'-srt.txt',data:blob});toast('Als .txt gespeichert. Benenn die Datei in .srt um.')}catch(e2){toast('Speichern abgebrochen.')}}else toast(err&&err.code==='declined'?'Speichern abgebrochen.':'Speichern ging nicht.')}}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=base+'.srt';document.body.appendChild(a);a.click();a.remove()}};
$('#srtClear').onclick=()=>{const n=S.texts.filter(x=>x.cap).length;if(!n){toast('Keine importierten Untertitel vorhanden.');return}commit('Untertitel entfernt');S.texts=S.texts.filter(x=>!x.cap);after();toast(n+' Untertitel entfernt.')};

/* ---------- loudness (EBU R128 style) ---------- */
const lbuf=new Float32Array(2048);let lms=[],lblocks=[],lLast=0,lPk=-Infinity,lUI=0;
const lk=ms=>ms>0?-0.691+10*Math.log10(ms):-Infinity;
function lReset(){lms=[];lblocks=[];lPk=-Infinity;lUI=0;luShow()}
function lInt(){if(!lblocks.length)return null;const pw=l=>Math.pow(10,(l+.691)/10);const rel=lk(lblocks.reduce((a,l)=>a+pw(l),0)/lblocks.length)-10,gt=lblocks.filter(l=>l>rel);return gt.length?lk(gt.reduce((a,l)=>a+pw(l),0)/gt.length):null}
let LU={M:null,S:null};
function lufsTick(){if(!lan||!S.playing)return;lan.getFloatTimeDomainData(lbuf);let s2=0;for(let i=0;i<lbuf.length;i++)s2+=lbuf[i]*lbuf[i];const now=performance.now();lms.push([now,s2/lbuf.length]);while(lms.length&&now-lms[0][0]>3000)lms.shift();
  const av=w=>{let a=0,n=0;for(const[t,m]of lms)if(now-t<=w){a+=m;n++}return n?a/n:0};LU.M=lk(av(400));LU.S=lk(av(3000));
  if(now-lLast>=100){lLast=now;if(LU.M>-70)lblocks.push(LU.M)}
  if(analyser){analyser.getFloatTimeDomainData(mbuf);let p=0;for(let i=0;i<mbuf.length;i++){const a=Math.abs(mbuf[i]);if(a>p)p=a}const db=20*Math.log10(p+1e-9);if(db>lPk)lPk=db}
  if(now-lUI>250){lUI=now;luShow()}}
const fl=v=>v==null||!isFinite(v)?'–':(v>0?'+':'')+num(v.toFixed(1));
function luShow(){const I=lInt();$('#luM').textContent=fl(LU.M&&LU.M>-70?LU.M:null);$('#luS').textContent=fl(LU.S&&LU.S>-70?LU.S:null);$('#luI').textContent=I==null?'–':fl(I)+' LUFS';$('#luP').textContent=isFinite(lPk)?fl(lPk)+' dB':'–';
  $('#lufs').textContent=(S.playing&&LU.S>-70?fl(LU.S):I!=null?fl(I):'–')+' LUFS'}
$('#luReset').onclick=()=>{lReset();toast('Messung zurückgesetzt. Spiel das Video ab.')};
$('#luFit').onclick=()=>{const I=lInt();if(I==null){toast('Spiel das Video zuerst einmal ab, damit gemessen werden kann.');return}const tg2=+$('#luTarget').value,dB=tg2-I,gn=Math.pow(10,dB/20);
  commit('Lautheit angepasst');S.clips.forEach(c=>c.vol=clamp(+(c.vol*gn).toFixed(2),0,2));S.ovs.forEach(o=>o.vol=clamp(+((o.vol??1)*gn).toFixed(2),0,2));if(S.music)S.music.vol=clamp(S.music.vol*gn,0,1);
  lReset();ui();toast('Um '+fl(dB)+' dB angepasst. Spiel das Video ab, um neu zu messen.'+(gn>2?' Manche Clips sind schon bei 200 %.':''))};

/* ---------- GIF export ---------- */
function GifEnc(w,h,delay){const out=[],wb=b=>out.push(b&255),w16=v=>{wb(v);wb(v>>8)},str=t=>{for(const ch of t)wb(ch.charCodeAt(0))};
  str('GIF89a');w16(w);w16(h);wb(0xF7);wb(0);wb(0);
  for(let i=0;i<256;i++){if(i<216){wb(Math.floor(i/36)*51);wb(Math.floor(i/6)%6*51);wb(i%6*51)}else{wb(0);wb(0);wb(0)}}
  wb(0x21);wb(0xFF);wb(11);str('NETSCAPE2.0');wb(3);wb(1);w16(0);wb(0);
  const B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function lzw(px){const mcs=8;wb(mcs);const clear=256,eoi=257;let size=9,next=258,dict=new Map(),cur=0,nb=0;const buf=[];
    const emit=c=>{cur|=c<<nb;nb+=size;while(nb>=8){buf.push(cur&255);cur>>>=8;nb-=8}};
    emit(clear);let pre=px[0];
    for(let i=1;i<px.length;i++){const k=px[i],key=pre*256+k,v=dict.get(key);if(v!==undefined){pre=v;continue}emit(pre);
      if(next<4096){dict.set(key,next++);if(next>(1<<size)&&size<12)size++}else{emit(clear);dict=new Map();size=9;next=258}pre=k}
    emit(pre);emit(eoi);if(nb>0)buf.push(cur&255);
    for(let i=0;i<buf.length;i+=255){const n=Math.min(255,buf.length-i);wb(n);for(let j=0;j<n;j++)wb(buf[i+j])}wb(0)}
  this.add=d=>{wb(0x21);wb(0xF9);wb(4);wb(0);w16(delay);wb(0);wb(0);wb(0x2C);w16(0);w16(0);w16(w);w16(h);wb(0);
    const px=new Uint8Array(w*h);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const t=(B[(y&3)*4+(x&3)]/16-.47)*51,q=v=>{v=Math.round((v+t)/51);return v<0?0:v>5?5:v};px[i]=q(d[i*4])*36+q(d[i*4+1])*6+q(d[i*4+2])}lzw(px)};
  this.finish=()=>{wb(0x3B);return new Blob([new Uint8Array(out)],{type:'image/gif'})}}
async function exportGif(){
  const jb=arguments[0]||{a:0,b:total()},a=jb.a,b=jb.b,dur=Math.min(b-a,30),fps=12;batch=null;
  if(b-a>30)toast('GIFs sind auf 30 Sekunden begrenzt. Setz In und Out für einen kürzeren Bereich.');
  stop();S.sel=null;S.tsel=null;S.osel=null;sizeCanvas(true);const[W0,H0]=[cv.width,cv.height],k=Math.min(1,480/Math.max(W0,H0)),W=Math.round(W0*k/2)*2,H=Math.round(H0*k/2)*2;
  const gc=document.createElement('canvas');gc.width=W;gc.height=H;const gx=gc.getContext('2d',{willReadFrequently:true}),enc=new GifEnc(W,H,Math.round(100/fps));
  exporting={gif:true,cancel:false,a,end:a+dur,frame:0};$('#mRun').hidden=false;
  const N=Math.max(1,Math.round(dur*fps));
  for(let f=0;f<N;f++){if(exporting.cancel)break;const t=Math.min(a+f/fps,total()-.001);S.t=t;await renderAt(t);gx.drawImage(cv,0,0,W,H);enc.add(gx.getImageData(0,0,W,H).data);exporting.frame=f+1;if(f%3===0){tick();await new Promise(r=>setTimeout(r,0))}}
  const cancelled=exporting.cancel;exporting=null;$('#mRun').hidden=true;sizeCanvas();showAt(S.t);
  if(cancelled){toast('Export abgebrochen.');ui();return}
  const blob=enc.finish();if(result)URL.revokeObjectURL(result.url);const base=(curP&&curP.name||'endercut').replace(/[^\p{L}\p{N} _-]+/gu,'').trim().replace(/\s+/g,'-').slice(0,40)||'endercut';
  result={blob,url:URL.createObjectURL(blob),name:base+'-'+stamp().slice(0,-2)+'.gif'};
  $('#doneVid').pause();$('#doneVid').hidden=true;$('#doneImg').hidden=false;$('#doneImg').src=result.url;$('#doneTxt').textContent=result.name+' · '+fmt(dur)+' · '+W+'×'+H+' · '+(blob.size/1048576).toFixed(1)+' MB';$('#saveMsg').textContent='';$('#mDone').hidden=false;ui();
}

/* ---------- freeze frame ---------- */
function freezeFrame(){const L=locate(S.t);if(!L){toast('Füg erst ein Video hinzu.');return}if(isStill(L.c)){toast('Hier ist schon ein Standbild.');return}if(S.playing)stop();
  const at=clamp(L.c.in+L.local*sp(L.c),0,src(L.c.src).dur-.05),d=+SET.freezeDur||2,c=Object.assign(newClip(L.c.src,0,d),{freeze:true,at,cc:L.c.cc?clone(L.c.cc):undefined,filter:L.c.filter,zoom:L.c.zoom,px:L.c.px,py:L.c.py,flip:L.c.flip});
  commit('Standbild eingefroren');insertMain(S.t,c);shiftItems(S.t,d);S.sel=c.id;after(S.t);toast('Standbild von '+num(d)+' s eingefügt.')}

/* ---------- masks (blur / pixelate a region) ---------- */
function addMask(type){if(!S.clips.length){toast('Füg erst ein Video hinzu.');return}if(S.playing)stop();commit(type==='pixel'?'Verpixeln hinzugefügt':'Weichzeichnen hinzugefügt');const T=total(),st=Math.min(S.t,Math.max(0,T-.5));
  const x={id:uid(),mask:type,text:'',start:st,dur:Math.min(5,Math.max(.5,T-st)),x:.5,y:.5,w:.28,h:.2,str:type==='pixel'?24:18};S.texts.push(x);S.tsel=x.id;S.sel=null;ui();showAt(S.t);toast('Zieh den Bereich im Video an die richtige Stelle, die Ecke unten rechts ändert die Größe.')}
function renderMask(){const x=S.texts.find(k=>k.id===S.tsel&&k.mask);$('#mkForm').hidden=!x;if(!x)return;$$('input[name=mkType]').forEach(i=>i.checked=i.value===x.mask);if(document.activeElement!==$('#mkStr'))$('#mkStr').value=x.str||20;$('#mkStrV').textContent=x.str||20;if(document.activeElement!==$('#mkDur'))$('#mkDur').value=+x.dur.toFixed(1)}
$('#mkPixel').onclick=()=>addMask('pixel');$('#mkBlur').onclick=()=>addMask('blur');
$$('input[name=mkType]').forEach(i=>i.onchange=()=>{const x=S.texts.find(k=>k.id===S.tsel&&k.mask);if(!x)return;eS('Maske geändert');x.mask=i.value;eE();showAt(S.t)});
$('#mkStr').addEventListener('input',e=>{const x=S.texts.find(k=>k.id===S.tsel&&k.mask);if(!x)return;eS('Maske geändert');x.str=+e.target.value;$('#mkStrV').textContent=x.str;showAt(S.t)});$('#mkStr').addEventListener('change',eE);
$('#mkDur').addEventListener('change',e=>{const x=S.texts.find(k=>k.id===S.tsel&&k.mask),v=+e.target.value;if(!x||!(v>=.3))return;eS('Maske geändert');x.dur=Math.min(v,600);eE();showAt(S.t)});
$('#mkDel').onclick=del;

/* ---------- text templates ---------- */
const TPL={title:{text:'Mein Titel',font:'pixel',size:'l',color:'#e3dfa0',pos:'mitte',y:.5,anim:'pop',outline:true,box:false},
  sub:{text:'Untertitel',font:'modern',size:'s',color:'#ffffff',pos:'unten',y:.9,anim:'none',outline:false,box:true},
  lower:{text:'Dein Name',font:'modern',size:'m',color:'#ffffff',pos:'frei',x:.28,y:.82,anim:'slide',outline:false,box:true},
  sub2:{text:'Abonnieren! 🔔',font:'comic',size:'l',color:'#ff5a4f',pos:'unten',y:.82,anim:'bounce',outline:true,box:false},
  chap:{text:'Teil 1',font:'pixel',size:'m',color:'#c56bff',pos:'oben',y:.13,anim:'type',outline:true,box:false},
  neon:{text:'EPISCH',font:'modern',size:'l',color:'#3fd6c0',pos:'mitte',y:.5,anim:'pop',outline:true,box:false}};
$('#tplGrid').addEventListener('click',e=>{const b=e.target.closest('[data-tpl]');if(!b)return;addText();const x=S.texts.find(k=>k.id===S.tsel);if(!x)return;Object.assign(x,{x:.5},TPL[b.dataset.tpl]);hist.length&&(hist[hist.length-1].l='Vorlage: '+b.textContent.trim());ui();showAt(S.t);setTimeout(()=>{const i=$('#tText');i.focus();i.select()},40)});

/* ---------- automatic tools ---------- */
const AUTO={silDb:-38,silMin:.6,silPad:.12,scSens:25,beatEvery:1};
const autoOut=t=>{$('#autoMsg').textContent=t;$('#autoMsg').hidden=!t};
function findSilence(){const out=[];let a0=0,missing=false;
  S.clips.forEach(c=>{const s=src(c.src),st=a0,L0=len(c);a0+=L0;if(isStill(c)||c.mute)return;if(!s.peaks||!s.peakMax){missing=true;return}
    const R=s.peakRate,th=Math.pow(10,AUTO.silDb/20),i0=Math.floor(c.in*R),i1=Math.min(s.peaks.length,Math.ceil(c.out*R));let run=-1;
    const close=(i)=>{if(run<0)return;const sa=run/R,sb=i/R;if(sb-sa>=AUTO.silMin){const a=Math.max(c.in,sa+AUTO.silPad),b=Math.min(c.out,sb-AUTO.silPad);if(b-a>.08)out.push([st+(a-c.in)/sp(c),st+(b-c.in)/sp(c)])}run=-1};
    for(let i=i0;i<i1;i++){const v=s.peaks[i]*s.peakMax*(c.vol||1);if(v<th){if(run<0)run=i}else close(i)}close(i1)});
  return{ranges:out,missing}}
$('#silRun').onclick=async()=>{if(!S.clips.length){toast('Füg erst ein Video hinzu.');return}const{ranges,missing}=findSilence();
  if(missing&&!ranges.length){toast('Der Ton wird noch analysiert. Versuch es gleich nochmal.');return}if(!ranges.length){autoOut('Keine stillen Stellen gefunden. Stell „Ab wann ist es still“ höher ein.');return}
  const sum=ranges.reduce((a,[x,y])=>a+y-x,0);const ok=await ask({title:ranges.length===1?'1 stille Stelle gefunden':ranges.length+' stille Stellen gefunden',text:'Zusammen '+fmt(sum)+' Stille. Sollen sie herausgeschnitten werden? Das Video wird dadurch '+fmt(sum)+' kürzer. Mit Strg+Z kannst du es rückgängig machen.',ok:'Herausschneiden'});if(!ok)return;
  if(S.playing)stop();commit('Stille entfernt');for(const[a,b]of [...ranges].sort((p,q)=>q[0]-p[0])){removeMain(a,b);S.texts.forEach(x=>{if(x.start>=a&&x.start<b)x.start=a});S.ovs.forEach(o=>{if(o.start>=a&&o.start<b)o.start=a});S.markers=S.markers.filter(m=>!(m.t>=a&&m.t<b));shiftItems(b,-(b-a))}
  after(0);fitZoom();autoOut(ranges.length+(ranges.length===1?' Stelle':' Stellen')+' entfernt, das Video ist jetzt '+fmt(total())+' lang.')};
let scanning=false;
$('#scRun').onclick=async()=>{const L=locate(S.t);if(!L){toast('Füg erst ein Video hinzu.');return}if(isStill(L.c)){toast('Das ist ein Standbild.');return}if(scanning){scanning=false;return}
  const c=L.c,s=src(c.src),cid=c.id,v=document.createElement('video');v.muted=true;v.preload='auto';v.src=s.url;await once(v,'loadeddata',5000);
  const [w,h]=[64,36],tc=document.createElement('canvas');tc.width=w;tc.height=h;const tx=tc.getContext('2d',{willReadFrequently:true});
  const dur=c.out-c.in,step=Math.max(.2,dur/1500),cuts=[];let prev=null,lastCut=-1e9,n=0;scanning=true;$('#scRun').textContent='Abbrechen';
  for(let t=c.in;t<c.out&&scanning;t+=step){v.currentTime=t;await once(v,'seeked',2000);tx.drawImage(v,0,0,w,h);const d=tx.getImageData(0,0,w,h).data,lum=new Float32Array(w*h);for(let i=0;i<w*h;i++)lum[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11);
    if(prev){let df=0;for(let i=0;i<lum.length;i++)df+=Math.abs(lum[i]-prev[i]);df/=lum.length*255;if(df>AUTO.scSens/100*.6&&t-lastCut>.8&&t-c.in>.25&&c.out-t>.25){cuts.push(t);lastCut=t}}prev=lum;
    if(++n%15===0)autoOut('Suche Szenen … '+Math.round((t-c.in)/dur*100)+' %')}
  const stopped=!scanning;scanning=false;$('#scRun').textContent='Szenen finden und schneiden';v.removeAttribute('src');v.load();if(stopped){autoOut('Abgebrochen.');return}
  if(!cuts.length){autoOut('Keine Szenenwechsel gefunden. Stell „Empfindlichkeit“ höher ein.');return}
  const cc=S.clips.find(k=>k.id===cid);if(!cc){autoOut('Der Clip wurde inzwischen geändert.');return}const st=startOf(S.clips.indexOf(cc));
  commit('Szenen geschnitten');let k=0;for(const t of [...cuts].reverse()){if(splitAt(st+(t-cc.in)/sp(cc)))k++}after(S.t);autoOut(k+' Szenenwechsel gefunden und geschnitten.')};
function findBeats(){const m=S.music;if(!m||!m.peaks)return null;const p=m.peaks,R=m.peakRate,N=Math.min(p.length,Math.floor(Math.min(m.dur,total())*R)),on=new Float32Array(N);
  for(let i=1;i<N;i++)on[i]=Math.max(0,p[i]-p[i-1]);const W=Math.round(R*.6),beats=[];let last=-1e9;
  for(let i=1;i<N-1;i++){let s2=0,c2=0;for(let j=Math.max(0,i-W);j<Math.min(N,i+W);j++){s2+=on[j];c2++}const th=s2/c2*1.6+.02;if(on[i]>th&&on[i]>=on[i-1]&&on[i]>=on[i+1]&&i-last>=R*.28){beats.push(i/R);last=i}}
  return beats.filter((b,i)=>i%AUTO.beatEvery===0)}
$('#beatRun').onclick=()=>{if(!S.music){toast('Füg erst Musik hinzu (Bereich Audio).');return}const b=findBeats();if(!b){toast('Die Musik wird noch analysiert. Versuch es gleich nochmal.');return}if(!b.length){autoOut('Keine Beats gefunden.');return}
  commit('Beat-Marker gesetzt');S.markers=S.markers.filter(m=>!m.beat);b.forEach(t=>S.markers.push({id:uid(),t,color:'#3fd6c0',beat:true}));ui();autoOut(b.length+' Beat-Marker gesetzt. Clips rasten jetzt daran ein.')};
$('#beatCut').onclick=()=>{const bs=S.markers.filter(m=>m.beat).map(m=>m.t);if(!bs.length){toast('Erkenn zuerst die Beats.');return}if(S.playing)stop();commit('An Beats geschnitten');let k=0;[...bs].sort((a,b)=>b-a).forEach(t=>{if(splitAt(t))k++});after(S.t);autoOut('Video an '+k+' Beats geschnitten.')};
$('#beatClear').onclick=()=>{const n=S.markers.filter(m=>m.beat).length;if(!n)return;commit('Beat-Marker entfernt');S.markers=S.markers.filter(m=>!m.beat);ui();autoOut(n+' Beat-Marker entfernt.')};
[['#silDb','silDb',1,v=>v+' dB'],['#silMin','silMin',10,v=>num(v)+' s'],['#silPad','silPad',100,v=>num(v)+' s'],['#scSens','scSens',1,v=>v]].forEach(([id,k,d,f])=>{const el=$(id);el.value=Math.round(AUTO[k]*d);$(id+'V').textContent=f(AUTO[k]);el.oninput=()=>{AUTO[k]=+el.value/d;$(id+'V').textContent=f(AUTO[k])}});
$('#beatEvery').onchange=e=>AUTO.beatEvery=+e.target.value;
$('#bFreeze').onclick=freezeFrame;$('#cFreeze').onclick=freezeFrame;

/* ---------- project templates ---------- */
var tourQueued=false;
let tplDone=()=>{};
function pickTpl(){return new Promise(res=>{$('#tplAsk').checked=false;$('#mTpl').hidden=false;setTimeout(()=>$('.ptpl button').focus(),30);tplDone=v=>{$('#mTpl').hidden=true;if(v!==null&&$('#tplAsk').checked){SET.askTpl=false;if(v!=='auto')SET.newAspect=v;saveSet()}tplDone=()=>{};res(v)}})}
$$('.ptpl button').forEach(b=>b.onclick=()=>tplDone(b.dataset.pt));$('#tplCancel').onclick=()=>tplDone(null);$('#mTpl').addEventListener('click',e=>{if(e.target.id==='mTpl')tplDone(null)});

/* ---------- simple mode ---------- */
function setSimple(on){SET.simple=on;saveSet();applySet();if(on&&S.tab==='color')openTab('fx');ui();toast(on?'Einfach-Modus an: Profi-Werkzeuge sind versteckt.':'Profi-Modus: alle Werkzeuge sind sichtbar.')}
$('#bMode').onclick=()=>setSimple(!SET.simple);

/* ---------- command search (Ctrl+K) ---------- */
const clickId=id=>()=>{const el=$(id);if(el)el.click()};
const needVid=f=>()=>{if(!S.clips.length){toast('Füg erst ein Video hinzu.');return}f()};
const CMDS=[
 ['Hinzufügen','📁','Video oder Bild hinzufügen','import datei öffnen foto logo bild',()=>$('#file').click()],
 ['Hinzufügen','🎵','Musik hinzufügen','audio song hintergrundmusik mp3',()=>$('#musicFile').click()],
 ['Hinzufügen','T','Text hinzufügen','titel schrift untertitel',()=>{openTab('text');$('#bAddText').click()}],
 ['Hinzufügen','🏷','Text-Vorlage: Titel','vorlage titel überschrift',()=>{openTab('text');$('[data-tpl=title]').click()}],
 ['Hinzufügen','🔔','Text-Vorlage: Abonnieren','subscribe abo vorlage',()=>{openTab('text');$('[data-tpl=sub2]').click()}],
 ['Hinzufügen','👤','Text-Vorlage: Name-Bauchbinde','lower third name vorlage',()=>{openTab('text');$('[data-tpl=lower]').click()}],
 ['Hinzufügen','😀','Sticker hinzufügen','emoji sticker',()=>openTab('sticker')],
 ['Hinzufügen','📍','Marker setzen','markierung merken',()=>addMarker(),'M'],
 ['Schneiden','✂','An der Linie schneiden','split teilen trennen cut',clickId('#bSplit'),'S'],
 ['Schneiden','🗑','Auswahl löschen','entfernen delete',clickId('#bDel'),'Entf'],
 ['Schneiden','⧉','Clip duplizieren','kopieren verdoppeln',()=>dup(),'Strg D'],
 ['Schneiden','⇤','Anfang bis zur Linie entfernen','trimmen kürzen vorne',clickId('#bQ'),'Q'],
 ['Schneiden','⇥','Linie bis Ende entfernen','trimmen kürzen hinten',clickId('#bW'),'W'],
 ['Schneiden','❄','Standbild einfrieren','freeze frame anhalten',()=>freezeFrame(),'⇧F'],
 ['Schneiden','↶','Rückgängig','undo zurück',()=>undo(),'Strg Z'],
 ['Schneiden','↷','Wiederholen','redo',()=>redo(),'Strg Y'],
 ['Automatisch','💬','KI-Assistent: Wunsch eintippen','ki chat wunsch assistent claude',()=>{openTab('ai');setTimeout(()=>$('#aiIn').focus(),50)}],
 ['Automatisch','✨','KI-Schnitt: Highlights oder Pausen','ki automatisch schneiden highlight tiktok kurz jump cut',()=>aiOpen()],
 ['Automatisch','🔇','Stille entfernen','pausen ruhe leise automatisch',()=>{openTab('auto');$('#silRun').click()}],
 ['Automatisch','🎬','Szenen erkennen und schneiden','szenenwechsel automatisch',()=>{openTab('auto');$('#scRun').click()}],
 ['Automatisch','🥁','Beats erkennen','musik takt rhythmus',()=>{openTab('auto');$('#beatRun').click()}],
 ['Automatisch','🥁','An Beats schneiden','musik takt',()=>{openTab('auto');$('#beatCut').click()}],
 ['Effekte','▦','Bereich verpixeln','zensieren unkenntlich chat name gesicht',needVid(()=>{openTab('fx');addMask('pixel')})],
 ['Effekte','◌','Bereich weichzeichnen','blur unscharf zensieren',needVid(()=>{openTab('fx');addMask('blur')})],
 ['Effekte','✨','Effekte öffnen','glitch zoom shake',()=>openTab('fx')],
 ['Effekte','🎨','Filter öffnen','look farbe stil',()=>openTab('filter')],
 ['Effekte','🌈','Farbe korrigieren','helligkeit kontrast sättigung farbkorrektur lut kurven',()=>{if(SET.simple)setSimple(false);openTab('color')}],
 ['Effekte','⇄','Übergang hinzufügen','überblenden transition',()=>openTab('trans')],
 ['Format','▭','Format 16:9 (YouTube)','quer seitenverhältnis',()=>setAspect('16:9')],
 ['Format','▯','Format 9:16 (TikTok, Shorts)','hochkant reels seitenverhältnis',()=>setAspect('9:16')],
 ['Format','□','Format 1:1 (Instagram)','quadrat seitenverhältnis',()=>setAspect('1:1')],
 ['Ansicht','▶','Abspielen / Pause','play stop',()=>toggle(),'Leertaste'],
 ['Ansicht','↔','Ganze Timeline zeigen','zoom alles einpassen',()=>fitZoom()],
 ['Ansicht','🧭','Kurze Tour starten','hilfe erklärung anleitung',()=>tourStart()],
 ['Ansicht','?','Tastenkürzel anzeigen','hilfe shortcuts',()=>help(true),'?'],
 ['Ansicht','🧩','Einfach-Modus an/aus','profi anfänger übersichtlich',()=>setSimple(!SET.simple)],
 ['Ansicht','📜','Verlauf anzeigen','history schritte',clickId('#bHist')],
 ['Fertig','⬇','Video exportieren','speichern rendern mp4 fertig',clickId('#exportTop')],
 ['Fertig','📷','Standbild als PNG speichern','screenshot foto thumbnail',clickId('#bShot')],
 ['Fertig','⚙','Einstellungen','optionen',()=>setOpen(true),'Strg ,'],
 ['Fertig','🎨','Design ändern','farbe aussehen theme hintergrund',()=>{setOpen(true);setTab('look')}],
 ['Fertig','🏠','Zu allen Projekten','home übersicht zurück',clickId('#bHome')]];
function setAspect(a){OUT.aspect=a;$$('input[name=aspect]').forEach(i=>i.checked=i.value===a);sizeCanvas();dirty();toast('Format: '+a)}
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
let cmdSel=0,cmdRes=[];
function cmdRender(){const q=norm($('#cmdQ').value.trim()),ws=q.split(/\s+/).filter(Boolean);
  cmdRes=CMDS.map(c=>{const hay=norm(c[2]+' '+c[3]+' '+c[0]);let sc=0;for(const w of ws){if(!hay.includes(w))return null;sc+=norm(c[2]).startsWith(w)?3:norm(c[2]).includes(w)?2:1}return{c,sc}}).filter(Boolean);
  if(ws.length)cmdRes.sort((a,b)=>b.sc-a.sc);cmdSel=clamp(cmdSel,0,Math.max(0,cmdRes.length-1));
  let html='',last='';cmdRes.forEach((o,i)=>{const c=o.c;if(!ws.length&&c[0]!==last){html+='<li class="cg" role="presentation">'+c[0]+'</li>';last=c[0]}html+='<li role="option" data-i="'+i+'" aria-selected="'+(i===cmdSel)+'"><span class="ci">'+c[1]+'</span><b>'+esc(c[2])+'</b>'+(c[5]?'<kbd>'+c[5]+'</kbd>':'')+'</li>'});
  $('#cmdList').innerHTML=html||'<li class="none">Nichts gefunden. Versuch ein anderes Wort.</li>';const sel=$('#cmdList [aria-selected=true]');if(sel)sel.scrollIntoView({block:'nearest'})}
function cmdOpen(){if(exporting)return;menu(false);ctxClose();$('#mCmd').hidden=false;$('#cmdQ').value='';cmdSel=0;cmdRender();$('#cmdQ').focus()}
function cmdClose(){$('#mCmd').hidden=true}
function cmdRun(i){const o=cmdRes[i];if(!o)return;cmdClose();const ed=['Fertig','Ansicht'].includes(o.c[0])||o.c[2]==='Einstellungen';if(view!=='editor'&&!['Einstellungen','Design ändern'].includes(o.c[2])){toast('Öffne erst ein Projekt.');return}setTimeout(()=>o.c[4](),30)}
$('#cmdQ').addEventListener('input',()=>{cmdSel=0;cmdRender()});
$('#cmdQ').addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();cmdSel=Math.min(cmdRes.length-1,cmdSel+1);cmdRender()}else if(e.key==='ArrowUp'){e.preventDefault();cmdSel=Math.max(0,cmdSel-1);cmdRender()}else if(e.key==='Enter'){e.preventDefault();cmdRun(cmdSel)}else if(e.key==='Escape'){e.preventDefault();cmdClose()}});
$('#cmdList').addEventListener('click',e=>{const li=e.target.closest('[data-i]');if(li)cmdRun(+li.dataset.i)});
$('#cmdList').addEventListener('mousemove',e=>{const li=e.target.closest('[data-i]');if(li&&+li.dataset.i!==cmdSel){cmdSel=+li.dataset.i;$$('#cmdList [data-i]').forEach(x=>x.setAttribute('aria-selected',+x.dataset.i===cmdSel))}});
$('#mCmd').addEventListener('click',e=>{if(e.target.id==='mCmd')cmdClose()});
$('#bSearch').onclick=cmdOpen;

/* ---------- right-click menu ---------- */
function ctxClose(){$('#ctx').hidden=true}
function ctxShow(x,y,title,items){const m=$('#ctx');m.innerHTML=(title?'<div class="ctxh">'+esc(title)+'</div>':'')+items.map((it,i)=>it==='-'?'<hr>':'<button class="mi'+(it[2]?' danger':'')+'" role="menuitem" data-ci="'+i+'"><span>'+esc(it[0])+'</span>'+(it[3]?'<kbd>'+it[3]+'</kbd>':'')+'</button>').join('');
  m.hidden=false;const r=m.getBoundingClientRect();m.style.left=Math.min(x,innerWidth-r.width-8)+'px';m.style.top=Math.min(y,innerHeight-r.height-8)+'px';
  m.onclick=e=>{const b=e.target.closest('[data-ci]');if(!b)return;ctxClose();items[+b.dataset.ci][1]()};const f=m.querySelector('.mi');if(f)f.focus()}
addEventListener('pointerdown',e=>{if(!$('#ctx').hidden&&!e.target.closest('#ctx'))ctxClose()},true);
addEventListener('blur',ctxClose);addEventListener('resize',ctxClose);
function setSpd(v){const r=$('input[name=spd][value="'+v+'"]');if(r){r.checked=true;r.onchange()}}
tlc.addEventListener('contextmenu',e=>{e.preventDefault();if(exporting)return;const h=hit(e.offsetX,e.offsetY);if(h.zone==='none')return;if(S.playing)stop();const X=e.clientX,Y=e.clientY;
  if(h.c&&['body','L','R'].includes(h.zone)){selClip(h.c.id);setTime(h.t);ui();const c=h.c;
    ctxShow(X,Y,'Clip',[['Hier schneiden',()=>split(),0,'S'],['Duplizieren',()=>dup(),0,'Strg D'],['Standbild hier einfrieren',()=>freezeFrame(),0,'⇧F'],'-',
      ['Langsam (0,5×)',()=>setSpd('0.5')],['Normal (1×)',()=>setSpd('1')],['Schnell (2×)',()=>setSpd('2')],[c.mute?'Ton wieder an':'Ton stumm',()=>{eS(c.mute?'Ton an':'Stumm');c.mute=!c.mute;eE();ui()}],'-',
      ['Diesen Clip exportieren …',()=>{S.sel=c.id;openExport('clip')}],['Effekte …',()=>openTab('fx')],['Filter …',()=>openTab('filter')],['Übergang …',()=>{S.sel=c.id;openTab('trans')}],['Alle Einstellungen …',()=>openTab('clip')],'-',['Löschen',()=>del(),1,'Entf']]);return}
  if(h.k){selText(h.k.id);ui();const k=h.k;ctxShow(X,Y,k.mask?'Unkenntlich-Bereich':k.sticker?'Sticker':'Text',[['Bearbeiten',()=>selText(k.id)],['Zur Linie verschieben',()=>{eS('Verschoben');k.start=Math.max(0,Math.min(S.t,total()-.1));eE();ui();showAt(S.t)}],['Duplizieren',()=>{commit('Dupliziert');const n=Object.assign(clone(k),{id:uid(),start:k.start+k.dur});S.texts.push(n);selText(n.id);ui();showAt(S.t)}],'-',['Löschen',()=>{S.tsel=k.id;del()},1,'Entf']]);return}
  if(h.a){selAud(h.a.id);ui();const a=h.a;ctxShow(X,Y,'Audio-Clip',[['Hier teilen',()=>splitAud(a,h.t)],['Duplizieren',()=>$('#aDup').click()],['Zur Linie verschieben',()=>{eS('Verschoben');a.start=Math.max(0,S.t);eE();ui()}],[a.mute?'Ton wieder an':'Stumm',()=>aset(x=>x.mute=!x.mute)],['Automatisch verbessern',()=>$('#aEnh').click()],'-',['Löschen',()=>{S.asel=a.id;del()},1,'Entf']]);return}
  if(h.o){selOv(h.o.id);ui();const o=h.o;ctxShow(X,Y,'Overlay',[['Bearbeiten',()=>selOv(o.id)],['Hier teilen',()=>splitOv(o,h.t)],['Zur Linie verschieben',()=>{eS('Verschoben');o.start=Math.max(0,Math.min(S.t,total()-.1));eE();ui();showAt(S.t)}],'-',['Löschen',()=>{S.osel=o.id;del()},1,'Entf']]);return}
  if(h.zone==='marker'){const m=h.m;ctxShow(X,Y,'Marker',[['Hierhin springen',()=>setTime(m.t)],['Marker löschen',()=>{commit('Marker gelöscht');S.markers=S.markers.filter(q=>q!==m);S.msel=null;ui()},1]]);return}
  if(hasRange()&&h.t>=S.inP&&h.t<=S.outP){const a=S.inP,b=Math.min(S.outP,total());ctxShow(X,Y,'Markierter Bereich · '+fmt(b-a),[['Bereich löschen',()=>{commit('Bereich gelöscht');removeMain(a,b);S.texts=S.texts.filter(x=>!(x.start>=a&&x.start<b));S.ovs=S.ovs.filter(o=>!(o.start>=a&&o.start<b));S.auds=S.auds.filter(o=>!(o.start>=a&&o.start<b));shiftItems(b,-(b-a));S.inP=S.outP=null;after(a)}],['Nur diesen Bereich behalten',()=>{commit('Bereich behalten');keepRanges([[a,b]]);S.inP=S.outP=null;after(0);fitZoom()}],['Bereich exportieren …',()=>openExport('range')],['An Anfang und Ende teilen',()=>{commit('Geteilt');splitAt(b);splitAt(a);after(a)}],['Mit der KI bearbeiten …',()=>{openTab('ai');const i=$('#aiIn');i.value='Im markierten Bereich ('+fmt(a)+' bis '+fmt(b)+'): ';i.focus()}],'-',['Markierung aufheben',()=>{S.inP=S.outP=null;renderRange();drawTL()}]]);return}
  setTime(h.t);ctxShow(X,Y,'',[['Text hier einfügen',()=>{openTab('text');$('#bAddText').click()}],['Marker setzen',()=>addMarker(),0,'M'],['Video oder Bild hinzufügen',()=>$('#file').click()],['Musik hinzufügen',()=>$('#musicFile').click()],'-',['Ganze Timeline zeigen',()=>fitZoom()]])});
cv.addEventListener('contextmenu',e=>{e.preventDefault();if(exporting||!S.clips.length)return;if(S.playing)stop();const[x,y,s]=toCanvas(e),r=rectAt(x,y,s),X=e.clientX,Y=e.clientY;
  if(r&&r.type==='o'){selOv(r.id);ui();ctxShow(X,Y,'Overlay',[['Bearbeiten',()=>selOv(r.id)],['Löschen',()=>{S.osel=r.id;del()},1]]);return}
  if(r&&r.type==='c'){const c=S.clips.find(q=>q.id===r.id);if(!c)return;selClip(c.id);S.selVid=true;ui();showAt(S.t);const set=(px,py,z,l)=>{commit(l);setKv(c,'px',r.st,px);setKv(c,'py',r.st,py);if(z!=null)setKv(c,'zoom',r.st,z);frz.key=null;try{renderMotion('clip')}catch(e){}ui();showAt(S.t)};
    const W=cv.width,H=cv.height,bw=(r.x1-r.x0)/kv(c,'zoom',r.st,1),bh=(r.y1-r.y0)/kv(c,'zoom',r.st,1),fill=Math.max(W/bw,H/bh);
    ctxShow(X,Y,'Video',[['Zentrieren',()=>set(0,0,null,'Video zentriert')],['Bild ausfüllen (ohne Ränder)',()=>set(0,0,fill,'Video füllt Bild')],['Zurücksetzen',()=>set(0,0,1,'Video zurückgesetzt')],'-',['Text hinzufügen',()=>{openTab('text');$('#bAddText').click()}],['Bereich verpixeln',()=>{openTab('fx');addMask('pixel')}],['Standbild als PNG speichern',()=>snapshot()]]);return}
  if(r){selText(r.id);ui();showAt(S.t);ctxShow(X,Y,'',[['Bearbeiten',()=>selText(r.id)],['Löschen',()=>{S.tsel=r.id;del()},1]]);return}
  ctxShow(X,Y,'Vorschau',[['Text hinzufügen',()=>{openTab('text');$('#bAddText').click()}],['Bereich verpixeln',()=>{openTab('fx');addMask('pixel')}],['Bereich weichzeichnen',()=>{openTab('fx');addMask('blur')}],'-',['Standbild einfrieren',()=>freezeFrame(),0,'⇧F'],['Standbild als PNG speichern',()=>snapshot()]])});

/* ---------- guided tour ---------- */
const TOUR=[['.rail','Alles an einem Ort','Hier findest du Medien, Text, Sticker, Effekte, Filter, Farbe, Übergänge und die Automatik. Ein Klick öffnet den Bereich daneben.'],
 ['.stage','Die Vorschau','So sieht dein Video aus. Du kannst das Video, Texte, Logos und unkenntliche Bereiche hier direkt mit der Maus verschieben. Mausrad oder die Ecke ändert die Größe.'],
 ['.tools','Die wichtigsten Knöpfe','Rückgängig, Schneiden an der Linie und Löschen. Unter „Mehr“ gibt es noch weitere Werkzeuge.'],
 ['.tlcard','Die Timeline','Ziehe Clips, kürze sie an den Rändern und klick mit der rechten Maustaste für ein Menü mit allen passenden Aktionen.'],
 ['#bSearch','Du suchst etwas?','Mit Strg+K oder diesem Knopf findest du jede Funktion. Einfach lostippen, z. B. „verpixeln“.'],
 ['#bMode','Einfach-Modus','Zu viele Knöpfe? Der Einfach-Modus versteckt die Profi-Werkzeuge.'],
 ['#exportTop','Fertig!','Hier speicherst du dein Video als Datei. Viel Spaß beim Schneiden!']];
let tourI=0;
function tourStart(){menu(false);help(false);ctxClose();tourI=0;$('#tour').hidden=false;tourShow()}
function tourEnd(){$('#tour').hidden=true;if(!SET.toured){SET.toured=true;saveSet()}}
function tourNext(){tourI++;if(tourI>=TOUR.length)tourEnd();else tourShow()}
function tourShow(){const[sel,t,x]=TOUR[tourI],el=$(sel);if(!el||!el.offsetParent){tourNext();return}const r=el.getBoundingClientRect(),p=6,sp=$('#tSpot'),b=$('#tBub');
  Object.assign(sp.style,{left:r.left-p+'px',top:r.top-p+'px',width:r.width+p*2+'px',height:r.height+p*2+'px'});
  $('#tourStep').textContent='Schritt '+(tourI+1)+' von '+TOUR.length;$('#tourTitle').textContent=t;$('#tourText').textContent=x;$('#tNext').textContent=tourI===TOUR.length-1?'Los geht’s':'Weiter';
  const bw=Math.min(330,innerWidth*.9),bh=b.offsetHeight||170;let L,T;
  if(r.right+16+bw<innerWidth){L=r.right+16;T=r.top}else if(r.left-16-bw>0){L=r.left-16-bw;T=r.top}else{L=r.left+r.width/2-bw/2;T=r.bottom+16+bh<innerHeight?r.bottom+16:r.top-16-bh}
  b.style.left=clamp(L,8,innerWidth-bw-8)+'px';b.style.top=clamp(T,8,innerHeight-bh-8)+'px';$('#tNext').focus()}
$('#tNext').onclick=tourNext;$('#tSkip').onclick=tourEnd;$('#bTour').onclick=()=>{help(false);tourStart()};
addEventListener('resize',()=>{if(!$('#tour').hidden)tourShow()});

/* ---------- home quick start + tips ---------- */
$$('[data-qs]').forEach(b=>b.onclick=()=>newProject(undefined,b.dataset.qs));
const TIPS=['Drück Strg+K und tipp einfach, was du machen willst, z. B. „verpixeln“.','Rechtsklick auf einen Clip zeigt alle passenden Aktionen.','„Auto → Stille entfernen“ schneidet Pausen aus deinem Video.','Zieh das Video in der Vorschau, um es zu verschieben. Mausrad ändert die Größe.','Unter Einstellungen → Design kannst du Farben und Hintergrund ändern.','Mit ⇧F frierst du das Bild an der Linie als Standbild ein.','Der Einfach-Modus versteckt Profi-Werkzeuge, wenn es dir zu viel ist.','„Beats erkennen“ setzt Marker auf deine Musik, Clips rasten daran ein.'];
let tipI=Math.floor(Math.random()*TIPS.length);const showTip=()=>{$('#hTipT').textContent=TIPS[tipI%TIPS.length]};showTip();$('#hTipN').onclick=()=>{tipI++;showTip()};
const railEl=$('.rail');$$('.rail button').forEach(b=>{const t=b.querySelector('span');if(t&&!b.title)b.title=t.textContent;if(t&&!b.getAttribute('aria-label'))b.setAttribute('aria-label',t.textContent)});function railFit(){if(!railEl)return;railEl.classList.remove('compact');if(railEl.scrollHeight>railEl.clientHeight+2)railEl.classList.add('compact')}
new ResizeObserver(railFit).observe(railEl);addEventListener('resize',railFit);

/* ---------- KI verfügbar? (Modelldateien liegen im Ordner ml/ neben der App) ---------- */
// Module sind unabhängig: ml/asr (Untertitel) und ml/seg (Hintergrund) können einzeln fehlen.
let AI_ASR=null,AI_SEG=null,AI_OK=null;
const has=u=>fetch(u,{method:'HEAD',cache:'no-store'}).then(r=>r.ok).catch(()=>false);
async function aiCheck(){[AI_ASR,AI_SEG]=await Promise.all([has('ml/asr/asr-worker.js'),has('ml/seg/selfie_segmentation.js')]);AI_OK=AI_ASR||AI_SEG;
  $$('.ai-on').forEach(x=>{const ok=x.dataset.ai==='seg'?AI_SEG:AI_ASR;x.hidden=!ok});$$('.ai-off').forEach(x=>{const ok=x.dataset.ai==='seg'?AI_SEG:AI_ASR;x.hidden=!!ok})}
aiCheck();
/* ---------- KI: Hintergrund entfernen (MediaPipe Selfie Segmentation, lokal) ---------- */
const SEG={st:0,inst:null,busy:false,cur:null,masks:new Map(),err:'',lastSend:0,prune:0,inC:null,inX:null,nm:null,nx:null};
const mkc=()=>{const c=document.createElement('canvas');return[c,c.getContext('2d')]};
function segLoad(){if(SEG.st||AI_SEG===false)return;SEG.st=1;const sc=document.createElement('script');sc.src='ml/seg/selfie_segmentation.js';
  sc.onload=async()=>{try{const m=new SelfieSegmentation({locateFile:f=>'ml/seg/'+f});m.setOptions({modelSelection:1,selfieMode:false});m.onResults(segRes);await m.initialize();SEG.inst=m;SEG.st=2;toast('Hintergrund-Erkennung bereit.');if(!S.playing)showAt(S.t)}catch(e){SEG.st=3;SEG.err=String(e&&e.message||e);toast('Die Hintergrund-Erkennung konnte nicht starten: '+SEG.err)}};
  sc.onerror=()=>{SEG.st=3;toast('Die Hintergrund-Erkennung fehlt in dieser Version der App.')};document.head.appendChild(sc)}
// Neue Maske: Kante weichzeichnen (Feathering), dann zeitlich glätten (EMA zweier Leinwände, linear im Alpha-Kanal)
function segRes(r){const k=SEG.cur;SEG.busy=false;if(!k||!r.segmentationMask)return;let o=SEG.masks.get(k.key);
  if(!o){const[a,ax]=mkc(),[b,bx]=mkc(),[out,ox]=mkc();o={a,ax,b,bx,out,ox,t:-9,ready:false,used:0};SEG.masks.set(k.key,o)}
  const w=k.w,h=k.h;[o.a,o.b].forEach(c=>{if(c.width!==w||c.height!==h){c.width=w;c.height=h;o.ready=false}});
  if(!SEG.nm){[SEG.nm,SEG.nx]=mkc()}const nm=SEG.nm,nx=SEG.nx;if(nm.width!==w||nm.height!==h){nm.width=w;nm.height=h}
  nx.globalCompositeOperation='copy';nx.filter=k.edge>0?'blur('+(k.edge*w/640).toFixed(1)+'px)':'none';nx.drawImage(r.segmentationMask,0,0,w,h);nx.filter='none';
  const jump=!o.ready||Math.abs(k.t-o.t)>.5||k.t<o.t,f=jump?1:1-k.smooth*.75; // smooth 0..1 → Anteil der neuen Maske 1..0,25
  o.bx.globalCompositeOperation='copy';o.bx.globalAlpha=1-f;o.bx.drawImage(o.a,0,0);o.bx.globalCompositeOperation='lighter';o.bx.globalAlpha=f;o.bx.drawImage(nm,0,0);o.bx.globalAlpha=1;o.bx.globalCompositeOperation='source-over';
  [o.a,o.ax,o.b,o.bx]=[o.b,o.bx,o.a,o.ax];o.ready=true;o.t=k.t;
  if(!S.playing&&!exporting)requestAnimationFrame(()=>showAt(S.t))}
function segClear(){SEG.masks.forEach(o=>{[o.a,o.b,o.out].forEach(c=>{c.width=c.height=0})});SEG.masks.clear();SEG.cur=null}
function segPrune(){const now=performance.now();SEG.masks.forEach((o,key)=>{const alive=key[0]==='c'?S.clips.some(c=>'c'+c.id===key&&c.bg):S.ovs.some(v=>'o'+v.id===key&&v.bg);if(!alive||now-o.used>15000){[o.a,o.b,o.out].forEach(c=>{c.width=c.height=0});SEG.masks.delete(key)}})}
function segCut(key,el,img,opt){if(SEG.st===0)segLoad();if(SEG.st!==2)return null;const vw=el.videoWidth||el.naturalWidth,vh=el.videoHeight||el.naturalHeight;if(!vw)return null;
  const now=performance.now();if(now-SEG.prune>2000){SEG.prune=now;segPrune()}
  const k=Math.min(1,512/Math.max(vw,vh)),w=Math.round(vw*k),h=Math.round(vh*k),t=el.currentTime||0,o=SEG.masks.get(key);
  // Bildrate der Erkennung: beim Export jedes Bild, bei der Wiedergabe höchstens SET.segFps, im Stand auf Abruf
  const gap=exporting?0:S.playing?1000/(+SET.segFps||15):0,stale=!(o&&o.t===t&&o.a.width===w);
  if(!SEG.busy&&stale&&now-SEG.lastSend>=gap){SEG.busy=true;SEG.lastSend=now;SEG.cur={key,w,h,t,edge:opt?.edge??3,smooth:exporting?Math.min(.5,opt?.smooth??.5):(opt?.smooth??.5)};
    if(!SEG.inC){[SEG.inC,SEG.inX]=mkc()}if(SEG.inC.width!==w||SEG.inC.height!==h){SEG.inC.width=w;SEG.inC.height=h}SEG.inX.drawImage(el,0,0,w,h); // kleines Eingabebild: weniger Textur-Upload
    SEG.inst.send({image:SEG.inC}).catch(()=>{SEG.busy=false})}
  if(!o||!o.ready)return null;o.used=now;const ow=img.width||img.videoWidth||vw,oh=img.height||img.videoHeight||vh;
  if(o.out.width!==ow||o.out.height!==oh){o.out.width=ow;o.out.height=oh}o.ox.globalCompositeOperation='copy';o.ox.drawImage(o.a,0,0,ow,oh);o.ox.globalCompositeOperation='source-in';o.ox.drawImage(img,0,0,ow,oh);o.ox.globalCompositeOperation='source-over';return o.out}

/* ---------- KI: Automatische Untertitel (Whisper tiny, lokal) ---------- */
const ASR={w:null,id:0,wait:new Map(),loaded:false};
function asrWorker(){if(ASR.w)return ASR.w;const w=new Worker('ml/asr/asr-worker.js',{type:'module'});w.onmessage=e=>{const d=e.data,p=ASR.wait.get(d.id);
    if(d.type==='load'){const pc=d.total?Math.round(d.loaded/d.total*100):0;capMsg('Sprachmodell wird geladen … '+pc+' %',pc/100*.2)}
    else if(d.type==='ready'){ASR.loaded=true;ASR.threads=d.threads}
    else if(d.type==='progress'){if(ASR.onProgress)ASR.onProgress(d.done,d.total)}
    else if(p&&(d.type==='done'||d.type==='error')){ASR.wait.delete(d.id);d.type==='done'?p.res(d):p.rej(new Error(d.message))}};
  w.onerror=e=>{ASR.wait.forEach(p=>p.rej(new Error(e.message||'Worker-Fehler')));ASR.wait.clear();ASR.w=null};ASR.w=w;return w}
function asrRun(audio,language,task){return new Promise((res,rej)=>{const id=++ASR.id;ASR.wait.set(id,{res,rej});asrWorker().postMessage({id,audio,language,task},[audio.buffer])})}
async function decode16k(file){if(file.size>1.6e9)throw new Error('Die Datei ist zu groß für die Spracherkennung im Browser (über 1,6 GB).');const buf=await file.arrayBuffer(),tmp=new OfflineAudioContext(1,1,16000),ab=await tmp.decodeAudioData(buf);
  const oc=new OfflineAudioContext(1,Math.max(1,Math.ceil(ab.duration*16000)),16000),n=oc.createBufferSource();n.buffer=ab;n.connect(oc.destination);n.start();return(await oc.startRendering()).getChannelData(0)}
const capMsg=(t,p)=>{$('#capMsg').hidden=!t;$('#capMsg').textContent=t||'';$('#capBar').hidden=p==null;if(p!=null)$('#capBar').value=p};
let capRunning=false;
function cleanAsr(t){t=String(t||'').replace(/\s+/g,' ').trim();if(!t||/^[\[(].*[\])]$/.test(t))return '';const w=t.split(' '),o=[];for(const x of w){const n=o.length;if(n>=2&&o[n-1].toLowerCase()===x.toLowerCase()&&o[n-2].toLowerCase()===x.toLowerCase())continue;o.push(x)}
  const uniq=new Set(o.map(x=>x.toLowerCase().replace(/[^\p{L}\p{N}]/gu,''))).size;if(o.length>=8&&uniq/o.length<.3)return '';return o.join(' ')}
async function autoCaptions(){if(capRunning)return;const lang=$('#capLang').value,task=$('#capTask').value,maxW=+$('#capWords').value,style=$('#capStyle').value,mkPause=$('#capPause').checked,mkFill=$('#capFill').checked;
  const jobs=[];let a0=0;S.clips.forEach(c=>{const L0=len(c);if(!isStill(c)&&!c.mute){const s=src(c.src);if(s&&s.type!=='image')jobs.push({s,a:c.in,b:c.out,at:a0,k:sp(c)})}a0+=L0});
  S.auds.forEach(a=>{const s=src(a.src);if(s&&!a.mute)jobs.push({s,a:a.in,b:a.out,at:a.start,k:1})});
  if(!jobs.length){toast('Es gibt keinen Ton, aus dem Untertitel entstehen könnten.');return}
  if(jobs.some(j=>!j.s.file)){toast('Die Originaldatei fehlt. Öffne das Video erneut über „Medien“.');return}
  capRunning=true;$('#capRun').disabled=true;const made=[],pauses=[],fills=[];let pcm=null,pcmId=null;
  try{capMsg('Sprachmodell wird geladen …',0);
    for(let i=0;i<jobs.length;i++){const j=jobs[i],P=(x)=>.2+.8*(i+x)/jobs.length;capMsg('Ton wird gelesen … Abschnitt '+(i+1)+' von '+jobs.length,P(0));
      if(pcmId!==j.s.id){pcm=null;pcm=await decode16k(j.s.file);pcmId=j.s.id}           // nur eine Quelle gleichzeitig im Speicher
      const seg=pcm.slice(Math.floor(j.a*16000),Math.ceil(j.b*16000));if(seg.length<16000*.4)continue;
      ASR.onProgress=(d,t)=>capMsg('Sprache wird erkannt … Abschnitt '+(i+1)+' von '+jobs.length+(t>1?', Teil '+Math.min(t,d+1)+' von '+t:''),P(.1+.9*d/Math.max(1,t)));
      const out=await asrRun(seg,lang==='auto'?null:lang,task),map=t=>j.at+t/j.k;
      for(const sg of out.segs){const txt=cleanAsr(sg.text);if(!txt)continue;
        // Wörter nach Zeichenlänge auf das Segment verteilen (genauer als gleich lange Stücke)
        const words=txt.split(' '),tot=words.reduce((n,w)=>n+w.length+1,0);let acc=0;const wt=words.map(w=>{const a=sg.t0+(sg.t1-sg.t0)*acc/tot;acc+=w.length+1;return{w,a,b:sg.t0+(sg.t1-sg.t0)*acc/tot}});
        if(mkFill)wt.forEach(x=>{if(/^(äh+m*|ähm|öhm|hm+|mhm|ehm|e+h+|uh+m*|um+)[.,!?…]*$/i.test(x.w))fills.push(map(x.a))});
        for(let w=0;w<wt.length;w+=maxW){const part=wt.slice(w,w+maxW);made.push({text:part.map(x=>x.w).join(' '),start:map(part[0].a),dur:Math.max(.4,(part[part.length-1].b-part[0].a)/j.k)})}}
      if(mkPause)out.pauses.forEach(([p0,p1])=>{if(p1-p0>=.8)pauses.push(map((p0+p1)/2))})}
    pcm=null;
    if(!made.length&&!pauses.length&&!fills.length){capMsg('Im Ton wurde keine Sprache erkannt.',null);return}
    commit('Untertitel erstellt');if($('#capReplace').checked){S.texts=S.texts.filter(x=>!x.cap);S.markers=S.markers.filter(m=>!m.asr)}
    const st=style==='big'?{font:'comic',size:'m',color:'#ffffff',pos:'mitte',y:.72,anim:'pop',outline:true,box:false}:{font:'modern',size:'s',color:'#ffffff',pos:'unten',y:.9,anim:'none',outline:false,box:true};
    made.sort((p,q)=>p.start-q.start).forEach((m,i,arr)=>{const nx=arr[i+1];let d=m.dur;if(nx&&m.start+d>nx.start)d=Math.max(.3,nx.start-m.start);S.texts.push(Object.assign({id:uid(),x:.5,cap:true,text:m.text,start:m.start,dur:d},st))});
    pauses.forEach(t=>S.markers.push({id:uid(),t,color:'#5aa0ff',asr:true}));fills.forEach(t=>S.markers.push({id:uid(),t,color:'#ff9a3c',asr:true}));
    ui();showAt(S.t);capMsg(made.length+' Untertitel erstellt'+(pauses.length?', '+pauses.length+' Pausen-Marker (blau)':'')+(fills.length?', '+fills.length+' Füllwort-Marker (orange)':'')+'. Texte kannst du im Bereich „Text“ korrigieren.',null)
  }catch(e){capMsg('Untertitel konnten nicht erstellt werden: '+e.message,null)}
  finally{pcm=null;capRunning=false;$('#capRun').disabled=false;ASR.onProgress=null}}
$('#capRun').onclick=autoCaptions;
$('#capClear').onclick=()=>{const n=S.texts.filter(x=>x.cap).length;if(!n){toast('Es gibt keine automatischen Untertitel.');return}commit('Untertitel entfernt');S.texts=S.texts.filter(x=>!x.cap);ui();showAt(S.t);capMsg(n+' Untertitel entfernt.',null)};
// background UI
function renderBg(){const c=S.clips.length?S.clips.find(k=>k.id===S.sel)||locate(S.t)?.c:null;$$('input[name=bgm]').forEach(i=>{i.checked=i.value===((c&&c.bg)||'none');i.disabled=!c});$('#bgFine').hidden=!(c&&c.bg);if(c){const sv=(id,v,t)=>{if(document.activeElement!==$(id))$(id).value=v;$(id+'V').textContent=t};sv('#bgEdge',c.bgEdge??3,(c.bgEdge??3)+' px');sv('#bgSmooth',Math.round((c.bgSmooth??.5)*100),Math.round((c.bgSmooth??.5)*100)+' %')}}
$$('input[name=bgm]').forEach(i=>i.onchange=()=>{const c=target();if(!c)return;eS('Hintergrund');c.bg=i.value==='none'?undefined:i.value;eE();if(c.bg)segLoad();frz.key=null;showAt(S.t);if(c.bg&&SEG.st<2)toast('Die Hintergrund-Erkennung wird geladen …')});
[['#bgEdge','bgEdge',1],['#bgSmooth','bgSmooth',100]].forEach(([id,k,d])=>{$(id).addEventListener('input',e=>{const c=target();if(!c)return;eS('Hintergrund-Kante');c[k]=+e.target.value/d;renderBg();frz.key=null;showAt(S.t)});$(id).addEventListener('change',eE)});
[['#oBgEdge','bgEdge',1],['#oBgSmooth','bgSmooth',100]].forEach(([id,k,d])=>{$(id).addEventListener('input',e=>{const o=S.ovs.find(q=>q.id===S.osel);if(!o)return;eS('Hintergrund-Kante');o[k]=+e.target.value/d;renderOv();showAt(S.t)});$(id).addEventListener('change',eE)});
$('#oBg').onchange=e=>{const o=S.ovs.find(k=>k.id===S.osel);if(!o)return;eS('Hintergrund');o.bg=e.target.checked;eE();if(o.bg)segLoad();showAt(S.t)};

/* ---------- KI-Schnitt: Highlights finden / Pausen raus ---------- */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// Tonanalyse für große Dateien (über 500 MB wird nicht komplett dekodiert): Datei in 4-facher Geschwindigkeit
// unhörbar abspielen und die Pegel mitschreiben. Ergebnis sind dieselben Peaks wie bei kleinen Dateien.
async function scanPeaks(s,onP){if(s.peaks)return true;audio();if(!ac||!s.url)return false;try{await ac.resume()}catch(e){}
  const v=document.createElement('video');v.preload='auto';v.src=s.url;v.playsInline=true;await once(v,'loadedmetadata',8000);if(!v.duration)return false;
  const node=ac.createMediaElementSource(v),an=ac.createAnalyser(),z=ac.createGain();an.fftSize=2048;z.gain.value=0;node.connect(an);an.connect(z);z.connect(ac.destination);
  const R=50,p=new Float32Array(Math.ceil(v.duration*R)+1),buf=new Float32Array(an.fftSize);let last=0,mx=1e-4,stop=false;
  v.playbackRate=4;v.preservesPitch=false;try{await v.play()}catch(e){node.disconnect();return false}
  await new Promise(res=>{const iv=setInterval(()=>{an.getFloatTimeDomainData(buf);let m=0;for(let i=0;i<buf.length;i+=2){const a=Math.abs(buf[i]);if(a>m)m=a}
      const ct=v.currentTime,i1=Math.min(p.length-1,Math.floor(ct*R));for(let i=last;i<=i1;i++)p[i]=Math.max(p[i],m);if(m>mx)mx=m;last=Math.max(last,i1);onP&&onP(ct/v.duration);
      if(v.ended||stop||ct>=v.duration-.05){clearInterval(iv);res()}},15);v.onerror=()=>{stop=true}});
  v.pause();node.disconnect();an.disconnect();z.disconnect();v.removeAttribute('src');v.load();
  for(let i=0;i<p.length;i++)p[i]=Math.min(1,p[i]/mx);s.peaks=p;s.peakRate=R;s.peakMax=mx;drawTL();return true}
// Lautstärke der fertigen Timeline in 10 Messungen pro Sekunde (dB), so wie man sie hört
function loudSeries(){const T=total(),N=Math.ceil(T*10),db=new Float32Array(N).fill(-90);let a0=0;
  for(const c of S.clips){const L0=len(c),s=src(c.src);if(s&&s.peaks&&!isStill(c)&&!c.mute){const R=s.peakRate;for(let i=Math.ceil(a0*10);i<Math.min(N,(a0+L0)*10);i++){const lt=i/10-a0,st=c.in+lt*sp(c),j0=Math.floor(st*R),j1=Math.max(j0+1,Math.floor((st+.1*sp(c))*R));let m=0;for(let j=j0;j<j1;j++)m=Math.max(m,s.peaks[j]||0);db[i]=20*Math.log10(m*s.peakMax*(c.vol??1)+1e-5)}}a0+=L0}
  return db}
const pct=(arr,q)=>{const a=Array.from(arr).sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.floor(a.length*q))]??-90};
function speechRanges(db,{sens=9,pad=.12,gap=.25}={}){const floor=pct(db,.2),th=Math.max(floor+sens,-52),out=[];let st=-1;
  for(let i=0;i<=db.length;i++){const on=i<db.length&&db[i]>th;if(on&&st<0)st=i;if(!on&&st>=0){out.push([st/10,i/10]);st=-1}}
  const m=[];for(const r of out){const l=m[m.length-1];if(l&&r[0]-l[1]<gap+2*pad)l[1]=r[1];else m.push([...r])}
  const T=db.length/10;return m.filter(r=>r[1]-r[0]>=.2).map(r=>[Math.max(0,r[0]-pad),Math.min(T,r[1]+pad)])}
function highlightRanges(db,{target=60,seg=6,beat=0}={}){const N=db.length,T=N/10;if(T<=target+1)return[[0,T]];
  const med=pct(db,.5),hi=pct(db,.95),span=Math.max(6,hi-med),sc=new Float32Array(N);
  // Bewertung: lauter als üblich (über 2 s geglättet) + plötzliche Ausschläge (Reaktionen, Explosionen, Treffer)
  for(let i=0;i<N;i++){let e=0,n=0;for(let j=Math.max(0,i-10);j<Math.min(N,i+10);j++){e+=db[j];n++}const lvl=(e/n-med)/span;let on=0;if(i>=5){on=Math.max(0,db[i]-Math.min(db[i-5],db[i-4],db[i-3]))/span}sc[i]=lvl+.8*Math.min(1.5,on)}
  const ord=Array.from(sc.keys()).sort((a,b)=>sc[b]-sc[a]),picks=[];let sum=0;const segL=beat?Math.max(2,Math.round(seg/beat))*beat:seg;
  const quiet=(t,dir)=>{let best=t,bv=1e9;for(let k=0;k<=8;k++){const x=t+dir*k*.1,i=Math.round(x*10);if(i<0||i>=N)break;if(db[i]<bv){bv=db[i];best=x}}return best};
  for(const i of ord){if(sum>=target-.5||sc[i]<-.2)break;const t=i/10;let a=t-segL*.55,b=a+segL;if(!beat){a=quiet(a,-1);b=quiet(b,1)}a=Math.max(0,a);b=Math.min(T,b);if(b-a<1.5)continue;
    if(picks.some(p=>a<p[1]+.8&&b>p[0]-.8))continue;const rest=target-sum;if(b-a>rest+1){if(rest<2)continue;const c0=t-rest*.55;a=Math.max(0,c0);b=Math.min(T,a+rest)}picks.push([a,b]);sum+=b-a}
  return picks.sort((p,q)=>p[0]-q[0])}
// Neue Timeline aus Bereichen (Timeline-Zeit) bauen; Texte, Overlays, Audio und Marker wandern mit
function keepRanges(rs,{fade=0}={}){const cl=[];let a0=0;const segs=S.clips.map(c=>{const r={c,a:a0,b:a0+len(c)};a0=r.b;return r});
  rs.forEach((rg,ri)=>{let first=true;for(const g of segs){const x0=Math.max(rg[0],g.a),x1=Math.min(rg[1],g.b);if(x1-x0<.05)continue;const k=isStill(g.c)?1:sp(g.c),n=clone(g.c);n.id=uid();
      n.in=g.c.in+(x0-g.a)*k;n.out=g.c.in+(x1-g.a)*k;n.tr=first&&ri>0&&fade?{type:'fade',dur:Math.min(fade,(x1-x0)/3)}:(x0-g.a<.01&&g.c.tr&&!first?g.c.tr:null);if(x0-g.a>.01)n.fin=0;if(g.b-x1>.01)n.fout=0;cl.push(n);first=false}});
  const offs=[];let acc=0;rs.forEach(rg=>{offs.push(acc);acc+=rg[1]-rg[0]});
  const mapT=t=>{for(let i=0;i<rs.length;i++)if(t>=rs[i][0]-.001&&t<rs[i][1])return{t:offs[i]+(t-rs[i][0]),end:offs[i]+(rs[i][1]-rs[i][0])};return null};
  const moveItems=(list,durOf,setDur)=>list.filter(x=>{const m=mapT(x.start);if(!m)return false;x.start=m.t;if(setDur)setDur(x,Math.min(durOf(x),m.end-m.t));return true});
  S.texts=moveItems(S.texts,x=>x.dur,(x,d)=>x.dur=Math.max(.3,d));
  S.ovs=moveItems(S.ovs,o=>olen(o),(o,d)=>o.out=o.in+Math.max(.3,d));S.auds=moveItems(S.auds,o=>olen(o),(o,d)=>o.out=o.in+Math.max(.3,d));
  S.markers=S.markers.filter(m=>{const x=mapT(m.t);if(!x)return false;m.t=x.t;return true});S.clips=cl;if(S.clips[0])S.clips[0].tr=null}
// Dialog
function aiOpen(){if(!S.clips.length){toast('Füg erst ein Video hinzu.');return}stop();$('#aiBeat').disabled=!S.music;$('#aiBeatRow').title=S.music?'':'Füg zuerst Musik hinzu (Bereich Audio).';aiMode($('input[name=aiMode]:checked').value);$('#aiMsg').textContent='';$('#aiBar').hidden=true;$('#mAi').hidden=false}
function aiMode(m){$('#aiHl').hidden=m!=='hl';$('#aiJc').hidden=m!=='jc';$('#aiGo').textContent=m==='hl'?'Highlights schneiden':'Pausen herausschneiden'}
$$('input[name=aiMode]').forEach(i=>i.onchange=()=>aiMode(i.value));
$('#aiClose').onclick=()=>{$('#mAi').hidden=true};$('#mAi').addEventListener('click',e=>{if(e.target.id==='mAi')$('#mAi').hidden=true});
let aiBusy=false;
$('#aiGo').onclick=async()=>{if(aiBusy)return;const mode=$('input[name=aiMode]:checked').value,msg=t=>$('#aiMsg').textContent=t;aiBusy=true;$('#aiGo').disabled=true;
  try{const need=[...new Set(S.clips.filter(c=>!isStill(c)&&!c.mute).map(c=>src(c.src)).filter(s=>s&&s.type!=='image'&&!s.peaks))];
    for(let i=0;i<need.length;i++){$('#aiBar').hidden=false;const s=need[i];msg('Ton wird analysiert: '+s.name+(need.length>1?' ('+(i+1)+' von '+need.length+')':'')+' …');
      for(let w=0;w<30&&!s.peaks;w++)await sleep(200);                       // kleine Dateien: Analyse läuft schon im Hintergrund
      if(!s.peaks)await scanPeaks(s,p=>{$('#aiBar').value=(i+p)/need.length;msg('Ton wird analysiert: '+s.name+' … '+Math.round(p*100)+' % (läuft mit 4-facher Geschwindigkeit)')})}
    $('#aiBar').hidden=true;const db=loudSeries(),T=total();if(!db.some(v=>v>-80)){msg('In diesem Video ist kein Ton, an dem sich die KI orientieren kann.');return}
    let rs,info;
    if(mode==='hl'){const target=+$('#aiLen').value,seg=+$('#aiTempo').value,useBeat=$('#aiBeat').checked&&S.music;let beat=0;
      if(useBeat){const bs=findBeats();if(bs&&bs.length>3){const d=[];for(let i=1;i<bs.length;i++)d.push(bs[i]-bs[i-1]);d.sort((a,b)=>a-b);beat=d[d.length>>1]}}
      rs=highlightRanges(db,{target,seg,beat});const sum=rs.reduce((a,r)=>a+r[1]-r[0],0);info=rs.length+' Highlights, zusammen '+fmt(sum)+' aus '+fmt(T)+(beat?', am Musik-Takt ausgerichtet':'')}
    else{const keep=+$('#aiPause').value,sens=+$('#aiSens').value;rs=speechRanges(db,{sens,pad:.1,gap:keep});const sum=rs.reduce((a,r)=>a+r[1]-r[0],0);info=(rs.length-1)+' Pausen gefunden, das Video wird '+fmt(T-sum)+' kürzer ('+fmt(T)+' → '+fmt(sum)+')'}
    if(!rs.length||rs.reduce((a,r)=>a+r[1]-r[0],0)>=T-.2){msg(mode==='hl'?'Das Video ist schon kürzer als die gewünschte Länge.':'Keine Pausen gefunden. Stell die Empfindlichkeit höher.');return}
    msg(info+'.');const ok=await ask({title:mode==='hl'?'Highlights übernehmen?':'Pausen herausschneiden?',text:info+'. Mit Strg+Z kannst du alles rückgängig machen.',ok:'Übernehmen'});if(!ok)return;
    commit(mode==='hl'?'KI-Schnitt: Highlights':'KI-Schnitt: Pausen');keepRanges(rs,{fade:mode==='hl'&&$('#aiFade').checked?.3:0});
    if(mode==='hl'&&$('#aiVert').checked){OUT.aspect='9:16';OUT.fit='fill';$$('input[name=aspect]').forEach(i=>i.checked=i.value==='9:16');sizeCanvas()}
    S.sel=S.tsel=S.osel=S.asel=null;after(0);fitZoom();$('#mAi').hidden=true;toast('Fertig: '+info+'.')}
  catch(e){msg('Das hat nicht geklappt: '+(e&&e.message||e))}
  finally{aiBusy=false;$('#aiGo').disabled=false;$('#aiBar').hidden=true}};
$('#bAiCut').onclick=aiOpen;$('#bAiCut2').onclick=aiOpen;

/* ---------- KI-Assistent: Wünsche eintippen ---------- */
// Online (Claude-App): Claude versteht den Wunsch und bedient EnderCut über die Werkzeuge unten.
// Ohne Claude (ZIP-Version im Browser): ein einfacher, lokaler Befehls-Modus für die häufigsten Wünsche.
const AI={turns:[],busy:false,ctl:null,sample:null,ready:false};
const aiNum=v=>{const n=Number(v);return Number.isFinite(n)?n:NaN};
const AI_ASPECTS=['16:9','9:16','1:1','4:5','auto'];
function projectInfo(){let a=0;return{dauer_s:+total().toFixed(2),format:OUT.aspect,linie_s:+S.t.toFixed(2),musik:!!S.music,
  clips:S.clips.map((c,i)=>{const s=src(c.src),o={nr:i+1,start:+a.toFixed(2),laenge:+len(c).toFixed(2),quelle:srcName(s),art:c.freeze?'standbild':c.still?'bild':'video'};if(c.speed!==1)o.tempo=c.speed;if(c.filter&&c.filter!=='none')o.filter=c.filter;if(c.fx&&c.fx!=='none')o.effekt=c.fx;if(c.mute)o.stumm=true;if(c.tr)o.uebergang=c.tr.type;a+=len(c);return o}),
  texte:S.texts.filter(x=>!x.mask).slice(0,40).map(x=>({start:+x.start.toFixed(2),dauer:+x.dur.toFixed(2),text:String(x.text).slice(0,60),untertitel:!!x.cap})),
  medien:S.sources.slice(0,30).map(s=>{const o={name:srcName(s),art:s.type||'video'};if(s.note)o.beschreibung=s.note;if(s.type!=='image')o.laenge=+s.dur.toFixed(1);return o}),
  markierung:hasRange()?{start:+S.inP.toFixed(2),ende:+Math.min(S.outP,total()).toFixed(2)}:null,
  overlays:S.ovs.length,audioclips:S.auds.length,marker:S.markers.slice(0,40).map(m=>+m.t.toFixed(2)),
  filter_moeglich:FILTERS.map(f=>f.id),effekte_moeglich:EFFECTS.map(e=>e[0]),vorlagen_moeglich:FXT.map(t=>t[0]),uebergaenge_moeglich:TRANS.map(t=>t[0]),untertitel_ki:!!AI_ASR}}
async function ensurePeaks(onP){for(const s of [...new Set(S.clips.filter(c=>!isStill(c)).map(c=>src(c.src)).filter(s=>s&&s.type!=='image'&&!s.peaks))]){for(let w=0;w<20&&!s.peaks;w++)await sleep(200);if(!s.peaks)await scanPeaks(s,onP)}}
const clipList=v=>v==='all'||v==null?S.clips:(Array.isArray(v)?v:[v]).map(n=>S.clips[aiNum(n)-1]).filter(Boolean);
function aiDone(label){after(S.t);fitZoom();ui();showAt(S.t);aiLog('✓ '+label)}
const AI_TOOLS=[
 {name:'get_project',description:'Liefert den aktuellen Stand: Dauer, Format, alle Clips (Nummer, Start, Länge in Sekunden), Texte, Marker und die erlaubten Werte für Filter, Effekte, Vorlagen und Übergänge.',execute:()=>projectInfo()},
 {name:'get_loudness',description:'Analysiert den Ton der Timeline. Liefert die 20 auffälligsten Momente (laut, plötzlich) mit Zeit und Stärke 0–1 sowie Sprechbereiche. Für eigene Schnittentscheidungen.',execute:async()=>{await ensurePeaks();const db=loudSeries(),N=db.length,med=pct(db,.5),hi=pct(db,.97),sp2=Math.max(6,hi-med),pts=[];
    for(let i=5;i<N-5;i++){const v=(db[i]-med)/sp2,on=Math.max(0,db[i]-db[i-5])/sp2,sc=v+.8*on;if(sc>.4)pts.push([i/10,sc])}pts.sort((p,q)=>q[1]-p[1]);const top=[];for(const p of pts){if(top.every(q=>Math.abs(q[0]-p[0])>3))top.push(p);if(top.length>=20)break}
    const sr=speechRanges(db);return{dauer_s:+(N/10).toFixed(1),momente:top.sort((p,q)=>p[0]-q[0]).map(([t,s])=>({t:+t.toFixed(1),staerke:+Math.min(1,s/2).toFixed(2)})),sprechbereiche:sr.slice(0,60).map(r=>[+r[0].toFixed(1),+r[1].toFixed(1)])}}},
 {name:'keep_ranges',description:'Behält nur die angegebenen Bereiche der Timeline (Sekunden, chronologisch) und schneidet alles andere heraus. Texte usw. wandern mit. Argument ranges: [[start,ende],...]. Optional fade (Sekunden) für weiche Übergänge.',inputSchema:{type:'object',properties:{ranges:{type:'array',items:{type:'array',items:{type:'number'}}},fade:{type:'number'}},required:['ranges']},
  execute:({ranges,fade})=>{const T=total();let rs=(Array.isArray(ranges)?ranges:[]).map(r=>[clamp(aiNum(r[0]),0,T),clamp(aiNum(r[1]),0,T)]).filter(r=>r[1]-r[0]>=.3).sort((p,q)=>p[0]-q[0]);const m=[];for(const r of rs){const l=m[m.length-1];if(l&&r[0]<=l[1])l[1]=Math.max(l[1],r[1]);else m.push(r)}if(!m.length)throw new Error('Keine gültigen Bereiche');
    commit('KI: Bereiche behalten');keepRanges(m,{fade:Math.min(1,aiNum(fade)||0)});aiDone(m.length+' Bereiche behalten, jetzt '+fmt(total()));return{ok:true,neue_dauer_s:+total().toFixed(2)}}},
 {name:'remove_range',description:'Schneidet einen Bereich (start bis ende, Sekunden) heraus und schließt die Lücke.',inputSchema:{type:'object',properties:{start:{type:'number'},ende:{type:'number'}},required:['start','ende']},
  execute:({start,ende})=>{const a=clamp(aiNum(start),0,total()),b=clamp(aiNum(ende),0,total());if(!(b-a>.05))throw new Error('Bereich zu kurz');commit('KI: Bereich entfernt');removeMain(a,b);S.texts=S.texts.filter(x=>!(x.start>=a&&x.start<b));S.ovs=S.ovs.filter(o=>!(o.start>=a&&o.start<b));S.auds=S.auds.filter(o=>!(o.start>=a&&o.start<b));shiftItems(b,-(b-a));aiDone(fmt(b-a)+' entfernt ab '+fmt(a));return{ok:true,neue_dauer_s:+total().toFixed(2)}}},
 {name:'split_at',description:'Teilt den Clip an einer Zeit (Sekunden).',inputSchema:{type:'object',properties:{zeit:{type:'number'}},required:['zeit']},execute:({zeit})=>{commit('KI: geteilt');const ok=splitAt(aiNum(zeit));if(!ok){undo(true);throw new Error('Dort kann nicht geteilt werden (Kante oder außerhalb)')}aiDone('Geteilt bei '+fmt(aiNum(zeit)));return{ok:true,clips:S.clips.length}}},
 {name:'find_highlights',description:'Automatischer Highlight-Schnitt nach Ton: behält die spannendsten Momente bis zur Ziellänge. ziel_s (Sekunden), szene_s (Länge pro Szene, 3–12), optional takt (an Musik-Beats), fade.',inputSchema:{type:'object',properties:{ziel_s:{type:'number'},szene_s:{type:'number'},takt:{type:'boolean'},fade:{type:'boolean'}},required:['ziel_s']},
  execute:async({ziel_s,szene_s,takt,fade})=>{await ensurePeaks(p=>aiLog('Ton wird analysiert … '+Math.round(p*100)+' %',true));const db=loudSeries();let beat=0;if(takt&&S.music){const bs=findBeats();if(bs&&bs.length>3){const d=[];for(let i=1;i<bs.length;i++)d.push(bs[i]-bs[i-1]);d.sort((a,b)=>a-b);beat=d[d.length>>1]}}
    const rs=highlightRanges(db,{target:clamp(aiNum(ziel_s)||60,5,3600),seg:clamp(aiNum(szene_s)||6,2,20),beat});if(rs.length===1&&rs[0][0]===0&&rs[0][1]>=total()-.1)return{ok:false,hinweis:'Video ist schon kürzer als die Ziellänge'};
    commit('KI: Highlights');keepRanges(rs,{fade:fade?.3:0});aiDone(rs.length+' Highlights, jetzt '+fmt(total()));return{ok:true,szenen:rs.length,neue_dauer_s:+total().toFixed(2)}}},
 {name:'remove_pauses',description:'Schneidet Stellen ohne Sprechen heraus (Jump-Cut). pause_s: verbleibende Pause (0.1–0.5), empfindlichkeit: 6 hoch, 9 normal, 14 niedrig.',inputSchema:{type:'object',properties:{pause_s:{type:'number'},empfindlichkeit:{type:'number'}}},
  execute:async({pause_s,empfindlichkeit})=>{await ensurePeaks();const db=loudSeries(),T=total(),rs=speechRanges(db,{sens:clamp(aiNum(empfindlichkeit)||9,3,20),pad:.1,gap:clamp(aiNum(pause_s)||.25,.05,1)});const sum=rs.reduce((a,r)=>a+r[1]-r[0],0);if(!rs.length||sum>=T-.2)return{ok:false,hinweis:'Keine Pausen gefunden'};
    commit('KI: Pausen raus');keepRanges(rs);aiDone('Pausen raus, '+fmt(T-sum)+' kürzer');return{ok:true,entfernt_s:+(T-sum).toFixed(1),neue_dauer_s:+total().toFixed(2)}}},
 {name:'add_text',description:'Fügt einen Text ein. stil: titel, untertitel, bauchbinde, abonnieren, kapitel, neon. start und dauer in Sekunden.',inputSchema:{type:'object',properties:{text:{type:'string'},start:{type:'number'},dauer:{type:'number'},stil:{type:'string'}},required:['text']},
  execute:({text,start,dauer,stil})=>{const map={titel:'title',untertitel:'sub',bauchbinde:'lower',abonnieren:'sub2',kapitel:'chap',neon:'neon'},k=map[String(stil||'titel').toLowerCase()]||'title',T=total(),st=clamp(aiNum(start)||0,0,Math.max(0,T-.3));
    commit('KI: Text');const x=Object.assign({id:uid(),x:.5,start:st,dur:clamp(aiNum(dauer)||3,.5,Math.max(.5,T-st)),size:'m',font:'modern',color:'#ffffff',pos:'unten',y:.85,anim:'pop',outline:false,box:false},TPL[k],{text:String(text).slice(0,200)});S.texts.push(x);aiDone('Text „'+x.text.slice(0,30)+'“ bei '+fmt(st));return{ok:true}}},
 {name:'set_format',description:'Setzt das Seitenverhältnis: 16:9 (YouTube), 9:16 (TikTok/Shorts), 1:1, 4:5 oder auto. fuellen=true füllt das Bild ohne Ränder.',inputSchema:{type:'object',properties:{format:{type:'string'},fuellen:{type:'boolean'}},required:['format']},
  execute:({format,fuellen})=>{const f=String(format);if(!AI_ASPECTS.includes(f))throw new Error('Erlaubt: '+AI_ASPECTS.join(', '));OUT.aspect=f;if(fuellen!=null)OUT.fit=fuellen?'fill':'fit';$$('input[name=aspect]').forEach(i=>i.checked=i.value===f);sizeCanvas();dirty();ui();showAt(S.t);aiLog('✓ Format '+f+(fuellen?' (füllend)':''));return{ok:true}}},
 {name:'style_clips',description:'Ändert Clips. clips: "all" oder Liste von Clip-Nummern. Optional: vorlage, filter, effekt, tempo (0.25–4), lautstaerke (0–2), stumm.',inputSchema:{type:'object',properties:{clips:{},vorlage:{type:'string'},filter:{type:'string'},effekt:{type:'string'},tempo:{type:'number'},lautstaerke:{type:'number'},stumm:{type:'boolean'}}},
  execute:({clips,vorlage,filter,effekt,tempo,lautstaerke,stumm})=>{const list=clipList(clips);if(!list.length)throw new Error('Keine passenden Clips');const t=vorlage&&FXT.find(x=>x[0]===vorlage);if(vorlage&&!t)throw new Error('Unbekannte Vorlage');if(filter&&!FILTERS.some(f=>f.id===filter))throw new Error('Unbekannter Filter');if(effekt&&!EFFECTS.some(e=>e[0]===effekt))throw new Error('Unbekannter Effekt');
    commit('KI: Clips geändert');list.forEach(c=>{if(t){c.filter=t[2].filter;c.fx=t[2].fx;if(t[2].cc===null)delete c.cc;else c.cc=Object.assign({},c.cc||{},t[2].cc)}if(filter)c.filter=filter;if(effekt)c.fx=String(effekt);if(tempo)c.speed=clamp(aiNum(tempo),.25,4);if(lautstaerke!=null)c.vol=clamp(aiNum(lautstaerke),0,2);if(stumm!=null)c.mute=!!stumm});frz.key=null;aiDone(list.length+' Clip(s) geändert');return{ok:true}}},
 {name:'add_transition',description:'Setzt einen Übergang vor Clips. clips: "all" oder Nummern (ab 2), typ aus uebergaenge_moeglich, dauer in Sekunden.',inputSchema:{type:'object',properties:{clips:{},typ:{type:'string'},dauer:{type:'number'}},required:['typ']},
  execute:({clips,typ,dauer})=>{if(!TRANS.some(x=>x[0]===typ))throw new Error('Unbekannter Übergang');const list=clipList(clips).filter(c=>S.clips.indexOf(c)>0);if(!list.length)throw new Error('Übergänge gehen erst ab dem 2. Clip');commit('KI: Übergänge');list.forEach(c=>{c.tr=typ==='none'?null:{type:String(typ),dur:clamp(aiNum(dauer)||.5,.1,2)}});aiDone(list.length+' Übergänge');return{ok:true}}},
 {name:'add_captions',description:'Erstellt automatische Untertitel aus dem Ton (nur wenn untertitel_ki true ist). sprache: german, english oder auto.',inputSchema:{type:'object',properties:{sprache:{type:'string'}}},
  execute:async({sprache})=>{if(!AI_ASR)throw new Error('Untertitel-KI ist in dieser Version nicht verfügbar');$('#capLang').value=['german','english','auto'].includes(sprache)?sprache:'german';await autoCaptions();aiLog('✓ '+$('#capMsg').textContent);return{ergebnis:$('#capMsg').textContent}}},
 {name:'add_markers',description:'Setzt Marker an Zeiten (Sekunden), z. B. als Vorschlag zum Ansehen.',inputSchema:{type:'object',properties:{zeiten:{type:'array',items:{type:'number'}}},required:['zeiten']},
  execute:({zeiten})=>{const z=(Array.isArray(zeiten)?zeiten:[]).map(aiNum).filter(t=>t>=0&&t<=total()).slice(0,100);commit('KI: Marker');z.forEach(t=>S.markers.push({id:uid(),t,color:'#ffd166'}));aiDone(z.length+' Marker gesetzt');return{ok:true}}},
 {name:'undo',description:'Macht den letzten Schritt rückgängig.',execute:()=>{if(!hist.length)return{ok:false};const l=hist[hist.length-1].l;undo(true);aiDone('Rückgängig: '+l);return{ok:true,rueckgaengig:l}}}];
const AI_RULES='Du bist der KI-Assistent im Videoschnittprogramm EnderCut (für Minecraft-Videos, Gaming, Streams). Antworte immer auf Deutsch, kurz und freundlich, ohne Markdown-Überschriften. '+
 'Du bedienst das Programm nur über die Werkzeuge. Zeiten sind Sekunden auf der Timeline. Hol dir mit get_project den aktuellen Stand, bevor du etwas änderst, außer der Stand unten reicht. '+
 'Für Highlights nimm find_highlights, für eigene Schnittentscheidungen get_loudness und dann keep_ranges. Bei unklaren Wünschen wähle sinnvolle Standards (TikTok/Shorts = 9:16 füllend und etwa 60 s). '+
 'Medien haben oft einen Namen und eine Beschreibung des Nutzers (medien), nutze sie, um zu verstehen, was in welchem Clip passiert. Spricht der Nutzer vom markierten Bereich, ist markierung gemeint (start/ende in Sekunden). Ändere nur, was gewünscht ist. Nach Änderungen sag in 1–3 Sätzen, was du gemacht hast, und dass Strg+Z alles rückgängig macht. Was die Werkzeuge nicht können, sagst du ehrlich.';
function aiLog(t,replace){const box=$('#aiChat'),bot=AI.botEl&&AI.botEl.isConnected?AI.botEl:null;const last=bot?bot.previousElementSibling:box.lastElementChild;if(replace&&last&&last.classList.contains('act')&&last.dataset.tmp){last.textContent=t;return}if(last&&last.dataset.tmp)last.remove();const d=document.createElement('div');d.className='ai-msg act';if(replace)d.dataset.tmp='1';d.textContent=t;bot?box.insertBefore(d,bot):box.appendChild(d);box.scrollTop=box.scrollHeight}
function aiBubble(role,text){const d=document.createElement('div');d.className='ai-msg '+role;d.textContent=text;$('#aiChat').appendChild(d);$('#aiChat').scrollTop=$('#aiChat').scrollHeight;return d}
function aiSetBusy(b){AI.busy=b;$('#aiSend').hidden=b;$('#aiStop').hidden=!b;$('#aiIn').disabled=false}
async function aiSend(text){text=String(text||'').trim();if(!text||AI.busy)return;if(!S.clips.length){aiBubble('user',text);aiBubble('bot','Füg zuerst ein Video hinzu, dann kann ich es schneiden.');return}
  $('#aiIn').value='';$('#aiHints').hidden=true;$('#aiModeInfo').hidden=true;aiBubble('user',text);if(S.playing)stop();
  if(!AI.sample){aiSetBusy(true);try{await aiLocal(text)}finally{aiSetBusy(false)}return}
  AI.turns.push({role:'user',content:text});const bot=aiBubble('bot','Denke nach …');bot.classList.add('thinking');AI.botEl=bot;AI.ctl=new AbortController();aiSetBusy(true);
  const info='Aktueller Stand (JSON): '+JSON.stringify(projectInfo()).slice(0,12000);
  try{const{text:ans}=await AI.sample([{role:'user',content:AI_RULES+'\n\n'+info},...AI.turns.slice(-12)],{tools:AI_TOOLS,signal:AI.ctl.signal,onText:({text})=>{bot.classList.remove('thinking');bot.textContent=text;$('#aiChat').scrollTop=$('#aiChat').scrollHeight}});
    bot.classList.remove('thinking');bot.textContent=ans;AI.turns.push({role:'assistant',content:ans.slice(-4000)})}
  catch(e){bot.classList.remove('thinking');const c=e&&e.code;if(c==='cancelled'){bot.textContent=(e.text||'')+' (gestoppt)'}
    else if(c==='not_granted'||c==='sampling_disabled'||c==='not_declared'||c==='capability_disabled'||c==='tools_unavailable'){AI.sample=null;bot.textContent='Die Claude-KI ist hier nicht erlaubt. Ich nutze ab jetzt den einfachen Befehls-Modus.';aiMode2()}
    else if(c==='rate_limited'){bot.textContent='Gerade zu viele Anfragen oder dein Claude-Limit ist erreicht. Versuch es später nochmal.'}
    else{bot.textContent=(e&&e.text?e.text+'\n\n':'')+'Das hat nicht geklappt ('+(c||'Fehler')+'). Versuch es nochmal.'}
    AI.turns.pop()}
  finally{aiSetBusy(false);AI.ctl=null;AI.botEl=null}}
// Lokaler Befehls-Modus (ohne Claude): einfache Wünsche erkennen
async function aiLocal(q){const t=q.toLowerCase(),num=(re,d)=>{const m=t.match(re);return m?parseFloat(m[1].replace(',','.')):d},say=x=>aiBubble('bot',x),run=async(n,a)=>{try{const r=await AI_TOOLS.find(x=>x.name===n).execute(a||{});return r}catch(e){say('Das ging nicht: '+e.message);return null}};let did=false;
  if(/rückgängig|undo|zurück/.test(t)){await run('undo');return}
  if(/hochkant|tiktok|shorts|reels|9:16/.test(t)){await run('set_format',{format:'9:16',fuellen:true});did=true}
  else if(/quadrat|1:1/.test(t)){await run('set_format',{format:'1:1',fuellen:true});did=true}
  else if(/\bquer\b|youtube|16:9/.test(t)){await run('set_format',{format:'16:9'});did=true}
  if(/highlight|beste|spannend|zusammenfass|kürz|kurz|clip draus|montage/.test(t)||(/tiktok|shorts|reels/.test(t)&&!/format/.test(t))){const mins=num(/(\d+(?:[.,]\d+)?)\s*(?:min|minute)/,null),secs=num(/(\d+(?:[.,]\d+)?)\s*(?:s\b|sek|sec)/,null),target=mins!=null?mins*60:secs!=null?secs:60;
    const seg=/schnell|hektisch|action/.test(t)?3.5:/ruhig|langsam/.test(t)?10:6;const r=await run('find_highlights',{ziel_s:target,szene_s:seg,takt:/takt|beat|musik/.test(t),fade:/weich|übergang|blende/.test(t)});if(r&&r.ok===false)say(r.hinweis+'.');did=true}
  else if(/pause|stille|jump|leer|gelaber/.test(t)){const r=await run('remove_pauses',{pause_s:/knapp|kurz|schnell/.test(t)?.1:/entspannt|natürlich/.test(t)?.4:.25});if(r&&r.ok===false)say(r.hinweis+'.');did=true}
  const quoted=q.match(/[„"“']([^"“”']{1,120})["“”']/);if(/titel|text|schrift|überschrift/.test(t)&&quoted){await run('add_text',{text:quoted[1],start:/ende|schluss/.test(t)?Math.max(0,total()-3):/hier|linie|jetzt/.test(t)?S.t:0,dauer:3,stil:/abonnier/.test(t)?'abonnieren':/untertitel/.test(t)?'untertitel':/name|bauchbinde/.test(t)?'bauchbinde':'titel'});did=true}
  else if(/abonnier/.test(t)){await run('add_text',{text:'Abonnieren! 🔔',start:Math.max(0,total()-4),dauer:3,stil:'abonnieren'});did=true}
  if(/untertitel/.test(t)&&!quoted){if(AI_ASR){await run('add_captions',{sprache:/englisch|english/.test(t)?'english':'german'})}else say('Automatische Untertitel gehen nur in der ZIP-Version mit dem Ordner ml.');did=true}
  const tpl=[[/kino|cinema|film/,'cinema'],[/hype|gaming|krass/,'hype'],[/retro|vhs|alt/,'vhs'],[/horror|gruselig|creepy/,'horror'],[/traum|dream|weich/,'dream'],[/glitch|ender/,'ender'],[/schwarz.?wei|s\/w|drama/,'bw']].find(([re])=>re.test(t));
  if(tpl&&/look|filter|stil|mach|wie|effekt|vorlage/.test(t)){await run('style_clips',{clips:'all',vorlage:tpl[1]});did=true}
  if(/zeitlupe|langsamer|slow/.test(t)){await run('style_clips',{clips:S.sel?[S.clips.findIndex(c=>c.id===S.sel)+1]:'all',tempo:.5});did=true}
  else if(/schneller|zeitraffer|speed/.test(t)){await run('style_clips',{clips:S.sel?[S.clips.findIndex(c=>c.id===S.sel)+1]:'all',tempo:2});did=true}
  if(/übergang|überblend/.test(t)&&!/highlight/.test(t)){await run('add_transition',{clips:'all',typ:/schwarz/.test(t)?'black':/zoom/.test(t)?'zoom':'fade',dauer:.5});did=true}
  if(did)say('Erledigt. Mit Strg+Z kannst du es rückgängig machen.');
  else say('Das habe ich im einfachen Modus nicht verstanden. Beispiele: „Mach ein 60-Sekunden-TikTok mit den besten Momenten“, „Entferne die Pausen“, „Titel \\"Mein Haus\\" am Anfang“, „Kino-Look“, „hochkant“, „rückgängig“.')}
function aiMode2(){const on=!!AI.sample;$('#aiModeInfo').textContent=on?'Mit Claude: schreib einfach, was du möchtest. Claude sieht dein Projekt und schneidet für dich. Das nutzt dein Claude-Kontingent.':'Einfacher Modus ohne Internet-KI: ich verstehe die häufigsten Wünsche (Highlights, Pausen, Format, Titel, Looks). Die volle Claude-KI gibt es, wenn du EnderCut in der Claude-App öffnest.';$('#aiBadge').textContent=on?'Claude':'Einfach'}
SAMPLEP.then(async smp=>{AI.sample=smp||null;if(smp){try{const lim=await smp.limits();if(!lim||!lim.tools)AI.sample=null}catch(e){AI.sample=null}}AI.ready=true;aiMode2()});aiMode2();
$('#aiSend').onclick=()=>aiSend($('#aiIn').value);$('#aiStop').onclick=()=>AI.ctl&&AI.ctl.abort();
$('#aiIn').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();aiSend($('#aiIn').value)}});
$('#aiHints').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b)aiSend(b.dataset.q)});
$('#aiClear').onclick=()=>{AI.turns=[];$('#aiChat').innerHTML='';$('#aiHints').hidden=false;$('#aiModeInfo').hidden=false};

/* ---------- effect templates ---------- */
const FXT=[['cinema','Kino',{filter:'cine',fx:'vignette',cc:{con:1.12,sat:.88,vig:.35}}],['hype','Gaming-Hype',{filter:'vivid',fx:'pulse',cc:{con:1.08,sat:1.25}}],['vhs','Retro-VHS',{filter:'retro',fx:'vhs',cc:{sat:1.05}}],
  ['horror','Horror',{filter:'night',fx:'shake',cc:{exp:-.25,sat:.6,vig:.6}}],['dream','Traum',{filter:'warm',fx:'zoomin',cc:{exp:.12,con:.92}}],['ender','Ender-Glitch',{filter:'ender',fx:'glitch',cc:{con:1.1}}],['bw','Schwarzweiß-Drama',{filter:'bw',fx:'vignette',cc:{con:1.25,vig:.45}}],['clean','Zurücksetzen',{filter:'none',fx:'none',cc:null}]];
$('#fxtGrid').innerHTML=FXT.map(([id,n])=>'<button data-fxt="'+id+'">'+n+'</button>').join('');
$('#fxtGrid').addEventListener('click',e=>{const b=e.target.closest('[data-fxt]');if(!b)return;const t=FXT.find(x=>x[0]===b.dataset.fxt),all=$('#fxtAll').checked,list=all?S.clips:[target()].filter(Boolean);if(!list.length){toast('Füg erst ein Video hinzu.');return}
  commit('Vorlage: '+t[1]);list.forEach(c=>{c.filter=t[2].filter;c.fx=t[2].fx;if(t[2].cc===null)delete c.cc;else c.cc=Object.assign({},c.cc||{},t[2].cc)});frz.key=null;ui();showAt(S.t);toast('Vorlage „'+t[1]+'“ '+(all?'auf alle Clips':'auf den Clip')+' angewendet.')});

/* ---------- split overlay / audio ---------- */
function splitItem(list,o,t,label){if(t<=o.start+.1||t>=o.start+olen(o)-.1){toast('Setz die Linie weiter in den Clip.');return null}commit(label);const d=t-o.start,n=Object.assign(clone(o),{id:uid(),start:t,in:o.in+d});o.out=o.in+d;list.push(n);return n}
function splitOv(o,t){const n=splitItem(S.ovs,o,t,'Overlay geteilt');if(n){selOv(n.id);ui();showAt(S.t)}}
function splitAud(a,t){const n=splitItem(S.auds,a,t,'Audio geteilt');if(n){selAud(n.id);ui()}}
/* ---------- audio clips panel ---------- */
const curA=()=>S.auds.find(k=>k.id===S.asel);
function renderAud(){const a=curA();if(!a)return;const s=src(a.src);
  $('#aName').textContent=srcName(s);$('#aInfo').textContent='Spur A'+((a.lane||0)+1)+' · ab '+fmt(a.start)+' · Länge '+fmt(olen(a));
  const sv=(id,v,txt)=>{if(document.activeElement!==$(id))$(id).value=v;$(id+'V').textContent=txt};
  renderMotion('aud');$('#aMute').checked=!!a.mute;$('#aFin').value=String(a.fin||0);$('#aFout').value=String(a.fout||0);
  sv('#aNr',Math.round((a.nr||0)*100),a.nr?Math.round(a.nr*100)+' %':'Aus');sv('#aBass',a.bass||0,(a.bass>0?'+':'')+(a.bass||0)+' dB');sv('#aTreb',a.treb||0,(a.treb>0?'+':'')+(a.treb||0)+' dB');$('#aVoice').checked=!!a.voice}
const aset=fn=>{const a=curA();if(!a)return;eS('Audio geändert');fn(a);eE();renderAud();drawTL();const x=audEls.get(a.id);if(x)applyEq(x,a)};
const alive=(id,fn)=>{$(id).addEventListener('input',e=>{const a=curA();if(!a)return;eS('Audio geändert');fn(a,+e.target.value);renderAud();drawTL();const x=audEls.get(a.id);if(x)applyEq(x,a)});$(id).addEventListener('change',eE)};
alive('#aNr',(a,v)=>a.nr=v/100);alive('#aBass',(a,v)=>a.bass=v);alive('#aTreb',(a,v)=>a.treb=v);
$('#aMute').onchange=e=>aset(a=>a.mute=e.target.checked);$('#aVoice').onchange=e=>aset(a=>a.voice=e.target.checked);
$('#aFin').onchange=e=>aset(a=>a.fin=+e.target.value);$('#aFout').onchange=e=>aset(a=>a.fout=+e.target.value);
$('#aEnh').onclick=()=>{const a=curA();if(!a)return;const s=src(a.src);aset(a=>{a.nr=.6;a.voice=true;a.bass=Math.min(a.bass||0,-2);if(s&&s.peaks&&s.peakMax){let m=0;const i0=Math.floor(a.in*s.peakRate),i1=Math.min(s.peaks.length,Math.ceil(a.out*s.peakRate));for(let i=i0;i<i1;i++)if(s.peaks[i]>m)m=s.peaks[i];const pk=m*s.peakMax;if(pk>.001){if(a.kf)delete a.kf.vol;a.vol=+clamp(.89/pk,.2,2).toFixed(2)}}});toast('Rauschen reduziert, Stimme klarer, Pegel angeglichen.')};
$('#aDel').onclick=del;$('#aClose').onclick=()=>{S.asel=null;ui()};
$('#aDup').onclick=()=>{const a=curA();if(!a)return;commit('Audio dupliziert');const n=Object.assign(clone(a),{id:uid(),start:a.start+olen(a)});S.auds.push(n);selAud(n.id);ui();drawTL()};
$('#audFile').addEventListener('change',async e=>{const f=[...e.target.files];e.target.value='';for(const x of f)await addAudioClip(x)});
$('#mediaClean').onclick=async()=>{const used=id=>S.clips.some(c=>c.src===id)||S.ovs.some(o=>o.src===id)||S.auds.some(a=>a.src===id),un=S.sources.filter(x=>!used(x.id));if(!un.length)return;
  const ok=await ask({title:un.length+(un.length===1?' unbenutzte Datei':' unbenutzte Dateien')+' entfernen?',text:un.map(x=>x.name).join(', ')+'. Die Dateien werden aus dem Projekt gelöscht, deine Originale auf dem PC bleiben.',ok:'Entfernen',danger:true});if(!ok)return;
  for(const x of un){try{x.el&&x.el.pause&&x.el.pause();unhook(x);x.el&&x.el.remove&&x.el.remove()}catch(e){}x.file=null;if(x.url)URL.revokeObjectURL(x.url);if(curP&&DB.db)DB.delMedia(curP.id+':'+x.id).catch(()=>{})}
  S.sources=S.sources.filter(x=>used(x.id));renderMedia();dirty();toast('Unbenutzte Medien entfernt.')};

/* ---------- settings ---------- */
const ACCENTS={ender:['#b24bf3','#c56bff','#d58cff','#ffffff'],pearl:['#1f9e8b','#3fd6c0','#6fe3cf','#04201c'],stone:['#d9b934','#f2d75c','#f7e68f','#1f1606'],red:['#d23b2e','#ff5a4f','#ff8d85','#ffffff'],
  creeper:['#3aa835','#5fd35a','#8fe48b','#07210a'],diamond:['#2b8fe0','#4fb6ff','#86ceff','#04162a'],lava:['#e56b0e','#ff8a2a','#ffad6a','#2a1002'],cherry:['#e0529f','#ff7fc8','#ffaedd','#2a0619']};
const THEMES={ender:{bg:'#0b0614',g:['A34','rgba(47,185,166,.24)','rgba(214,80,170,.16)','rgba(90,60,220,.18)']},
  nether:{bg:'#120505',g:['rgba(200,50,30,.36)','rgba(235,140,30,.26)','rgba(160,20,40,.2)','rgba(255,90,40,.14)']},
  ocean:{bg:'#030912',g:['rgba(30,110,215,.36)','rgba(24,180,168,.26)','rgba(80,160,255,.16)','rgba(20,60,160,.2)']},
  forest:{bg:'#040b05',g:['rgba(47,154,58,.34)','rgba(160,122,42,.22)','rgba(90,200,90,.14)','rgba(30,90,40,.22)']},
  sunset:{bg:'#11050e',g:['rgba(224,68,122,.34)','rgba(242,163,58,.26)','rgba(180,60,200,.16)','rgba(255,110,80,.16)']},
  night:{bg:'#09090c',g:['rgba(255,255,255,.035)','transparent','transparent','transparent']},
  image:{bg:'#06040a',g:['transparent','transparent','transparent','transparent']}};
const hex2rgb=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]};
const rgb2hex=a=>'#'+a.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');
const mixc=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
function accFrom(hx){const c=hex2rgb(hx),lum=(c[0]*.299+c[1]*.587+c[2]*.114)/255;return[rgb2hex(mixc(c,[0,0,0],.15)),hx,rgb2hex(mixc(c,[255,255,255],.3)),lum>.62?rgb2hex(mixc(c,[0,0,0],.85)):'#ffffff']}
let bgImg=null;try{bgImg=localStorage.getItem('endercut.bgimg')}catch(e){}
function applySet(){applyLook();try{if(view==='editor')drawTL()}catch(e){}}
function applyLook(){
  const a=SET.accent==='custom'?accFrom(SET.accColor||'#c56bff'):(ACCENTS[SET.accent]||ACCENTS.ender),st=document.documentElement.style;st.setProperty('--cut',a[0]);st.setProperty('--cut2',a[1]);st.setProperty('--cut3',a[2]);st.setProperty('--cutink',a[3]);ACC2=a[1];
  const th=THEMES[SET.theme]||THEMES.ender;st.setProperty('--bg',th.bg);th.g.forEach((v,i)=>st.setProperty('--g'+(i+1),v==='A34'?'color-mix(in srgb,var(--cut) 34%,transparent)':v));
  st.setProperty('--bgimg',SET.theme==='image'&&bgImg?'linear-gradient(rgba(6,4,10,.35),rgba(6,4,10,.35)),url("'+bgImg+'")':'none');
  st.setProperty('--blur',(+SET.blur||0)+'px');const k=(+SET.glass||0)/100;
  st.setProperty('--glass','rgba('+(k>.5?'14,10,22,':'255,255,255,')+(k>.5?(.35+(k-.5)*1.2).toFixed(3):(.03+k*.1).toFixed(3))+')');st.setProperty('--glass2','rgba(255,255,255,'+(.06+k*.08).toFixed(3)+')');st.setProperty('--glass3','rgba(255,255,255,'+(.12+k*.08).toFixed(3)+')');
  const cr=[[4,3],[18,11],[26,16]][+SET.corner]||[18,11];st.setProperty('--r',cr[0]+'px');st.setProperty('--rs',cr[1]+'px');
  document.body.classList.toggle('hmodern',SET.hfont==='modern');
  document.body.classList.toggle('nofx',!SET.fx);document.body.classList.toggle('simple',!!SET.simple);const mb=$('#bMode');if(mb)mb.setAttribute('aria-pressed',!!SET.simple);monGain();readColors();applyLayout();
}
function setTLH(h){TLH=clamp(Math.round(h),190,560);drawTL()}
function applyLayout(){const st=document.documentElement.style;if(SET.sideW)st.setProperty('--sideW',SET.sideW+'px');else st.removeProperty('--sideW');
  if(SET.stageH)st.setProperty('--stageH',Math.min(SET.stageH,innerHeight-160)+'px');else st.removeProperty('--stageH');setTLH(SET.tlH||230)}
function splitter(el,o){el.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();el.setPointerCapture(e.pointerId);el.classList.add('on');document.body.classList.add('resizing');document.body.style.cursor=getComputedStyle(el).cursor;
    const sx=e.clientX,sy=e.clientY,v0=o.start(),mv=ev=>o.move(v0,ev.clientX-sx,ev.clientY-sy),up=()=>{el.classList.remove('on');document.body.classList.remove('resizing');document.body.style.cursor='';el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);saveSet();drawTL()};
    el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)});
  el.addEventListener('dblclick',()=>{o.reset();saveSet();applyLayout()})}
splitter($('#vsplit'),{start:()=>$('.side').getBoundingClientRect().width,move:(w,dx)=>{SET.sideW=Math.round(clamp(w+dx,220,Math.min(680,innerWidth-560)));applyLayout()},reset:()=>{SET.sideW=0}});
splitter($('#hsplitA'),{start:()=>$('.stage').getBoundingClientRect().height,move:(h,dx,dy)=>{SET.stageH=Math.round(clamp(h+dy,180,innerHeight-160));applyLayout()},reset:()=>{SET.stageH=0}});
splitter($('#hsplitB'),{start:()=>TLH,move:(h,dx,dy)=>{SET.tlH=clamp(h-dy,190,560);setTLH(SET.tlH)},reset:()=>{SET.tlH=230}});
addEventListener('resize',()=>{if(SET.stageH)applyLayout()});
function renderSet(){
  $('#setSimple').checked=!!SET.simple;$('#setAutoPlace').checked=!!SET.autoPlace;$('#setAskTpl').checked=!!SET.askTpl;setRadio('acc',SET.accent);setRadio('theme',SET.theme);setRadio('corner',SET.corner);setRadio('hfont',SET.hfont);$('#accColor').value=SET.accColor||'#c56bff';$('#accCustomSw').style.background=SET.accent==='custom'?SET.accColor:'';$('#setBlur').value=SET.blur;$('#setBlurV').textContent=SET.blur+' px';$('#setGlass').value=SET.glass;$('#setGlassV').textContent=SET.glass+' %';$('#bgImgRow').hidden=SET.theme!=='image';$('#themeImgSw').style.background=bgImg?'center/cover url("'+bgImg+'")':'';setRadio('pq',SET.pq);$('#setVol').value=SET.vol;$('#setVolV').textContent=SET.vol+' %';$('#setFx').checked=!!SET.fx;
  $('#setFmt').innerHTML=Object.entries(avail).map(([k,v])=>'<option value="'+k+'">'+v.l+'</option>').join('')||'<option>Nicht verfügbar</option>';
  $('#setAspect').value=SET.newAspect;$('#setBg').value=SET.newBg;$('#setRes').value=String(SET.newRes);$('#setFps').value=String(SET.newFps);$('#setFmt').value=avail[SET.newFmt]?SET.newFmt:Object.keys(avail)[0]||'';
  $('#setSegFps').value=String(SET.segFps||15);$('#setImgDur').value=String(SET.imgDur);$('#setFreezeDur').value=String(SET.freezeDur);$('#setSnap').checked=!!SET.snap;setRadio('ins',SET.insert);$('#setTextDur').value=String(SET.textDur);$('#setTrDur').value=String(SET.trDur);$('#setFit').checked=!!SET.fitImport;$('#setThumbs').checked=!!SET.thumbs;$('#setWaves').checked=!!SET.waves;
}
function renderLoc(){const app=!!(DESK&&DESK.fs);setRadio('loc',DB.kind==='folder'?'folder':(SET.store==='folder'&&!storeWarn?'folder':'app'));
  const wantF=$$('input[name=loc]').find(i=>i.checked)?.value==='folder';$('#locFolder').hidden=!wantF||!app;
  if(document.activeElement!==$('#locPath'))$('#locPath').value=DB.kind==='folder'?DB.root:(SET.folder||'~/Documents/EnderCut');
  $('#locInfo').textContent=DB.kind==='folder'?'Gerade: Ordner „'+DB.root+'“. Jedes Projekt ist ein Unterordner mit project.json und den Videos.':'Gerade: im Speicher der App bzw. des Browsers.';
  $('#locNote').hidden=app;$('#locNote').textContent='Ein Ordner auf dem PC geht nur in der installierten EnderCut-App. Öffne EnderCut in der Claude-Desktop-App und klick auf „Als App installieren“.';
  $$('input[name=loc]')[1].disabled=!app}
$$('input[name=loc]').forEach(i=>i.onchange=async()=>{if(i.value==='app'&&DB.kind==='folder'){const v=await ask({title:'Zurück zum App-Speicher?',text:'Neue Projekte werden dann wieder in der App gespeichert. Sollen die Projekte aus dem Ordner mitkommen?',ok:'Ja, mitnehmen'});
    if(view==='editor')await goHome();if(v){try{await migrate(DB,IDB)}catch(e){}}DB=IDB;SET.store='app';saveSet();storeWarn=false;renderHome();setOpen(true);setTab('store');toast('Projekte werden jetzt in der App gespeichert.')}else{$('#locFolder').hidden=!(i.value==='folder'&&DESK&&DESK.fs)}});
$$('[data-lp]').forEach(b=>b.onclick=()=>{$('#locPath').value=b.dataset.lp});
$('#locOpen').onclick=async()=>{if(!(DESK&&DESK.fs))return;const pth=$('#locPath').value.trim();try{await DESK.fs.mkdir(pth,{recursive:true});await DESK.shell.openPath(pth)}catch(e){toast('Ordner konnte nicht geöffnet werden: '+e.message)}};
$('#locApply').onclick=async()=>{if(!(DESK&&DESK.fs)){toast('Das geht nur in der installierten EnderCut-App.');return}const pth=$('#locPath').value.trim();if(!pth){toast('Gib einen Ordner an.');return}
  let st=null;try{st=await DESK.permissions.request(['full-access'])}catch(e){}if(!st||st['full-access']!=='granted'){toast('Ohne Zugriff auf deine Dateien kann EnderCut nicht in einen Ordner speichern. Du kannst den Zugriff in den Berechtigungen der App erlauben.');return}
  const F=makeFSDB(pth);try{await F.open()}catch(e){toast('Der Ordner konnte nicht angelegt werden: '+e.message);return}
  if(view==='editor')await goHome();
  if($('#locCopy').checked&&DB!==F){try{const n=await migrate(DB,F);if(n)toast(n+' Projekte kopiert.')}catch(e){toast('Kopieren ging nicht ganz: '+e.message)}}
  DB=F;SET.store='folder';SET.folder=F.root;saveSet();storeWarn=false;renderHome();renderLoc();toast('Projekte werden jetzt in „'+F.root+'“ gespeichert.')};
async function renderStore(){renderLoc();
  if(DB.kind==='folder'){$('#setUsage').textContent='Im Ordner „'+DB.root+'“';$('#setPersist').textContent='Nicht nötig: Projekte liegen als Dateien auf deinem PC.';$('#setPersistBtn').hidden=true;return}
  try{const e=await navigator.storage.estimate();$('#setUsage').textContent=fmtBytes(e.usage||0)+' von etwa '+fmtBytes(e.quota||0)+' verfügbar'+(DB.db?'':' · Speichern ist hier nicht möglich')}catch(e){$('#setUsage').textContent='Unbekannt'}
  try{const p=navigator.storage&&navigator.storage.persisted?await navigator.storage.persisted():false;$('#setPersist').textContent=p?'Aktiv: Der Browser löscht deine Projekte nicht von selbst.':'Nicht aktiv: Bei wenig Speicher könnte der Browser Daten löschen.';$('#setPersistBtn').hidden=!!p}catch(e){$('#setPersist').textContent='Unbekannt'}
}
function setTab(n){$$('.setnav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.st===n));$$('.setbody section').forEach(x=>x.hidden=x.dataset.sp!==n);if(n==='store')renderStore()}
function setOpen(on){if(on){menu(false);renderSet();$('#mSet').hidden=false;$('.setnav [aria-selected=true]').focus()}else $('#mSet').hidden=true}
const upd=(k,v,fn)=>{SET[k]=v;saveSet();if(fn)fn()};
$('#bSettings').onclick=()=>setOpen(true);$('#setClose').onclick=()=>setOpen(false);
$$('.setnav button').forEach(b=>b.onclick=()=>setTab(b.dataset.st));
$$('input[name=acc]').forEach(i=>i.onchange=()=>{upd('accent',i.value,applySet);renderSet()});
$('#accColor').addEventListener('input',e=>{SET.accent='custom';SET.accColor=e.target.value;applySet();setRadio('acc','custom');$('#accCustomSw').style.background=SET.accColor});$('#accColor').addEventListener('change',()=>{saveSet();renderSet()});
$$('input[name=theme]').forEach(i=>i.onchange=()=>{upd('theme',i.value,applySet);renderSet();if(i.value==='image'&&!bgImg)$('#bgImgFile').click()});
$$('input[name=corner]').forEach(i=>i.onchange=()=>upd('corner',+i.value,applySet));
$$('input[name=hfont]').forEach(i=>i.onchange=()=>upd('hfont',i.value,applySet));
$('#setBlur').oninput=e=>{upd('blur',+e.target.value,applySet);$('#setBlurV').textContent=e.target.value+' px'};
$('#setGlass').oninput=e=>{upd('glass',+e.target.value,applySet);$('#setGlassV').textContent=e.target.value+' %'};
$('#bgImgFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const bm=await createImageBitmap(f),k=Math.min(1,1920/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);bm.close();let d=c.toDataURL('image/jpeg',.82);
  try{localStorage.setItem('endercut.bgimg',d)}catch(err){d=c.toDataURL('image/jpeg',.6);try{localStorage.setItem('endercut.bgimg',d)}catch(e2){toast('Das Bild ist zu groß zum Speichern, es gilt nur bis zum Neuladen.')}}
  bgImg=d;upd('theme','image',applySet);renderSet();toast('Hintergrundbild gesetzt.')}catch(err){toast('Dieses Bild kann nicht geladen werden.')}};
$('#bgImgDel').onclick=()=>{bgImg=null;try{localStorage.removeItem('endercut.bgimg')}catch(e){}upd('theme','ender',applySet);renderSet()};
$('#lookReset').onclick=()=>{['accent','accColor','theme','blur','glass','corner','hfont'].forEach(k=>SET[k]=SET_DEF[k]);saveSet();applySet();renderSet();toast('Design zurückgesetzt.')};
$$('input[name=pq]').forEach(i=>i.onchange=()=>upd('pq',+i.value,()=>{if(view==='editor')sizeCanvas()}));
$('#setVol').oninput=e=>{upd('vol',+e.target.value,monGain);$('#setVolV').textContent=e.target.value+' %'};
$('#setFx').onchange=e=>upd('fx',e.target.checked,applySet);$('#setSimple').onchange=e=>setSimple(e.target.checked);$('#setAutoPlace').onchange=e=>upd('autoPlace',e.target.checked);$('#setAskTpl').onchange=e=>upd('askTpl',e.target.checked);
[['#setSegFps','segFps',Number],['#setImgDur','imgDur',Number],['#setFreezeDur','freezeDur',Number],['#setAspect','newAspect',String],['#setBg','newBg',String],['#setRes','newRes',Number],['#setFps','newFps',Number],['#setFmt','newFmt',String],['#setTextDur','textDur',Number],['#setTrDur','trDur',Number]].forEach(([id,k,f])=>$(id).onchange=e=>upd(k,f(e.target.value)));
$('#setSnap').onchange=e=>upd('snap',e.target.checked);$('#setFit').onchange=e=>upd('fitImport',e.target.checked);
$('#setThumbs').onchange=e=>upd('thumbs',e.target.checked,drawTL);$('#setWaves').onchange=e=>upd('waves',e.target.checked,drawTL);
$$('input[name=ins]').forEach(i=>i.onchange=()=>upd('insert',i.value));
$('#setPersistBtn').onclick=async()=>{try{const ok=await navigator.storage.persist();toast(ok?'Schutz ist jetzt aktiv.':'Der Browser hat den Schutz abgelehnt. Er gibt ihn meist frei, wenn du EnderCut öfter nutzt oder als App installierst.')}catch(e){toast('Das geht in diesem Browser nicht.')}renderStore()};
$('#setReset').onclick=()=>{Object.keys(SET).forEach(k=>delete SET[k]);Object.assign(SET,SET_DEF);saveSet();applySet();renderSet();if(view==='editor')sizeCanvas();toast('Einstellungen zurückgesetzt.')};
$('#setWipe').onclick=async()=>{$('#mSet').hidden=true;const v=await ask({title:'Wirklich alle Projekte löschen?',text:'Alle Projekte und die darin gespeicherten Videos werden aus EnderCut gelöscht. Deine Originaldateien auf dem PC bleiben. Das lässt sich nicht rückgängig machen.',ok:'Alle löschen',danger:true});
  if(!v){setOpen(true);setTab('store');return}
  if(view==='editor'){resetEditor();curP=null;showView('home')}
  try{await DB.clearAll()}catch(e){}
  renderHome();toast('Alle Projekte gelöscht.')};
$('#setKeys').onclick=()=>{setOpen(false);help(true)};
applySet();

/* ---------- desktop app ---------- */
function drawIcon(){
  const[c,x]=mk();c.width=c.height=256;x.imageSmoothingEnabled=false;
  x.fillStyle='#120a1d';x.beginPath();x.roundRect(0,0,256,256,48);x.fill();
  const px=[['#2a1840','M5 1h6v1h2v2h1v2h1v4h-1v2h-1v2h-2v1H5v-1H3v-2H2v-2H1V6h1V4h1V2h2z'],['#1f8f80','M5 2h6v1h1v1h1v2h1v4h-1v2h-1v1h-1v1H5v-1H4v-1H3v-2H2V6h1V4h1V3h1z'],['#2fb9a6','M6 3h4v1h2v2h1v4h-1v2h-2v1H6v-1H4v-2H3V6h1V4h2z'],['#6fe3cf','M5 4h3v1H6v1H5v2H4V5h1z'],['#7a1fc0','M7 6h2v1h1v2H9v1H7V9H6V7h1z'],['#e3dfa0','M10 1h2v1h-1v2h-1v2H9v2H8v2H7v2H6v2H5v1H4v-2h1v-2h1V9h1V7h1V5h1V3h1z']];
  x.save();x.translate(32,32);x.scale(12,12);for(const[f,d]of px){x.fillStyle=f;x.fill(new Path2D(d))}x.restore();
  return c.toDataURL('image/png');
}
(async()=>{
  if(!(window.claude&&window.claude.use))return;
  const d=await DESKP;
  if(!d)return;
  if(d.app&&d.app.dock){d.app.dock.setIcon(drawIcon()).catch(()=>{});return}
  const btn=$('#installBtn');
  const offer=st=>{
    if(st==='opened'||st==='cancelled')return;
    const open=st==='installed'&&d.install.open;
    if(open||st==='available'){btn.hidden=false;btn.querySelector('span').textContent=open?'App öffnen':'Als App installieren';
      btn.onclick=()=>d.install[open?'open':'request']().then(offer,()=>toast('Installation ging gerade nicht. Versuch es über das Menü des Artifacts.'))}
    else btn.hidden=true;
  };
  offer(await d.install.state().catch(()=>'unavailable'));
})();
readColors();draw(null);renderMedia();ui();initHome();
window.__schnitt={placeSource,editMedia,AI,AI_TOOLS,aiSend,keepRanges,highlightRanges,speechRanges,loudSeries,scanPeaks,fitZoom,split,get capRunning(){return capRunning},SEG,segRes,segClear,ASR,placeAudio,splitAud,freezeFrame,addMask,findSilence,findBeats,AUTO,total,S,OUT,kv,setKv,togKey,setTool,setIO,extract,openSrc,srcPut,parseSubs,lInt,get hist(){return hist},goHist,exportGif,addOverlay,addMarker,jump,gradeMain,newProject,openProject,goHome,saveNow,renderHome,addFiles,addMusic,addText,addSticker,split,dup,exportVideo,setTime,snapshot,ui,play,stop,get curP(){return curP},get view(){return view},get exporting(){return exporting},get result(){return result}};
}
