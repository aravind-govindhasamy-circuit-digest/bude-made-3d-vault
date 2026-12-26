// Phone drive page served by the BOX tank (kept apart from box_tank.ino because
// the Arduino IDE's prototype scanner trips over JavaScript inside a .ino).
// Milestone 1: drive + the P4 camera's own stream behind the joystick.
// FIRE and lives come in milestone 2.
#pragma once

static const char PAGE[] = R"HTML(<!doctype html>
<html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>BOX Tank</title>
<style>
html,body{margin:0;height:100%;background:#14181c;color:#e8eef2;font-family:system-ui,sans-serif;
 user-select:none;-webkit-user-select:none;touch-action:none;overflow:hidden}
#cam{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain;background:#000;display:none}
#camnote{position:absolute;left:0;right:0;top:46%;text-align:center;color:#6b7a86;font-size:14px}
#bar{position:relative;display:flex;justify-content:space-between;align-items:center;padding:8px 14px;
 font-size:15px;background:rgba(20,24,28,.6)}
#pad{position:absolute;left:0;top:44px;bottom:0;width:60%}
#ring{position:absolute;width:200px;height:200px;border-radius:50%;border:3px solid rgba(160,180,195,.6);
 left:calc(50% - 100px);top:calc(50% - 100px)}
#knob{position:absolute;width:80px;height:80px;border-radius:50%;background:rgba(91,107,120,.85);left:60px;top:60px}
#side{position:absolute;right:0;top:44px;bottom:0;width:40%;display:flex;flex-direction:column;
 align-items:center;justify-content:center;gap:18px}
#stop{width:130px;height:130px;border-radius:50%;background:#c62828;border:none;color:#fff;font-size:22px;font-weight:700}
#stop:active{transform:scale(.95)}
label{font-size:14px;text-shadow:0 0 4px #000}.dim{color:#8a99a6}#lr{font-size:13px}
#gear{background:none;border:none;color:#8a99a6;font-size:20px;padding:0 4px}
#set{position:absolute;left:8%;right:8%;top:50px;background:#1e252b;border:1px solid #3a4550;border-radius:12px;
 padding:14px;display:none;font-size:14px;max-height:80%;overflow:auto}
#set input[type=text],#set input[type=password]{width:100%;box-sizing:border-box;margin:4px 0 10px;padding:8px;
 border-radius:6px;border:1px solid #3a4550;background:#0f1316;color:#e8eef2;font-size:15px}
#set button{padding:8px 14px;border-radius:8px;border:none;margin-right:8px;font-size:15px}
#set p{margin:4px 0 10px}
</style></head><body>
<img id="cam" alt="">
<div id="camnote">No camera stream. Tap the gear to set its address.</div>
<div id="bar"><div id="name" class="dim">BOX Tank --</div><div id="lr" class="dim">L 0  R 0</div>
<div id="link" class="dim">connecting</div><button id="gear" title="Settings">&#9881;</button></div>
<div id="pad"><div id="ring"><div id="knob"></div></div></div>
<div id="side"><button id="stop">STOP</button>
<label>Speed <input id="spd" type="range" min="30" max="100" value="70"> <span id="sv">70</span>%</label></div>
<div id="set">
 <b>Camera</b>
 <p class="dim">The P4 camera's own stream address, for example http://192.168.4.200/stream.
 Your phone must be on the same network as the camera.</p>
 <input id="camurl" type="text" placeholder="http://...">
 <b>Home Wi-Fi (optional)</b>
 <p class="dim">Leave empty to use only the tank's own network. When set, the tank also joins this
 network after a restart, so the phone, tank and camera can all be on it.</p>
 <input id="ssid" type="text" placeholder="network name">
 <input id="pass" type="password" placeholder="password (leave empty to keep the saved one)">
 <p id="sta" class="dim"></p>
 <b>Tank Wi-Fi password</b>
 <p class="dim">For the tank's own network, 8 to 63 characters. The default one is public,
 so set your own. Leave empty to keep the current one.</p>
 <input id="appass" type="password" placeholder="new tank password (leave empty to keep)">
 <button id="save">Save</button><button id="close">Close</button>
 <p class="dim">Saving a new Wi-Fi restarts the tank. The motors stay braked while it restarts.</p>
</div>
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

// ---- camera: an <img> pointed at the camera's MJPEG stream; retries if it drops
let camUrl='';
function camStart(){const c=$('cam');
 if(!camUrl){c.style.display='none';c.removeAttribute('src');$('camnote').style.display='block';return}
 $('camnote').textContent='Camera not reachable. Retrying...';
 c.onload=()=>{c.style.display='block';$('camnote').style.display='none'};
 c.onerror=()=>{c.style.display='none';$('camnote').style.display='block';setTimeout(camStart,3000)};
 c.src=camUrl+(camUrl.includes('?')?'&':'?')+'t='+Date.now();}
fetch('/cfg').then(r=>r.json()).then(c=>{camUrl=c.cam||'';$('camurl').value=camUrl;$('ssid').value=c.ssid||'';
 $('sta').textContent=c.sta?('On '+c.ssid+' as '+c.sta+(c.host?' ('+c.host+')':'')):(c.ssid?'Not connected to '+c.ssid:'');
 camStart()}).catch(()=>{});

// ---- settings
$('gear').onclick=()=>$('set').style.display='block';
$('close').onclick=()=>$('set').style.display='none';
// POST, so the passwords never sit in a URL
$('save').onclick=()=>{const q=new URLSearchParams({cam:$('camurl').value.trim(),ssid:$('ssid').value.trim(),
 pass:$('pass').value,appass:$('appass').value});
 fetch('/save',{method:'POST',body:q}).then(r=>r.text().then(t=>{if(!r.ok){alert(t||'Not saved');return}
 $('pass').value='';$('appass').value='';
 camUrl=$('camurl').value.trim();camStart();$('set').style.display='none';
 if(t==='restart')$('link').textContent='restarting';})).catch(()=>alert('Not saved: tank not reachable'));};

// ---- joystick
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
