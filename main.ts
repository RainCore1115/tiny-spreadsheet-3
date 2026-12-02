import fs from 'node:fs';
const E=c=>({e:c}),X=v=>v&&v.e,V={e:'#VALUE!'},H={e:'#N/A'},Z={e:'#DIV/0!'},U={e:'#NUM!'},O={e:'#REF!'},Q={e:'#CIRC!'},F=x=>{if(isFinite(x))return x;throw U},XE=v=>{if(X(v))throw v;if(Array.isArray(v))throw V};
const N=v=>{
if(v==null)return 0;if(typeof v=='number')return v;if(typeof v=='boolean')return v?1:0;
XE(v);let t=v.trim();
if(!/^[+-]?(\d+(\.\d+)?|\.\d+)([eE][+-]?\d+)?%?$/.test(t))throw V;
return t.endsWith('%')?+t.slice(0,-1)/100:+t;
};
const T=v=>{
if(v==null)return '';if(typeof v=='string')return v;if(typeof v=='boolean')return v?'TRUE':'FALSE';
XE(v);return ''+ +v.toPrecision(15);
};
const B=v=>{
if(v==null)return false;if(typeof v=='boolean')return v;if(typeof v=='number')return v!==0;
XE(v);let t=v.toLowerCase();
if(t!='true'&&t!='false')throw V;return t=='true';
};
const I=v=>Math.trunc(N(v));
const Y=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const C=(a,b)=>{if(typeof a=='string'){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0};
function M(o,a,b){
if(Array.isArray(a)||Array.isArray(b))throw V;
if(a==null)a=[0,'',false][Y(b)];if(b==null)b=[0,'',false][Y(a)];
let t=Y(a),u=Y(b),r=t!=u?t-u:C(a,b);return o=='='?r==0:o=='<>'?r!=0:o=='<'?r<0:o=='>'?r>0:o=='<='?r<=0:r>=0;
}
let S='',P=0;
const sk=()=>{while(S[P]==' ')P++};
const lt=c=>c>='A'&&c<='Z'||c>='a'&&c<='z';
function R(){
sk();let m=/^\$?([A-Za-z])\$?(\d+)/.exec(S.slice(P));
if(!m)return -1;P+=m[0].length;
return (+m[2]-1)*26+m[1].toUpperCase().charCodeAt(0)-65;
}
const G=n=>{
if(n[0]=='r')return [[n[1]],1,1];
let a=n[1],b=n[2],r1=(a/26)|0,c1=a%26,r2=(b/26)|0,c2=b%26;
let l=r1<r2?r1:r2,h=r1<r2?r2:r1,c=c1<c2?c1:c2,e=c1<c2?c2:c1,x=[];
for(let r=l;r<=h;r++)for(let q=c;q<=e;q++)x.push(r*26+q);return [x,h-l+1,e-c+1];
};
function p(){
sk();let c=S[P];
if(c=='('){P++;let a=ex(0);sk();if(S[P]==')')P++;return a}
if(c=='"'){let m=/^"((?:[^"]|"")*)"/.exec(S.slice(P));P+=m[0].length;return ['v',m[1].replace(/""/g,'"')]}
let m=/^\d*\.?\d+/.exec(S.slice(P));if(m){P+=m[0].length;return ['v',+m[0]]}
if(c=='$'||lt(c)){let j=P,a=R();
if(a>=0){sk();if(S[P]==':'){P++;return ['g',a,R()]}return ['r',a]}
P=j;let L='';
while(lt(S[P]))L+=S[P++];
let w=L.toUpperCase();sk();
if(S[P]=='('){P++;let A=[];
for(;;){sk();if(S[P]==')')break;A.push(ex(0));sk();if(S[P]==',')P++}
P++;return ['c',w,A]}
return w=='TRUE'?['v',true]:w=='FALSE'?['v',false]:['e','#NAME?'];
}
return ['e','#VALUE!'];
}
const PR={'<>':1,'<=':1,'>=':1,'=':1,'<':1,'>':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
function ex(q){
let a=un();
for(;;){sk();
if(S[P]=='%'){P++;a=['u','%',a];continue}
let o=Object.keys(PR).find(x=>S.startsWith(x,P));
if(!o||PR[o]<q)return a;
P+=o.length;a=['o',o,a,ex(PR[o]+1)];
}
}
function un(){
sk();let c=S[P];
if(c=='-'||c=='+'){P++;return ['u',c,un()]}
return p();
}
let K=[];
function rf(n,o){
let t=n[0],s=t=='r'?[n[1]]:t=='g'?G(n)[0]:null;
if(s){for(let i of s)if(K[i]&&K[i].f)o.push(i)}
else if(t=='c')for(let a of n[2])rf(a,o);
else if(t=='o'||t=='u')for(let k=2;k<n.length;k++)rf(n[k],o);
}
function cy(i){
let s=new Set([i]),t=[i];
while(t.length){let x=t.pop(),o=[];rf(K[x].f,o);
for(let y of o){if(y==i)return true;if(!s.has(y)){s.add(y);t.push(y)}}
}
return false;
}
function vl(i){
let c=K[i];if(!c)return null;
if(!c.f||c.d)return c.v;if(c.c)return Q;
try{c.v=ev(c.f)}catch(e){c.v=e}c.d=true;return c.v;
}
function ev(n){
let t=n[0];
if(t=='v')return n[1];
if(t=='e')throw E(n[1]);
if(t=='r'){let v=vl(n[1]);if(X(v))throw v;return v}
if(t=='g')return G(n)[0];
if(t=='u'){let v=ev(n[2]);
if(n[1]=='+')return v;let x=N(v);return n[1]=='%'?x/100:x==0?0:-x;
}
if(t=='o'){let o=n[1],a=ev(n[2]),b=ev(n[3]);
if(o=='&')return T(a)+T(b);
if(o[0]=='='||o[0]=='<'||o[0]=='>')return M(o,a,b);
let x=N(a),y=N(b);
if(o=='+'||o=='-'||o=='*'||o=='/'){if(o=='/'&&y==0)throw Z;return F(o=='+'?x+y:o=='-'?x-y:o=='/'?x/y:x*y)}
if(!x){if(y==0)throw U;if(y<0)throw Z;return 0}
return F(Math.pow(x,y));
}
return cl(n[1],n[2]);
}
function lk(v,s,ty,st){
let z=Y(v),b=-1,j=0;
for(let k=0;k<s.length;k+=st||1,j++){let c=vl(s[k]);
if(c==null||X(c)||Y(c)!=z)continue;
let r=C(c,v);
if(!ty){if(!r)return j}
else if(ty*r>0)break;
else b=j;
}
return b;
}
function ea(A,fn,sk){
for(let a of A){let cs=a[0]=='r'?[a[1]]:a[0]=='g'?G(a)[0]:null;
if(cs)for(let i of cs){try{fn(vl(i))}catch(e){if(!sk)throw e}}
else{try{fn(ev(a),1)}catch(e){if(!sk)throw e}}
}
}
const gg=g=>{if(g[0]!='r'&&g[0]!='g')throw V;return G(g)};
const AR=(n,a,b)=>{if(n<a||b<9&&n>b)throw V};
function cl(f,A){
let n=A.length;
if(f=='SUM'||f=='AVERAGE'||f=='MIN'||f=='MAX'){
AR(n,1,9);let s=0,c=0,mn=1/0,mx=-1/0;
ea(A,(v,w)=>{let x=w?N(v):v;
if(typeof x=='number'){s+=x;c++;if(x<mn)mn=x;if(x>mx)mx=x}
else if(X(x))throw x;
});
if(f=='SUM')return F(s);if(f=='AVERAGE'){if(!c)throw Z;return F(s/c)}
return f=='MIN'?(c?mn:0):(c?mx:0);
}
if(f=='COUNT'){
AR(n,1,9);let c=0;
ea(A,(v,w)=>{if(typeof v=='number'||w&&(typeof v=='boolean'||typeof v=='string'&&N(v)!==undefined))c++},1);
return c;
}
if(f=='CONCAT'){
AR(n,1,9);let o='';
ea(A,v=>{o+=T(v)});return o;
}
if(f=='IF'){
AR(n,2,3);return B(ev(A[0]))?ev(A[1]):n==3?ev(A[2]):false;
}
if(f=='VLOOKUP'){
AR(n,3,4);let v=ev(A[0]);if(v==null)throw H;if(Array.isArray(v))throw V;
let h=gg(A[1]);let col=I(ev(A[2]));
let ap=true;if(n==4)ap=B(ev(A[3]));if(col<1)throw V;
let [cs,rw,cw]=h;if(col>cw)throw O;
let p=lk(v,cs,ap?1:0,cw);if(p<0)throw H;return vl(cs[p*cw+col-1]);
}
if(f=='INDEX'){
AR(n,2,3);let h=gg(A[0]);
let [cs,rw,cw]=h,row=1,col=1;
let x=I(ev(A[1]));
if(n==2){if(rw==1&&cw>1)col=x;else row=x}
else{row=x;col=I(ev(A[2]))}
if(row<1||col<1)throw V;if(row>rw||col>cw)throw O;
return vl(cs[(row-1)*cw+col-1]);
}
if(f=='MATCH'){
AR(n,2,3);let v=ev(A[0]);if(v==null)throw H;if(Array.isArray(v))throw V;
let h=gg(A[1]);let ty=1;
if(n==3){let t=I(ev(A[2]));ty=t>0?1:t<0?-1:0}
let [cs,rw,cw]=h;if(rw>1&&cw>1)throw H;
let p=lk(v,cs,ty);if(p<0)throw H;return p+1;
}
if(f=='LEFT'||f=='RIGHT'){
AR(n,1,2);let t=T(ev(A[0]));
let m=1;if(n==2)m=I(ev(A[1]));if(m<0)throw V;
return f=='LEFT'?t.slice(0,m):t.slice(Math.max(0,t.length-m));
}
if(f=='LEN'){
AR(n,1,1);return T(ev(A[0])).length;
}
if(f=='DATE'){
AR(n,3,3);let a=[];
for(let q=0;q<3;q++)a[q]=I(ev(A[q]));
if(a[0]<1900||a[0]>9999)throw U;let s=(Date.UTC(a[0],a[1]-1,a[2])+2209161600000)/864e5;
if(!isFinite(s)||s<61||s>2958465)throw U;return s;
}
if(f=='YEAR'||f=='MONTH'||f=='DAY'){
AR(n,1,1);let s=Math.floor(N(ev(A[0])));
if(s<61||s>2958465)throw U;let d=new Date(s*864e5-2209161600000);
return f=='YEAR'?d.getUTCFullYear():f=='MONTH'?d.getUTCMonth()+1:d.getUTCDate();
}
throw E('#NAME?');
}
const fm=v=>v==null?'0':typeof v=='number'?''+v:typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?(v?'TRUE':'FALSE'):v.e||'#VALUE!';
const{MAKEFUN_INPUT_DIR:IN,MAKEFUN_OUTPUT_DIR:OU}=process.env;
for(let k=1;k<=10;k++){
let id='i'+('00'+k).slice(-3),p=IN+'/'+id+'/workbook.txt';
if(!fs.existsSync(p))continue;
K=[];let od=[];
for(let ln of fs.readFileSync(p,'utf8').split('\n')){if(!ln)continue;
let t=ln.indexOf('\t'),rr=ln.slice(0,t),ct=ln.slice(t+1);
let ix=(+rr.slice(1)-1)*26+rr.charCodeAt(0)-65;
let v=ct[0]=='='?null:ct[0]=="'"?ct.slice(1):ct=='TRUE'?true:ct=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(ct)?+ct:ct;
if(v===null){S=ct.slice(1);P=0;K[ix]={f:ex(0),r:rr};od.push(ix)}else K[ix]={v};
}
for(let i of od)if(cy(i))K[i].c=true;
let ou='';for(let i of od)ou+=K[i].r+'\t'+fm(vl(i))+'\n';
fs.mkdirSync(OU+'/'+id,{recursive:true});fs.writeFileSync(OU+'/'+id+'/values.txt',ou);
}


