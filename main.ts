// tiny-sheet: make.fun spreadsheet subset evaluator (SPEC v1), Node 22, no deps
import*as fs from'node:fs'
const P=process.env,I=P.MAKEFUN_INPUT_DIR??'/input',O=P.MAKEFUN_OUTPUT_DIR??'/output',
[DV,VL,RF,NM,NA,NU,CI]='DIV/0! VALUE! REF! NAME? N/A NUM! CIRC!'.split(' ').map(e=>({e:'#'+e})),
E=v=>v?.e,T=v=>typeof v,y=v=>T(v)=='number'?0:T(v)=='string'?1:2,
N=v=>v===null?0:T(v)=='string'?(m=>m?m[2]?m[1]/100:+m[1]:VL)(/^ *([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(%?) *$/i.exec(v)):T(v)=='boolean'?+v:v,
J=v=>E(v=N(v))?v:Math.trunc(v),
S=v=>v===null?'':v===!0?'TRUE':v===!1?'FALSE':T(v)=='number'?''+ +v.toPrecision(15):v,
B=v=>v===null?!1:T(v)=='string'?(u=>u=='TRUE'||(u=='FALSE'?!1:VL))(v.toUpperCase()):T(v)=='number'?v!=0:v,
C=(a,b)=>{if(a===null)a=b===null?0:[0,'',!1][y(b)];if(b===null)b=[0,'',!1][y(a)];let x=y(a),z=y(b)
if(x-z)return x<z?-1:1;if(x==1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0},
Q=x=>isFinite(x)?x:NU,D=s=>s>=61&&s<=2958465?s:NU,
L=[['=','<>','<','>','<=','>='],['&'],['+','-'],['*','/'],['^']],
R=w=>(m=>m&&[m[1].toUpperCase().charCodeAt()-64,+m[2]])(/^\$?([a-z])\$?(\d+)$/i.exec(w)),
AR={IF:[2,3],VLOOKUP:[3,4],INDEX:[2,3],MATCH:[2,3],LEFT:[1,2],RIGHT:[1,2],LEN:[1,1],DATE:[3,3],YEAR:[1,1],MONTH:[1,1],DAY:[1,1]},
AG='SUM AVERAGE MIN MAX COUNT CONCAT'.split(' ')
// parse -> ['v',x] ['x'] ['r',c,r] ['g',c1,r1,c2,r2] ['u',op,a] ['%',a] [op,a,b] ['f',NAME,args]
const X=s=>{let T=[],r=/\s*(?:(\d+(?:\.\d+)?)|"((?:[^"]|"")*)"|([\w$.]+)|(<>|<=|>=|\S))/y,m,i=0,
p=()=>T[i]?.[0]>3?T[i][1]:0,
b=k=>{if(k>4)return c();let l=b(k+1);while(L[k].includes(p()))l=['o',T[i++][1],l,b(k+1)];return l},
c=()=>{let x=g();while(p()=='%')i++,x=['%',x];return x},
g=()=>{let o=p();return o=='-'||o=='+'?(i++,['u',o,g()]):h()},
h=()=>{let[k,v]=T[i++],r,s,u
if(k<2)return['v',+v];if(k<3)return['v',v.replace(/""/g,'"')];if(k>3)return r=b(0),i++,r
if(p()=='('){i++;r=[];if(p()!=')')do r.push(b(0));while(p()==','&&++i);i++;return['f',v.toUpperCase(),r]}
if(r=R(v)){if(p()!=':')return['r',...r];i++;s=R(T[i++][1])
return['g',Math.min(r[0],s[0]),Math.min(r[1],s[1]),Math.max(r[0],s[0]),Math.max(r[1],s[1])]}
u=v.toUpperCase();return u=='TRUE'?['v',!0]:u=='FALSE'?['v',!1]:['x']}
while(m=r.exec(s))T.push([[1,2,3,4].find(j=>m[j]!=null),m.find((x,j)=>j&&x!=null)])
return b(0)}
const Z=t=>{let K=new Map,F=new Map,o=[],m=new Map,G=new Map,ci=new Set,q
for(let l of t.split('\n')){let j=l.indexOf('\t');if(j<0)continue;let n=l.slice(0,j),[c,r]=R(n),k=c*1e3+r,s=l.slice(j+1)
s[0]=='='?(F.set(k,X(s.slice(1))),o.push([n,k])):K.set(k,s[0]=="'"?s.slice(1):s=='TRUE'||s!='FALSE'&&(/^-?\d+(\.\d+)?$/.test(s)?+s:s))}
// #CIRC!: every formula cell that reaches itself through the cells its formula names
for(let[k,n]of F){let d=new Set,w=n=>n?.map&&(n[0]=='r'?F.has(q=n[1]*1e3+n[2])&&d.add(q):n[0]=='g'?F.forEach((_,q)=>{let c=q/1e3|0,r=q%1e3
c>=n[1]&&c<=n[3]&&r>=n[2]&&r<=n[4]&&d.add(q)}):n.map(w));w(n);G.set(k,d)}
F.forEach((_,k)=>{let s=new Set,w=v=>G.get(v).forEach(u=>s.has(u)||(s.add(u),w(u)));w(k);s.has(k)&&ci.add(k)})
let g=k=>F.has(k)?ci.has(k)?CI:m.has(k)?m.get(k):(x=>(m.set(k,x),x))(e(F.get(k))):K.has(k)?K.get(k):null,
Y=a=>a[0]=='r'||a[0]=='g',W=t=>t[0]=='r'?1:t[3]-t[1]+1,H=t=>t[0]=='r'?1:t[4]-t[2]+1,A=(t,r,c)=>g((t[1]+c)*1e3+t[2]+r),
cs=t=>{let o=[];for(let r=0;r<H(t);r++)for(let c=0;c<W(t);c++)o.push(A(t,r,c));return o},
lk=(v,a,t)=>{let p=-1,j=0,c;for(let x of a){if(x!==null&&!E(x)&&y(x)==y(v)){c=C(x,v);if(!t){if(!c)return j}else if(t>0?c>0:c<0)break;else p=j}j++}return p},
e=n=>{let[t,o,a,b]=n,x,z,c
if(t=='v')return o;if(t=='x')return NM;if(t=='g')return VL;if(t=='r')return g(o*1e3+a);if(t=='f')return f(o,a)
if(t=='u')return x=e(a),o=='+'||E(x=N(x))?x:0-x;if(t=='%')return E(x=N(e(o)))?x:x/100
if(E(x=e(a)))return x
if(o=='&'||L[0].includes(o)){if(E(z=e(b)))return z;if(o=='&')return S(x)+S(z);c=C(x,z)
return o=='='?!c:o=='<>'?!!c:o=='<'?c<0:o=='>'?c>0:o=='<='?c<1:c>-1}
if(E(x=N(x)))return x;if(E(z=N(e(b))))return z
return o=='+'?Q(x+z):o=='-'?Q(x-z):o=='*'?Q(x*z):o=='/'?z?Q(x/z):DV:x||z>0?Q(Math.pow(x,z)):z?DV:NU},
f=(n,a)=>{let l=a.length,r=AR[n],x,s,v,t,k,c,h=0
if(!r&&!AG.includes(n))return NM;if(r?l<r[0]||l>r[1]:!l)return VL
if(n=='COUNT'){for(t of a)for(v of Y(t)?cs(t):[e(t)])(T(v)=='number'||!Y(t)&&(v===!0||v===!1||T(v)=='string'&&!E(N(v))))&&h++;return h}
if(n=='CONCAT'){s='';for(t of a)for(v of Y(t)?cs(t):[e(t)]){if(E(x=S(v)))return x;s+=x}return s}
if(!r){s=[];for(t of a)if(Y(t)){for(v of cs(t)){if(E(v))return v;T(v)=='number'&&s.push(v)}}else{if(E(v=N(e(t))))return v;s.push(v)}
if(n=='MIN'||n=='MAX')return s.length?Math[n.toLowerCase()](...s):0
x=0;for(v of s)x+=v;return isFinite(x)?n=='SUM'?x:s.length?x/s.length:DV:NU}
if(n=='IF')return E(x=B(e(a[0])))?x:x?e(a[1]):l>2?e(a[2]):!1
if(n=='LEN')return E(x=S(e(a[0])))?x:x.length
if(n=='LEFT'||n=='RIGHT'){if(E(s=S(e(a[0]))))return s;if(E(k=l>1?J(e(a[1])):1))return k;return k<0?VL:n=='LEFT'?s.slice(0,k):k?s.slice(-k):''}
if(n=='DATE'){s=[];for(t of a){if(E(v=J(e(t))))return v;s.push(v)}if(s[0]<1900||s[0]>9999)return NU
v=new Date(0);v.setUTCFullYear(s[0],s[1]-1,s[2]);return D(Math.round(v/864e5)+25569)}
if('YEARMONTHDAY'.includes(n)){if(E(v=N(e(a[0])))||E(v=D(Math.floor(v))))return v;v=new Date((v-25569)*864e5)
return n=='YEAR'?v.getUTCFullYear():n=='DAY'?v.getUTCDate():v.getUTCMonth()+1}
if(n!='INDEX'){if(E(v=e(a[0])))return v;if(v===null)return NA;t=a[1]}else t=a[0];if(!Y(t))return VL
if(n=='INDEX'){if(E(r=J(e(a[1]))))return r;c=1;if(l>2){if(E(c=J(e(a[2]))))return c}else if(H(t)==1&&W(t)>1)c=r,r=1
return r<1||c<1?VL:r>H(t)||c>W(t)?RF:A(t,r-1,c-1)}
if(n=='MATCH'){k=1;if(l>2){if(E(k=J(e(a[2]))))return k;k=Math.sign(k)}return H(t)>1&&W(t)>1?NA:(k=lk(v,cs(t),k))<0?NA:k+1}
if(E(c=J(e(a[2]))))return c;if(E(k=l>3?B(e(a[3])):!0))return k;if(c<1)return VL;if(c>W(t))return RF
s=[];for(x=0;x<H(t);x++)s.push(A(t,x,0));return(k=lk(v,s,k?1:0))<0?NA:A(t,k,c-1)}
return o.map(([n,k])=>(v=>n+'\t'+(v===null?0:T(v)=='number'?v||0:T(v)=='string'?JSON.stringify(v):v===!0?'TRUE':v===!1?'FALSE':v.e)+'\n')(g(k))).join('')}
for(let d of fs.readdirSync(I).sort())fs.mkdirSync(O+'/'+d,{recursive:!0}),fs.writeFileSync(`${O}/${d}/values.txt`,Z(fs.readFileSync(`${I}/${d}/workbook.txt`,'utf8')))
