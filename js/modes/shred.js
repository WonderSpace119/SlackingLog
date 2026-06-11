window.StressBuster = window.StressBuster || {};
(function(SB){
'use strict';
var MODE = 'shred';
var canvas, ctx, W, H;
var papers = [], score = 0, timeLeft = 60, running = false, gameOver = false;
var spawnTimer = 0;
var popups = [];
var slashTrail = [];

var STRESS_WORDS = [
  '紧急需求','已读不回','收到请回复','周五前必须','方案第11版',
  '临时加需求','闭环','赋能','抓手','降本增效',
  '周一前给','已读乱回','同步一下','拉个会','虽然但是',
  '这个需求很简单','改回第一版','尽快反馈','在吗?','对齐一下'
];
var paperColors = ['#fff3e8','#fce8e8','#e8f4fc','#f0fce8','#fce8f4','#fff8e0'];

function getWords() { return STRESS_WORDS.concat(SB.Names.get()); }

function roundR(ctx, x, y, w, h, r) {
  ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y);
  ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r);
  ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y);
  ctx.closePath();
}

function createPaper() {
  var words = getWords();
  var w = 60+Math.random()*50, h = 40+Math.random()*24;
  papers.push({
    x: 20+Math.random()*(W-w-40), y: -h-20,
    w: w, h: h,
    label: words[Math.floor(Math.random()*words.length)],
    color: paperColors[Math.floor(Math.random()*paperColors.length)],
    vy: 30+Math.random()*50, vx: (Math.random()-0.5)*20,
    rotation: (Math.random()-0.5)*0.4,
    rotSpeed: (Math.random()-0.5)*0.02,
    phase: Math.random()*Math.PI*2,
    shake: 0,
    cut: false
  });
}

function hitTest(x, y) {
  for(var i=papers.length-1; i>=0; i--) {
    var p = papers[i];
    if(p.cut) continue;
    if(x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) return p;
  }
  return null;
}

function tryCut(x, y) {
  if(gameOver || !running) return;
  var p = hitTest(x, y);
  if(!p) return;
  p.cut = true;
  score++;

  slashTrail.push({ x:x, y:y, size:12+Math.random()*8, life:1 });
  SB.Particles.add(p.x + p.w/2, p.y + p.h/2, 20, 'burst');
  SB.Particles.add(p.x + p.w/2, p.y + p.h/2, 10, 'sparkle');

  var popText = '+1';
  if(Math.random()<0.15) popText = '+1 💥';
  popups.push({ x:p.x+p.w/2+(Math.random()-0.5)*20, y:p.y+p.h/2, text:popText, vy:-60-Math.random()*30, life:1 });

  SB.Sound.playShred(); SB.Haptic.vibrate(8);
  var idx = papers.indexOf(p);
  if(idx >= 0) papers.splice(idx, 1);
  updateHUD();
  if(score===1||score===50||score===100||score===250||score%100===0) SB.Achievements.check();
}

function pointerDown(x, y) { tryCut(x, y); }

function pointerMove(x, y, pressed) {
  if(gameOver || !running) return;
  if(pressed) {
    tryCut(x, y);
    slashTrail.push({ x:x, y:y, size:8+Math.random()*6, life:0.7 });
  } else {
    for(var i=0; i<papers.length; i++) {
      var p = papers[i];
      if(p.cut) continue;
      var cx = p.x + p.w/2, cy = p.y + p.h/2;
      var dist = Math.sqrt((x-cx)*(x-cx) + (y-cy)*(y-cy));
      if(dist < 60) { p.shake = Math.max(p.shake, 1 - dist/60); }
    }
  }
}

function pointerUp(x, y) {}

function init(w, h) {
  W=w; H=h; papers=[]; popups=[]; slashTrail=[];
  score=0; timeLeft=60; gameOver=false; running=true; spawnTimer=0;
  for(var i=0;i<3;i++){ if(running) setTimeout(createPaper, i*300); }
}

function update(dt) {
  if(!running || gameOver) return;
  timeLeft -= dt;
  if(timeLeft <= 0) { timeLeft=0; gameOver=true; running=false; onGameOver(); return; }

  spawnTimer += dt;
  var interval = Math.max(0.25, 1.0 - score * 0.003);
  if(spawnTimer >= interval) { spawnTimer=0; createPaper(); if(Math.random()<0.25+score*0.001) createPaper(); }

  for(var i=papers.length-1; i>=0; i--) {
    var p = papers[i];
    if(p.cut) { papers.splice(i,1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.phase += dt * 2; p.x += Math.sin(p.phase) * 0.5;
    p.rotation += p.rotSpeed; p.vx *= 0.995; p.shake *= 0.92;
    if(p.y > H + 30) { papers.splice(i,1); continue; }
    if(p.x < -p.w) p.x = -p.w; if(p.x > W) p.x = W;
  }

  for(var i=popups.length-1; i>=0; i--) {
    var po = popups[i]; po.y += po.vy * dt; po.vy += 120 * dt; po.life -= dt * 0.8;
    if(po.life <= 0) popups.splice(i,1);
  }
  for(var i=slashTrail.length-1; i>=0; i--) {
    var t = slashTrail[i]; t.life -= dt * 2;
    if(t.life <= 0) slashTrail.splice(i,1);
  }
  updateHUD();
}

function render(ctx) {
  ctx.clearRect(0,0,W,H);
  var g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#1a1a2e'); g.addColorStop(0.5,'#16213e'); g.addColorStop(1,'#0f3460'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='rgba(255,255,255,0.03)'; ctx.lineWidth=1;
  for(var i=0;i<W;i+=40){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,H);ctx.stroke();}
  for(var i=0;i<H;i+=40){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(W,i);ctx.stroke();}

  // Slash trail
  for(var t of slashTrail){
    ctx.beginPath(); ctx.arc(t.x,t.y,t.size*(0.3+t.life*0.7),0,Math.PI*2);
    ctx.fillStyle='rgba(255,230,150,'+(t.life*0.25)+')'; ctx.fill();
    ctx.beginPath(); ctx.arc(t.x,t.y,t.size*t.life*0.4,0,Math.PI*2);
    ctx.fillStyle='rgba(255,255,255,'+(t.life*0.15)+')'; ctx.fill();
  }

  // Papers
  for(var p of papers) {
    if(p.cut) continue; ctx.save(); ctx.translate(p.x+p.w/2,p.y+p.h/2); ctx.rotate(p.rotation);
    var sx=0, sy=0;
    if(p.shake>0.01){ sx=(Math.random()-0.5)*p.shake*6; sy=(Math.random()-0.5)*p.shake*6; }
    ctx.shadowColor='rgba(0,0,0,0.25)'; ctx.shadowBlur=8; ctx.shadowOffsetX=sx; ctx.shadowOffsetY=2+sy;
    ctx.fillStyle=p.color; ctx.beginPath(); roundR(ctx,-p.w/2,-p.h/2,p.w,p.h,4); ctx.fill();
    if(p.shake>0.01){ ctx.shadowColor='rgba(255,200,100,'+(p.shake*0.4)+')'; ctx.shadowBlur=20+p.shake*15; ctx.fillStyle=p.color; ctx.beginPath(); roundR(ctx,-p.w/2,-p.h/2,p.w,p.h,4); ctx.fill(); }
    ctx.shadowColor='transparent'; ctx.shadowBlur=0;
    ctx.fillStyle='rgba(255,255,255,0.2)'; ctx.fillRect(-p.w/2,-p.h/2,4,p.h);
    ctx.fillStyle='#2C3E50'; ctx.font='bold '+Math.min(13,p.w/8)+'px -apple-system, sans-serif';
    ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(p.label,0,2);
    ctx.restore();
  }

  // Popups
  for(var po of popups){
    ctx.save(); ctx.globalAlpha=Math.max(0,po.life);
    ctx.font='bold 22px -apple-system, sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillStyle='rgba(0,0,0,0.3)'; ctx.fillText(po.text,po.x+1,po.y+1);
    ctx.fillStyle='#FFD700'; ctx.fillText(po.text,po.x,po.y);
    ctx.restore();
  }
}

function getScore(){return score;}
function getTimeLeft(){return Math.ceil(timeLeft);}
function isGameOver(){return gameOver;}
function updateHUD(){document.getElementById('game-score').textContent=score;document.getElementById('game-timer').textContent=Math.ceil(timeLeft);}

function onGameOver(){
  SB.Storage.updateStats('totalShred',score); SB.Storage.updateStats('sessions',1); var ach=SB.Achievements.check();
  document.getElementById('overlay-title').textContent='时间到！ 🎉';
  var h='你粉碎了 <strong>'+score+'</strong> 份烦人文件<br>清除了 <strong>'+(score*3)+'</strong> 分钟的坏心情';
  if(score>=50) h+='<br>🔥 今天手感不错！'; else if(score>=30) h+='<br>👍 状态在线！'; else if(score>=10) h+='<br>🌱 好的开始！';
  if(ach.newUnlock&&ach.lastAch){var ai=SB.Achievements.list.find(function(a){return a.id===ach.lastAch;});if(ai)h+='<br><br>🏆 解锁成就：'+ai.icon+' '+ai.name;}
  document.getElementById('overlay-stats').innerHTML=h;
  document.getElementById('game-overlay').classList.remove('hidden');
}

function cleanup(){running=false;papers=[];popups=[];slashTrail=[];}

SB.Shred={init:init,update:update,render:render,cleanup:cleanup,pointerDown:pointerDown,pointerMove:pointerMove,pointerUp:pointerUp,getScore:getScore,getTimeLeft:getTimeLeft,isGameOver:isGameOver,updateHUD:updateHUD,mode:MODE};
})(window.StressBuster);