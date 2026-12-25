{
const $=i=>document.getElementById(i),esc=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,sleep=t=>new Promise(r=>setTimeout(r,t));

// IBM 029 hole codes: rows 12, 11, 0-9
const H={};[...'0123456789'].forEach((c,i)=>H[c]=[i]);[...'ABCDEFGHI'].forEach((c,i)=>H[c]=[12,i+1]);[...'JKLMNOPQR'].forEach((c,i)=>H[c]=[11,i+1]);[...'STUVWXYZ'].forEach((c,i)=>H[c]=[0,i+2]);
Object.assign(H,{' ':[],'&':[12],'-':[11],'/':[0,1],'.':[12,3,8],'<':[12,4,8],'(':[12,5,8],'+':[12,6,8],'$':[11,3,8],'*':[11,4,8],')':[11,5,8],';':[11,6,8],',':[0,3,8],'%':[0,4,8],'>':[0,6,8],'?':[0,7,8],':':[2,8],'#':[3,8],'@':[4,8],"'":[5,8],'=':[6,8],'"':[7,8]});
// the 029 printed each character as a 5x7 grid of dots
const F={};'!:00005F0000 ":0007000700 #:147F147F14 $:242A7F2A12 %:2313086462 &:3649562050 \':0008070300 (:001C224100 ):0041221C00 *:2A1C7F1C2A +:08083E0808 ,:0050300000 -:0808080808 .:0060600000 /:2010080402 0:3E5149453E 1:00427F4000 2:7249494946 3:2141494D33 4:1814127F10 5:2745454539 6:3C4A494931 7:4121110907 8:3649494936 9:464949291E ;:0040340000 <:0008142241 =:1414141414 >:4122140800 ?:0201590906 @:3E415D594E A:7C1211127C B:7F49494936 C:3E41414122 D:7F4141413E E:7F49494941 F:7F09090901 G:3E41415173 H:7F0808087F I:00417F4100 J:2040413F01 K:7F08142241 L:7F40404040 M:7F021C027F N:7F0408107F O:3E4141413E P:7F09090906 Q:3E4151215E R:7F09192946 S:2649494932 T:03017F0103 U:3F4040403F V:1F2040201F W:3F4038403F X:6314081463 Y:0304780403 Z:6159494D43'.split(' ').forEach(e=>F[e[0]]=e.slice(2));F[':']='0000140000';
const X=i=>25+i*8.7,Y=r=>r===12?26:r===11?51:76+r*25,xs=Array.from({length:80},(_,i)=>X(i).toFixed(1)).join(' ');
const dots=t=>{let d='';[...t].forEach((c,i)=>{const f=F[c];if(!f)return;for(let x=0;x<5;x++){const b=parseInt(f.slice(x*2,x*2+2),16);for(let y=0;y<7;y++)if(b>>y&1)d+=`M${(X(i)-3.2+x*1.35).toFixed(2)} ${(4+y*1.5).toFixed(1)}h1.2v1.3h-1.2z`}});return`<path d="${d}" fill="#1b2424"/>`};
const holes=(t,ctl)=>{let d='';const h=(i,r)=>d+=`M${(X(i)-2.8).toFixed(1)} ${Y(r)-6}h5.6v12.5h-5.6z`;
  if(ctl)t.split('/').forEach(r=>h(0,+r));else[...t].forEach((c,i)=>(H[c]||[]).forEach(r=>h(i,r)));return`<path d="${d}" fill="#232d2d"/>`};
const stock=`<path d="M26 0H732q6 0 6 6V319q0 6-6 6H6q-6 0-6-6V44Z" fill="#f1dfa8"/><path d="M${X(5)-4.3} 62V318M${X(6)-4.3} 62V318M${X(72)-4.3} 62V318" stroke="#b5493a" stroke-width=".9"/><g font-family="Plex,monospace" text-anchor="middle" font-size="7.5" fill="#b5493a">${[0,1,2,3,4,5,6,7,8,9].map(r=>`<text x="${xs}" y="${Y(r)+3}">${String(r).repeat(80)}</text>`).join('')}</g><g font-family="Barlow,sans-serif" font-size="9" fill="#b5493a"><text x="20" y="64">NUMBER</text><text x="300" y="64">FORTRAN STATEMENT</text><text x="654" y="64">IDENTIFICATION</text></g>`;
const isEnd=t=>/^(7\/8\/9|6\/7\/8\/9)$/.test(t);
const face=t=>stock+holes(t,isEnd(t))+(isEnd(t)?'':dots(t));

// sound
let ac=null,sound=true;
function noise(ms,decay,vol,freq,q=1){if(!sound)return;try{ac=ac||new AudioContext();if(ac.state==='suspended')ac.resume();const n=Math.floor(ac.sampleRate*ms/1000),b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.exp(-i/(ac.sampleRate*decay/1000));
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.value=vol;s.connect(f).connect(g).connect(ac.destination);s.start()}catch(e){}}
const clack=()=>{noise(70,9,1.1,1500+Math.random()*300,.8);noise(90,20,1.3,190,1.2)};
const feed=()=>{noise(170,60,.5,900,.6);setTimeout(()=>noise(90,16,1.4,150,1),130)};
const zip=()=>noise(34,14,.5,2300,1.5);
const flutter=()=>{for(let i=0;i<16;i++)setTimeout(()=>noise(50,9,.5,1100+Math.random()*1200,1),i*38+Math.random()*30)};

// state
const CCn=5,mk=(i,k)=>{const p=P[i],c=[...CC(p.ctl),...p.src.split('\n').slice(0,k)];c.push(...(p.data.length?['7/8/9',...p.data]:[]),'6/7/8/9');return c.map((t,o)=>({t,o}))};
const fresh=i=>({c:mk(i,P[i].start),sel:CCn-1+P[i].start});
let S={p:0,d:P.map((_,i)=>fresh(i)),jobs:0,ruined:0,done:[],card:'',rep:-1,wait:0,seen:false};
try{const s=JSON.parse(localStorage.getItem('cards1981'));if(s&&s.d&&s.d.length===P.length)S=s}catch(e){}
let hist=[],busy=false,lastRuin=0,res=null;
const D=()=>S.d[S.p],save=()=>{try{localStorage.setItem('cards1981',JSON.stringify(S))}catch(e){}};
const mark=()=>{hist.push(JSON.stringify([S.p,D()]));if(hist.length>60)hist.shift()};
const say=(m,b,f)=>{$('msg').textContent=m||'';if(b){const x=document.createElement('button');x.className='link';x.textContent=b;x.onclick=f;$('msg').append(x)}};
const lines=()=>P[S.p].src.split('\n');
const next=()=>{const h=D().c.map(c=>c.t.trimEnd());return lines().find(l=>l&&!h.includes(l))};
const target=()=>S.rep>=0?null:next();
const inOrder=()=>D().c.every((x,i,a)=>!i||a[i-1].o<=x.o),restripe=()=>D().c.forEach((x,i)=>x.o=i);
const kind=(c,i)=>{const e=c.findIndex(x=>x.t==='7/8/9'),g=c.findIndex((x,j)=>j>e&&x.t==='7/8/9');return isEnd(c[i].t)||i<e?'k':g>0&&i>g?'x':''};
const show=id=>{for(const s of['title','room','wait','print'])$(s).hidden=s!==id;scrollTo(0,0)};
const focus=()=>{if(matchMedia('(pointer:fine)').matches)$('key').focus({preventScroll:true})};

function drawCard(){const t=S.card;
  $('cs').innerHTML=face(t)+(t.length<80?`<path d="M${X(t.length)-4.3} 325v-9h8.7v9z" fill="#c42d1a"/>`:'');
  if($('key').value!==t)$('key').value=t;
  const s=$('sc');if(s.scrollWidth>s.clientWidth+4)s.scrollLeft=X(t.length)/738*s.scrollWidth-s.clientWidth*.55;
  drawForm()}

// the coding form sits right under the card, so its columns line up with the card's
let formKey='',W=20;
function drawForm(){const box=$('form'),src=lines(),n=target(),have=D().c.map(c=>c.t.trimEnd());
  if(!src[0]){box.parentElement.hidden=true;return}box.parentElement.hidden=false;
  const at=src.indexOf(n),t=S.card;
  let bad=-1;if(n&&t)for(let i=0;i<t.length;i++)if(t[i]!==(n[i]||' ')){bad=i;break}
  const h=src.length*W+8,col=Math.min(t.length,79);
  let g='';for(let i=0;i<=80;i++)g+=`M${(X(i)-4.35).toFixed(2)} 0V${h}`;
  let hr='';for(let r=0;r<=src.length;r++)hr+=`M${X(0)-4.35} ${r*W+4}H${X(80)-4.35}`;
  box.innerHTML=`<svg viewBox="0 0 738 ${h}"><path d="${g}${hr}" stroke="#a9c4a4" stroke-width=".6" fill="none"/><path d="M${X(5)-4.35} 0V${h}M${X(6)-4.35} 0V${h}M${X(72)-4.35} 0V${h}" stroke="#5d8f63" stroke-width="1.4"/>`+
   (at>=0?`<rect x="${X(0)-4.35}" y="${at*W+4}" width="${80*8.7}" height="${W}" fill="#f7c94855"/><rect x="${X(col)-4.35}" y="${at*W+4}" width="8.7" height="${W}" fill="none" stroke="#c42d1a" stroke-width="1.6"/>`:'')+
   `<g font-family="Pencil,cursive" font-size="12.5" text-anchor="middle" fill="#2b2e35" stroke="#2b2e35" stroke-width=".28">${src.map((l,r)=>`<text y="${r*W+19}" x="${xs}" opacity="${have.includes(l)?.38:1}">${esc(l).replace(/ /g,'&#160;')}</text>`).join('')}</g>`+
   (bad>=0&&at>=0?`<ellipse cx="${X(bad)}" cy="${at*W+14}" rx="8.5" ry="10.5" fill="none" stroke="#c42d1a" stroke-width="1.8" transform="rotate(-12 ${X(bad)} ${at*W+14})"/>`:'')+'</svg>';
  const k=S.p+':'+at;if(k!==formKey){formKey=k;const w=box.clientWidth||760,y=(at<0?0:at)*W*w/738;box.scrollTo({top:Math.max(0,y-W*2.4),behavior:calm?'auto':'smooth'})}
  return bad}
function hint(){const n=target(),t=S.card;if(!n||!t)return say('');let i=0;while(i<t.length&&t[i]===(n[i]||' '))i++;
  if(i===t.length)return say(t===n?'Matches the form. Release it.':'');
  const w=n[i]||' ',lead=n.search(/\S/);
  if(i<lead)return say(lead===6?'This line starts in column 7. Backspace, then Tab.':`Column ${i+1} is blank on the form. This line starts in column ${lead+1}.`);
  say(`Column ${i+1}: the form has ${w===' '?'a blank':w}.`)}

function drawDeck(){const d=D(),top=$('deck').scrollTop,sp=Math.max(12,d.c.length);
  $('deck').innerHTML=d.c.map((c,i)=>`<li class="${kind(d.c,i)}${i===d.sel?' s':''}"><button data-i="${i}" aria-pressed="${i===d.sel}">${esc(c.t)||' '}</button>${i===d.sel?'<div class="t"><button data-a="fix">Repunch</button><button data-a="up">Up</button><button data-a="dn">Down</button><button data-a="toss">Toss</button></div>':''}<i style="right:${6+Math.max(0,Math.min(22,c.o*22/sp))}px"></i></li>`).join('');
  $('deck').scrollTop=top;$('n').textContent=d.c.length+' cards';$('undo').disabled=!hist.length;$('sort').hidden=inOrder();$('drop').hidden=!inOrder()}
function draw(){const p=P[S.p];
  $('tabs').innerHTML=P.map((q,i)=>`<button data-i="${i}" aria-pressed="${i===S.p}" class="${S.done.includes(i)?'done':''}">${q.n}</button>`).join('');
  $('pd').textContent=p.d;$('auto').hidden=!p.src||!next();$('dup').textContent=S.rep>=0?'Dup the rest':'Dup';$('dup').hidden=S.rep<0;
  drawDeck();drawCard();drawFloor();save()}
function drawFloor(){const n=Math.min(S.ruined,14);$('floor').innerHTML=Array.from({length:n},(_,i)=>`<b style="left:${(i*37)%88}%;top:${22+(i*29)%26}px;transform:rotate(${(i*53)%70-35}deg)"></b>`).join('')}
const reveal=()=>{const s=$('deck').querySelector('.s'),k=$('deck');if(s)k.scrollTo({top:s.offsetTop-k.offsetTop-k.clientHeight*.6,behavior:calm?'auto':'smooth'})};

function put(t){mark();const d=D(),o=inOrder();if(S.rep>=0&&d.c[S.rep]){d.c[S.rep].t=t;d.sel=S.rep;S.rep=-1}else{const at=Math.min(d.sel+1,d.c.length);d.c.splice(at,0,{t,o:d.c[d.sel]?d.c[d.sel].o+.5:-1});d.sel=at;if(o)restripe()}}
function fly(t,how){if(calm)return;const c=$('card'),e=document.createElement('div');e.className='fly';e.style.cssText=`left:${c.offsetLeft}px;top:${c.offsetTop}px;width:${c.offsetWidth}px`;e.innerHTML=`<svg viewBox="0 0 738 325">${face(t)}</svg>`;$('bed').append(e);
  const k=how==='out'?[{transform:'none'},{transform:'translateX(106%)'}]:[{transform:'none'},{transform:'translate(-8%,120%) rotate(-14deg)'}];
  e.animate(k,{duration:how==='out'?260:340,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'}).onfinish=()=>e.remove();
  $('cs').animate([{transform:'translateX(-104%)'},{transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.7,.3,1)'})}
function chads(i,c){if(calm)return;const b=$('card'),k=b.offsetWidth/738;(H[c]||[]).forEach(r=>{const e=document.createElement('div');e.className='chad';e.style.cssText=`left:${b.offsetLeft+X(i)*k-2}px;top:${b.offsetTop+Y(r)*k-5}px`;$('bed').append(e);
  e.animate([{transform:'none',opacity:1},{transform:`translate(${Math.random()*50-25}px,${120+Math.random()*90}px) rotate(${Math.random()*500-250}deg)`,opacity:0}],{duration:520+Math.random()*260,easing:'cubic-bezier(.4,0,1,.7)'}).onfinish=()=>e.remove()})}

function release(){if(busy)return;const t=S.card.trimEnd();if(!t)return say('Nothing on this card yet.');
  const n=target(),off=n&&t!==n&&!lines().includes(t);put(t);S.card='';fly(t,'out');feed();draw();reveal();
  if(off)say('That card differs from the form.','Take it back out',()=>{act('toss');say('');focus()});
  else say(n&&!next()?'That was the last card. Hand it in.':'')}
// a hole can't be un-punched: spoil the card, and duplicate the good part onto a new one
function spoil(v){const now=Date.now(),t=S.card;if(now-lastRuin>900){S.ruined++;fly(t,'floor');feed();drawFloor();say(S.ruined===1?'Holes can’t be erased. That card is on the floor, and the good part is copied onto a new one.':'Ruined. The good part is on a new card.')}
  lastRuin=now;S.card=v;drawCard();save()}
$('key').addEventListener('input',()=>{const k=$('key');if(busy){k.value=S.card;return}const v=k.value.toUpperCase().replace(/[‘’]/g,"'").replace(/[“”]/g,'"');
  if(v.length<S.card.length&&S.card.startsWith(v))return spoil(v);
  if(!v.startsWith(S.card)){k.value=S.card;return}
  const add=[...v.slice(S.card.length)];if(add.some(c=>!H[c])){k.value=S.card;return say('There is no key for that.')}
  if(S.card.length+add.length>80)say('Column 80. The card is full.');
  add.slice(0,80-S.card.length).forEach(c=>{chads(S.card.length,c);S.card+=c});clack();drawCard();if(S.card.length<80)hint();save()});
$('key').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(!e.repeat)release()}
  else if(e.key==='Tab'&&!e.shiftKey&&S.card.length<6){e.preventDefault();$('skip').click()}
  else if(/^(Arrow(Left|Up)|Home)$/.test(e.key))e.preventDefault()});
$('key').addEventListener('focus',()=>{const k=$('key');k.setSelectionRange(k.value.length,k.value.length)});
$('key').addEventListener('pointerup',()=>{const k=$('key');k.setSelectionRange(k.value.length,k.value.length)});
$('key').addEventListener('paste',e=>{const t=e.clipboardData.getData('text');if(!/\n/.test(t))return;e.preventDefault();t.toUpperCase().split(/\r?\n/).filter(x=>x.trim()).forEach(x=>put(x.slice(0,80).trimEnd()));feed();draw();reveal()});
document.addEventListener('keydown',e=>{if($('room').hidden||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;const a=document.activeElement;if(a===$('key'))return;if(e.key.length===1&&!(e.key===' '&&a&&a.tagName==='BUTTON'))$('key').focus({preventScroll:true})});

$('rel').onclick=()=>{release();focus()};
$('skip').onclick=()=>{if(busy)return;if(S.card.length<6){S.card=S.card.padEnd(6);feed();drawCard();hint();save()}focus()};
$('dup').onclick=()=>{const r=D().c[S.rep];if(!r)return;S.card+=r.t.slice(S.card.length);clack();drawCard();focus()};
$('auto').onclick=async()=>{if(busy)return;busy=true;S.rep=-1;S.card='';document.querySelectorAll('#room button').forEach(b=>b.disabled=true);
  const src=lines();mark();let n,k=0;while((n=next())&&k++<60){const i=src.indexOf(n),d=D();for(let j=i-1;j>=0;j--){const q=d.c.findIndex(c=>c.t.trimEnd()===src[j]);if(q>=0){d.sel=q;break}if(!j)d.sel=CCn-1}
    if(!calm)for(let c=0;c<n.length;c+=5){S.card=n.slice(0,c+5);drawCard();clack();await sleep(26)}
    S.card='';put(n);hist.pop();zip();if(!calm)fly(n,'out');drawDeck();reveal();drawCard();await sleep(calm?0:70)}
  busy=false;document.querySelectorAll('#room button').forEach(b=>b.disabled=false);say('That was the last card. Hand it in.');draw()};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(!b||busy)return;S.p=+b.dataset.i;S.card='';S.rep=-1;say('');draw();focus()};
function act(a){const d=D();if(a==='fix'){S.rep=d.sel;S.card='';say('Dup the rest copies the old card. Type up to the mistake, fix it, then dup.');draw();return $('key').focus()}
  mark();if(a==='toss'){d.c.splice(d.sel,1);d.sel=Math.max(0,d.sel-1)}else{const b=d.sel+(a==='up'?-1:1);if(b<0||b>=d.c.length)return hist.pop();[d.c[d.sel],d.c[b]]=[d.c[b],d.c[d.sel]];d.sel=b}S.rep=-1;zip();draw()}
$('deck').onclick=e=>{const b=e.target.closest('button');if(!b||busy)return;if(b.dataset.a){act(b.dataset.a);const x=$('deck').querySelector(`[data-a="${b.dataset.a}"]`);if(x&&b.dataset.a!=='fix')x.focus({preventScroll:true});return}D().sel=+b.dataset.i;S.rep=-1;draw();$('deck').querySelector(`[data-i="${D().sel}"]`).focus({preventScroll:true})};
$('undo').onclick=()=>{const h=hist.pop();if(!h)return;const[p,d]=JSON.parse(h);S.p=p;S.d[p]=d;S.rep=-1;draw()};
$('reset').onclick=()=>{mark();S.d[S.p]=fresh(S.p);S.card='';S.rep=-1;say('');draw()};
$('drop').onclick=()=>{if(busy)return;mark();const li=[...$('deck').children],c=D().c;flutter();
  if(!calm){$('deck').style.overflow='visible';setTimeout(()=>$('deck').style.overflow='',1120)}
  if(!calm)li.forEach(l=>l.animate([{transform:'none'},{transform:`translate(${Math.random()*240-150}px,${Math.random()*260-40}px) rotate(${Math.random()*150-75}deg)`,offset:.55},{transform:'none'}],{duration:1100,easing:'cubic-bezier(.3,.6,.3,1)'}));
  for(let i=c.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[c[i],c[j]]=[c[j],c[i]]}S.rep=-1;setTimeout(()=>{draw();say('The blue stripe shows how it went together.')},calm?0:560)};
$('sort').onclick=()=>{mark();D().c.sort((a,b)=>a.o-b.o);S.rep=-1;feed();draw();say('Back in order. That is what the stripe is for.')};
$('snd').onclick=()=>{sound=!sound;$('snd').textContent=sound?'Sound on':'Sound off';$('snd').setAttribute('aria-pressed',sound);if(sound)clack()};
$('crib').onclick=()=>$('dcrib').showModal();$('real').onclick=()=>$('dreal').showModal();

// the machine room
function job(){const c=D().c.map(x=>x.t),p=P[S.p],nm=p.ctl,o=[],bar='*'.repeat(60);S.jobs++;
  const T=new Date(),z=n=>String(n).padStart(2,'0'),e=c.indexOf('7/8/9'),ctl=c.slice(0,Math.max(0,e)),want=[/^[A-Z][A-Z0-9]*,T\d+\.$/,/^ACCOUNT,/,/^FTN\.$/,/^LGO\.$/];
  o.push('',bar,`  ${nm.padEnd(10)}81/${z(T.getMonth()+1)}/${z(T.getDate())}.  ${z(T.getHours())}.${z(T.getMinutes())}.${z(T.getSeconds())}.   ${c.length} CARDS   RUN ${S.jobs}`,bar,'');
  if(e<0||ctl.length!==4||!want.every((r,i)=>r.test(ctl[i]))||c[c.length-1]!=='6/7/8/9'){o.push('!CONTROL CARD ERROR.  JOB NOT RUN.','','  THE FIRST FOUR CARDS MUST BE JOB, ACCOUNT, FTN, LGO.','  THEN 7/8/9, THE PROGRAM, AND 6/7/8/9 LAST.');return{o,v:'The operator’s machine threw it out before reading your program.',ok:0}}
  const rest=c.slice(e+1,-1),g=rest.indexOf('7/8/9'),src=g<0?rest:rest.slice(0,g),data=g<0?[]:rest.slice(g+1);
  src.forEach((l,i)=>o.push(String(i+1).padStart(5)+'     '+l));o.push('');
  const r=runF(src,data),pull=i=>({i:e+1+i,n:i+1});
  if(r.errs.length){r.errs.forEach(([i,m])=>o.push('!  CARD '+String(i+1).padStart(3)+'   '+m));o.push('','  '+r.errs.length+' FATAL ERROR'+(r.errs.length>1?'S':'')+'.  NO EXECUTION.');return{o,v:r.errs.length>1?`${r.errs.length} errors. It never ran.`:'One bad card. It never ran.',pull:pull(r.errs[0][0]),ok:0}}
  o.push('  COMPILED.  EXECUTION BEGINS.','',...r.out.map(x=>'  '+x),'');
  if(r.abort)o.push('!  ABORTED AT CARD '+(r.abort[0]+1)+'   '+r.abort[1],'');
  o.push('  '+r.steps+' STATEMENTS.  END OF JOB.');
  const t=r.out.join('\n'),good=!r.abort&&(r.out.length>0)&&p.ok(t);
  return{o,ok:good,pull:r.abort?pull(r.abort[0]):null,v:r.abort?'It ran, then died partway through.':!r.out.length?'It ran and printed nothing.':!good?'It ran. That isn’t the answer.':S.p===4?'It ran.':S.p===3?(/DOOR/.test(t)?'Out the door.':'Into the wall. The program works, though.'):['5.00. It works.','All eight primes.','7500.0 in the middle. It works.'][S.p]}}

let tm=null,w=null;
$('ticks').innerHTML=Array.from({length:12},(_,i)=>`<path d="M98.5 18h3v${i%3?9:15}h-3z" fill="#1b2424" transform="rotate(${i*30} 100 100)"/>`).join('');
const hands=t=>{const h=t.getHours()%12+t.getMinutes()/60,m=t.getMinutes()+t.getSeconds()/60;$('hh').setAttribute('transform',`rotate(${h*30} 100 100)`);$('mh').setAttribute('transform',`rotate(${m*6} 100 100)`);$('sh').setAttribute('transform',`rotate(${(t.getSeconds()+t.getMilliseconds()/1000)*6} 100 100)`)};
const L=['Your deck is in the tray.','The card reader has it.','Someone ahead of you has an endless loop.','It’s running.','The operator is sorting printouts into bins.'];
function stopWait(){cancelAnimationFrame(tm);clearInterval(tm);tm=null;S.wait=0;document.title=title}
const title=document.title;
function waitReal(){show('wait');$('long').hidden=true;$('now').textContent='Give up and skip';const all=S.wait-(S.from||S.wait-1);
  const f=()=>{const now=Date.now(),left=S.wait-now;if(left<=0){stopWait();return printout()}const m=Math.ceil(left/60000);hands(new Date());$('ws').textContent=L[Math.min(4,Math.floor((1-left/all)*5))];$('wp').textContent=`About ${m} minute${m>1?'s':''} to go. Get a coffee. You can close this page and come back.`;document.title=`(${m} min) `+title};
  clearInterval(tm);f();tm=setInterval(f,500);save()}
function submit(){if(busy||tm)return;const mins=15+Math.floor(Math.random()*16),t0=Date.now(),dur=6500;feed();show('wait');$('now').textContent='Skip the wait';$('long').hidden=false;$('long').textContent=`Wait the full ${mins} minutes`;
  $('long').onclick=()=>{cancelAnimationFrame(tm);S.from=Date.now();S.wait=S.from+mins*60000;waitReal()};$('now').focus({preventScroll:true});
  if(calm){hands(new Date());$('ws').textContent=L[0];$('wp').textContent=`It takes about ${mins} minutes.`;tm=setTimeout(()=>{stopWait();printout()},4000);return}
  const f=()=>{const k=(Date.now()-t0)/dur;if(k>=1){stopWait();return printout()}hands(new Date(t0+k*mins*60000));const s=L[Math.min(4,Math.floor(k*5))];if($('ws').textContent!==s)$('ws').textContent=s;$('wp').textContent=`${Math.floor(k*mins)} minutes`;tm=requestAnimationFrame(f)};$('ws').textContent='';f()}
$('sub').onclick=submit;$('now').onclick=()=>{clearTimeout(tm);stopWait();printout()};

let run=0;
async function printout(){const me=++run,r=res=job();if(r.ok&&S.p<4&&!S.done.includes(S.p))S.done.push(S.p);save();show('print');$('vh').textContent='';$('va').innerHTML='';const out=$('out');out.innerHTML='';let fast=calm;
  $('roll').onclick=()=>fast=true;const gap=Math.max(16,Math.min(70,3400/r.o.length));
  for(const l of r.o){if(me!==run)return;const d=document.createElement('div'),bad=l[0]==='!';if(bad)d.className='e';
    d.innerHTML=[...(bad?' '+l.slice(1):l)].map(c=>c===' '?' ':`<s style="--j:${(Math.random()*1.6-.8).toFixed(1)}px">${esc(c)}</s>`).join('')||' ';out.append(d);
    if(!fast){if(l.trim())zip();const b=d.getBoundingClientRect().bottom;if(b>innerHeight-30)scrollBy(0,b-innerHeight+60);await sleep(gap)}}
  if(me!==run)return;if(!calm)await sleep(350);if(me!==run)return;
  $('vh').textContent=r.v;const add=(t,c,f)=>{const b=document.createElement('button');b.textContent=t;b.className=c;b.onclick=f;$('va').append(b);return b};let b;
  const desk=()=>{show('room');draw();reveal();focus()};
  if(r.pull)b=add(`Pull card ${r.pull.n}`,'go',()=>{D().sel=r.pull.i;show('room');act('fix');reveal()});
  if(r.ok&&S.p<4)b=add(S.p===3?'Try a blank deck':`Next: ${P[S.p+1].n}`,'go',()=>{S.p++;S.card='';S.rep=-1;say('');desk()});
  if(S.p===3&&r.ok)add('Run it again','',submit);
  const k=add('Back to the keypunch',b?'':'go',desk);
  if(S.jobs>1){const s=document.createElement('span');s.textContent=`Run ${S.jobs}. One CU class averaged 63 a semester.`;$('va').append(s)}
  scrollTo({top:0,behavior:calm?'auto':'smooth'});(b||k).focus({preventScroll:true})}

// title card punches itself
const T='C     IT IS 1981.';
(async()=>{const c=$('tc');if(calm||S.wait){c.innerHTML=face(T);return}for(let i=0;i<=T.length;i++){c.innerHTML=face(T.slice(0,i));if($('title').hidden)return;await sleep(i?95:450)}})();
$('begin').onclick=()=>{S.seen=true;show('room');feed();draw();reveal();focus()};
if(S.wait>Date.now())waitReal();else if(S.wait){S.wait=0;draw();printout()}else if(S.seen){show('room');draw();reveal();focus()}
}
