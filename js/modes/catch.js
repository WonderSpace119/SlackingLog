window.StressBuster = window.StressBuster || {};
(function(SB){
var MODE='catch',canvas,ctx,W,H,pies=[],plate={x:0,y:0,w:100,h:20},score=0,coins=0,plateMeter=0,timeLeft=60,running=false,gameOver=false,spawnTimer=0,lastTime=0;
var PT=[{l:'加薪',p:1,c:'#F39C12',s:40},{l:'升职',p:1,c:'#E74C3C',s:36},{l:'期权',p:2,c:'#9B59B6',s:34},{l:'双休',p:1,c:'#2ECC71',s:38},{l:'年假',p:2,c:'#3498DB',s:32},{l:'公积金',p:1,c:'#1ABC9C',s:36},{l:'年终奖',p:3,c:'#FFD700',s:30},{l:'带薪假',p:2,c:'#E67E22',s:34}];
function init(w,h){W=w;H=h;pies=[];score=0;coins=0;plateMeter=0;timeLeft=60;gameOver=false;running=true;spawnTimer=0;plate.x=W/2;plate.y=H-60;plate.w=Math.min(100,W*0.25);plate.h=18;}
function createPie(){var t=PT[Math.floor(Math.random()*PT.length)],s=t.s;pies.push({x:10+Math.random()*(W-s-20),y:-s,w:s,h:s,type:t,vy:60+Math.random()*40,caught:false});}
function update(dt){if(!running||gameOver)return;timeLeft-=dt;if(timeLeft<=0){timeLeft=0;gameOver=true;running=false;onGameOver();return;}
spawnTimer+=dt;if(spawnTimer>=0.8){spawnTimer=0;createPie();if(Math.random()<0.2)createPie();}
for(var i=pies.length-1;i>=0;i--){var p=pies[i];if(p.caught){pies.splice(i,1);continue;}p.y+=p.vy*dt;
var px=p.x+p.w/2,py=p.y+p.h/2;
if(py+p.h/2>=plate.y&&px>=plate.x-plate.w/2-p.w/4&&px<=plate.x+plate.w/2+p.w/4){p.caught=true;score+=p.type.p;plateMeter+=p.type.p;SB.Particles.add(px,plate.y,8,'sparkle');SB.Sound.playCatch();SB.Haptic.vibrate(8);if(plateMeter>=10){var ce=Math.floor(plateMeter/10);coins+=ce;plateMeter-=ce*10;SB.Particles.add(plate.x,plate.y,20,'sparkle');SB.Sound.playCoin();}updateHUD();}
if(p.y>H+20)pies.splice(i,1);}}
function render(ctx){ctx.clearRect(0,0,W,H);var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1a1a2e');g.addColorStop(1,'#2d1b4e');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
ctx.fillStyle='rgba(255,255,255,0.05)';for(var i=0;i<30;i++){var sx=(i*137)%W,sy=(i*251)%H;ctx.beginPath();ctx.arc(sx,sy,1+Math.sin(Date.now()/1000+i)*0.5,0,Math.PI*2);ctx.fill();}
for(var p of pies){if(p.caught)continue;ctx.save();ctx.translate(p.x+p.w/2,p.y+p.h/2);ctx.shadowColor='rgba(0,0,0,0.3)';ctx.shadowBlur=10;ctx.shadowOffsetY=2;ctx.fillStyle=p.type.c;ctx.beginPath();ctx.arc(0,0,p.w/2,0,Math.PI*2);ctx.fill();ctx.shadowColor='transparent';
ctx.fillStyle='rgba(255,255,255,0.2)';ctx.beginPath();ctx.arc(-3,-3,p.w/2-4,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 10px -apple-system, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.type.l,0,1);ctx.restore();}
ctx.save();ctx.translate(plate.x,plate.y);ctx.shadowColor='rgba(255,200,50,0.2)';ctx.shadowBlur=15;ctx.fillStyle='#95A5A6';ctx.beginPath();ctx.ellipse(0,0,plate.w/2,8,0,0,Math.PI*2);ctx.fill();
var fr=Math.min(1,plateMeter/10);if(fr>0){ctx.fillStyle='#F39C12';ctx.shadowBlur=20;ctx.shadowColor='rgba(243,156,18,0.4)';ctx.beginPath();ctx.ellipse(0,-2,(plate.w/2-4)*fr,5*fr,0,0,Math.PI*2);ctx.fill();}
ctx.shadowColor='transparent';ctx.strokeStyle='#7F8C8D';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,plate.w/2,8,0,0,Math.PI*2);ctx.stroke();ctx.restore();
ctx.fillStyle='#FFD700';ctx.font='bold 14px -apple-system, sans-serif';ctx.textAlign='left';ctx.fillText('🪙 '+coins,12,H-14);}
function pointerDown(x,y){}
function pointerMove(x,y){if(gameOver)return;plate.x=Math.max(plate.w/2,Math.min(W-plate.w/2,x));}
function pointerUp(x,y){}
function getScore(){return coins;}function getTimeLeft(){return Math.ceil(timeLeft);}function isGameOver(){return gameOver;}
function onGameOver(){SB.Storage.updateStats('totalCatch',score);SB.Storage.updateStats('totalCoins',coins);SB.Storage.updateStats('sessions',1);var ach=SB.Achievements.check();
document.getElementById('overlay-title').textContent='下班时间到！ 🌙';document.getElementById('overlay-stats').innerHTML='接到 <strong>'+score+'</strong> 个大饼<br>变现 <strong>'+coins+'</strong> 枚摸鱼金币 🪙';
document.getElementById('game-overlay').classList.remove('hidden');if(ach.newUnlock&&ach.lastAch){var ai=SB.Achievements.list.find(function(a){return a.id===ach.lastAch;});if(ai)document.getElementById('overlay-stats').innerHTML+='<br><br>🏆 解锁成就：'+ai.icon+' '+ai.name;}}
function updateHUD(){document.getElementById('game-score').textContent=coins;document.getElementById('game-timer').textContent=Math.ceil(timeLeft);}
function cleanup(){running=false;pies=[];}
SB.Catch={init,update,render,cleanup,pointerDown,pointerMove,pointerUp,getScore,getTimeLeft,isGameOver,updateHUD,mode:MODE};
})(window.StressBuster);