import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I='/input',O='/output';
const V='#VALUE!',D='#DIV/0!',N='#NUM!',A='#N/A',R='#REF!',M='#NAME?',C='#CIRC!';
const H=(v,k)=>v&&typeof v=='object'&&k in v,isE=v=>H(v,'e'),isR=v=>H(v,'g');
const NR=/^[+-]?(\d+(\.\d+)?|\.\d+)([eE][+-]?\d+)?%?$/;
const toN=v=>{if(typeof v=='number')return v;if(typeof v=='boolean')return v?1:0;if(v===null)return 0;if(typeof v=='string'){const s=v.trim();if(!NR.test(s))throw V;return s.endsWith('%')?+s.slice(0,-1)/100:+s}throw V};
const toT=v=>{if(typeof v=='string')return v;if(v===null)return'';if(typeof v=='boolean')return v?'TRUE':'FALSE';if(typeof v=='number')return''+(+v.toPrecision(15));throw V};
const toB=v=>{if(typeof v=='boolean')return v;if(typeof v=='number')return v!==0;if(v===null)return false;if(typeof v=='string'){const s=v.toLowerCase();if(s=='true'||s=='false')return s=='true'}throw V};
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const rf=s=>{const[p,q=p]=s.replaceAll('$','').split(':').map(at);return[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])]};
const PR={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
function parse(src){
const TR=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)|([A-Za-z_]\w*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const tk=[];let m,i=0;
while(m=TR.exec(src)){const g=m.slice(1).findIndex(x=>x!==undefined);tk.push([g,m[g+1]])}
const rs=[];
const is=o=>tk[i]&&tk[i][0]==4&&tk[i][1]==o,eat=o=>{if(is(o)){i++;return 1}return 0};
function prim(){
const t=tk[i++];
if(!t)return['e',V];
if(t[0]<2)return['v',t[0]?t[1].slice(1,-1).replaceAll('""','"'):+t[1]];
if(t[0]==2){const n=['r',...rf(t[1])];rs.push(n);return n}
if(t[0]==3){
const w=t[1].toUpperCase();
if(is('(')){i++;const a=[];while(!is(')')){a.push(ex(0));if(!eat(','))break}eat(')');return['c',w,a]}
return w=='TRUE'?['v',true]:w=='FALSE'?['v',false]:['e',M];
}
if(t[1]=='('){const x=ex(0);eat(')');return x}
return['e',V];
}
function ex(p){
let a;const t=tk[i];
if(t&&t[0]==4&&(t[1]=='-'||t[1]=='+')){i++;a=['u',t[1],ex(6)]}
else{a=prim();while(is('%')){i++;a=['p',a]}}
while(tk[i]&&tk[i][0]==4){const o=tk[i][1],q=PR[o];if(q===undefined||q<=p)break;i++;a=['b',o,a,ex(q)]}
return a;
}
const a=ex(0);a.f=rs;return a;
}
const ord=(a,b)=>{if(typeof a=='string'){const x=a.toLowerCase(),y=b.toLowerCase();return x<y?-1:x>y?1:0}return a<b?-1:a>b?1:0};
const cmpV=(op,a,b)=>{
if(isR(a)||isR(b))throw V;
if(a===null&&b===null)return op=='='||op=='<='||op=='>=';
const z=v=>typeof v=='number'?0:typeof v=='string'?'':false,rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
if(a===null)a=z(b);if(b===null)b=z(a);
const ra=rk(a),rb=rk(b),c=ra!=rb?ra<rb?-1:1:ord(a,b);
return op=='='?c==0:op=='<>'?c!=0:op=='<'?c<0:op=='>'?c>0:op=='<='?c<=0:c>=0;
};
function sheet(text){
const cells=new Map(),fk=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),[c,r]=at(ref),x={r:ref};
if(s[0]=='='){x.a=parse(s.slice(1));fk.push(r*32+c)}
else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x);
}
const fs=new Set(fk),mk=[];
const cyc=k=>{
const seen=[];seen[k]=1;const q=[k];
while(q.length){
const j=q.pop();
for(const[,c1,r1,c2,r2]of cells.get(j).a.f)for(let r=r1;r<=r2;r++)for(let c=c1;c<=c2;c++){
const t=r*32+c;
if(t==k)return 1;
if(fs.has(t)&&!seen[t]){seen[t]=1;q.push(t)}
}
}
return 0;
};
fk.forEach(k=>{if(cyc(k))mk[k]=1});
const get=k=>{
const x=cells.get(k);
if(!x)return null;
if('v'in x)return x.v;
if(mk[k])throw C;
if(!x.d){try{x.x=ev(x.a)}catch(c){x.x={e:c}}x.d=1}
if(isE(x.x))throw x.x.e;
if(isR(x.x))throw V;
return x.x;
};
const rng=n=>n[0]=='r'?[n[1],n[2],n[3],n[4]]:null;
const gather=(a,w)=>{
const ns=[];let t='';
for(const x of a){
const q=rng(x);
if(q)for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++){
let v;
try{v=get(r*32+c)}catch(e){if(w==2)continue;throw e}
if(w==0){if(typeof v=='number')ns.push(v)}
else if(w==2){if(typeof v=='number')ns.push(1)}
else t+=toT(v);
}else{
let v;
try{v=ev(x)}catch(e){if(w==2)continue;throw e}
if(w==1){t+=toT(v);continue}
let n;
try{n=toN(v)}catch(e){if(w==2)continue;throw e}
if(w==0)ns.push(n);else if(v!==null)ns.push(1);
}
}
return{ns,t};
};
const sumOf=ns=>{let s=0;for(const n of ns){s+=n;if(!isFinite(s))throw N}return s};
const look=(v,q,ty)=>{
let f=-1,k=-1;
for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++){
k++;
let x;
try{x=get(r*32+c)}catch(e){x={e:e}}
if(x===null||isE(x)||typeof x!=typeof v)continue;
if(ty==0){if(ord(x,v)==0)return k}
else{const d=ord(x,v)*ty;if(d<=0)f=k;else return f}
}
return f;
};
const intArg=a=>Math.trunc(toN(ev(a)));
const agg=(o,a)=>{
if(!a.length)throw V;
const n=gather(a,0).ns;
if(o==1){if(!n.length)throw D;return sumOf(n)/n.length}
if(o==2)return n.length?Math.min(...n):0;
if(o==3)return n.length?Math.max(...n):0;
return sumOf(n);
};
const ck=(a,l,h)=>{if(a.length<l||a.length>h)throw V};
const side=(a,l)=>{
ck(a,1,2);
const s=toT(ev(a[0])),n=a[1]?intArg(a[1]):1;
if(n<0)throw V;
return l?s.slice(0,n):n?s.slice(-n):'';
};
const part=(a,k)=>{
ck(a,1,1);
const s=Math.floor(toN(ev(a[0])));
if(s<61||s>2958465)throw N;
const d=new Date((s-25569)*864e5);
return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];
};
const luk=a=>{const v=ev(a[0]);if(isR(v))throw V;if(v===null)throw A;return v};
const F={
SUM:a=>agg(0,a),AVERAGE:a=>agg(1,a),MIN:a=>agg(2,a),MAX:a=>agg(3,a),
COUNT:a=>{if(!a.length)throw V;return gather(a,2).ns.length},
IF:a=>{ck(a,2,3);return toB(ev(a[0]))?ev(a[1]):a[2]?ev(a[2]):false},
VLOOKUP:a=>{
ck(a,3,4);
const v=luk(a),q=rng(a[1]);
if(!q)throw V;
const c=intArg(a[2]),ap=a[3]?toB(ev(a[3])):true;
if(c<1)throw V;
if(c>q[2]-q[0]+1)throw R;
const k=look(v,[q[0],q[1],q[0],q[3]],ap?1:0);
if(k<0)throw A;
return get((q[1]+k)*32+q[0]+c-1);
},
INDEX:a=>{
ck(a,2,3);
const q=rng(a[0]);
if(!q)throw V;
const h=q[3]-q[1]+1,w=q[2]-q[0]+1;
let r,c;
const t=intArg(a[1]);
if(a.length==3){r=t;c=intArg(a[2])}
else if(h==1&&w>1){r=1;c=t}
else{r=t;c=1}
if(r<1||c<1)throw V;
if(r>h||c>w)throw R;
return get((q[1]+r-1)*32+q[0]+c-1);
},
MATCH:a=>{
ck(a,2,3);
const v=luk(a),q=rng(a[1]);
if(!q)throw V;
const ty=a[2]?Math.sign(intArg(a[2])):1;
if(q[3]-q[1]>0&&q[2]-q[0]>0)throw A;
const k=look(v,q,ty);
if(k<0)throw A;
return k+1;
},
CONCAT:a=>{if(!a.length)throw V;return gather(a,1).t},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{ck(a,1,1);return toT(ev(a[0])).length},
DATE:a=>{
ck(a,3,3);
const y=intArg(a[0]),m=intArg(a[1]),d=intArg(a[2]);
if(y<1900||y>9999)throw N;
const s=Math.floor(Date.UTC(y,m-1,d)/864e5)+25569;
if(!isFinite(s)||s<61||s>2958465)throw N;
return s;
},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2),
};
const chk=r=>{if(!isFinite(r))throw N;return r==0?0:r};
function ev(n){
const k=n[0];
if(k=='v')return n[1];
if(k=='e')throw n[1];
if(k=='r'){
if(n[1]==n[3]&&n[2]==n[4])return get(n[2]*32+n[1]);
return{g:[n[1],n[2],n[3],n[4]]};
}
if(k=='u'||k=='p'){
const v=ev(n[k=='u'?2:1]);
if(k=='p')return toN(v)/100;
if(n[1]=='+'){if(isR(v))throw V;return v}
const x=toN(v);
return x==0?0:-x;
}
if(k=='c'){
const f=F[n[1]];
if(!f)throw M;
return f(n[2]);
}
const a=ev(n[2]);
if(isR(a))throw V;
const b=ev(n[3]);
if(isR(b))throw V;
const op=n[1];
if(op=='&')return toT(a)+toT(b);
if(op=='='||op=='<>'||op=='<'||op=='>'||op=='<='||op=='>=')return cmpV(op,a,b);
const x=toN(a),y=toN(b);
if(op=='/'){if(y==0)throw D;return chk(x/y)}
if(op=='^'){
if(x==0){if(y==0)throw N;if(y<0)throw D}
const r=Math.pow(x,y);
if(Number.isNaN(r))throw N;
return chk(r);
}
return chk(op=='+'?x+y:op=='-'?x-y:x*y);
}
const fmt=v=>v===null?'0':isE(v)?v.e:typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?(v?'TRUE':'FALSE'):String(v==0?0:v);
return fk.map(k=>{let v;try{v=get(k)}catch(e){v={e:e}}return cells.get(k).r+'\t'+fmt(v)+'\n'}).join('');
}
for(const id of readdirSync(I).sort()){const o=O+'/'+id;mkdirSync(o,{recursive:true});writeFileSync(o+'/values.txt',sheet(readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
