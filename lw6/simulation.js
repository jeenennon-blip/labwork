const Sim=(()=>{
const par=(...r)=>r.some(x=>x===0)?0:1/r.reduce((s,x)=>s+1/x,0);
const bias=(p,R1,R2,RE)=>{const Vth=p.Vcc*R2/(R1+R2),Rth=par(R1,R2),Ib=Math.max(0,(Vth-p.Vbe)/(Rth+(p.beta+1)*RE));return{Ib,Ie:(p.beta+1)*Ib,Ic:p.beta*Ib,VB:Vth-Ib*Rth,VE:(p.beta+1)*Ib*RE}};
const re=Ie=>Ie>0?0.02585/Ie:1e9;
function follower(p,Rs,RL){const q=bias(p,p.R1,p.R2,p.RE),r=re(q.Ie),rac=par(p.RE,RL),Vce=p.Vcc-q.VE;
 return{...q,Vce,re:r,Zin:par(p.R1,p.R2,(p.beta+1)*(r+rac)),Zout:par(p.RE,r+par(p.R1,p.R2,Rs)/(p.beta+1)),Av:rac/(r+rac),lo:-q.Ie*rac,hi:Math.max(0,Vce-0.2),ok:q.Ie>0&&Vce>0.2}}
function cascade(p,RL,withEF){const q=bias(p,p.Ra1,p.Rb1,p.Re1),g=(p.beta+1)*p.Re2;
 const VC=withEF?(p.Vcc-p.Rc*q.Ic+p.Rc*p.Vbe/g)/(1+p.Rc/g):p.Vcc-p.Rc*q.Ic;
 const Ie2=withEF?Math.max(0,(VC-p.Vbe)/p.Re2):0,r1=re(q.Ie),r2=re(Ie2),rac=par(p.Re2,RL);
 const Z2=withEF?(p.beta+1)*(r2+rac):RL,Rc=par(p.Rc,Z2),Av1=-Rc/r1,Av2=withEF?rac/(r2+rac):1;
 const Zin=par(p.Ra1,p.Rb1,(p.beta+1)*r1),Zp=par(p.Rp,Zin),Vce=VC-q.VE;
 return{...q,VC,Vce,Ie2,re:r1,re2:r2,Zin,att:Zp/(p.Rser+Zp),Av1,Av2,Av:Av1*Av2,Zout:withEF?par(p.Re2,r2+p.Rc/(p.beta+1)):p.Rc,
 lo1:-Math.max(0,Vce-0.2),hi1:q.Ic*Rc,lo2:withEF?-Ie2*rac:-1e9,ok:q.Ie>0&&Vce>0.2}}
const clip=(v,a,b)=>Math.min(b,Math.max(a,v));
/* returns two channels: {name, f(sine)} where sine is in -1..1 */
function experiment(id,p){const A=p.Vp;
 if(id==='4.4'){const a=cascade(p,p.RL,false),b=cascade(p,p.RL,true),vin=A*b.att;
  const out=(m,s)=>clip(clip(m.Av1*A*m.att*s,m.lo1,m.hi1)*m.Av2,m.lo2,1e9);
  return{m:b,a,vin,ch:[['CE only',s=>out(a,s)],['CE + follower',s=>out(b,s)]]}}
 const Rs=id==='4.2'?p.Rv:id==='fig'?p.RG:0,m=follower(p,Rs,p.RL),k=m.Zin/(m.Zin+Rs),vin=A*k;
 const out=(x,s)=>clip(x.Av*vin*s,x.lo,x.hi);
 if(id==='4.2')return{m,vin,ch:[['Generator',s=>A*s],['Amplifier input',s=>vin*s]]};
 if(id==='4.3'){const o=follower(p,0,Infinity);return{m,o,vin,ch:[['Open circuit',s=>out(o,s)],['Loaded',s=>out(m,s)]]}}
 return{m,vin,ch:[['Input',s=>vin*s],['Output',s=>out(m,s)]]}}
const stats=f=>{const v=Array.from({length:720},(_,i)=>f(Math.sin(i*Math.PI/360))),mean=v.reduce((a,b)=>a+b)/720;return{pp:Math.max(...v)-Math.min(...v),rms:Math.sqrt(v.reduce((a,b)=>a+(b-mean)**2,0)/720)}};
return{par,follower,cascade,experiment,stats}})();
if(typeof module!=='undefined')module.exports=Sim;
