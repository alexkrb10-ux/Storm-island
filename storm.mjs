import http from 'node:http'

import {randomInt} from 'node:crypto'
import {WebSocketServer} from 'ws'
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const posts=[1170,720,270]
export const rocks=[130,590].flatMap(x=>[400,920,1320].map(y=>({x,y,r:42}))).concat([{x:264,y:565,r:36},{x:456,y:1060,r:36}])
export function game(){return {p:[],en:[],shots:[],level:0,t:0,id:10,live:false,done:0}}
export function join(g,id){
 g.p.push({id,x:340+id*22,y:1400,h:100,max:100,cd:0,a:-1.57,inv:0})
}
function move(o,x,y,v){
 let d=Math.max(1,Math.hypot(x,y))
 o.x+=v*x/d;o.y+=v*y/d
 for(const r of rocks){
  let l=dist(o,r),s=r.r+17
  if(l<s&&l){o.x+=(o.x-r.x)*(s/l-1);o.y+=(o.y-r.y)*(s/l-1)}
 }
 o.x=Math.min(662,Math.max(58,o.x));o.y=Math.min(1460,Math.max(90,o.y))
}
function nearest(o,list){return list.reduce((a,b)=>!a||dist(o,b)<dist(o,a)?b:a,null)}
export function tick(g,inputs){
 if(g.done)return
 g.t++
 let alive=g.p.filter(p=>p.h>0)
 if(!alive.length){g.done=-1;return}
 let y=posts[g.level]
 if(!g.live&&alive.some(p=>dist(p,{x:360,y})<95)){
 g.live=true
 let n=4+g.level+alive.length
 for(let i=0;i<n;i++){
 let boss=g.level===2&&!i,h=boss?21*alive.length:3+g.level
 g.en.push({id:g.id++,x:boss?360:i%2?78:642,y:y-165+Math.floor(i/2)*83,h,max:h,boss,hit:0})
 }
 }
 for(const p of alive){
 let [x,z,f]=inputs[p.id]||[0,0,false]
 p.inv--;p.cd--
 move(p,x,z,7)
 let e=nearest(p,g.en)
 if(e)p.a=Math.atan2(e.y-p.y,e.x-p.x)
 else if(x||z)p.a=Math.atan2(z,x)
 if(f&&p.cd<=0){
 p.cd=5
 g.shots.push({id:g.id++,x:p.x,y:p.y,vx:19*Math.cos(p.a),vy:19*Math.sin(p.a),life:24})
 }
 }
 for(let s of g.shots){
 s.x+=s.vx;s.y+=s.vy;s.life--
 let e=g.en.find(o=>dist(o,s)<(o.boss?47:26))
 if(e){e.h--;e.hit=3;s.life=0}
 }
 g.shots=g.shots.filter(s=>s.life>0)
 g.en=g.en.filter(e=>e.h>0)
 for(let e of g.en){
 let p=nearest(e,alive),d=dist(p,e)||1
 e.hit--
 let speed=e.boss?2.45:2.9+g.level*.42
 e.x+=(p.x-e.x)/d*speed;e.y+=(p.y-e.y)/d*speed
 for(const a of g.en)if(a!==e){
 let l=dist(a,e)||1
 if(l<40){e.x+=(e.x-a.x)/l;e.y+=(e.y-a.y)/l}
 }
 if(d<(e.boss?58:36)&&p.inv<=0){p.h=Math.max(0,p.h-(e.boss?22:12));p.inv=26}
 }
 if(g.live&&!g.en.length){
 g.live=false;g.level++
 if(g.level===3)g.done=1
 for(let p of g.p){if(!p.h){p.x=360;p.y=y}p.h=100}
 }
}

const files=new Map([["/index.html","<!doctype html><html lang=\"ru\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no\"><title>Остров эха • Штормовой риф</title>\n<style>\n*{box-sizing:border-box;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}\nbody{margin:0;color:white;background:#1099b6;font:700 15px system-ui;overflow:hidden;text-align:center}\n#stage{position:fixed;inset:0;transform-origin:0 0;overflow:hidden}canvas,main,aside{position:absolute;inset:0;width:100%;height:100%}\nmain{background:linear-gradient(#07213cc9,transparent 37%,transparent 46%,#042745e8 80%);display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:max(6vh,env(safe-area-inset-top)) 16px max(5vh,env(safe-area-inset-bottom));overflow:auto;touch-action:pan-y}\nh1{font:italic 1000 clamp(28px,min(12vw,7vh),65px)/.95 system-ui;letter-spacing:-2px;margin:9px;text-transform:uppercase;text-shadow:0 4px #102541,0 6px #102541;-webkit-text-stroke:1px #102541}\nsmall{color:#ffdc65;letter-spacing:3px;text-shadow:0 2px #092946}\nsection{width:min(360px,100%);display:grid;gap:11px;text-shadow:0 2px 3px #042745}\nbutton,input{color:white;background:#2160ac;border:3px solid #102942;border-radius:16px;box-shadow:inset 0 3px #ffffff42,0 4px #102942;padding:12px 9px;font:900 16px system-ui;min-width:0}\nbutton:active{transform:translateY(3px)}button{cursor:pointer}\n#solo{background:linear-gradient(#ffe676,#ffac22);color:#322739;font-size:21px}\ninput{background:#112e4e;text-align:center;user-select:auto;-webkit-user-select:auto}input::placeholder{color:#abcde4}\n.row{display:grid;grid-template-columns:1fr 1fr;gap:9px}\n[hidden]{display:none!important}\naside{padding:max(12px,env(safe-area-inset-top)) 12px;pointer-events:none}\n#mission,#room,#exit{display:inline-block;background:#08243de6;padding:8px 13px;border-radius:14px;font-size:13px;max-width:76%}\n#room{margin-top:5px;color:#ffdf71}\n#exit{position:absolute;right:9px;pointer-events:auto;font-size:19px;border:none}\n#stick,#fire{position:absolute;bottom:max(28px,env(safe-area-inset-bottom));width:112px;height:112px;border-radius:50%;border:4px solid #ffffff99;background:#06325960;pointer-events:auto}\n#stick{left:6%;display:grid;place-items:center}\n#knob{width:53px;height:53px;border-radius:50%;background:#c9faff;box-shadow:0 5px #397bb2}\n#fire{right:6%;background:#fc5343e8;box-shadow:inset 0 -7px #b22638,0 4px #46293d;font-size:50px;line-height:96px}\n#fire:active{background:#ff983a}\n@media(max-height:540px){main{flex-direction:row;padding:12px}section{width:45%;gap:7px;font-size:12px}button,input,#solo{padding:7px;font-size:14px}header{width:43%}#fire,#stick{bottom:12px;width:86px;height:86px;line-height:75px}}\n#code{font-size:16px}\n</style>\n<div id=\"stage\"><canvas></canvas>\n<main id=\"menu\"><header><small>ОСТРОВ ЭХА</small><h1 id=\"heading\">Штормовой<br>риф</h1></header>\n<section><div id=\"intro\">Крабы захватили берег! Верни свет трём маякам и выведи «Ласточку» из тумана.</div>\n<button id=\"solo\">Играть одному</button><button id=\"host\">Создать отряд · 2–4</button>\n<div class=\"row\"><input id=\"code\" placeholder=\"Код отряда\" inputmode=\"numeric\" maxlength=\"6\"><button id=\"enter\">Войти</button></div></section></main>\n<aside id=\"hud\" hidden><div id=\"mission\"></div><button id=\"exit\">×</button><br><div id=\"room\" hidden></div><div id=\"stick\"><div id=\"knob\"></div></div><div id=\"fire\">◎</div></aside>\n</div><script src=\"https://telegram.org/js/telegram-web-app.js\"></script><script type=\"module\" src=\"/play.js\"></script></html>\n"],["/play.js","import {game,tick,join,posts,rocks,dist} from './sim.js'\nconst $=s=>document.getElementById(s),screen=document.querySelector('canvas'),terrain=document.createElement('canvas')\nterrain.width=1200;terrain.height=2000\nlet c=terrain.getContext('2d')\nconst ink='#152640',tau=2*Math.PI\nfunction fill(col,line=0){\n c.fillStyle=col;c.fill()\n if(line){c.lineWidth=line;c.strokeStyle=ink;c.stroke()}\n}\nfunction oval(x,y,w,h,col,l){\n c.beginPath();c.ellipse(x,y,w,h,0,0,tau);fill(col,l)\n}\nfunction box(x,y,w,h,r,col,l){\n c.beginPath();c.roundRect(x,y,w,h,r);fill(col,l)\n}\nfunction poly(points,col,l){\n c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])\n c.closePath();fill(col,l)\n}\nlet seed=888\nfunction random(){return (seed=seed*16807%2147483647)/2147483647}\nc.translate(240,250)\nbox(-240,-250,1200,2000,0,'#129fc4')\nfor(let i=0;i<800;i++)oval(random()*1200-240,random()*2000-250,random()*23+3,2,'#63def18a')\nfor(let [pad,col] of [[47,'#27cece'],[22,'#acfff1'],[10,'#fff6c4'],[0,'#ffcf80']]){\n box(15-pad,20-pad,690+pad*2,1490+pad*2,115,col)\n for(let y=150;y<1430;y+=50)for(let x of [49,671])oval(x,y,46+pad+random()*9,55+pad,col)\n}\nfor(let i=0;i<1100;i++)oval(random()*580+70,random()*1410+60,random()*5+1,random()*2+1,i%3?'#ebaf64':'#ffe6a4')\nfor(let y of posts){\n oval(360,y,100,80,'#ebac61')\n oval(360,y,94,74,'#ffdd8a')\n for(let i=0;i<16;i++)oval(360+89*Math.cos(i*tau/16),y+69*Math.sin(i*tau/16),5,4,'#e3a358')\n}\nfunction palm(x,y,s){\n c.save();c.translate(x,y);c.scale(s,s)\n oval(9,0,48,16,'#a2584340')\n box(-9,-54,18,55,7,'#ad5936',3)\n for(let i=0;i<7;i++){\n c.save();c.translate(0,-54);c.rotate(i*tau/7)\n poly([0,0,15,-18,41,-14,62,7,36,1,25,9],i%2?'#128561':'#269c4e',3)\n poly([1,0,17,-16,40,-12,56,4,29,-6],'#91dc36')\n c.restore()\n }\n oval(0,-54,11,10,'#ffe152',3);c.restore()\n}\nfor(let r of rocks){\n oval(r.x+5,r.y+7,53,35,'#994a4340')\n box(r.x-41,r.y-49,82,75,18,'#76547a',4)\n box(r.x-41,r.y-59,82,60,17,'#b78794',4)\n box(r.x-35,r.y-55,65,10,5,'#ebbdac')\n for(let i=0;i<7;i++){\n let x=r.x-40+12*i,y=r.y+21+random()*10\n oval(x,y,14,15,'#187e51',2);oval(x,y-6,12,10,'#8bd832')\n }\n}\nfor(let y=170;y<1500;y+=245){palm(40,y,1);palm(682,y+62,.86)}\nc=screen.getContext('2d',{alpha:false})\nlet W,H,k,dpr\nconst viewport=window.visualViewport\nfunction resize(){\n // Keep both controls visible even if iOS has zoomed the page.\n const scale=viewport?.scale||1\n const stage=$('stage')\n stage.style.transform='translate('+(viewport?.offsetLeft||0)+'px,'+(viewport?.offsetTop||0)+'px) scale('+(1/scale)+')'\n const w=Math.round(viewport?viewport.width*scale:innerWidth)\n const h=Math.round(viewport?viewport.height*scale:innerHeight)\n if(!w||!h||w===W&&h===H)return\n W=w;H=h;dpr=Math.min(devicePixelRatio,1.5)\n stage.style.width=W+'px';stage.style.height=H+'px'\n screen.width=W*dpr;screen.height=H*dpr\n k=Math.max(W/1100,H/1180,Math.min(W/490,H/570))\n}\nresize();window.onresize=resize\nviewport?.addEventListener('resize',resize)\nviewport?.addEventListener('scroll',resize)\nwindow.addEventListener('pageshow',resize)\nfor(const name of ['gesturestart','gesturechange','gestureend']){\n document.addEventListener(name,e=>e.preventDefault(),{passive:false})\n}\n$('hud').addEventListener('touchstart',e=>{\n if(e.target.closest('#stick,#fire'))e.preventDefault()\n},{passive:false})\nconst colors=['#19c4e5','#b387ff','#ff8758','#80de42']\nfunction hero(p,mine,t){\n c.save();c.translate(p.x,p.y)\n oval(0,7,26,10,'#683c4955')\n if(mine)oval(0,4,28,12,'#50ff9b82',2)\n if(p.h<=0){box(-14,-10,28,10,5,ink);c.restore();return}\n for(let i of [-1,1])box(i*11-7,-9,14,16,6,ink)\n box(-19,-34,38,33,12,colors[p.id],4)\n box(-22,-29,44,10,5,'#ff8739',3)\n c.save();c.translate(0,-17);c.rotate(p.a)\n box(8,-9,34,18,5,'#516481',4);box(32,-12,11,24,3,'#ffb83d',3);c.restore()\n c.translate(0,Math.sin(t/240)*1.4)\n box(-24,-62,48,42,16,colors[p.id],4)\n box(-18,-59,29,6,3,'#ffffffaa')\n box(-21,-49,42,24,11,ink)\n for(let i of [-1,1])oval(i*8,-38,3,6,'#abfffb')\n box(-8,-66,16,14,5,'#ffb126',3);oval(0,-60,5,4,'#fffaaf')\n c.restore()\n}\nfunction crab(e,t){\n c.save();c.translate(e.x,e.y);if(e.boss)c.scale(1.7,1.7)\n oval(0,2,28,10,'#69313750')\n let red=e.hit>0?'#fff':e.boss?'#974bf2':'#ff5141'\n for(let i of [-1,1]){\n for(let j=0;j<3;j++)oval(i*(13+j*4),-j*6+Math.sin(j+t/75)*3,6,5,ink)\n oval(i*24,-22,10,13,red,3)\n }\n oval(0,-15,21,17,red,3)\n oval(-5,-25,10,3,'#ffffff75')\n for(let i of [-1,1]){\n oval(i*8,-14,6,7,ink);oval(i*7,-14,2,3,'#ffef9a')\n }\n if(e.boss)poly([-13,-31,-17,-45,-6,-39,0,-52,7,-39,17,-45,13,-31],'#ffd432',2)\n c.restore()\n}\nfunction tower(y,on){\n oval(360,y,46,19,ink)\n oval(360,y-6,43,17,'#668498')\n box(333,y-64,54,60,10,'#fff2c2',4)\n box(333,y-42,54,16,2,'#ff5d43')\n box(329,y-94,62,35,6,on?'#91ff6c':'#385071',4)\n poly([320,y-94,360,y-123,400,y-94],'#ff6a46',4)\n oval(360,y-77,11,11,on?'#fff7b0':'#182941')\n}\nlet g=null,me=0,socket=null,room='',pos=new Map(),last=0,acc=0,joy=[0,0],fire=false,keys={},tap=false\nconst clamp=(x,a,b)=>Math.max(a,Math.min(x,b))\nfunction controls(){\n let f=fire||keys.Space||tap;tap=false\n return [clamp(joy[0]+(+!!keys.KeyD)-(+!!keys.KeyA),-1,1),clamp(joy[1]+(+!!keys.KeyS)-(+!!keys.KeyW),-1,1),!!f]\n}\nfunction steer(e){\n const b=$('stick').getBoundingClientRect()\n let x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2,d=Math.max(34/(viewport?.scale||1),Math.hypot(x,y))\n joy=[x/d,y/d];$('knob').style.transform='translate('+joy[0]*32+'px,'+joy[1]*32+'px)'\n}\nfunction reset(){joy=[0,0];$('knob').style.transform='none'}\nfor(const id of ['fire','stick']){\n const el=$(id)\n el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);if(id==='fire')fire=tap=true;else steer(e)}\n el.onpointermove=e=>{if(id==='stick'&&el.hasPointerCapture(e.pointerId))steer(e)}\n el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>{if(id==='fire')fire=false;else reset()}\n}\nwindow.onkeydown=e=>keys[e.code]=true\nwindow.onkeyup=e=>keys[e.code]=false\nwindow.onblur=()=>{reset();keys={};fire=tap=false;if(socket?.readyState===1)socket.send('[0,0,false]')}\nfunction start(){\n $('menu').hidden=true;$('hud').hidden=false;pos.clear()\n $('room').hidden=!room\n}\nfunction end(msg){\n if(socket){socket.onclose=socket.onmessage=null;socket.close();socket=null}\n g=null;room='';window.onblur()\n $('menu').hidden=false;$('hud').hidden=true\n $('heading').textContent=msg\n $('intro').textContent=msg==='Победа!'?'Все огни горят! «Ласточка» вернулась домой.':'Двигайся слева, удерживай огонь справа. Прицел автоматический.'\n}\n$('exit').onclick=()=>end('Штормовой риф')\n$('solo').onclick=()=>{if(socket)end('');me=0;g=game();join(g,me);start()}\nfunction connect(code){\n if(socket)end('')\n $('intro').textContent='Подключение…'\n socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/?code='+code)\n socket.onmessage=e=>{\n let s=JSON.parse(e.data)\n if(s.code){room=s.code;me=s.id;start()}\n else g=s\n }\n socket.onclose=e=>end(e.code===4001?'Проверь код или места':'Связь потеряна')\n}\n$('host').onclick=()=>connect('')\n$('enter').onclick=()=>/^\\d{6}$/.test($('code').value)?connect($('code').value):$('intro').textContent='Введи шесть цифр кода'\nfunction render(t){\n requestAnimationFrame(render)\n let dt=Math.min(100,t-last)\n if(!g&&dt<40)return\n last=t\n if(g){\n acc+=dt\n while(acc>=33){\n acc-=33\n if(socket){if(socket.readyState===1&&socket.bufferedAmount<1024)socket.send(JSON.stringify(controls()))}\n else tick(g,[controls()])\n }\n if(g.done){end(g.done>0?'Победа!':'Отряд пал');return}\n }\n let p=g&&(pos.get(me)||g.p.find(x=>x.id===me))\n let scale=p?k:Math.min(W/260,H/430)\n let cx=p?clamp(p.x,Math.max(180,W/k/2-235),Math.min(540,955-W/k/2)):360\n let cy=p?clamp(p.y-40,H/k/2-240,1740-H/k/2):795\n let z=dpr*scale\n c.setTransform(z,0,0,z,(W/2-cx*scale)*dpr,(H/2-cy*scale)*dpr)\n c.fillStyle='#129fc4';c.fillRect(cx-W/scale,cy-H/scale,2*W/scale,2*H/scale)\n c.drawImage(terrain,-240,-250)\n if(!p){\n tower(727,true)\n c.save();c.translate(360,798);c.scale(1.63,1.63);hero({id:0,x:0,y:0,a:-.22,h:1},false,t);c.restore()\n crab({x:280,y:813},t);crab({x:440,y:804},t)\n return\n }\n let goal={x:360,y:posts[g.level]}\n let text=!p.h?'Вернёшься у следующего маяка':g.live?(g.level===2?'Страж рифа':'Защити маяк')+' · Врагов '+g.en.length:'Маяк '+(g.level+1)+'/3 · Иди к кольцу'\n if($('mission').textContent!==text)$('mission').textContent=text\n if(room)$('room').textContent='Код '+room+' · '+g.p.length+'/4'\n if(!g.live)oval(goal.x,goal.y,94,88,'rgba(115,255,90,'+(.35+.15*Math.sin(t/200))+')')\n posts.forEach((y,i)=>tower(y,i<g.level))\n let next=new Map()\n function smooth(o){\n let a=pos.get(o.id)||o,f=Math.min(1,dt/(socket?54:24))\n let v={...o,x:a.x+(o.x-a.x)*f,y:a.y+(o.y-a.y)*f}\n next.set(o.id,v);return v\n }\n for(let s of g.shots.map(smooth)){\n oval(s.x,s.y-16,11,11,'#ff8b1c99');oval(s.x,s.y-16,7,7,'#fff688',2)\n }\n for(let o of [...g.en,...g.p].map(smooth).sort((a,b)=>a.y-b.y)){\n let player=o.id<4\n if(player){hero(o,o.id===me,t);if(o.inv>16)oval(o.x,o.y-30,32,38,'#ff333377')}\n else crab(o,t)\n let y=o.y-(player?82:o.boss?104:47)\n box(o.x-23,y,46,8,4,ink)\n if(o.h)box(o.x-21,y+2,42*o.h/o.max,4,2,player?'#6fff62':'#ff5448')\n }\n pos=next\n if(g.live)goal=g.en.reduce((a,b)=>dist(p,b)<dist(p,a)?b:a)\n let dx=goal.x-p.x,dy=goal.y-p.y\n if(Math.hypot(dx,dy)>96){\n c.save();c.translate(p.x,p.y-22);c.rotate(Math.atan2(dy,dx))\n poly([76,-12,99,0,76,12,80,0],g.live?'#ff6342':'#ffed50',3);c.restore()\n }\n}\nrequestAnimationFrame(render)\n\nconst tg=window.Telegram?.WebApp;if(tg?.initData){tg.ready();tg.expand();if(tg.isVersionAtLeast(\"7.7\"))tg.disableVerticalSwipes?.()}\n"],["/sim.js","export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)\nexport const posts=[1170,720,270]\nexport const rocks=[130,590].flatMap(x=>[400,920,1320].map(y=>({x,y,r:42}))).concat([{x:264,y:565,r:36},{x:456,y:1060,r:36}])\nexport function game(){return {p:[],en:[],shots:[],level:0,t:0,id:10,live:false,done:0}}\nexport function join(g,id){\n g.p.push({id,x:340+id*22,y:1400,h:100,max:100,cd:0,a:-1.57,inv:0})\n}\nfunction move(o,x,y,v){\n let d=Math.max(1,Math.hypot(x,y))\n o.x+=v*x/d;o.y+=v*y/d\n for(const r of rocks){\n  let l=dist(o,r),s=r.r+17\n  if(l<s&&l){o.x+=(o.x-r.x)*(s/l-1);o.y+=(o.y-r.y)*(s/l-1)}\n }\n o.x=Math.min(662,Math.max(58,o.x));o.y=Math.min(1460,Math.max(90,o.y))\n}\nfunction nearest(o,list){return list.reduce((a,b)=>!a||dist(o,b)<dist(o,a)?b:a,null)}\nexport function tick(g,inputs){\n if(g.done)return\n g.t++\n let alive=g.p.filter(p=>p.h>0)\n if(!alive.length){g.done=-1;return}\n let y=posts[g.level]\n if(!g.live&&alive.some(p=>dist(p,{x:360,y})<95)){\n g.live=true\n let n=4+g.level+alive.length\n for(let i=0;i<n;i++){\n let boss=g.level===2&&!i,h=boss?21*alive.length:3+g.level\n g.en.push({id:g.id++,x:boss?360:i%2?78:642,y:y-165+Math.floor(i/2)*83,h,max:h,boss,hit:0})\n }\n }\n for(const p of alive){\n let [x,z,f]=inputs[p.id]||[0,0,false]\n p.inv--;p.cd--\n move(p,x,z,7)\n let e=nearest(p,g.en)\n if(e)p.a=Math.atan2(e.y-p.y,e.x-p.x)\n else if(x||z)p.a=Math.atan2(z,x)\n if(f&&p.cd<=0){\n p.cd=5\n g.shots.push({id:g.id++,x:p.x,y:p.y,vx:19*Math.cos(p.a),vy:19*Math.sin(p.a),life:24})\n }\n }\n for(let s of g.shots){\n s.x+=s.vx;s.y+=s.vy;s.life--\n let e=g.en.find(o=>dist(o,s)<(o.boss?47:26))\n if(e){e.h--;e.hit=3;s.life=0}\n }\n g.shots=g.shots.filter(s=>s.life>0)\n g.en=g.en.filter(e=>e.h>0)\n for(let e of g.en){\n let p=nearest(e,alive),d=dist(p,e)||1\n e.hit--\n let speed=e.boss?2.45:2.9+g.level*.42\n e.x+=(p.x-e.x)/d*speed;e.y+=(p.y-e.y)/d*speed\n for(const a of g.en)if(a!==e){\n let l=dist(a,e)||1\n if(l<40){e.x+=(e.x-a.x)/l;e.y+=(e.y-a.y)/l}\n }\n if(d<(e.boss?58:36)&&p.inv<=0){p.h=Math.max(0,p.h-(e.boss?22:12));p.inv=26}\n }\n if(g.live&&!g.en.length){\n g.live=false;g.level++\n if(g.level===3)g.done=1\n for(let p of g.p){if(!p.h){p.x=360;p.y=y}p.h=100}\n }\n}\n"]])
const server=http.createServer((req,res)=>{
 let path=req.url.split('?')[0]
 if(path==='/')path='/index.html'
 if(!files.has(path))return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':path.endsWith('.js')?'text/javascript':'text/html;charset=utf-8','Cache-Control':'no-store'}).end(files.get(path))
})
const rooms=new Map()
new WebSocketServer({server,maxPayload:256}).on('connection',(ws,req)=>{
 let code=new URL(req.url,'http://localhost').searchParams.get('code')
 if(!code){
 do code=String(randomInt(100000,1000000));while(rooms.has(code))
 rooms.set(code,{g:game(),clients:new Map(),inputs:{}})
 }
 let r=rooms.get(code)
 if(!r||r.clients.size>=4||r.g.done)return ws.close(4001)
 let id=[0,1,2,3].find(i=>!r.clients.has(i))
 r.clients.set(id,ws)
 join(r.g,id)
 if(r.g.p.length>1){
 let p=r.g.p.find(p=>p.h>0)
 Object.assign(r.g.p.at(-1),{x:p.x+24,y:p.y})
 }
 ws.send(JSON.stringify({id,code}))
 ws.on('message',buf=>{
 try{
 let [x,y,f]=JSON.parse(buf)
 if(Math.abs(x)<=1&&Math.abs(y)<=1&&Number.isFinite(x+y))r.inputs[id]=[x,y,!!f]
 }catch{}
 })
 ws.on('close',()=>{
 r.clients.delete(id);delete r.inputs[id]
 r.g.p=r.g.p.filter(p=>p.id!==id)
 if(!r.clients.size)rooms.delete(code)
 })
})
setInterval(()=>{
 for(const r of rooms.values()){
 tick(r.g,r.inputs)
 if(r.g.t%2&&!r.g.done)continue
 let data=JSON.stringify(r.g,(_,v)=>typeof v==='number'?Math.round(v*100)/100:v)
 for(let s of r.clients.values())if(s.bufferedAmount<16384)s.send(data)
 }
},33)
server.listen(process.env.PORT||3000,'0.0.0.0')
