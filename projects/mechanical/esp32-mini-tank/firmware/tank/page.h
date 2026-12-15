// Phone controller page served by the tank (kept apart from tank.ino because
// the Arduino IDE's prototype scanner trips over JavaScript inside a .ino).
#pragma once

static const char PAGE[] = R"HTML(<!doctype html>
<html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>Mini Tank</title>
<style>
html,body{margin:0;height:100%;background:#14181c;color:#e8eef2;font-family:system-ui,sans-serif;
 user-select:none;-webkit-user-select:none;touch-action:none;overflow:hidden}
#bar{display:flex;justify-content:space-between;align-items:center;padding:8px 14px;font-size:15px}
#lives span{display:inline-block;width:16px;height:16px;margin-right:5px;border-radius:50%;background:#e33}
#lives span.off{background:#333}
#pad{position:absolute;left:0;top:44px;bottom:0;width:58%}
#ring{position:absolute;width:180px;height:180px;border-radius:50%;border:3px solid #3a4550;
 left:calc(50% - 90px);top:calc(50% - 90px)}
#knob{position:absolute;width:76px;height:76px;border-radius:50%;background:#5b6b78;left:52px;top:52px}
#fire{position:absolute;right:7%;top:calc(50% - 40px);width:130px;height:130px;border-radius:50%;
 background:#c62828;border:none;color:#fff;font-size:22px;font-weight:700}
#fire.reload{background:#5a2a2a}#fire:active{transform:scale(.95)}
#msg{position:absolute;left:0;right:0;top:44%;text-align:center;font-size:26px;display:none}
#msg button{font-size:20px;margin-top:12px;padding:10px 22px;border-radius:10px;border:none}
.dim{color:#8a99a6}
</style></head><body>
<div id="bar"><div id="lives"><span></span><span></span><span></span></div>
<div id="name" class="dim">Tank --</div><div id="bat" class="dim">-- V</div><div id="link" class="dim">connecting</div></div>
<div id="pad"><div id="ring"><div id="knob"></div></div></div>
<button id="fire">FIRE</button>
<div id="msg">Destroyed<br><button id="re">Respawn</button></div>
<script>
let ws,x=0,y=0,f=0,ok=false;
const $=i=>document.getElementById(i);
function connect(){
 ws=new WebSocket('ws://'+location.hostname+':81/');
 ws.onopen=()=>{ok=true;$('link').textContent='connected'};
 ws.onclose=()=>{ok=false;$('link').textContent='reconnecting';setTimeout(connect,700)};
 ws.onerror=()=>ws.close();
 ws.onmessage=e=>{let s=JSON.parse(e.data);
  $('name').textContent='Tank '+s.id;
  $('bat').textContent=s.b.toFixed(2)+' V'+(s.lo?' low':'');
  [...$('lives').children].forEach((el,i)=>el.className=i<s.l?'':'off');
  $('fire').className=s.r?'reload':'';
  $('msg').style.display=s.d?'block':'none';
  if(s.h&&navigator.vibrate)navigator.vibrate(s.d?[300,100,300]:150);};
}
connect();
setInterval(()=>{if(ok&&ws.readyState===1)ws.send(x+','+y+','+f)},50);
const ring=$('ring'),knob=$('knob');let pid=null;
function move(e){const r=ring.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 let dx=e.clientX-cx,dy=e.clientY-cy;const m=r.width/2,d=Math.hypot(dx,dy);
 if(d>m){dx=dx*m/d;dy=dy*m/d}
 knob.style.left=(52+dx)+'px';knob.style.top=(52+dy)+'px';
 x=Math.round(dx/m*100);y=Math.round(-dy/m*100);}
function release(){pid=null;x=0;y=0;knob.style.left='52px';knob.style.top='52px'}
$('pad').addEventListener('pointerdown',e=>{pid=e.pointerId;$('pad').setPointerCapture(pid);move(e)});
$('pad').addEventListener('pointermove',e=>{if(e.pointerId===pid)move(e)});
$('pad').addEventListener('pointerup',release);$('pad').addEventListener('pointercancel',release);
const fb=$('fire');
fb.addEventListener('pointerdown',e=>{f=1;fb.setPointerCapture(e.pointerId)});
fb.addEventListener('pointerup',()=>f=0);fb.addEventListener('pointercancel',()=>f=0);
$('re').onclick=()=>{if(ok)ws.send('R')};
document.addEventListener('visibilitychange',()=>{if(document.hidden){x=0;y=0;f=0}});
</script></body></html>)HTML";
