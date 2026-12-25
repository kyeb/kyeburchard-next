const FN={SQRT:['R',Math.sqrt],SIN:['R',Math.sin],COS:['R',Math.cos],EXP:['R',Math.exp],ALOG:['R',Math.log],ABS:['R',Math.abs],IABS:['I',Math.abs],MOD:['I',(a,b)=>a%b],FLOAT:['R',a=>a],INT:['I',Math.trunc],IFIX:['I',Math.trunc],MAX0:['I',Math.max],MIN0:['I',Math.min],AMAX1:['R',Math.max],AMIN1:['R',Math.min],RANF:['R',()=>Math.random()]};
function runF(cards,data){
  const errs=[],st=[],lab={},fm={},dim={},typ={},M={},A={},out=[],src=[];let ended=false,used=[];
  const bad=m=>{throw Error(m)};
  // group cards into statements
  const S=[];cards.forEach((c,i)=>{c=c.padEnd(80);
    if(/^[C*$]/.test(c)||!c.trim())return;
    const l=c.slice(0,5),t=c.slice(6,72);
    if(!/[ 0]/.test(c[5])&&!l.trim()){if(S.length)S[S.length-1].t+=t;else errs.push([i,'CONTINUATION CARD WITH NOTHING BEFORE IT']);return}
    if(/[^ \d]/.test(l)){errs.push([i,'LETTERS IN COLUMNS 1-5. STATEMENTS START IN COLUMN 7']);return}
    if(!/[ 0]/.test(c[5])){errs.push([i,'COLUMN 6 MUST BE BLANK ON A NUMBERED CARD']);return}
    S.push({i,l:l.replace(/ /g,''),t})});
  // squeeze blanks, lift literals out
  let L=[];
  function squeeze(s){const f=/^\s*F\s*O\s*R\s*M\s*A\s*T\s*\(/.test(s);let r='',k=0;L=[];
    const lit=v=>{r+='\x01'+(L.push(v)-1)+'\x02'};
    while(k<s.length){const c=s[k];if(c===' '){k++;continue}
      if(c==="'"||(f&&c==='*')){const e=s.indexOf(c,k+1);if(e<0)bad('TEXT HAS NO CLOSING '+c);lit(s.slice(k+1,e));k=e+1;continue}
      const m=/^(\d+)H/.exec(s.slice(k));if(m&&!/[A-Z0-9.]$/.test(r)){const n=+m[1],a=k+m[0].length;lit(s.slice(a,a+n).padEnd(n));k=a+n;continue}
      r+=c;k++}
    return r}
  const ty=n=>typ[n]||(/^[I-N]/.test(n)?'I':'R');
  function split(s){const r=[];let d=0,b='';for(const c of s){if(c==='(')d++;if(c===')')d--;if(c===','&&!d){r.push(b);b=''}else b+=c}r.push(b);return r}
  function close(s,k){let d=0;for(;k<s.length;k++){if(s[k]==='(')d++;if(s[k]===')'&&!--d)return k}bad('UNMATCHED PARENTHESIS')}
  function expr(s){
    if(!s)bad('SOMETHING IS MISSING HERE');
    const T=[];let r=s,m;
    while(r){if(m=/^\x01(\d+)\x02/.exec(r))T.push({k:'h',v:L[m[1]]});
      else if(m=/^(\d+(\.(?!(EQ|NE|LT|LE|GT|GE|AND|OR)\.)\d*)?|\.\d+)(E[+-]?\d+)?/.exec(r))T.push({k:'n',v:+m[0],t:/[.E]/.test(m[0])?'R':'I'});
      else if(m=/^[A-Z][A-Z0-9]*/.exec(r))T.push({k:'i',v:m[0]});
      else if(m=/^(\.(EQ|NE|LT|LE|GT|GE|AND|OR|NOT|TRUE|FALSE)\.|\*\*|[-+*\/(),])/.exec(r))T.push({k:'o',v:m[0]});
      else bad('CANNOT READ '+r.slice(0,12).replace(/[\x01\x02]/g,''));
      r=r.slice(m[0].length)}
    let p=0;const is=v=>T[p]&&T[p].k==='o'&&T[p].v===v,eat=v=>is(v)?++p:bad('EXPECTED '+v);
    const num=(...a)=>a.forEach(x=>{if(x.t!=='I'&&x.t!=='R')bad('NUMBER EXPECTED')});
    const args=()=>{eat('(');const a=[or()];while(is(',')){p++;a.push(or())}eat(')');return a};
    function prim(){const t=T[p++];if(!t)bad('STATEMENT ENDS TOO SOON');
      if(t.k==='n')return{t:t.t,f:()=>t.v};if(t.k==='h')return{t:'H',f:()=>t.v};
      if(t.k==='o'){if(t.v==='('){const e=or();eat(')');return{t:e.t,f:e.f}}if(t.v==='.TRUE.'||t.v==='.FALSE.')return{t:'L',f:()=>t.v==='.TRUE.'};bad('UNEXPECTED '+t.v)}
      const n=t.v;if(n.length>7)bad('NAME LONGER THAN 7 CHARACTERS: '+n);
      if(dim[n]){if(!is('('))bad('ARRAY '+n+' NEEDS A SUBSCRIPT');const a=args(),D=dim[n];if(a.length!==D.length)bad('WRONG NUMBER OF SUBSCRIPTS ON '+n);
        const at=()=>{let o=0,q=1;a.forEach((x,i)=>{const v=x.f();if(v<1||v>D[i])bad('SUBSCRIPT '+v+' OUT OF RANGE FOR '+n);o+=(v-1)*q;q*=D[i]});return o};
        return{t:ty(n),f:()=>{const v=A[n][at()];return v===undefined?bad('INDEFINITE OPERAND. '+n+' WAS NEVER SET'):v},set:v=>{A[n][at()]=v}}}
      if(is('(')){if(!FN[n])bad(n+' IS NOT A FUNCTION OR A DIMENSIONED ARRAY');const a=args();return{t:FN[n][0],f:()=>FN[n][1](...a.map(x=>x.f()))}}
      return{t:ty(n),n,f:()=>n in M?M[n]:bad('INDEFINITE OPERAND. '+n+' WAS NEVER SET'),set:v=>{M[n]=v}}}
    const ar=(a,b,g)=>{num(a,b);const t=a.t==='R'||b.t==='R'?'R':'I';return{t,f:()=>g(a.f(),b.f(),t)}};
    function pow(){const a=prim();if(!is('**'))return a;p++;const b=is('-')?un():pow();return ar(a,b,(x,y,t)=>t==='I'?Math.trunc(x**y):x**y)}
    function un(){if(is('-')){p++;const a=mul();num(a);return{t:a.t,f:()=>-a.f()}}if(is('+'))p++;return mul()}
    function mul(){let a=pow();while(is('*')||is('/')){const o=T[p++].v,b=pow();a=ar(a,b,(x,y,t)=>o==='*'?x*y:y===0?bad('DIVIDE BY ZERO'):t==='I'?Math.trunc(x/y):x/y)}return a}
    function add(){let a=un();while(is('+')||is('-')){const o=T[p++].v,b=mul();a=ar(a,b,(x,y)=>o==='+'?x+y:x-y)}return a}
    const R={'.EQ.':(x,y)=>x===y,'.NE.':(x,y)=>x!==y,'.LT.':(x,y)=>x<y,'.LE.':(x,y)=>x<=y,'.GT.':(x,y)=>x>y,'.GE.':(x,y)=>x>=y};
    function rel(){const a=add();if(T[p]&&T[p].k==='o'&&R[T[p].v]){const g=R[T[p++].v],b=add();return{t:'L',f:()=>g(a.f(),b.f())}}return a}
    const lg=x=>x.t==='L'?x:bad('LOGICAL VALUE EXPECTED');
    function not(){if(is('.NOT.')){p++;const a=lg(not());return{t:'L',f:()=>!a.f()}}return rel()}
    function and(){let a=not();while(is('.AND.')){p++;const x=lg(a),b=lg(not());a={t:'L',f:()=>x.f()&&b.f()}}return a}
    function or(){let a=and();while(is('.OR.')){p++;const x=lg(a),b=lg(and());a={t:'L',f:()=>x.f()||b.f()}}return a}
    const e=or();if(p<T.length)bad('EXTRA CHARACTERS AFTER THE EXPRESSION');return e}
  const setv=(r,e)=>{if(!r.set)bad('CANNOT ASSIGN TO THAT');return()=>{const v=e.f();r.set(typeof v==='string'?v:r.t==='I'?Math.trunc(v):v)}};
  function list(s){if(!s)return()=>{};const it=split(s).map(x=>{const m=/^\((.*),([A-Z][A-Z0-9]*)=([^,]+),([^,]+)\)$/.exec(x);
      if(m){const g=list(m[1]),v=expr(m[2]),a=expr(m[3]),b=expr(m[4]);return cb=>{const e=b.f();for(let i=a.f();i<=e;i++){v.set(i);g(cb)}}}
      const e=expr(x);return cb=>cb(e)});return cb=>it.forEach(g=>g(cb))}
  function pfmt(s){let k=0;function grp(){const r=[];for(;;){const q=s.slice(k);let m;
      if(!q)bad('FORMAT HAS NO CLOSING PARENTHESIS');
      if(q[0]===')'){k++;return r}if(q[0]===','){k++;continue}if(q[0]==='/'){k++;r.push({k:'/'});continue}
      if(m=/^\x01(\d+)\x02/.exec(q)){r.push({k:'t',v:L[m[1]]});k+=m[0].length;continue}
      if(m=/^(\d*)\(/.exec(q)){k+=m[0].length;const g=grp();r.push({k:'g',n:+(m[1]||1),g});continue}
      if(m=/^(\d+)X/.exec(q)){r.push({k:'t',v:' '.repeat(m[1]),x:1});k+=m[0].length;continue}
      if(m=/^(\d*)([IA])(\d+)/.exec(q)||/^(\d*)([FE])(\d+)\.(\d+)/.exec(q)){for(let i=0;i<+(m[1]||1);i++)r.push({k:m[2],w:+m[3],d:+m[4]||0});k+=m[0].length;continue}
      bad('CANNOT READ FORMAT AT '+q.slice(0,10).replace(/[\x01\x02]/g,''))}}
    k=1;const g=grp(),flat=[];let re=0;const fl=(a,top)=>a.forEach(x=>{if(x.k==='g'){if(top)re=flat.length;for(let i=0;i<x.n;i++)fl(x.g)}else flat.push(x)});fl(g,1);
    if(k<s.length)bad('EXTRA CHARACTERS AFTER FORMAT');return{flat,re,has:flat.some(x=>/[IAFE]/.test(x.k))}}
  function emit(r){if(out.length>900)bad('LINE LIMIT EXCEEDED');const c=r[0]||' ';if(c==='1')out.push('','- - - - - - - - - - NEW PAGE - - - - - - - - - -','');if(c==='0')out.push('');out.push(r.slice(1))}
  function ed(x,v){let s;if(x.k==='A')s=String(v.v).slice(0,x.w);else if(v.t==='H'||typeof v.v==='string')bad('TEXT PRINTED WITH A NUMERIC FORMAT');
    else if(x.k==='I'){if(v.t!=='I')bad('REAL VALUE PRINTED WITH I FORMAT');s=String(v.v)}
    else{if(v.t!=='R')bad('INTEGER PRINTED WITH '+x.k+' FORMAT');if(x.k==='F'){s=v.v.toFixed(x.d);if(s.length>x.w)s=s.replace(/^(-?)0\./,'$1.')}
      else{let e=v.v?Math.floor(Math.log10(Math.abs(v.v)))+1:0;s=(v.v/10**e).toFixed(x.d)+'E'+(e<0?'-':'+')+String(Math.abs(e)).padStart(2,'0')}}
    return s.length>x.w?'*'.repeat(x.w):s.padStart(x.w)}
  const getf=n=>fm[n]||bad('NO FORMAT NUMBERED '+n);
  function write(f,g){return()=>{const V=[];g(e=>V.push({v:e.f(),t:e.t}));
    if(f==='*')return emit(' '+V.map(v=>v.t==='R'&&typeof v.v==='number'?' '+(+v.v.toPrecision(8)):' '+v.v).join(' '));
    const F=getf(f);let i=0,q=0,r='';for(;;){if(i===F.flat.length){if(q<V.length&&F.has){emit(r);r='';i=F.re;continue}break}
      const x=F.flat[i];if(x.k==='t')r+=x.v;else if(x.k==='/'){emit(r);r=''}else{if(q>=V.length)break;r+=ed(x,V[q++])}i++}emit(r)}}
  function read(f,g){return()=>{let r,k=0,i=0;const nx=()=>{if(!data.length)bad('END OF FILE. THE PROGRAM WANTED A DATA CARD');r=data.shift().padEnd(80);k=0};nx();
    let free=f==='*'?r.trim().split(/[ ,]+/):null;
    g(e=>{if(!e.set)bad('CANNOT READ INTO THAT');if(free){while(!free.length){nx();free=r.trim().split(/[ ,]+/)}e.set(+free.shift());return}
      const F=getf(f);if(!F.has)bad('FORMAT HAS NO FIELDS TO READ');for(;;){if(i===F.flat.length){nx();i=F.re}const x=F.flat[i++];if(x.k==='t'){k+=x.v.length;continue}if(x.k==='/'){nx();continue}
        const c=r.slice(k,k+x.w);k+=x.w;if(x.k==='A'){e.set(c);return}const b=c.trim().replace(/ /g,'0')||'0';if(isNaN(+b))bad('BAD DATA ON CARD: '+c);
        let v=+b;if(x.k!=='I'&&!b.includes('.'))v/=10**x.d;e.set(e.t==='I'?Math.trunc(v):v);return}})}}
  const need=n=>{used.push([cur,n]);return n};let cur=0;
  function stmt(s){let m;
    if(m=/^DO(\d+)([A-Z][A-Z0-9]*)=([^,]+),([^,]+)(?:,([^,]+))?$/.exec(s)){const v=expr(m[2]),a=expr(m[3]),b=expr(m[4]),c=m[5]?expr(m[5]):null,e=need(m[1]);
      return()=>{v.set(a.f());return{do:{v,b:b.f(),c:c?c.f():1,e}}}}
    if(/^IF\(/.test(s)){const k=close(s,2),c=expr(s.slice(3,k)),r=s.slice(k+1);
      if(m=/^(\d+),(\d+),(\d+)$/.exec(r)){m.slice(1).forEach(need);return()=>{const v=c.f();return{go:v<0?m[1]:v===0?m[2]:m[3]}}}
      if(c.t!=='L')bad('IF NEEDS A COMPARISON SUCH AS .EQ.');if(/^(DO\d|IF\()/.test(r)||!r)bad('NOTHING USABLE AFTER THE IF');const x=stmt(r);return()=>c.f()?x():undefined}
    if(m=/^GOTO(\d+)$/.exec(s)){need(m[1]);return()=>({go:m[1]})}
    if(m=/^GOTO\(([\d,]+)\),?(.+)$/.exec(s)){const l=m[1].split(',');l.forEach(need);const e=expr(m[2]);return()=>{const g=l[e.f()-1];return g?{go:g}:undefined}}
    if(s==='CONTINUE')return()=>{};if(/^STOP\d*$/.test(s))return()=>({stop:1});
    if(m=/^PRINT(\d+|\*)(?:,(.*))?$/.exec(s))return write(m[1],list(m[2]));
    if(m=/^WRITE\(\d+,(\d+|\*)\)(.*)$/.exec(s))return write(m[1],list(m[2]));
    if(m=/^READ(\d+|\*),(.*)$/.exec(s)||/^READ\(\d+,(\d+|\*)\)(.*)$/.exec(s))return read(m[1],list(m[2]));
    if(m=/^([A-Z][A-Z0-9]*(?:\(.*?\))?)=(.*)$/.exec(s))return setv(expr(m[1]),expr(m[2]));
    if(/^(SUBROUTINE|FUNCTION|CALL|COMMON|DATA|RETURN)/.test(s))bad('THIS SIMULATOR DOES NOT DO '+/^[A-Z]{4}/.exec(s)[0]+'... STATEMENTS');
    bad('UNRECOGNIZED STATEMENT')}
  for(const q of S){cur=q.i;try{
    if(ended)bad('CARD AFTER THE END CARD');
    const s=squeeze(q.t);let m;if(q.l){const n=String(+q.l);if(n in lab||fm[n])bad('STATEMENT NUMBER '+n+' USED TWICE');q.l=n}
    if(s==='END'){ended=true;continue}
    if(/^FORMAT\(/.test(s)){if(!q.l)bad('FORMAT NEEDS A STATEMENT NUMBER');fm[q.l]=pfmt(s.slice(6));continue}
    if(/^PROGRAM[A-Z][A-Z0-9]*(\(.*\))?$/.test(s))continue;
    if((m=/^(DIMENSION|INTEGER|REAL)([A-Z].*)$/.exec(s))&&!s.includes('=')){for(const d of split(m[2])){const g=/^([A-Z][A-Z0-9]*)(?:\(([\d,]+)\))?$/.exec(d)||bad('CANNOT READ '+d);if(m[1]!=='DIMENSION')typ[g[1]]=m[1][0];if(g[2]){dim[g[1]]=g[2].split(',').map(Number);A[g[1]]=[]}}continue}
    if(q.l)lab[q.l]=st.length;st.push({x:stmt(s),i:q.i})}catch(e){if(q.l&&!(q.l in lab))lab[q.l]=st.length;errs.push([q.i,e.message])}}
  if(!ended)errs.push([cards.length-1,'NO END CARD']);
  used.forEach(([i,n])=>{if(!(String(+n) in lab))errs.push([i,'NO STATEMENT NUMBERED '+n])});
  errs.sort((a,b)=>a[0]-b[0]);if(errs.length)return{errs,out,steps:0};
  let pc=0,steps=0,D=[],abort=null;
  try{while(pc<st.length){if(++steps>400000)bad('TIME LIMIT EXCEEDED. PROBABLY AN ENDLESS LOOP');const r=st[pc].x();
    if(r&&r.stop)break;
    if(r&&r.go){pc=lab[+r.go];D=D.filter(d=>pc>=d.s&&pc<=lab[+d.e]);continue}
    if(r&&r.do){D.push({...r.do,s:pc+1});pc++;continue}
    let back=false;while(D.length&&lab[+D[D.length-1].e]===pc){const d=D[D.length-1],v=d.v.f()+d.c;d.v.set(v);if(v<=d.b){pc=d.s;back=true;break}D.pop()}
    if(!back)pc++}}catch(e){abort=[st[pc].i,e.message]}
  return{errs,out,steps,abort}}
const CC=n=>[n+',T10.','ACCOUNT,CS110,STUDENT.','FTN.','LGO.','7/8/9'];
const P=[
{n:'Keypunching',d:'Copy the last three lines off the coding form. It works out the long side of a 3-4-5 triangle. Mostly it is typing practice.',ctl:'HELLO',src:`      PROGRAM HELLO(INPUT,OUTPUT)
C     THE FIRST DECK
      A=3.0
      B=4.0
      C=SQRT(A**2+B**2)
      PRINT 100,A,B,C
  100 FORMAT(1X,3F8.2)
      END`,start:5,data:[],ok:o=>/\b5\.00/.test(o)},
{n:'Primes to 20',d:'A prime has no divisors but 1 and itself. Print every prime up to 20. The coding form below uses three nested loops, the way a beginner would.',ctl:'PRIMES',src:`      PROGRAM PRIMES(OUTPUT)
C     FIND THE PRIMES UP TO 20
      DO 30 N=2,20
      DO 20 I=2,N
      DO 10 J=2,N
      IF(I*J.EQ.N) GO TO 30
   10 CONTINUE
   20 CONTINUE
      PRINT 100,N
  100 FORMAT(1X,I3,9H IS PRIME)
   30 CONTINUE
      STOP
      END`,start:3,data:[],ok:o=>{const s=new Set((o.match(/\d+/g)||[]).map(Number).filter(x=>x>1&&x<=20));return[...s].sort((a,b)=>a-b).join()==='2,3,5,7,11,13,17,19'}},
{n:'Formatted table',d:'Read a beam span (feet) and load (pounds per foot) from a data card. Print a tidy table of bending moment at 11 points. For the card supplied, the middle should come out at 7500.0.',ctl:'BEAM',src:`      PROGRAM BEAM(INPUT,OUTPUT)
C     BENDING MOMENT ALONG A SIMPLE BEAM
      READ 100,SPAN,W
  100 FORMAT(2F10.2)
      PRINT 200
  200 FORMAT(1H1,5X,20HBENDING MOMENT TABLE)
      PRINT 210,SPAN,W
  210 FORMAT(1H0,5X,5HSPAN=,F7.2,3H FT,4X,5HLOAD=,F7.1,6H LB/FT)
      PRINT 220
  220 FORMAT(1H0,7X,4HX FT,5X,12HMOMENT FT-LB)
      DO 10 I=1,11
      X=FLOAT(I-1)*SPAN/10.0
      BM=W*X*(SPAN-X)/2.0
      PRINT 230,X,BM
  230 FORMAT(1X,F11.2,F17.1)
   10 CONTINUE
      END`,start:4,data:['     20.00    150.00'],ok:o=>/7500\.0/.test(o)&&/4800\.0/.test(o)},
{n:'Random walk',d:'A marker starts in the middle of a 30 by 40 room and steps at random until it leaves by the door (success) or hits a wall (failure). The door is a gap in the top wall, and the data card says which columns.',ctl:'WALK',src:`      PROGRAM WALK(INPUT,OUTPUT)
C     RANDOM WALK IN A 30 BY 40 ROOM
      INTEGER ROOM(30,40),DOOR1,DOOR2
      READ 100,DOOR1,DOOR2
  100 FORMAT(2I5)
      DO 10 I=1,30
      DO 10 J=1,40
      ROOM(I,J)=1H.
   10 CONTINUE
      IR=15
      IC=20
      N=0
C     TAKE ONE STEP
   20 ROOM(IR,IC)=1H*
      N=N+1
      R=RANF(0)
      IF(R.LT.0.25) IR=IR-1
      IF(R.GE.0.25.AND.R.LT.0.50) IR=IR+1
      IF(R.GE.0.50.AND.R.LT.0.75) IC=IC-1
      IF(R.GE.0.75) IC=IC+1
      IF(IR.GE.1.AND.IR.LE.30.AND.IC.GE.1.AND.IC.LE.40) GO TO 20
C     OUTSIDE.  DOOR OR WALL
      IF(IR.EQ.0.AND.IC.GE.DOOR1.AND.IC.LE.DOOR2) GO TO 30
      PRINT 200,N
  200 FORMAT(1X,20HHIT THE WALL AT STEP,I6)
      GO TO 40
   30 PRINT 210,N
  210 FORMAT(1X,20HOUT THE DOOR AT STEP,I6)
   40 DO 50 I=1,30
      PRINT 220,(ROOM(I,J),J=1,40)
  220 FORMAT(1X,40A1)
   50 CONTINUE
      END`,start:5,data:['   10   30'],ok:o=>/DOOR|WALL/.test(o)}];
