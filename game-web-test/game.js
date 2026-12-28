'use strict';
const $=s=>document.querySelector(s),cv=$('#game'),g=cv.getContext('2d'),mm=$('#mini').getContext('2d');
const T=16,N=200,DB='https://realtime-database-5788e-default-rtdb.asia-southeast1.firebasedatabase.app';
const H=[0,0,0,10,22,99,99,8,0,0,99];
const atlas=new Image();atlas.src='assets/atlas.png';
const can=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
let seed=1,seed0=1;
const R=()=>(seed=seed*16807%2147483647)/2147483647,RI=(a,b)=>a+(R()*(b-a+1)|0);
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7+seed0)*43758.5453;return s-Math.floor(s)};
function noise(x,y){const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,a=hash(X,Y),b=hash(X+1,Y),c=hash(X,Y+1),d=hash(X+1,Y+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const map=new Uint8Array(N*N),bio=new Uint8Array(N*N);
const get=(x,y)=>x<0||y<0||x>=N||y>=N?5:map[y*N+x];
const set=(x,y,t)=>{if(x>=0&&y>=0&&x<N&&y<N)map[y*N+x]=t};
const rect=(x,y,w,h,t)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)set(i,j,t)};
const blob=(cx,cy,r,t)=>{for(let y=cy-r-3;y<=cy+r+3;y++)for(let x=cx-r-3;x<=cx+r+3;x++)if(Math.hypot(x-cx,y-cy)+noise(x/4,y/4)*5-2.5<r)set(x,y,t)};
let lights=[],props=[],foes=[],houses=[],parts=[],others={};
const prop=(t,x,y,r)=>{const p={t,x:x*T+8,y:y*T+12,used:false};props.push(p);if(r)lights.push({x:p.x,y:p.y-10,r});return p};
// hp, damage, speed, embers, sprite row, scale, name
const K={orc:[60,16,34,30,2,1,'Orc'],skel:[45,12,40,22,3,1,'Skeleton'],ghost:[50,15,44,45,4,1,'Ghost'],warlord:[550,28,30,700,5,2.4,'Orc Warlord'],king:[800,34,34,1400,3,3,'The Hollow King']};
const foe=(k,x,y)=>{const f={k,x:x*T+8,y:y*T+12,hp:K[k][0],wind:0,cd:0,hurt:0};f.hx=f.x;f.hy=f.y;foes.push(f);return f};
function road(x,y,tx,ty){let n=0;while(x!==tx||y!==ty){const h=x!==tx;if(h)x+=Math.sign(tx-x);else y+=Math.sign(ty-y);rect(x-1,y-1,3,3,1);
 if(++n%8===0){const lx=h?x:x+2,ly=h?y-2:y;if(get(lx,ly)!==5){set(lx,ly,0);prop('lamp',lx,ly,48)}}}}
function castle(x,y,boss){rect(x-11,y-10,23,20,9);rect(x-11,y-10,23,2,5);rect(x-11,y+8,23,2,5);rect(x-11,y-10,2,20,5);rect(x+10,y-10,2,20,5);
 for(const a of[-12,9])for(const b of[-11,7])rect(x+a,y+b,4,4,5);
 rect(x-1,y+8,3,2,9);for(const[a,b]of[[-3,11],[3,11],[-7,-6],[7,-6],[-7,5],[7,5]])prop('lamp',x+a,y+b,55);
 foe(boss,x,y-4);foe('skel',x-5,y+2);foe('skel',x+5,y+2)}
const busy=(x,y)=>(Math.abs(x-100)<30&&Math.abs(y-100)<26)||Math.hypot(x-30,y-30)<20||Math.hypot(x-170,y-170)<20;
function gen(){
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;bio[i]=hash((x+noise(x/9,y/9)*18)/38|0,(y+noise(y/9,x/9)*18)/38|0)*6|0;if(noise(x/13,y/13)>.42&&hash(x,y)<.24)map[i]=6}
 for(let i=0;i<7;i++){const x=RI(20,180),y=RI(20,180),r=RI(6,10);blob(x,y,r,3);blob(x,y,r/2|0,4);prop('chest',x,y)}
 for(let i=0;i<3;i++)blob(RI(20,180),RI(20,180),2,2);
 blob(RI(35,55),RI(130,160),19,2);blob(RI(145,165),RI(40,60),18,2);
 // village: walls, three grand gates, houses, well, farm
 rect(78,82,45,37,0);rect(78,82,45,2,5);rect(78,117,45,2,5);rect(78,82,2,37,5);rect(121,82,2,37,5);
 rect(95,80,3,5,5);rect(103,80,3,5,5);rect(76,95,5,3,5);rect(76,103,5,3,5);rect(120,95,5,3,5);rect(120,103,5,3,5);
 rect(98,82,5,2,1);rect(78,98,3,5,1);rect(120,98,3,5,1);rect(99,84,3,26,1);rect(80,99,41,3,1);
 for(const[x,y]of[[97,85],[103,85],[81,97],[81,103],[119,97],[119,103]])prop('lamp',x,y,60);
 for(const[x,y]of[[84,86],[91,89],[106,86],[112,90],[85,108],[92,111]]){rect(x,y,5,3,10);houses.push([x*T,y*T]);lights.push({x:x*T+40,y:y*T+44,r:40})}
 prop('well',105,106);prop('fire',100,104,80);
 rect(107,108,12,1,7);rect(107,115,12,1,7);rect(107,108,1,8,7);rect(118,108,1,8,7);set(112,108,0);rect(108,109,10,6,8);
 for(let i=0;i<15;i++)prop('wheat',108+(i%5)*2,110+(i/5|0)*2);
 castle(30,30,'warlord');castle(170,170,'king');
 road(78,100,50,100);road(50,100,50,48);road(50,48,30,48);road(30,48,30,39);
 road(122,100,150,100);road(150,100,150,186);road(150,186,170,186);road(170,186,170,178);
 road(100,82,100,20);
 for(let n=0;n<18;){const x=RI(10,190),y=RI(10,190);if(busy(x,y)||get(x,y)===2)continue;rect(x-2,y-1,5,4,0);prop('tent',x,y,0);for(const a of[-2,2])prop('lamp',x+a,y+1,36);n++}
 for(let n=0;n<28;){const x=RI(10,190),y=RI(10,190);if(busy(x,y)||get(x,y)===2)continue;rect(x-2,y-2,5,5,0);for(let j=0;j<3;j++)foe(n%3?'orc':'skel',x+j-1,y+j%2);n++}
 rect(123,111,20,3,0);prop('cat',140,112);
 props=props.filter(p=>p.t!=='chest'||get(p.x/T|0,p.y/T|0)===4);
}
const ground=can(N*T,N*T),mini=can(N,N),dk=can(1,1),d=dk.getContext('2d');
function paint(){const c=ground.getContext('2d'),m=mini.getContext('2d');
 const col=['','#b9925c','#3f76e4','#8d8d93','#e6eef2','#62626c','','#7a5a32','#6b4a2a','#70707c',''];
 const gr=['#6aab43','#44744a','#93bf5a','#85805f','#a9743f','#73608f'],lf=['#2f6d25','#174330','#6f9e3c','#55463a','#a94a1c','#8b2339'];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const t=get(x,y),b=bio[y*N+x],X=x*T,Y=y*T,h=t===3||t===4?H[t]:0,base=col[t]||gr[b];
  if(h){c.fillStyle=t===3?'#56565e':'#8a98a6';c.fillRect(X,Y+T-h,T,h)}
  c.fillStyle=base;c.fillRect(X,Y-h,T,T);
  for(let i=0;i<7;i++){c.fillStyle=hash(x*7+i,y)>.5?'#00000018':'#ffffff18';c.fillRect(X+(hash(x+i,y*3)*7|0)*2,Y-h+(hash(y+i,x*5)*7|0)*2,3,3)}
  if(h){c.fillStyle='#ffffff40';c.fillRect(X,Y-h,T,2)}
  m.fillStyle=t===6?lf[b]:base;m.fillRect(x,y,1,1)}}
let S={em:0,vig:0,end:0,str:0,sword:0,fl:3,q:[[0,0,0],[0,0,0],[0,0,0],[0,0,0]],dead:{}},room='public';
const P={x:1608,y:1700,z:0,vz:0,jumps:0,hp:100,st:100,face:1,atk:0,roll:0,inv:0,dx:0,dy:1,moving:0,dead:0,air:0};
let safe={x:P.x,y:P.y},drop=null,started=false,paused=false,shake=0,me='Ashen';
const NPC=[
 ['Farmer Mira',6,94,104,[['Golden Harvest','wheat',6,120,'Our bread is running low. Gather 6 wheat from my farm?']]],
 ['Elder Bram',7,104,108,[['Where is Biscuit?','cat',1,150,'My cat Biscuit slipped out of the east gate. Please find her.']]],
 ['Captain Ysolde',8,104,96,[['Forest menace','orc',8,300,'Orcs gather in the forests. Slay 8 of them.'],['The Warlord','warlord',1,900,'Their Warlord holds the north-west castle. End him.']]],
 ['Hooded Stranger',9,95,97,[['What sleeps in canvas','ghost',3,350,'Search the tents. Banish 3 of what wakes inside.'],['Crownless','king',1,1500,'The Hollow King waits in the south-east castle.']]]];
const maxHp=()=>100+S.vig*15,maxSt=()=>100+S.end*12,cost=()=>80+(S.vig+S.end+S.str)*40;
const save=()=>{try{localStorage.setItem('ember_'+room,JSON.stringify(S))}catch(e){}};
let tt;const say=m=>{$('#toast').textContent=m;clearTimeout(tt);tt=setTimeout(()=>$('#toast').textContent='',4500)};
function count(k){S.q.forEach((s,i)=>{const q=NPC[i][4][s[0]];if(s[1]&&q&&q[1]===k&&s[2]<q[2]){s[2]++;if(s[2]===q[2])say(q[0]+' complete. Return to '+NPC[i][0]+'.')}});save()}
function talk(i){const s=S.q[i],n=NPC[i][0],q=NPC[i][4][s[0]];
 if(!q)return say(n+': You have done all I could ask.');
 if(!s[1]){s[1]=1;s[2]=S.dead[q[1]]?1:0;say(n+': '+q[4])}
 else if(s[2]>=q[2]){S.em+=q[3];s[0]++;s[1]=s[2]=0;say(n+': Bless your lantern. +'+q[3]+' embers')}
 else say(n+': '+q[4]+' ('+s[2]+'/'+q[2]+')');save()}
function rest(menu){P.hp=maxHp();P.st=maxSt();S.fl=3;
 foes=foes.filter(f=>f.k!=='ghost');for(const f of foes)if(!S.dead[f.k]){f.hp=K[f.k][0];f.x=f.hx;f.y=f.hy;f.wind=0}else f.hp=0;
 for(const p of props)if(p.t!=='chest')p.used=false;
 if(menu){paused=true;$('#level').hidden=false;$('#cost').textContent='Next level: '+cost()+' embers. You have '+S.em+'.'}save()}
function interact(){
 const i=NPC.findIndex(n=>Math.hypot(n[2]*T+8-P.x,n[3]*T+12-P.y)<26);if(i>=0)return talk(i);
 const p=props.find(p=>!p.used&&p.t!=='lamp'&&dist(p,P)<28&&Math.abs(P.air)<6);if(!p)return;
 if(p.t==='fire')rest(true);
 else if(p.t==='well'){P.hp=maxHp();say('Cool well water restores you.')}
 else if(p.t==='wheat'){p.used=true;count('wheat')}
 else if(p.t==='cat'){if(S.q[1][1]){p.used=true;count('cat')}else say('A ginger cat purrs at you.')}
 else{p.used=true;const big=p.t==='chest',e=big?250:RI(40,120);S.em+=e;let m='+'+e+' embers';
  if(big||Math.random()<.2){S.sword++;m+=', sharper sword'}
  if(!big&&Math.random()<.2){const f=foe('ghost',p.x/T|0,(p.y/T|0)+2);f.cd=1;m+='. A ghost wakes!'}
  say(m);save()}}
function damage(n){if(P.dead>0)return;P.hp-=n;P.inv=.5;shake=.25;
 if(P.hp<=0){P.hp=0;P.dead=3;drop={x:safe.x,y:safe.y,n:S.em};S.em=0;$('#died').hidden=false;save()}}
function burst(x,y,c){for(let i=0;i<10;i++)parts.push({x,y,vx:Math.random()*80-40,vy:-Math.random()*60,l:.5,c})}
const lit=o=>lights.some(l=>dist(l,o)<l.r);
function press(c){if(!started||paused||P.dead>0)return;
 if(c==='Space'&&P.jumps<2){P.vz=90;P.jumps++;burst(P.x,P.y-P.z,'#ddd')}
 if(c==='KeyJ'&&P.atk<=0&&P.st>=15){P.st-=15;P.atk=.32;P.hit=false;
  const f=foes.filter(f=>f.hp>0&&dist(f,P)<48).sort((a,b)=>dist(a,P)-dist(b,P))[0];
  if(f){const l=dist(f,P)||1;P.dx=(f.x-P.x)/l;P.dy=(f.y-P.y)/l;P.face=P.dx<0?-1:1}}
 if((c==='KeyK'||c.startsWith('Shift'))&&P.roll<=0&&P.st>=20){P.st-=20;P.roll=.28;P.inv=.32}
 if(c==='KeyE')interact();
 if(c==='KeyQ'&&S.fl>0&&P.hp<maxHp()){S.fl--;P.hp=Math.min(maxHp(),P.hp+maxHp()*.55);burst(P.x,P.y-10,'#ffb02e')}}
const keys={};
addEventListener('keydown',e=>{if(!started||e.target.tagName==='INPUT')return;if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();keys[e.code]=1;if(!e.repeat)press(e.code)});
addEventListener('keyup',e=>delete keys[e.code]);
addEventListener('blur',()=>{for(const k in keys)delete keys[k]});
cv.addEventListener('pointerdown',()=>press('KeyJ'));
document.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k;b.onpointerdown=()=>{keys[k]=1;press(k)};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>delete keys[k]});
document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const c=cost();if(S.em>=c){S.em-=c;S[b.dataset.s]++;P.hp=maxHp();P.st=maxSt();save()}$('#cost').textContent='Next level: '+cost()+' embers. You have '+S.em+'.';b.blur()});
$('#close').onclick=()=>{paused=false;$('#level').hidden=true;$('#close').blur()};
const feet=(x,y)=>[[-4,-4],[4,-4],[-4,0],[4,0]].map(([a,b])=>get(Math.floor((x+a)/T),Math.floor((y+b)/T)));
const canGo=(x,y,z)=>feet(x,y).every(t=>t===2?z>3:H[t]<=z+.5);
const floor=(x,y)=>Math.max(0,...feet(x,y).map(t=>H[t]<99?H[t]:0));
function move(o,vx,vy,z){if(canGo(o.x+vx,o.y,z))o.x+=vx;if(canGo(o.x,o.y+vy,z))o.y+=vy}
function update(dt){
 shake-=dt;for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=120*dt;p.l-=dt}parts=parts.filter(p=>p.l>0);
 if(paused)return;
 if(P.dead>0){P.dead-=dt;if(P.dead<=0){P.x=1608;P.y=1700;P.z=P.vz=0;safe={x:P.x,y:P.y};$('#died').hidden=true;rest(false)}return}
 let x=!!(keys.KeyD||keys.ArrowRight)-!!(keys.KeyA||keys.ArrowLeft),y=!!(keys.KeyS||keys.ArrowDown)-!!(keys.KeyW||keys.ArrowUp);
 P.moving=x||y;if(P.moving){const l=Math.hypot(x,y);x/=l;y/=l;if(P.atk<=0){P.dx=x;P.dy=y;if(x)P.face=x<0?-1:1}}
 const sp=P.roll>0?190:P.atk>0?25:72;
 if(P.roll>0)move(P,P.dx*sp*dt,P.dy*sp*dt,P.z);else move(P,x*sp*dt,y*sp*dt,P.z);
 P.vz-=260*dt;P.z+=P.vz*dt;const fl=floor(P.x,P.y);
 if(P.z<=fl){P.z=fl;P.vz=0;P.jumps=0;if(feet(P.x,P.y).includes(2)){P.x=safe.x;P.y=safe.y;P.z=floor(P.x,P.y);say('Splash! Jump only across narrow water.');damage(8)}else safe={x:P.x,y:P.y}}
 P.air=P.z-fl;P.roll-=dt;P.inv-=dt;
 if(P.atk<=0&&P.roll<=0)P.st=Math.min(maxSt(),P.st+35*dt);
 if(P.atk>0){P.atk-=dt;if(!P.hit&&P.atk<.18){P.hit=true;for(const f of foes){const k=K[f.k],r=dist(f,P);
  if(f.hp>0&&r<24+k[5]*7&&(r<10||(f.x-P.x)*P.dx+(f.y-P.y)*P.dy>0)){f.hp-=18+S.str*4+S.sword*3;f.hurt=.15;shake=.1;burst(f.x,f.y-8,'#ff5540');
   if(f.hp<=0){const e=k[3]*(lit(f)?1:2);S.em+=e;say(k[6]+' slain. +'+e+' embers');if(f.k==='warlord'||f.k==='king')S.dead[f.k]=1;count(f.k)}}}}}
 for(const f of foes){if(f.hp<=0)continue;const k=K[f.k],r=dist(f,P);if(r>260)continue;f.hurt-=dt;f.cd-=dt;const reach=12+k[5]*7;
  if(f.wind>0){f.wind-=dt;if(f.wind<=0){f.cd=1;if(dist(f,P)<reach+6&&P.inv<=0&&P.air<8)damage(k[1]*(lit(P)?1:1.5))}}
  else if(r<reach){if(f.cd<=0)f.wind=.55}
  else if(r<(k[5]>1?170:100)){const vx=(P.x-f.x)/r*k[2]*dt,vy=(P.y-f.y)/r*k[2]*dt;if(f.k==='ghost'){f.x+=vx;f.y+=vy}else move(f,vx,vy,0)}}
 if(drop&&dist(drop,P)<14){S.em+=drop.n;say('Embers recovered. +'+drop.n);drop=null;save()}
}
function spr(row,col,x,y,s=1,flip){const w=16*s;if(flip){g.save();g.translate(x+w,y);g.scale(-1,1);g.drawImage(atlas,col*16,row*16,16,16,0,0,w,w);g.restore()}else g.drawImage(atlas,col*16,row*16,16,16,x,y,w,w)}
const box=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
function actor(row,f,x,y,z,s,flip){box('#0005',x-5*s,y-2,10*s,3);spr(row,f,Math.round(x-8*s),Math.round(y-15*s-z),s,flip)}
function render(t){
 const w=cv.width,h=cv.height,j=shake>0?Math.random()*4-2:0,cx=Math.round(P.x-w/2+j),cy=Math.round(P.y-h/2-8),a=t*6|0;
 box('#000',0,0,w,h);g.drawImage(ground,-cx,-cy);const q=[];
 const at=(o,fn)=>{if(o.x>cx-90&&o.x<cx+w+90&&o.y>cy-90&&o.y<cy+h+90)q.push([o.y,fn])};
 for(let ty=Math.floor(cy/T)-1;ty<(cy+h)/T+3;ty++)for(let tx=Math.floor(cx/T)-1;tx<(cx+w)/T+2;tx++){
  const k=get(tx,ty),X=tx*T-cx,Y=ty*T-cy;if(tx<0||ty<0||tx>=N||ty>=N)continue;
  if(k===6)q.push([ty*T+14,()=>spr(11,bio[ty*N+tx],X-8,Y-18,2)]);
  else if(k===5)q.push([ty*T+15,()=>{box('#55555f',X,Y-4,16,20);box('#8a8a94',X,Y-12,16,10);box('#0004',X,Y+6,16,1);box('#0004',X+(ty%2?4:11),Y-2,1,8);if((tx+ty)%2)box('#9a9aa4',X+3,Y-17,9,6)}]);
  else if(k===7)q.push([ty*T+12,()=>{box('#8a6232',X+6,Y,4,13);box('#a67c45',X,Y+3,16,2);box('#a67c45',X,Y+8,16,2)}])}
 for(const[hx,hy]of houses)q.push([hy+47,()=>{const X=hx-cx,Y=hy-cy;box('#a5824d',X,Y+14,80,34);for(let i=0;i<4;i++)box('#0003',X,Y+20+i*8,80,1);box('#5b4327',X,Y+14,5,34);box('#5b4327',X+75,Y+14,5,34);box('#4a2f1b',X+34,Y+28,13,20);box('#ffd66b',X+12,Y+26,11,10);box('#ffd66b',X+57,Y+26,11,10);for(let i=0;i<5;i++){box(i%2?'#a94535':'#8d3328',X-5+i*5,Y+10-i*7,90-i*10,8)}}]);
 for(const p of props){if(p.used&&p.t==='cat')continue;at(p,()=>{const X=p.x-cx,Y=p.y-cy,dim=p.used?.45:1;g.globalAlpha=dim;
  if(p.t==='tent')spr(12,0,X-24,Y-42,3);else if(p.t==='lamp')spr(12,1+a%2,X-16,Y-30,2);else if(p.t==='fire')spr(12,3+a%2,X-12,Y-20,1.5);else if(p.t==='chest')spr(12,5,X-8,Y-14-22);else if(p.t==='wheat')spr(13,0,X-8,Y-13);else if(p.t==='well')spr(13,1,X-16,Y-28,2);else spr(10,a%4,X-8,Y-14);g.globalAlpha=1})}
 for(const f of foes)if(f.hp>0)at(f,()=>{const s=K[f.k][5];g.globalAlpha=f.hurt>0?.5:1;actor(K[f.k][4],f.wind>0?4:f.cd>.8?5:a%4,f.x-cx,f.y-cy,f.k==='ghost'?4+Math.sin(t*4)*3:0,s,P.x<f.x);g.globalAlpha=1});
 for(const n of NPC){const o={x:n[2]*T+8,y:n[3]*T+12};at(o,()=>actor(n[1],0,o.x-cx,o.y-cy,0,1,P.x<o.x))}
 const now=performance.now(),mates=Object.values(others).filter(o=>now-o.seen<5000);
 for(const o of mates)at(o,()=>actor(1,o.a?5:o.m?a%4:0,o.x-cx,o.y-cy,o.z,1,o.f<0));
 at(P,()=>{g.globalAlpha=P.inv>0&&a%2?.6:1;actor(0,P.atk>.18?4:P.atk>0?5:P.moving?a%4:0,P.x-cx,P.y-cy,P.z,1,P.face<0);g.globalAlpha=1});
 if(drop)at(drop,()=>spr(13,2,drop.x-cx-8,drop.y-cy-14+Math.sin(t*3)*2));
 q.sort((u,v)=>u[0]-v[0]);for(const e of q)e[1]();
 for(const p of parts)box(p.c,p.x-cx,p.y-cy,2,2);
 d.clearRect(0,0,w,h);d.globalCompositeOperation='source-over';d.fillStyle='rgba(10,10,38,.68)';d.fillRect(0,0,w,h);d.globalCompositeOperation='destination-out';
 const glow=[];for(const l of[...lights,{x:P.x,y:P.y-P.z,r:78},...mates.map(o=>({x:o.x,y:o.y,r:60}))]){const X=l.x-cx,Y=l.y-cy;if(X<-90||Y<-90||X>w+90||Y>h+90)continue;const r=l.r*(1+Math.sin(t*9+l.x)*.03),gr=d.createRadialGradient(X,Y,r*.2,X,Y,r);gr.addColorStop(0,'#000');gr.addColorStop(1,'#0000');d.fillStyle=gr;d.fillRect(X-r,Y-r,r*2,r*2);glow.push([X,Y,r])}
 g.drawImage(dk,0,0);g.globalCompositeOperation='lighter';
 for(const[X,Y,r]of glow){const gr=g.createRadialGradient(X,Y,0,X,Y,r*.6);gr.addColorStop(0,'rgba(255,130,30,.13)');gr.addColorStop(1,'rgba(255,130,30,0)');g.fillStyle=gr;g.fillRect(X-r,Y-r,r*2,r*2)}
 g.globalCompositeOperation='source-over';g.font='bold 8px monospace';g.textAlign='center';
 const tag=(s,x,y,c)=>{g.fillStyle='#000';g.fillText(s,x-cx+1,y-cy+1);g.fillStyle=c;g.fillText(s,x-cx,y-cy)};
 for(const f of foes)if(f.hp>0&&dist(f,P)<200){const s=K[f.k][5],Y=f.y-16*s-cy,bw=16*s;box('#000',f.x-cx-bw/2,Y-4,bw,3);box('#e0352b',f.x-cx-bw/2,Y-4,bw*f.hp/K[f.k][0],3);if(s>1)tag(K[f.k][6],f.x,f.y-16*s-7,'#ffd23b');if(f.wind>0)tag('!!',f.x,f.y-16*s-(s>1?16:7),'#ff3b30')}
 for(const n of NPC)tag(n[0],n[2]*T+8,n[3]*T-8,'#ffe58a');
 for(const o of mates)tag(o.n,o.x,o.y-o.z-18,'#8fe3ff');
 mm.drawImage(mini,0,0,160,160);const dot=(x,y,c,s=4)=>{mm.fillStyle=c;mm.fillRect(x/N/T*160-s/2,y/N/T*160-s/2,s,s)};
 dot(488,488,'#f33',6);dot(2728,2728,'#f33',6);for(const n of NPC)dot(n[2]*T,n[3]*T,'#ff0',3);for(const o of mates)dot(o.x,o.y,'#0ff');dot(P.x,P.y,'#fff',5);
 $('#hp i').style.width=P.hp/maxHp()*100+'%';$('#st i').style.width=P.st/maxSt()*100+'%';
 $('#info').textContent=`Embers ${S.em}  Flasks ${S.fl}${lit(P)?'':'  In the dark: x2 embers'}`;
 $('#quests').textContent=S.q.map((s,i)=>{const n=NPC[i][4][s[0]];return s[1]&&n?`${n[0]} ${s[2]}/${n[2]}`:''}).filter(Boolean).join('\n');
}
function connect(){
 const id=Math.random().toString(36).slice(2,10),url=`${DB}/emberblock/${room}`,net=$('#net');
 const put=(k,v)=>{if(k===id)return;if(v&&Number.isFinite(v.x)&&Number.isFinite(v.y))others[k]={x:v.x,y:v.y,z:+v.z||0,f:+v.f,a:v.a,m:v.m,n:String(v.n).slice(0,12),seen:performance.now()};else delete others[k]};
 const on=e=>{const{path,data}=JSON.parse(e.data),k=path.split('/')[1];if(k)put(k,data);else for(const i in data||{})put(i,data[i])};
 try{const es=new EventSource(url+'.json');es.addEventListener('put',on);es.addEventListener('patch',on);
  es.onopen=()=>net.textContent='Online, room '+room;es.onerror=()=>net.textContent='Offline: check connection or database rules'}catch(e){net.textContent='Offline'}
 let busyNet=false;setInterval(()=>{if(busyNet)return;busyNet=true;
  fetch(`${url}/${id}.json`,{method:'PUT',body:JSON.stringify({n:me,x:Math.round(P.x),y:Math.round(P.y),z:Math.round(P.z),f:P.face,a:P.atk>0,m:!!P.moving,t:Date.now()})}).catch(()=>{}).finally(()=>busyNet=false)},150);
 addEventListener('pagehide',()=>fetch(`${url}/${id}.json`,{method:'DELETE',keepalive:true}));
}
function size(){const s=innerWidth<800?2:3;cv.width=dk.width=Math.ceil(innerWidth/s);cv.height=dk.height=Math.ceil(innerHeight/s);g.imageSmoothingEnabled=false}
addEventListener('resize',size);
let last=0;function loop(t){const dt=Math.min((t-last)/1000||0,.04);last=t;update(dt);render(t/1000);requestAnimationFrame(loop)}
$('#play').onclick=()=>{if(started)return;
 me=$('#name').value.trim()||'Ashen';room=$('#room').value.toLowerCase().replace(/[^a-z0-9]/g,'')||'public';
 let s=7;for(const c of room)s=(s*31+c.charCodeAt(0))%2147483000;seed=s+1;seed0=s%1000;
 try{S=Object.assign(S,JSON.parse(localStorage.getItem('ember_'+room)))}catch(e){}
 size();gen();paint();rest(false);connect();started=true;$('#title').hidden=true;$('#hud').hidden=false;$('#play').blur();
 say('Speak to the villagers (E). Rest at the bonfire to level up.');requestAnimationFrame(loop)};
