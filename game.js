(() => {
"use strict";
const $ = id => document.getElementById(id);
const canvas = $("world"), ctx = canvas.getContext("2d");
const W=1000,H=650, COLORS=["#65d9d2","#e7bd78","#a88be8","#ed7180","#8ab7ef"];
const CREW=["MINT_03","EMBER_12","VIOLET_8","NOVA_21","BYTE_06"];
const MAPS=[
 {name:"KARAKURA EAST",chapter:"CHAPTER 01 // THE FIRST ECHO",title:"The Haunted Relay",subtitle:"Find the rogue signal hidden among the crew.",walls:[[0,0,1000,22],[0,628,1000,22],[0,0,22,650],[978,0,22,650],[250,22,20,165],[250,280,20,348],[485,22,20,115],[485,235,20,393],[735,22,20,175],[735,300,20,328],[390,390,100,18]],tasks:[["RELAY NODE",125,130,"relay"],["SPIRIT ARCHIVE",390,300,"archive"],["GRID PATCH",850,130,"patch"],["ECHO ARRAY",620,500,"array"],["GATE SEAL",120,520,"seal"]]},
 {name:"MOONLIT ARCHIVE",chapter:"CHAPTER 02 // PAPER GHOSTS",title:"The Silent Library",subtitle:"A corrupted memory is rewriting the archive.",walls:[[0,0,1000,22],[0,628,1000,22],[0,0,22,650],[978,0,22,650],[210,22,18,210],[210,330,18,298],[470,22,18,160],[470,270,18,358],[740,22,18,210],[740,330,18,298]],tasks:[["INDEX RESTORE",120,120,"index"],["MEMORY VAULT",350,500,"vault"],["ARCHIVE SEAL",850,120,"seal"],["GHOST TRACE",600,340,"trace"],["BACKUP CORE",850,520,"backup"]]},
 {name:"RED MOON DOCK",chapter:"CHAPTER 03 // LAST TRANSMISSION",title:"The Red Moon Dock",subtitle:"Stop the final rogue transmission.",walls:[[0,0,1000,22],[0,628,1000,22],[0,0,22,650],[978,0,22,650],[300,22,18,175],[300,280,18,348],[600,22,18,150],[600,250,18,378],[800,22,18,175],[800,280,18,348]],tasks:[["DOCK RELAY",140,110,"relay"],["SHIP BLACKBOX",450,150,"blackbox"],["SIGNAL MIRROR",720,500,"mirror"],["GRID HEART",450,500,"heart"],["EXIT SEAL",900,110,"seal"]]}
];
const state={running:false,paused:false,keys:{},player:{x:80,y:320,r:14,speed:3},crew:[],tasks:[],map:0,shards:0,integrity:100,threat:0,elapsed:0,xp:0,level:1,wins:0,clues:[],logs:[],rogue:2,operator:"KAGE_07",difficulty:"standard",lastTick:0,modalTask:null,meetingUsed:false};
let frameId, taskCloseTimer;
const dialogOpen=()=>!$("modal").classList.contains("hidden");
const walls=()=>MAPS[state.map].walls.map(([x,y,w,h])=>({x,y,w,h}));
function resetMission(){
 const m=MAPS[state.map];state.player={x:80,y:320,r:14,speed:3};state.shards=0;state.integrity=100;state.threat=0;state.elapsed=0;state.meetingUsed=false;
 state.tasks=m.tasks.map(([name,x,y,kind])=>({name,x,y,kind,done:false}));
 state.crew=CREW.map((name,i)=>({name,x:[170,390,570,820,630][i],y:[500,110,210,470,320][i],color:COLORS[i],phase:Math.random()*6,alive:true,clue:i===state.rogue?"Their signal timing does not match the crew movement log.":"No confirmed anomaly."}));
 state.clues=[];state.logs=[];state.logs.push("Mission started: "+m.name+". Defensive simulation initialized.");updateHUD();draw();
}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function draw(){
 ctx.clearRect(0,0,W,H);rect(0,0,W,H,"#171923");
 for(let y=22;y<H-22;y+=50)for(let x=22;x<W-22;x+=50){rect(x,y,48,48,((x+y)/50)%2?"#202330":"#1d202b")}
 ctx.strokeStyle="#3b3444";ctx.lineWidth=2;
 for(let x=65;x<950;x+=95){ctx.beginPath();ctx.moveTo(x,23);ctx.lineTo(x,627);ctx.stroke()}
 ctx.strokeStyle="#56434e";ctx.strokeRect(35,35,930,580);
 walls().forEach((w,i)=>{rect(w.x,w.y,w.w,w.h,i<4?"#684651":"#45404e");ctx.strokeStyle="#9a6069";ctx.strokeRect(w.x,w.y,w.w,w.h)});
 ctx.font="10px monospace";ctx.fillStyle="#9a8491";ctx.fillText("NORTH GATE",45,55);ctx.fillText("SPIRIT ARCHIVE",330,55);ctx.fillText("EAST CORRIDOR",790,55);ctx.fillText("LOWER DATA HALL",390,610);
 state.tasks.forEach(t=>{ctx.save();ctx.translate(t.x,t.y);ctx.fillStyle=t.done?"#235b58":"#304b5c";ctx.strokeStyle=t.done?"#65d9d2":"#e8c28a";ctx.lineWidth=2;ctx.fillRect(-18,-16,36,32);ctx.strokeRect(-18,-16,36,32);ctx.fillStyle=t.done?"#65d9d2":"#f2d49a";ctx.font="bold 18px monospace";ctx.textAlign="center";ctx.fillText(t.done?"✓":"⌘",0,6);ctx.restore();ctx.fillStyle="#c6b8ad";ctx.font="9px monospace";ctx.textAlign="center";ctx.fillText(t.name,t.x,t.y+31)});
 state.crew.forEach((c,i)=>{if(c.alive)drawCharacter(c.x,c.y+Math.sin(state.elapsed*.06+c.phase)*2,c.color,c.name===CREW[state.rogue]&&state.threat>0,false)});
 drawCharacter(state.player.x,state.player.y,"#f1eee8",false,true);
 // radar sweep accent
 ctx.save();ctx.globalAlpha=.12;ctx.strokeStyle="#65d9d2";ctx.lineWidth=1;ctx.beginPath();ctx.arc(900,80,48,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(900,80);ctx.lineTo(900+48*Math.cos(state.elapsed*.04),80+48*Math.sin(state.elapsed*.04));ctx.stroke();ctx.restore();
 // minimap
 ctx.fillStyle="#0c0e17dd";ctx.fillRect(825,520,145,92);ctx.strokeStyle="#7e6b7b";ctx.strokeRect(825,520,145,92);
 const mx=x=>825+x/W*145,my=y=>520+y/H*92;
 state.tasks.forEach(t=>{ctx.fillStyle=t.done?"#65d9d2":"#e8c28a";ctx.fillRect(mx(t.x)-2,my(t.y)-2,4,4)});
 state.crew.forEach(c=>{if(c.alive){ctx.fillStyle=c.color;ctx.fillRect(mx(c.x)-2,my(c.y)-2,4,4)}});
 ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(mx(state.player.x),my(state.player.y),3,0,Math.PI*2);ctx.fill();
}
function drawCharacter(x,y,color,sus,isPlayer){
 ctx.save();ctx.translate(x,y);ctx.fillStyle="#0008";ctx.beginPath();ctx.ellipse(0,15,17,6,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(-13,-14,26,31,11);ctx.fill();ctx.fillStyle="#343b49";ctx.beginPath();ctx.roundRect(-10,-9,20,12,6);ctx.fill();ctx.fillStyle="#b8e8eb";ctx.beginPath();ctx.roundRect(-8,-7,16,8,4);ctx.fill();
 ctx.fillStyle=color;ctx.fillRect(-10,12,7,7);ctx.fillRect(3,12,7,7);
 if(isPlayer){ctx.strokeStyle="#f0c987";ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,21,0,Math.PI*2);ctx.stroke()}
 if(sus){ctx.fillStyle="#ed5364";ctx.font="bold 14px monospace";ctx.fillText("!",13,-18)}
 ctx.restore();
}
function collides(x,y){return walls().some(w=>x+state.player.r>w.x&&x-state.player.r<w.x+w.w&&y+state.player.r>w.y&&y-state.player.r<w.y+w.h)}
function move(){
 let dx=0,dy=0,k=state.keys;if(k.ArrowUp||k.w||k.W)dy--;if(k.ArrowDown||k.s||k.S)dy++;if(k.ArrowLeft||k.a||k.A)dx--;if(k.ArrowRight||k.d||k.D)dx++;
 if(dx||dy){const len=Math.hypot(dx,dy);dx=dx/len*state.player.speed;dy=dy/len*state.player.speed;if(!collides(state.player.x+dx,state.player.y))state.player.x+=dx;if(!collides(state.player.x,state.player.y+dy))state.player.y+=dy}
 state.crew.forEach((c,i)=>{c.phase+=.012;if(i===state.rogue){c.x+=Math.sin(state.elapsed*.009)*.42;c.y+=Math.cos(state.elapsed*.008)*.36}else{c.x+=Math.sin(c.phase)*.24;c.y+=Math.cos(c.phase*.8)*.2}c.x=Math.max(45,Math.min(950,c.x));c.y=Math.max(45,Math.min(600,c.y))});
}
function tick(){
 if(!state.running||state.paused||state.meetingUsed)return;
 state.elapsed++;move();
 const pressure=state.difficulty==="expert"?0.018:state.difficulty==="rookie"?0.006:0.011;
 if(state.elapsed%60===0){state.integrity=Math.max(0,state.integrity-pressure*100|0);state.threat=Math.min(3,Math.floor(state.elapsed/(state.difficulty==="expert"?180:300)));if(state.integrity<=0){gameOver();return}}
 if(state.elapsed%600===0){state.integrity=Math.max(0,state.integrity-4);addLog("Signal decay detected. Complete a defensive operation to stabilize the grid.");}
 updateHUD();draw();frameId=requestAnimationFrame(tick);
}
function updateHUD(){
 state.level=Math.floor(state.xp/200)+1;
 $("shards").textContent=state.shards+"/"+state.tasks.length;$("integrity").textContent=state.integrity+"%";
 const threat=["LOW","GUARDED","ELEVATED","CRITICAL"][state.threat];$("threat").textContent=threat;$("threat").className=state.threat===0?"threat-low":state.threat===1?"threat-mid":"threat-high";
 $("timer").textContent=String(Math.floor(state.elapsed/60)).padStart(2,"0")+":"+String(state.elapsed%60).padStart(2,"0");
 $("operatorDisplay").textContent=state.operator;$("level").textContent=String(state.level).padStart(2,"0");$("xp").textContent=state.xp;$("wins").textContent=state.wins;$("clueCount").textContent=state.clues.length;
 $("crewCount").textContent=state.crew.filter(c=>c.alive).length+" ACTIVE";$("objectiveCount").textContent=state.shards+"/"+state.tasks.length;
 $("objectives").innerHTML=state.tasks.map(t=>`<div class="objective"><span class="${t.done?"check":""}">${t.done?"✓":"□"}</span><div>${t.name}<small>${t.done?"SECURED":"DEFENSIVE OPERATION"}</small></div></div>`).join("");
 $("crewRoster").innerHTML=state.crew.map(c=>`<div class="crew-row"><i class="crew-dot" style="background:${c.color}"></i>${c.name}<small>${c.alive?"ACTIVE":"OFFLINE"}</small></div>`).join("");
 $("progressText").textContent=Math.round(state.shards/state.tasks.length*100)+"%";$("progressFill").style.width=(state.shards/state.tasks.length*100)+"%";
 $("sectorName").textContent=MAPS[state.map].name;$("mapStatus").textContent=state.integrity>60?"SIGNAL STABLE":state.integrity>25?"SIGNAL UNSTABLE":"GRID CRITICAL";
}
function addLog(message){state.logs.unshift("["+String(Math.floor(state.elapsed/60)).padStart(2,"0")+":"+String(state.elapsed%60).padStart(2,"0")+"] "+message);state.logs=state.logs.slice(0,30)}
function toast(message){$("toast").textContent=message;$("toast").classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>$("toast").classList.remove("show"),2400)}
function setIntel(message){$("intel").textContent=message;addLog(message)}
function nearest(){
 const task=state.tasks.filter(t=>!t.done).sort((a,b)=>Math.hypot(a.x-state.player.x,a.y-state.player.y)-Math.hypot(b.x-state.player.x,b.y-state.player.y))[0];
 const crew=state.crew.filter(c=>c.alive).sort((a,b)=>Math.hypot(a.x-state.player.x,a.y-state.player.y)-Math.hypot(b.x-state.player.x,b.y-state.player.y))[0];
 const td=task?Math.hypot(task.x-state.player.x,task.y-state.player.y):999,cd=crew?Math.hypot(crew.x-state.player.x,crew.y-state.player.y):999;
 return td<58&&td<cd?{type:"task",value:task}:cd<48?{type:"crew",value:crew}:null;
}
function interact(){if(!state.running||state.paused||!$("modal").classList.contains("hidden"))return;const n=nearest();if(!n){toast("Move closer to a terminal or crew member.");return}if(n.type==="task")openTask(n.value);else{const c=n.value;const clue=c.name===CREW[state.rogue]?"Their signal timing does not match the crew movement log.":"Their activity log matches the expected patrol pattern.";if(!state.clues.includes(c.name)){state.clues.push(c.name);state.xp+=10}setIntel(c.name+": “"+(c.name===CREW[state.rogue]?"I was nowhere near the east relay.":"I completed my assigned patrol and left a clean activity trace.")+"” "+clue);updateHUD();toast("Crew testimony added to case file.");}}
function openDialog(kicker,title,text,options){
 clearTimeout(taskCloseTimer);
 state.keys={};
 $("closeModal").hidden=!state.running||state.meetingUsed;
 $("modal").classList.remove("hidden");$("modalKicker").textContent=kicker;$("modalTitle").innerHTML=title;$("modalText").textContent=text;$("modalChoices").innerHTML="";$("modalFeedback").textContent="";
 options.forEach(o=>{const b=document.createElement("button");b.textContent=o.label;b.onclick=()=>o.action(b);$("modalChoices").appendChild(b)});
}
function openTask(task){
 state.modalTask=task;
 const question={
 relay:["A relay is broadcasting unknown traffic. What is the safest first response?",["Disconnect the entire city network immediately.", "Isolate the affected relay and preserve diagnostic logs.", "Ignore the alert until the next shift."],1],
 archive:["A spirit log contains suspicious entries. How should you investigate?",["Keep a read-only copy and compare entries with trusted records.","Edit the suspicious entries to make them look normal.","Delete the log and close the alert."],0],
 patch:["A patch is available but its source is unverified. What do you do?",["Install it on every system immediately.","Verify the source and test it in an isolated environment.","Send your admin credentials to the sender."],1],
 array:["The echo array detects repeated login failures. Choose a defensive response.",["Review the alert pattern and apply approved account protections.","Try the same passwords to see if they work.","Publish the account list in the crew channel."],0],
 seal:["A gate access token may have been exposed. What is the right move?",["Reuse the token until it expires.","Share it with the crew for convenience.","Revoke the exposed token and issue a new approved credential."],2],
 index:["The archive index has unexpected changes. What should be checked first?",["Compare with a known-good backup and preserve the change history.","Overwrite the whole archive without a backup.","Disable all audit records."],0],
 vault:["A memory vault requests access outside its role. What is safest?",["Grant access to avoid delays.","Deny the request and verify the user's authorization.","Send the vault key in public chat."],1],
 trace:["A ghost trace appears in the logs. What is a sound next step?",["Preserve evidence and correlate timestamps across trusted logs.","Erase the trace so it cannot spread.","Assume every crew member is responsible."],0],
 backup:["A backup integrity warning appears. What should happen?",["Restore blindly from the newest file.","Delete old backups.","Verify backup integrity before any restoration."],2],
 blackbox:["The ship black box has an unknown firmware update. Choose the safe action.",["Verify the update package and test before deployment.","Install it on the live system without review.","Turn off update verification."],0],
 mirror:["A signal mirror reflects private data. What is the correct response?",["Share the mirror output with everyone.","Restrict access, preserve evidence, and report the exposure.","Copy the data to a personal device."],1],
 heart:["The grid heart shows abnormal traffic. What do you do?",["Disable monitoring to reduce noise.","Ignore it if services still work.","Triage the alert and contain only the affected component."],2]
 }[task.kind];
 openDialog("DEFENSIVE OPERATION // "+task.name,"Secure the <em>system</em>",question[0],question[1].map((label,i)=>({label,action:b=>{
  if(i===question[2]){
   task.done=true;state.shards++;state.xp+=50;state.integrity=Math.min(100,state.integrity+12);state.threat=Math.max(0,state.threat-1);$("modalFeedback").textContent="✓ Correct. Evidence preserved. Defensive operation complete. +50 XP / +12 integrity.";[...$("modalChoices").children].forEach(x=>x.disabled=true);updateHUD();setIntel(task.name+" secured. Grid integrity restored.");
   taskCloseTimer=setTimeout(()=>{$("modal").classList.add("hidden");if(state.shards===state.tasks.length)finalScan()},1000);
  }else{$("modalFeedback").textContent="Not the safest choice. Think: preserve evidence, verify access, and contain carefully."}
 }})));
}
function openMeeting(){
 if(!state.running||state.paused||dialogOpen()||state.meetingUsed)return;
 if(state.shards<state.tasks.length){toast("Complete every defensive operation before calling the final meeting.");return}
 finalScan();
}
function finalScan(){
 const options=state.crew.map(c=>({label:"Question "+c.name,action:b=>{
  [...$("modalChoices").children].forEach(x=>x.disabled=true);
  if(c.name===CREW[state.rogue]){
   state.meetingUsed=true;
   $("closeModal").hidden=true;
   state.xp+=100;state.wins++;state.integrity=Math.min(100,state.integrity+10);$("modalFeedback").textContent="✓ ROGUE SIGNAL CONFIRMED. The Soul Grid is safe for now. +100 XP.";
   b.style.borderColor="#65d9d2";setIntel("Mission clear: "+c.name+" was the rogue signal. You contained the anomaly without harming the crew.");
   const next=document.createElement("button");next.textContent=state.map<MAPS.length-1?"UNLOCK NEXT CHAPTER →":"PLAY CAMPAIGN AGAIN";next.onclick=()=>{if(state.map<MAPS.length-1)state.map++;else state.map=0;startMission()};$("modalChoices").appendChild(next);
  }else{$("modalFeedback").textContent="That crew signal checks out. The rogue remains hidden. Review testimony in the case file and try again.";b.style.borderColor="#ed7180";const retry=document.createElement("button");retry.textContent="REVIEW CASE FILE";retry.onclick=openJournal;$("modalChoices").appendChild(retry)}
  updateHUD();
 }}));
 openDialog("EMERGENCY MEETING // FINAL DEDUCTION","Who carries the <em>rogue signal?</em>","Use the clues gathered from crew testimony and mission evidence. Choose carefully.",options);
}
function gameOver(){
 state.running=false;openDialog("SIMULATION FAILURE","The grid went <em>dark.</em>","The signal integrity reached zero before the investigation was complete. This is a fictional training outcome.",[{label:"RESTART CHAPTER",action:()=>{ $("modal").classList.add("hidden");startMission() }},{label:"RETURN TO TITLE",action:()=>{ $("modal").classList.add("hidden");$("game").classList.add("hidden");$("intro").classList.remove("hidden") }}]);
}
function openJournal(){
 openDialog("OPERATOR CASE FILE","Evidence & <em>testimony</em>","Collected clues: "+(state.clues.length?state.clues.join(", "):"No crew testimony yet.")+". Recent events: "+(state.logs.slice(0,8).join(" | ")||"No logs.") ,[{label:"BACK TO GRID",action:()=>$("modal").classList.add("hidden")}]);
}
function openMapIntel(){
 const t=state.tasks.filter(t=>!t.done).map(t=>t.name+" ("+Math.round(Math.hypot(t.x-state.player.x,t.y-state.player.y))+" units)").join(" · ");
 openDialog("TACTICAL MAP INTEL","Sector <em>readout</em>","Unsecured stations: "+(t||"none")+". The small map in the lower-right corner shows crew, stations, and your position.",[{label:"CLOSE INTEL",action:()=>$("modal").classList.add("hidden")}]);
}
function startMission(){
 clearTimeout(taskCloseTimer);
 cancelAnimationFrame(frameId);
 state.keys={};
 $("modal").classList.add("hidden");$("intro").classList.add("hidden");$("game").classList.remove("hidden");
 $("chapterLabel").textContent=MAPS[state.map].chapter;$("missionTitle").innerHTML=MAPS[state.map].title.replace(" "," <em>");$("missionSub").textContent=MAPS[state.map].subtitle;
 resetMission();state.running=true;state.paused=false;frameId=requestAnimationFrame(tick);
}
function resumeGame(){
 state.paused=false;
 $("modal").classList.add("hidden");
 frameId=requestAnimationFrame(tick);
}
function pauseGame(){
 state.paused=true;
 cancelAnimationFrame(frameId);
 openDialog("SYSTEM PAUSED","Take a <em>breath.</em>","The simulation is paused. Resume when you are ready.",[{label:"RESUME SIMULATION",action:resumeGame},{label:"RESTART CHAPTER",action:startMission},{label:"EXIT TO TITLE",action:()=>{state.paused=false;state.running=false;$("modal").classList.add("hidden");$("game").classList.add("hidden");$("intro").classList.remove("hidden")}}]);
}
function closeDialog(){
 if(!state.running||state.meetingUsed)return;
 if(state.paused){resumeGame();return}
 clearTimeout(taskCloseTimer);
 $("modal").classList.add("hidden");
}
$("startBtn").onclick=()=>{state.operator=($("operatorName").value.trim().toUpperCase()||"KAGE_07").replace(/[^A-Z0-9_]/g,"").slice(0,14);state.difficulty=$("difficulty").value;state.map=0;startMission()};
$("interactBtn").onclick=interact;$("meetingBtn").onclick=openMeeting;
$("journalBtn").onclick=()=>{if(state.running&&!dialogOpen())openJournal()};
$("mapBtn").onclick=()=>{if(state.running&&!dialogOpen())openMapIntel()};
$("closeModal").onclick=closeDialog;
window.addEventListener("keydown",e=>{
 if(!state.running||state.meetingUsed)return;
 const key=e.key;
 if(key==="Escape"&&!e.repeat){
  if(dialogOpen())closeDialog();else pauseGame();
  return;
 }
 if(dialogOpen()||(e.target instanceof HTMLElement&&e.target.matches("input, select, textarea, [contenteditable]")))return;
 if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(key))e.preventDefault();
 state.keys[key]=true;
 if(!e.repeat&&key.toLowerCase()==="e")interact();
 if(!e.repeat&&key.toLowerCase()==="r")openMeeting();
});
window.addEventListener("keyup",e=>state.keys[e.key]=false);
window.addEventListener("blur",()=>{state.keys={}});
$("soundBtn").onclick=()=>toast("Audio is not included in this offline build. Sound toggle reserved for a future update.");
resetMission();
})();
