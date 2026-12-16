// Phone drive page served by the BOX tank (kept apart from box_tank.ino because
// the Arduino IDE's prototype scanner trips over JavaScript inside a .ino).
// Milestone 1: drive only. FIRE, lives and the camera view come in later milestones.
#pragma once

static const char PAGE[] = R"HTML(<!doctype html>
<html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>BOX Tank</title>
<style>
html,body{margin:0;height:100%;background:#14181c;color:#e8eef2;font-family:system-ui,sans-serif;
 user-select:none;-webkit-user-select:none;touch-action:none;overflow:hidden}
#bar{display:flex;justify-content:space-between;align-items:center;padding:8px 14px;font-size:15px}
#pad{position:absolute;left:0;top:44px;bottom:0;width:60%}
#ring{position:absolute;width:200px;height:200px;border-radius:50%;border:3px solid #3a4550;
 left:calc(50% - 100px);top:calc(50% - 100px)}
#knob{position:absolute;width:80px;height:80px;border-radius:50%;background:#5b6b78;left:60px;top:60px}
#side{position:absolute;right:0;top:44px;bottom:0;width:40%;display:flex;flex-direction:column;
 align-items:center;justify-content:center;gap:18px}
#stop{width:130px;height:130px;border-radius:50%;background:#c62828;border:none;color:#fff;font-size:22px;font-weight:700}
#stop:active{transform:scale(.95)}
label{font-size:14px}.dim{color:#8a99a6}#lr{font-size:13px}
</style></head><body>
<div id="bar"><div id="name" class="dim">BOX Tank --</div><div id="lr" class="dim">L 0  R 0</div>
<div id="link" class="dim">connecting</div></div>
<div id="pad"><div id="ring"><div id="knob"></div></div></div>
<div id="side"><button id="stop">STOP</button>
<label>Speed <input id="spd" type="range" min="30" max="100" value="70"> <span id="sv">70</span>%</label></div>
<script>
let ws,x=0,y=0,ok=false,stopHeld=false;
const $=i=>document.getElementById(i);
function connect(){
 ws=new WebSocket('ws://'+location.hostname+':81/');
 ws.onopen=()=>{ok=true;$('link').textContent='connected'};
 ws.onclose=()=>{ok=false;$('link').textContent='reconnecting';setTimeout(connect,700)};
 ws.onerror=()=>ws.close();
 ws.onmessage=e=>{let s=JSON.parse(e.data);
  $('name').textContent='BOX Tank '+s.id;
  $('lr').textContent='L '+s.l+'  R '+s.r+(s.fs?'  (stopped)':'');};
}
connect();
// 20 commands a second. The tank stops by itself if these stop for 300 ms.
setInterval(()=>{if(ok&&ws.readyState===1){const k=stopHeld?0:+$('spd').value/100;
 ws.send(Math.round(x*k)+','+Math.round(y*k)+',0')}},50);
$('spd').oninput=()=>$('sv').textContent=$('spd').value;
const ring=$('ring'),knob=$('knob');let pid=null;
function move(e){const r=ring.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 let dx=e.clientX-cx,dy=e.clientY-cy;const m=r.width/2,d=Math.hypot(dx,dy);
 if(d>m){dx=dx*m/d;dy=dy*m/d}
 knob.style.left=(60+dx)+'px';knob.style.top=(60+dy)+'px';
 x=Math.round(dx/m*100);y=Math.round(-dy/m*100);}
function release(){pid=null;x=0;y=0;knob.style.left='60px';knob.style.top='60px'}
$('pad').addEventListener('pointerdown',e=>{pid=e.pointerId;$('pad').setPointerCapture(pid);move(e)});
$('pad').addEventListener('pointermove',e=>{if(e.pointerId===pid)move(e)});
$('pad').addEventListener('pointerup',release);$('pad').addEventListener('pointercancel',release);
const sb=$('stop');
sb.addEventListener('pointerdown',e=>{stopHeld=true;release();sb.setPointerCapture(e.pointerId)});
sb.addEventListener('pointerup',()=>stopHeld=false);sb.addEventListener('pointercancel',()=>stopHeld=false);
document.addEventListener('visibilitychange',()=>{if(document.hidden){release()}});
</script></body></html>)HTML";
