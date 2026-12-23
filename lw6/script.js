const D={Vcc:12,beta:200,Vbe:.65,f:1000,Vp:.5,R1:22000,R2:22000,RE:1000,RL:1000,RG:600,Rv:10000,C:10e-6,Ra1:47000,Rb1:10000,Rc:4700,Re1:1000,Re2:4700,Rser:10000,Rp:100};
const $=i=>document.getElementById(i),E=['4.1 Voltage gain','4.2 Input impedance','4.3 Output impedance','4.4 Cascaded amplifier'];
let p={...D},fig=3,exp='4.1',run=true,paused=false,stopped=false,time=0,last=0,R;
const eng=(v,u='')=>{if(!isFinite(v))return'open';if(!v)return'0 '+u;const e=Math.max(-2,Math.min(2,Math.floor(Math.log10(Math.abs(v))/3)));return+(v/1000**e).toPrecision(3)+' '+['µ','m','','k','M'][e+2]+u};
const val=k=>k==='re'?eng(R.m.re,'Ω'):eng(p[k],k==='C'?'F':k==='Vcc'?'V':'Ω');
const log=s=>$('log').insertAdjacentHTML('afterbegin',`<li>${s}</li>`);
function fields(){const k=['Vcc','beta','Vbe','f','Vp','RL',...(exp==='4.4'?['Ra1','Rb1','Rc','Re1','Re2','Rser','Rp']:['R1','R2','RE',...(exp==='4.2'?['Rv']:exp==='fig'?['RG']:[])])];
 const name={Vp:'Source peak (V)',f:'Frequency (Hz)',Vbe:'VBE (V)',beta:'β',Vcc:'Vcc (V)',Ra1:'R1 (Ω)',Rb1:'R2 (Ω)',Re1:'RE (Ω)',Re2:'Emitter RL (Ω)',Rc:'RC (Ω)',Rser:'Ra series (Ω)',Rp:'Rb shunt (Ω)',Rv:'Series variable R (Ω)',RL:'Load RL (Ω)'};
 $('params').innerHTML=k.map(k=>`<label>${name[k]||k+' (Ω)'}<input type="number" step="any" data-k="${k}" value="${p[k]}"></label>`).join('')+[100,1000,10000].map(r=>`<button data-rl="${r}">RL ${eng(r,'Ω')}</button>`).join('')+(exp==='4.2'?'<button id="half">Set Rv = Zin</button>':'');}
function update(){R=Sim.experiment(exp,p);const m=R.m,[a,b]=R.ch.map(c=>Sim.stats(c[1]));
 $('sch').innerHTML=Circuit.draw(fig,val);
 const rows=[['VB',eng(m.VB,'V')],['VE',eng(m.VE,'V')],['IC',eng(m.Ic,'A')],['VCE',eng(m.Vce,'V')],['r′e',eng(m.re,'Ω')],['Zin',eng(m.Zin,'Ω')],['Zout',eng(m.Zout,'Ω')],['State',m.ok?'Active':'Not in active region']];
 $('meas').innerHTML=rows.map(r=>`<tr><th>${r[0]}<td>${r[1]}`).join('');
 $('read').textContent=`f ${eng(p.f,'Hz')} | CH1 ${R.ch[0][0]}: ${eng(a.pp,'Vpp')} | CH2 ${R.ch[1][0]}: ${eng(b.pp,'Vpp')}`;
 let h=['Quantity','Theory (linear)','Simulated (with clipping)'],t=[];
 if(exp==='4.4'){for(const RL of[100,1000,10000]){const x=Sim.experiment('4.4',{...p,RL});x.ch.forEach((c,i)=>{const s=Sim.stats(c[1]),g=i?x.m:x.a;t.push([`${c[0]}, ${eng(RL,'Ω')}`,`gain ${Math.abs(g.Av).toFixed(1)}`,`gain ${(s.pp/(2*p.Vp*g.att)).toFixed(1)}, ${eng(s.pp,'Vpp')}, ${eng(s.rms**2/RL,'W')}`])})}}
 else if(exp==='4.3'){const z=p.RL*(a.pp/b.pp-1);t=[['Open-circuit output',eng(2*R.o.Av*R.vin,'Vpp'),eng(a.pp,'Vpp')],['Loaded output',eng(2*m.Av*R.vin,'Vpp'),eng(b.pp,'Vpp')],['Zout = RL(Voc/VL − 1)',eng(m.Zout,'Ω'),b.pp?eng(z,'Ω')+(m.lo>-m.Av*R.vin?' (invalid: clipped)':''):'no output'],['Load power','',eng(b.rms**2/p.RL,'W')]]}
 else if(exp==='4.2')t=[['vin / vgen',(m.Zin/(m.Zin+p.Rv)).toFixed(3),(b.pp/a.pp).toFixed(3)],['Rv that halves vin',eng(m.Zin,'Ω'),'adjust until ratio is 0.500']];
 else t=[['Voltage gain',m.Av.toFixed(4),a.pp?(b.pp/a.pp).toFixed(4):'no input'],['Output power','',eng(b.rms**2/p.RL,'W')]];
 $('cmp').innerHTML='<tr>'+h.map(x=>'<th>'+x).join('')+t.map(r=>'<tr>'+r.map(x=>'<td>'+x).join('')).join('');
 document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x.dataset.f==fig||x.dataset.e===exp));auto();draw()}
const steps=[.001,.002,.005,.01,.02,.05,.1,.2,.5,1,2,5];
function auto(){[0,1].forEach(i=>{const s=$('v'+(i+1));if(!s.dataset.user){const pp=Sim.stats(R.ch[i][1]).pp;s.value=steps.find(v=>v*3>=pp)||5}})}
function draw(){const g=$('scope').getContext('2d');g.clearRect(0,0,1000,320);g.strokeStyle='#1e3350';g.lineWidth=1;g.beginPath();for(let x=0;x<=1000;x+=100){g.moveTo(x,0);g.lineTo(x,320)}for(let y=0;y<=320;y+=40){g.moveTo(0,y);g.lineTo(1000,y)}g.stroke();if(stopped)return;
 R.ch.forEach((c,i)=>{g.strokeStyle=['#35d6ed','#ffa23a'][i];g.lineWidth=2;g.beginPath();for(let x=0;x<=1000;x++){const s=Math.sin(2*Math.PI*p.f*(time+x/100*$('tdiv').value/1000));g.lineTo(x,160-c[1](s)/$('v'+(i+1)).value*40)}g.stroke();g.fillStyle=g.strokeStyle;g.fillText(`CH${i+1} ${c[0]}`,8,14+14*i)})}
function tick(n){if(run&&!paused){time+=Math.min(n-last,50)/1000/p.f*.3;draw()}last=n;requestAnimationFrame(tick)}
$('figs').innerHTML=[1,2,3,4].map(n=>`<button data-f="${n}">Figure ${n}</button>`).join('');
$('exps').innerHTML=E.map(n=>`<button data-e="${n.slice(0,3)}">${n}</button>`).join('');
$('tdiv').innerHTML=[.01,.02,.05,.1,.2,.5,1,2,5].map(v=>`<option value="${v}">${v} ms</option>`).join('');$('tdiv').value=.2;
for(const i of['v1','v2']){$(i).innerHTML=steps.map(v=>`<option>${v}</option>`).join('');$(i).onchange=e=>{e.target.dataset.user=1;draw()}}
function select(f,e){fig=f;exp=e;fields();update();log(`Figure ${f}, ${e==='fig'?'circuit view with RG':'experiment '+e}`)}
document.addEventListener('click',e=>{const b=e.target.closest('button'),c=e.target.closest('.c');
 if(c){const i=document.querySelector(`input[data-k="${c.dataset.k}"]`);if(i){i.focus();i.select()}else log('That value is derived or ideal (not editable)')}
 if(!b)return;const d=b.dataset;
 if(d.f){const f=+d.f;select(f,f===4?'4.4':f===3?(exp==='4.4'||exp==='fig'?'4.1':exp):'fig')}
 else if(d.e)select(d.e==='4.4'?4:3,d.e);
 else if(d.rl){p.RL=+d.rl;fields();update()}
 else if(b.id==='half'){p.Rv=Math.round(R.m.Zin);fields();update()}
 else if(b.id==='run'){run=true;paused=stopped=false;$('pause').textContent='Pause'}
 else if(b.id==='pause'){paused=!paused;b.textContent=paused?'Resume':'Pause'}
 else if(b.id==='stop'){run=false;stopped=true;time=0;draw()}
 else if(b.id==='step'){paused=true;stopped=false;$('pause').textContent='Resume';time+=1/p.f/20;draw()}
 else if(b.id==='reset'){p={...D};time=0;delete $('v1').dataset.user;delete $('v2').dataset.user;$('tdiv').value=.2;select(fig,exp)}
 else if(b.id==='zin'||b.id==='zout'){const s=$('tdiv');s.selectedIndex=Math.max(0,Math.min(s.length-1,s.selectedIndex+(b.id==='zin'?-1:1)));draw()}});
$('params').addEventListener('change',e=>{const k=e.target.dataset.k,v=+e.target.value;if(e.target.value===''||!(v>0||((k==='Rv'||k==='Vp')&&v===0))){log('Rejected invalid value for '+k);e.target.value=p[k];return}p[k]=v;update()});
select(3,'4.1');requestAnimationFrame(tick);
