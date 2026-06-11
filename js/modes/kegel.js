window.StressBuster = window.StressBuster || {};
(function(SB){
'use strict';
var MODE = 'kegel';
var canvas, ctx, W, H;
var running = false;
var phase = 0;           // 0=inhale, 1=hold, 2=exhale
var phaseTimer = 0;
var phaseDur = [4, 4, 4];
var totalCycle = 12;
var phaseNames = ['吸气', '憋气', '呼气'];
var phaseTips = [
  '提肛收紧，深吸一口气...',
  '屏住呼吸，保持收紧...',
  '放松还原，慢慢呼出...'
];
var phaseColors = ['#4ECDC4', '#FFD93D', '#FF6B6B'];
var bubbles = [];
var cycleCount = 0;
var totalTime = 0;
var progress = 0;         // 0→1 within current phase
var prevPhase = -1;
var textOpacity = [1, 0, 0]; // smooth text crossfade
var glowPulse = 0;
var minR, maxR;

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

function init(w, h) {
  W = w; H = h;
  phase = 0; phaseTimer = 0; cycleCount = 0; totalTime = 0;
  progress = 0; prevPhase = -1; glowPulse = 0;
  textOpacity = [1, 0, 0];
  minR = Math.max(25, W * 0.06);
  maxR = Math.min(W * 0.28, H * 0.22, 160);
  running = true; bubbles = [];
}

function update(dt) {
  if(!running) return;
  totalTime += dt;
  phaseTimer += dt;
  progress = Math.min(1, phaseTimer / phaseDur[phase]);
  glowPulse += dt * 2;

  // Phase transition
  if(phaseTimer >= phaseDur[phase]) {
    // Smooth sound at transition (skip very first)
    if(cycleCount > 0 || phase > 0) {
      SB.Sound.playNote(660 + phase * 110, 0.15, 'sine', 0.05);
    }
    phaseTimer = 0;
    phase++;
    if(phase >= 3) { phase = 0; cycleCount++; }
    progress = 0;
    // Celebration every 5 cycles
    if(cycleCount > 0 && cycleCount % 5 === 0) {
      SB.Particles.add(W/2, H*0.35, 30, 'sparkle');
    }
  }

  // Smooth text crossfade
  for(var i=0;i<3;i++){
    if(i === phase) textOpacity[i] = Math.min(1, textOpacity[i] + dt * 3);
    else textOpacity[i] = Math.max(0, textOpacity[i] - dt * 3);
  }
}

function render(ctx) {
  ctx.clearRect(0,0,W,H);

  // Background
  var g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#1a1a2e');g.addColorStop(0.35,'#2d1b4e');g.addColorStop(0.7,'#3d2a5e');g.addColorStop(1,'#4a3060');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);

  // Floating ambient bubbles
  for(var i=bubbles.length-1;i>=0;i--){
    var b=bubbles[i]; b.y-=b.spd*0.016; b.life-=0.004;
    if(b.life<=0){bubbles.splice(i,1);continue;}
    ctx.fillStyle='rgba(255,255,255,'+(b.life*0.06)+')';
    ctx.beginPath();ctx.arc(b.x,b.y,b.sz,0,Math.PI*2);ctx.fill();
  }
  if(Math.random()<0.05&&bubbles.length<30)
    bubbles.push({x:Math.random()*W,y:H+5,sz:2+Math.random()*4,spd:10+Math.random()*25,life:1});

  // ---- Breathing Circle ----
  var cx = W/2, cy = H * 0.38;

  // Calculate radius: direct from smoothstep, no interpolation lag
  var p = smoothstep(progress);
  var rawR;
  if(phase === 0) rawR = minR + (maxR - minR) * p;           // inhale  min→max
  else if(phase === 1) rawR = maxR;                           // hold    stay max
  else rawR = maxR - (maxR - minR) * p;                       // exhale  max→min

  // Gentle micro-pulse during hold
  var pulse = 0;
  if(phase === 1) pulse = Math.sin(glowPulse * 1.5) * 3;
  var r = Math.max(minR, Math.min(maxR + 5, rawR + pulse));

  // Outer glow - dynamic size and opacity
  var glowSize = r * (1.4 + Math.sin(glowPulse) * 0.15);
  var gg=ctx.createRadialGradient(cx,cy,r*0.3,cx,cy,glowSize);
  gg.addColorStop(0,phaseColors[phase]+'30');
  gg.addColorStop(0.4,phaseColors[phase]+'10');
  gg.addColorStop(1,'transparent');
  ctx.fillStyle=gg; ctx.beginPath();ctx.arc(cx,cy,glowSize,0,Math.PI*2);ctx.fill();

  // Main circle body - layered for depth
  ctx.shadowColor=phaseColors[phase]+'40'; ctx.shadowBlur=35;
  var cg=ctx.createRadialGradient(cx-r*0.15,cy-r*0.15,0,cx,cy,r);
  cg.addColorStop(0,'#ffffff');
  cg.addColorStop(0.25,phaseColors[phase]);
  cg.addColorStop(0.7,phaseColors[phase]+'dd');
  cg.addColorStop(1,phaseColors[phase]+'77');
  ctx.fillStyle=cg; ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();
  ctx.shadowColor='transparent';ctx.shadowBlur=0;

  // Inner highlight
  ctx.fillStyle='rgba(255,255,255,0.12)';
  ctx.beginPath();ctx.arc(cx-r*0.25,cy-r*0.25,r*0.35,0,Math.PI*2);ctx.fill();

  // Progress ring (background)
  ctx.strokeStyle='rgba(255,255,255,0.08)'; ctx.lineWidth=3;
  ctx.beginPath();ctx.arc(cx,cy,r+14,0,Math.PI*2);ctx.stroke();

  // Progress ring (active arc)
  ctx.lineWidth=3; ctx.lineCap='round';
  ctx.strokeStyle='rgba(255,255,255,0.6)';
  ctx.beginPath();
  var sa=-Math.PI/2;
  ctx.arc(cx,cy,r+14,sa,sa+Math.PI*2*progress);
  ctx.stroke();

  // ---- Text with crossfade ----
  ctx.textAlign='center'; ctx.textBaseline='middle';

  // Phase name
  for(var i=0;i<3;i++){
    if(textOpacity[i] < 0.01) continue;
    ctx.save();
    ctx.globalAlpha = textOpacity[i] * textOpacity[i]; // smoother fade curve
    ctx.fillStyle='#fff';
    ctx.font='bold 46px -apple-system,PingFang SC,sans-serif';
    ctx.shadowColor='rgba(0,0,0,0.25)'; ctx.shadowBlur=8;
    ctx.fillText(phaseNames[i], cx, cy);
    ctx.shadowColor='transparent';
    ctx.restore();
  }

  // Instruction tip (below circle)
  ctx.fillStyle='rgba(255,255,255,0.45)';
  ctx.font='15px -apple-system,PingFang SC,sans-serif';
  ctx.textAlign='center'; ctx.textBaseline='top';
  ctx.fillText(phaseTips[phase], cx, cy + r + 36);

  // ---- Bottom info ----
  // Cycle counter
  ctx.fillStyle='rgba(255,255,255,0.35)';
  ctx.font='13px -apple-system,sans-serif';
  ctx.textAlign='left'; ctx.textBaseline='bottom';
  ctx.fillText('已完成 ' + cycleCount + ' 组', 14, H - 14);

  // Phase dots
  var dotY = H * 0.70;
  var dotSp = 28;
  var startX = cx - dotSp;
  for(var i=0;i<3;i++){
    var isActive = (i === phase);
    ctx.fillStyle = isActive ? '#fff' : 'rgba(255,255,255,0.18)';
    ctx.beginPath();ctx.arc(startX+i*dotSp,dotY,isActive?7:4,0,Math.PI*2);ctx.fill();
    ctx.fillStyle = isActive ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.25)';
    ctx.font='11px -apple-system,PingFang SC,sans-serif';
    ctx.textAlign='center'; ctx.textBaseline='top';
    ctx.fillText(phaseNames[i], startX+i*dotSp, dotY+12);
  }

  // Total time (right)
  var mins=Math.floor(totalTime/60), secs=Math.floor(totalTime%60);
  ctx.fillStyle='rgba(255,255,255,0.12)';
  ctx.font='12px -apple-system,sans-serif';
  ctx.textAlign='right'; ctx.fillText((mins>0?mins+'分 ':'')+secs+'秒',W-14,H-14);

  // Pause indicator
  if(!running){
    ctx.fillStyle='rgba(255,255,255,0.3)';
    ctx.font='14px -apple-system,sans-serif';
    ctx.textAlign='center'; ctx.textBaseline='bottom';
    ctx.fillText('⏸ 已暂停 — 点击继续', cx, H-14);
  }
}

function pointerDown(x,y){running=!running;}
function pointerMove(x,y,p){}
function pointerUp(x,y){}
function getScore(){return cycleCount;}
function getTimeLeft(){return 999;}
function isGameOver(){return false;}
function cleanup(){running=false;bubbles=[];}

SB.Kegel={init,update,render,cleanup,pointerDown,pointerMove,pointerUp,getScore,getTimeLeft,isGameOver,updateHUD:function(){},mode:MODE};
})(window.StressBuster);