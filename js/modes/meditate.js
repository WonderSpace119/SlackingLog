window.StressBuster = window.StressBuster || {};
(function(SB){
var MODE='meditate',canvas,ctx,W,H,running=false,drops=[],messages=[],msgTimer=0,totalTime=0,breathPhase=0,catBlink=0;
var CALM_MSGS=[
  '你现在很安全，没人找你','喝口水，深呼吸','你已经做得很好了',
  '那些消息可以等一会儿再回','你的价值不只在于工作','休息不是偷懒，是充电',
  '此刻，你只需要呼吸','没有什么会议是非开不可的',
  '这个星球上有80亿人，你的焦虑并不孤单','你值得拥有平静的5分钟',
  '下班后去吃那家一直想去的店吧','把自己写完之前，先把自己写完'
];
function roundR(ctx, x, y, w, h, r) {
  ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y);
  ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r);
  ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y);
  ctx.closePath();
}
function init(w,h){W=w;H=h;drops=[];messages=[];msgTimer=0;totalTime=0;breathPhase=0;catBlink=0;running=true;
for(var i=0;i<80;i++){drops.push({x:Math.random()*W,y:Math.random()*H,speed:60+Math.random()*120,len:10+Math.random()*20,op:0.1+Math.random()*0.3});}
messages.push({text:CALM_MSGS[Math.floor(Math.random()*CALM_MSGS.length)],y:H+30,opacity:1});}
function update(dt){if(!running)return;totalTime+=dt;
for(var d of drops){d.y+=d.speed*dt;if(d.y>H){d.y=-d.len;d.x=Math.random()*W;d.speed=60+Math.random()*120;d.len=10+Math.random()*20;}}
msgTimer+=dt;if(msgTimer>5+Math.random()*4){msgTimer=0;var txt=CALM_MSGS[Math.floor(Math.random()*CALM_MSGS.length)];messages.push({text:txt,y:H+30,opacity:1});}
for(var i=messages.length-1;i>=0;i--){var m=messages[i];m.y-=28*dt;m.opacity-=dt*0.05;if(m.opacity<=0||m.y<-60)messages.splice(i,1);}
catBlink+=dt;breathPhase+=dt*0.6;}
function render(ctx){ctx.clearRect(0,0,W,H);
var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1a1a2e');g.addColorStop(0.6,'#16213e');g.addColorStop(1,'#0f3460');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
// rain
ctx.strokeStyle='rgba(200,220,255,0.15)';ctx.lineWidth=1;
for(var d of drops){ctx.beginPath();ctx.moveTo(d.x,d.y);ctx.lineTo(d.x+2,d.y+d.len);ctx.globalAlpha=d.op;ctx.stroke();ctx.globalAlpha=1;}
// window
ctx.strokeStyle='rgba(255,255,255,0.06)';ctx.lineWidth=2;
ctx.strokeRect(20,20,W-40,H-40);ctx.strokeRect(25,25,W-50,H-50);
// cat
drawCat(ctx,W/2,H*0.5);
// breath
var bx=W-60,by=H-60,br=20+Math.sin(breathPhase)*8;
ctx.beginPath();ctx.arc(bx,by,br,0,Math.PI*2);
ctx.strokeStyle='rgba(200,220,255,'+(0.15+Math.sin(breathPhase)*0.1)+')';ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.stroke();ctx.setLineDash([]);
ctx.fillStyle='rgba(200,220,255,0.08)';ctx.beginPath();ctx.arc(bx,by,br-4,0,Math.PI*2);ctx.fill();
// messages
for(var m of messages){ctx.save();ctx.globalAlpha=m.opacity;ctx.fillStyle='rgba(255,255,255,0.9)';ctx.font='18px -apple-system, PingFang SC, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
var tw=ctx.measureText(m.text).width;ctx.fillStyle='rgba(0,0,0,0.3)';ctx.beginPath();roundR(ctx,W/2-tw/2-10,m.y-16,tw+20,36,18);ctx.fill();
ctx.fillStyle='rgba(255,255,255,0.9)';ctx.fillText(m.text,W/2,m.y+1);ctx.restore();}
// info
ctx.fillStyle='rgba(255,255,255,0.15)';ctx.font='12px -apple-system, sans-serif';ctx.textAlign='right';
var mins=Math.floor(totalTime/60),secs=Math.floor(totalTime%60);ctx.fillText('冥想 '+(mins>0?mins+'分':'')+secs+'秒',W-16,H-16);}
function drawCat(ctx,cx,cy){
var bodyY=cy;ctx.save();ctx.translate(cx,bodyY);
ctx.fillStyle='#555';ctx.shadowColor='rgba(0,0,0,0.3)';ctx.shadowBlur=15;ctx.shadowOffsetY=3;ctx.beginPath();ctx.ellipse(0,0,40,28,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle='#777';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(-15,-18,22,0,Math.PI*2);ctx.fill();
ctx.fillStyle='#555';ctx.beginPath();ctx.moveTo(-30,-32);ctx.lineTo(-22,-18);ctx.lineTo(-38,-18);ctx.fill();
ctx.beginPath();ctx.moveTo(0,-32);ctx.lineTo(-8,-18);ctx.lineTo(8,-18);ctx.fill();
ctx.fillStyle='#D4A574';ctx.beginPath();ctx.moveTo(-28,-30);ctx.lineTo(-24,-20);ctx.lineTo(-34,-20);ctx.fill();
ctx.beginPath();ctx.moveTo(-2,-30);ctx.lineTo(-6,-20);ctx.lineTo(4,-20);ctx.fill();
ctx.strokeStyle='#333';ctx.lineWidth=2.5;ctx.lineCap='round';
ctx.beginPath();ctx.arc(-24,-20,5,0,Math.PI);ctx.stroke();ctx.beginPath();ctx.arc(-6,-20,5,0,Math.PI);ctx.stroke();
ctx.fillStyle='#D4A574';ctx.beginPath();ctx.moveTo(-15,-13);ctx.lineTo(-13,-11);ctx.lineTo(-17,-11);ctx.fill();
ctx.strokeStyle='#999';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-15,-11);ctx.lineTo(-15,-9);ctx.stroke();ctx.beginPath();ctx.moveTo(-18,-9);ctx.quadraticCurveTo(-15,-7,-12,-9);ctx.stroke();
ctx.strokeStyle='#999';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-30,-16);ctx.lineTo(-42,-20);ctx.stroke();ctx.beginPath();ctx.moveTo(-30,-13);ctx.lineTo(-44,-13);ctx.stroke();ctx.beginPath();ctx.moveTo(-30,-10);ctx.lineTo(-42,-6);ctx.stroke();
ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(12,-20);ctx.stroke();ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(14,-13);ctx.stroke();ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(12,-6);ctx.stroke();
ctx.strokeStyle='#555';ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(35,5);ctx.quadraticCurveTo(55,-10,50,-25);ctx.stroke();
if(Math.sin(catBlink*2)>0.7){ctx.fillStyle='rgba(255,255,255,0.25)';ctx.font='14px sans-serif';ctx.fillText('💤',25,-30);}
ctx.fillStyle='#777';ctx.beginPath();ctx.ellipse(20,18,10,6,0.2,0,Math.PI*2);ctx.fill();ctx.shadowColor='transparent';ctx.restore();}
function pointerDown(x,y){}function pointerMove(x,y){}function pointerUp(x,y){}
function getScore(){return Math.floor(totalTime);}function getTimeLeft(){return 999;}function isGameOver(){return false;}
function cleanup(){running=false;drops=[];messages=[];}
function getTotalTime(){return totalTime;}
SB.Meditate={init,update,render,cleanup,pointerDown,pointerMove,pointerUp,getScore,getTimeLeft,isGameOver,mode:MODE,getTotalTime};
})(window.StressBuster);