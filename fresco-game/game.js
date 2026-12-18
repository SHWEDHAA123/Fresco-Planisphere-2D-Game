const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const W=800,H=600,CX=400,CY=310,R=170,TAU=Math.PI*2;
const SH={
 'Orion':{p:[[-.5,-.8],[.5,-.8],[-.15,0],[0,0],[.15,0],[-.5,.8],[.5,.8]],l:[[0,2],[1,4],[2,3],[3,4],[2,5],[4,6]],f:'Orion: the three belt stars point toward Sirius.'},
 'Big Dipper':{p:[[-1,.2],[-.6,.1],[-.2,.2],[.2,0],[.3,-.5],[.9,-.5],[.9,.1]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]],f:'Big Dipper: the bowl’s outer stars point to Polaris.'},
 'Cassiopeia':{p:[[-1,-.3],[-.5,.4],[0,-.2],[.5,.4],[1,-.3]],l:[[0,1],[1,2],[2,3],[3,4]],f:'Cassiopeia: a W that circles Polaris opposite the Dipper.'},
 'Crux':{p:[[0,-1],[0,1],[-.7,.1],[.7,-.1]],l:[[0,1],[2,3]],f:'Crux: the Southern Cross guides sailors toward the south pole.'},
 'Lyra':{p:[[0,-.9],[-.4,.1],[.4,.1],[-.4,.9],[.4,.9]],l:[[0,1],[0,2],[1,2],[1,3],[3,4],[2,4]],f:'Lyra: home of Vega, one of the brightest stars in the sky.'},
 'Cygnus':{p:[[0,-1],[0,0],[0,1],[-.9,-.2],[.9,-.2]],l:[[0,2],[3,4]],f:'Cygnus: the Northern Cross flies along the Milky Way.'},
 'Scorpius':{p:[[-.9,-.6],[-.6,-.3],[-.3,-.1],[0,0],[.3,.2],[.5,.6],[.9,.7],[.9,.3]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7]],f:'Scorpius: the red star Antares marks the scorpion’s heart.'},
 'Gemini':{p:[[-.5,-1],[.5,-1],[-.5,0],[.5,0],[-.5,1],[.5,1]],l:[[0,2],[2,4],[1,3],[3,5],[0,1]],f:'Gemini: Castor and Pollux are the twin stars.'}
};
const LV=[
 {names:['Orion','Big Dipper','Cassiopeia','Crux'],targets:['Orion','Big Dipper','Cassiopeia'],time:100,sent:[{x:200,v:55}],jump:0,title:'Guided starter'},
 {names:['Orion','Big Dipper','Cassiopeia','Crux','Lyra','Cygnus'],targets:['Lyra','Crux','Orion','Cygnus'],time:85,sent:[{x:150,v:80},{x:650,v:-65}],jump:13,title:'Advanced multi-node'},
 {names:['Orion','Big Dipper','Cassiopeia','Crux','Lyra','Scorpius'],targets:['Scorpius','Cassiopeia','Lyra','Big Dipper','Crux'],time:95,sent:[{x:150,v:85},{x:650,v:-70}],jump:12,title:'Crowded dome'},
 {names:['Orion','Big Dipper','Cassiopeia','Crux','Lyra','Scorpius','Gemini'],targets:['Gemini','Orion','Scorpius','Cassiopeia','Lyra'],time:100,sent:[{x:140,v:95},{x:660,v:-80}],jump:10,title:'Restless sentries'},
 {names:['Orion','Big Dipper','Cassiopeia','Crux','Lyra','Cygnus','Scorpius','Gemini'],targets:['Gemini','Cygnus','Scorpius','Orion','Lyra','Crux'],time:115,sent:[{x:130,v:90},{x:400,v:-75},{x:670,v:65}],jump:9,title:'The final sky'}
];
let s,keys={l:0,r:0},drag=false,lastAng=0,lastT=0;
let touched=false,muted=false,AC=null,GR=null;
function ac(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
function tone(f,d,type,v,when){if(muted||!touched)return;const a=ac();if(!a)return;const t=a.currentTime+(when||0),o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(v||.07,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d)}
function grind(n){if(!touched)return;const a=ac();if(!a)return;if(!GR){const o=a.createOscillator(),g=a.createGain();o.type='sawtooth';o.frequency.value=60;g.gain.value=0;o.connect(g);g.connect(a.destination);o.start();GR={o,g}}GR.g.gain.setTargetAtTime(muted?0:n*.035,a.currentTime,.05);GR.o.frequency.setTargetAtTime(55+n*50,a.currentTime,.05)}
const sfx={
 reveal:()=>{[523,659,784,1046].forEach((f,i)=>tone(f,.35,'sine',.08,i*.09))},
 wrong:()=>{tone(150,.3,'sawtooth',.06);tone(110,.3,'sawtooth',.06,.1)},
 win:()=>{[523,659,784,1046,1318].forEach((f,i)=>tone(f,.4,'sine',.09,i*.12))},
 lose:()=>{[330,262,196,147].forEach((f,i)=>tone(f,.45,'sawtooth',.07,i*.18))}
};
function setMute(m){muted=m;document.getElementById('bs').textContent='Sound: '+(m?'off':'on')}
const wrap=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI;
function init(lv){
 const L=LV[lv],n=L.names.length,nm=[...L.names].sort(()=>Math.random()-.5);
 s={lv,L,rot:Math.random()*TAU,vel:0,win:-Math.PI/2,items:nm.map((name,i)=>({name,a:i*TAU/n,done:false})),
  tIdx:0,prog:0,wrong:0,time:L.time,alert:0,noise:0,status:'play',flash:0,fact:'',jumpT:0,
  sent:L.sent.map(o=>({x:o.x,v:o.v}))};
}
function step(dt){
 if(s.status!=='play')return;
 const L=s.L,dry=1-s.time/L.time;
 const inp=keys.r-keys.l;
 if(!drag){s.vel+=inp*7*(1-.45*dry)*dt;s.vel*=Math.exp(-(2.2+2*dry)*dt);if(!inp&&Math.abs(s.vel)<.02)s.vel=0}
 else s.vel*=Math.exp(-6*dt);
 s.vel=Math.max(-4,Math.min(4,s.vel));
 s.rot=wrap(s.rot+s.vel*dt);
 s.time-=dt;if(s.flash>0)s.flash-=dt;
 for(const t of s.sent){t.x+=t.v*dt;if(t.x<110){t.x=110;t.v=Math.abs(t.v)}if(t.x>690){t.x=690;t.v=-Math.abs(t.v)}}
 s.noise=Math.min(1,Math.abs(s.vel)/2);
 let hear=0;for(const t of s.sent)hear=Math.max(hear,Math.max(.25,1-Math.abs(t.x-CX)/450));
 if(s.noise>.3)s.alert+=(s.noise-.3)*hear*140*dt;else s.alert=Math.max(0,s.alert-18*dt);
 if(s.alert>55&&!s.stir){s.stir=1;tone(220,.3,'triangle',.08)}if(s.alert<30)s.stir=0;
 if(L.jump){s.jumpT+=dt;if(s.jumpT>=L.jump){s.jumpT=0;s.win=wrap(s.win+(Math.random()<.5?-1:1)*(1+Math.random()*1.5));s.prog=0;s.flash=.3;tone(880,.12,'square',.05)}}
 // alignment
 const target=L.targets[s.tIdx];let k=null,best=.12;
 for(const it of s.items){const d=Math.abs(wrap(s.rot+it.a-s.win));if(d<best){best=d;k=it}}
 const slow=Math.abs(s.vel)<.35;
 if(k&&slow&&!k.done){
  if(k.name===target){s.prog+=dt/1.1;s.wrong=0}
  else{s.prog=Math.max(0,s.prog-dt*2);s.wrong+=dt/.9;if(s.wrong>=1){s.time-=6;s.flash=.5;s.wrong=-.6;sfx.wrong()}}
 }else{s.prog=Math.max(0,s.prog-dt*2);s.wrong=Math.min(0,s.wrong)<0?Math.min(0,s.wrong+dt):0}
 if(s.prog>=1){
  s.items.find(i=>i.name===target).done=true;s.fact=SH[target].f;s.tIdx++;s.prog=0;sfx.reveal();
  if(s.tIdx>=L.targets.length){s.status=s.lv===LV.length-1?'won':'clear';sfx.win()}
 }
 if(s.alert>=100){s.status='lost';s.msg='A sentry woke up. Spin slower, especially when one is near the center.';sfx.lose()}
 else if(s.time<=0){s.time=0;s.status='lost';s.msg='The lime plaster dried before the sky portals opened.';sfx.lose()}
}
function shape(name,x,y,k,rot,col,lw,glow){
 const S=SH[name];ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=lw;
 if(glow){ctx.shadowColor=col;ctx.shadowBlur=14}
 ctx.beginPath();for(const[a,b]of S.l){ctx.moveTo(S.p[a][0]*k,S.p[a][1]*k);ctx.lineTo(S.p[b][0]*k,S.p[b][1]*k)}ctx.stroke();
 for(const q of S.p){ctx.beginPath();ctx.arc(q[0]*k,q[1]*k,lw*1.8,0,7);ctx.fill()}
 ctx.restore();
}
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
function bar(x,y,w,h,f,col,label){
 ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(x,y,w,h);ctx.fillStyle=col;ctx.fillRect(x,y,w*Math.max(0,Math.min(1,f)),h);
 ctx.strokeStyle='#e8dcc0';ctx.lineWidth=1;ctx.strokeRect(x,y,w,h);
 ctx.fillStyle='#fff';ctx.font='11px Georgia';ctx.textAlign='left';ctx.fillText(label,x+4,y+h-3);
}
function draw(){
 const L=s.L,dry=1-s.time/L.time;
 const bg=mix([91,70,54],[207,195,168],Math.max(0,Math.min(1,dry)));
 ctx.fillStyle=`rgb(${bg})`;ctx.fillRect(0,0,W,H);
 // scaffold beams
 ctx.strokeStyle='rgba(60,38,20,.55)';ctx.lineWidth=8;
 for(const[a,b,c,d]of[[0,150,800,60],[0,420,800,330],[120,0,60,520],[680,0,740,520]]){ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke()}
 // portals
 const n=L.targets.length;
 for(let j=0;j<n;j++){
  const x=CX+(j-(n-1)/2)*90,y=100,open=j<s.tIdx;
  ctx.beginPath();ctx.arc(x,y,22,0,TAU);ctx.fillStyle=open?'#1b2a5e':'rgba(40,28,18,.6)';ctx.fill();
  ctx.lineWidth=4;ctx.strokeStyle=open?'#ffd36b':'#7a5c3a';ctx.stroke();
  if(open){ctx.save();ctx.shadowColor='#ffd36b';ctx.shadowBlur=18;ctx.fillStyle='#fff';for(let q=0;q<5;q++){ctx.beginPath();ctx.arc(x+Math.cos(q*2.3)*11,y+Math.sin(q*2.3)*11,1.8,0,TAU);ctx.fill()}ctx.restore()}
 }
 // disc
 ctx.save();ctx.beginPath();ctx.arc(CX,CY,R,0,TAU);ctx.fillStyle='#ddcfa9';ctx.fill();ctx.lineWidth=8;ctx.strokeStyle='#7a5c3a';ctx.stroke();ctx.restore();
 ctx.strokeStyle='rgba(122,92,58,.5)';ctx.lineWidth=1.5;
 for(let i=0;i<24;i++){const a=s.rot+i*TAU/24;ctx.beginPath();ctx.moveTo(CX+Math.cos(a)*(R-14),CY+Math.sin(a)*(R-14));ctx.lineTo(CX+Math.cos(a)*R,CY+Math.sin(a)*R);ctx.stroke()}
 ctx.beginPath();ctx.arc(CX,CY,R*.34,0,TAU);ctx.stroke();
 ctx.beginPath();ctx.arc(CX,CY,12,0,TAU);ctx.fillStyle='#7a5c3a';ctx.fill();
 // window
 const wx=CX+Math.cos(s.win)*R*.66,wy=CY+Math.sin(s.win)*R*.66;
 const warn=L.jump&&s.jumpT>L.jump-1.6&&Math.floor(s.jumpT*6)%2===0;
 ctx.save();ctx.setLineDash([6,5]);ctx.lineWidth=3;ctx.strokeStyle=warn?'#ff5a4a':'#c98a1b';ctx.beginPath();ctx.arc(wx,wy,50,0,TAU);ctx.stroke();ctx.restore();
 ctx.beginPath();ctx.arc(CX,CY,R+14,s.win-.18,s.win+.18);ctx.lineWidth=10;ctx.strokeStyle=warn?'#ff5a4a':'#c98a1b';ctx.stroke();
 // items
 const target=L.targets[s.tIdx];
 for(const it of s.items){
  const th=s.rot+it.a,x=CX+Math.cos(th)*R*.66,y=CY+Math.sin(th)*R*.66;
  const aligned=Math.abs(wrap(th-s.win))<.12;
  const col=it.done?'#d99a00':(aligned&&it.name===target?'#1f3fae':'#3b2f6b');
  shape(it.name,x,y,36,th+Math.PI/2,col,it.done?3:2.2,it.done||aligned);
  if(it.done||aligned){ctx.fillStyle='#2a2118';ctx.font='bold 12px Georgia';ctx.textAlign='center';ctx.fillText(it.name,x,y+52)}
 }
 // progress rings
 if(s.prog>0){ctx.beginPath();ctx.arc(wx,wy,58,-Math.PI/2,-Math.PI/2+TAU*s.prog);ctx.lineWidth=6;ctx.strokeStyle='#2fa84f';ctx.stroke()}
 if(s.wrong>0){ctx.beginPath();ctx.arc(wx,wy,58,-Math.PI/2,-Math.PI/2+TAU*s.wrong);ctx.lineWidth=6;ctx.strokeStyle='#d33';ctx.stroke()}
 // fact
 ctx.fillStyle='#fff';ctx.font='13px Georgia';ctx.textAlign='center';
 if(s.fact){ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(100,490,600,22);ctx.fillStyle='#fff';ctx.fillText(s.fact,CX,506)}
 // walkway
 ctx.fillStyle='#4a3522';ctx.fillRect(0,525,W,75);
 ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=2;for(let x=0;x<W;x+=60){ctx.beginPath();ctx.moveTo(x,525);ctx.lineTo(x,600);ctx.stroke()}
 for(const t of s.sent){
  const a=s.alert/100,c=a>.6?'#e04a3a':a>.3?'#e0a030':'#6a8a5a';
  ctx.fillStyle=c;ctx.fillRect(t.x-10,540,20,30);ctx.beginPath();ctx.arc(t.x,534,10,0,TAU);ctx.fillStyle='#e8c9a0';ctx.fill();
  ctx.fillStyle='#2a2118';ctx.fillRect(t.x-12,520,24,6);
  ctx.fillStyle='#fff';ctx.font='bold 16px Georgia';ctx.textAlign='center';ctx.fillText(a>.5?'!':'z',t.x,516);
 }
 // HUD
 ctx.fillStyle='rgba(20,12,6,.6)';ctx.fillRect(0,0,W,62);
 bar(14,12,210,16,s.time/L.time,'#c98a1b','Plaster '+Math.ceil(s.time)+'s');
 ctx.fillStyle='#fff';ctx.font='13px Georgia';ctx.textAlign='left';ctx.fillText('Level '+(s.lv+1)+': '+L.title,14,50);
 bar(576,12,210,16,s.noise,'#4a90c0','Noise');
 bar(576,36,210,16,s.alert/100,s.alert>60?'#d33':'#d98a2f','Alert');
 if(target){shape(target,282,32,16,0,'#fff',1.6,false);ctx.fillStyle='#fff';ctx.font='bold 17px Georgia';ctx.textAlign='left';ctx.fillText('Find: '+target,310,30);ctx.font='12px Georgia';ctx.fillText((s.tIdx+1)+' of '+n+' portals',310,50)}
 if(s.flash>0&&s.status==='play'){ctx.fillStyle='rgba(220,40,40,'+Math.min(.35,s.flash)+')';ctx.fillRect(0,62,W,H-62)}
 // overlay
 if(s.status!=='play'){
  ctx.fillStyle='rgba(15,10,5,.78)';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';ctx.textAlign='center';
  const t={lost:'The fresco is lost',clear:'Level complete',won:'All sky portals open!'}[s.status];
  ctx.font='bold 34px Georgia';ctx.fillText(t,CX,260);ctx.font='16px Georgia';
  const sub=s.status==='lost'?s.msg:s.status==='clear'?'You read the sky. The next level is harder.':'You finished all 5 levels.';
  ctx.fillText(sub,CX,300);
  ctx.fillStyle='#ffd36b';ctx.font='bold 18px Georgia';
  ctx.fillText(s.status==='lost'?'Tap or press Enter to retry':s.status==='clear'?'Tap or press Enter for the next level':'Tap or press Enter to play again',CX,350);
 }
}
function advance(){
 if(s.status==='lost')init(s.lv);else if(s.status==='clear')init(s.lv+1);else if(s.status==='won')init(0);
}
// input
addEventListener('keydown',e=>{
 touched=true;const k=e.key.toLowerCase();
 if(k==='a'||k==='arrowleft'){keys.l=1;e.preventDefault()}
 if(k==='d'||k==='arrowright'){keys.r=1;e.preventDefault()}
 if(k==='r')init(s.lv);if(k==='m')setMute(!muted);
 if(k==='enter'||k===' '){if(s.status!=='play'){advance();e.preventDefault()}}
});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='a'||k==='arrowleft')keys.l=0;if(k==='d'||k==='arrowright')keys.r=0});
function pt(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
cv.addEventListener('pointerdown',e=>{
 touched=true;if(s.status!=='play'){advance();return}
 const[x,y]=pt(e);if(Math.hypot(x-CX,y-CY)<R+50){drag=true;lastAng=Math.atan2(y-CY,x-CX);lastT=performance.now();cv.setPointerCapture(e.pointerId)}
});
cv.addEventListener('pointermove',e=>{
 if(!drag||s.status!=='play')return;
 const[x,y]=pt(e),a=Math.atan2(y-CY,x-CX),d=wrap(a-lastAng),now=performance.now(),dt=Math.max(.008,(now-lastT)/1000);
 s.rot=wrap(s.rot+d);s.vel=s.vel*.5+(d/dt)*.5;lastAng=a;lastT=now;
});
const endDrag=()=>{drag=false};
cv.addEventListener('pointerup',endDrag);cv.addEventListener('pointercancel',endDrag);
function hold(id,key){const b=document.getElementById(id);
 b.addEventListener('pointerdown',e=>{touched=true;keys[key]=1;b.setPointerCapture(e.pointerId)});
 const up=()=>{keys[key]=0};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);}
hold('bl','l');hold('br','r');
document.getElementById('rs').addEventListener('click',()=>{touched=true;init(s.lv)});
document.getElementById('bs').addEventListener('click',()=>{touched=true;setMute(!muted)});
// loop
let prev=performance.now();
function loop(t){const dt=Math.min(.05,(t-prev)/1000);prev=t;step(dt);grind(s.status==='play'?s.noise:0);draw();requestAnimationFrame(loop)}
init(0);requestAnimationFrame(loop);
