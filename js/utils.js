window.StressBuster = window.StressBuster || {};
(function(SB){
const STORAGE_KEY = 'stress_buster_save';
const COMPLAINTS_KEY = 'sb_complaints';
function load() { try { const r = localStorage.getItem(STORAGE_KEY); return r ? JSON.parse(r) : null; } catch(e) { return null; } }
function save(d) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); } catch(e) {} }
function getDefaultState() { return { stats: { totalShred:0, totalCatch:0, totalCoins:0, totalMeditate:0, sessions:0, dailyShred:0, dailyCatch:0, dailyCoins:0, dailyMeditate:0, lastDate:'' }, customNames: ['周一的大会','改了5次的PPT','老板的画饼','已读不回的Msg'], unlockedAch: [], lastDailyReport: '' }; }
function getState() { let s = load(); if (!s) { s = getDefaultState(); save(s); } return s; }
function updateStats(field, delta) {
  const state = getState();
  const today = new Date().toDateString();
  if (state.stats.lastDate !== today) { state.stats.dailyShred=0; state.stats.dailyCatch=0; state.stats.dailyCoins=0; state.stats.dailyMeditate=0; state.stats.lastDate=today; }
  state.stats[field] = (state.stats[field]||0) + delta;
  const dk = 'daily'+field.charAt(0).toUpperCase()+field.slice(1);
  if (dk in state.stats) state.stats[dk] += delta;
  save(state); return state;
}
const ACH = [
  {id:'first_shred',icon:'🗂️',name:'初试锋芒',desc:'完成1次碎碎平安',check:s=>s.stats.totalShred>=1},
  {id:'shred_100',icon:'📄',name:'文档粉碎机',desc:'累计粉碎100份文件',check:s=>s.stats.totalShred>=100},
  {id:'shred_500',icon:'🔥',name:'职场碎纸机',desc:'累计粉碎500份文件',check:s=>s.stats.totalShred>=500},
  {id:'first_catch',icon:'🥧',name:'饼来张手',desc:'完成1次画饼充饥',check:s=>s.stats.totalCatch>=1},
  {id:'catch_50',icon:'💰',name:'画饼达人',desc:'累计接到50个饼',check:s=>s.stats.totalCatch>=50},
  {id:'coins_100',icon:'🪙',name:'摸鱼小金库',desc:'累积100枚金币',check:s=>s.stats.totalCoins>=100},
  {id:'meditate_5',icon:'😴',name:'冥想带师',desc:'累计工位冥想5分钟',check:s=>s.stats.totalMeditate>=5},
  {id:'meditate_30',icon:'🧘',name:'禅定模式',desc:'累计工位冥想30分钟',check:s=>s.stats.totalMeditate>=30},
  {id:'sessions_3',icon:'🎮',name:'连续摸鱼',desc:'累计游戏3次',check:s=>s.stats.sessions>=3},
  {id:'sessions_10',icon:'🏃',name:'老摸鱼人',desc:'累计游戏10次',check:s=>s.stats.sessions>=10},
  {id:'daily_5',icon:'⭐',name:'今日份快乐',desc:'单日完成全部3种模式',check:s=>{if(s.stats.lastDate!==new Date().toDateString())return false;return s.stats.dailyShred>0&&s.stats.dailyCatch>0&&s.stats.dailyMeditate>0;}},
  {id:'complaint_first',icon:'💬',name:'吐槽发射器',desc:'发射一条匿名吐槽',check:s=>{const c=getComplaints();return c.length>=1;}}
];
function checkAchievements() {
  const state = getState(); const unlocked = state.unlockedAch||[]; let nu = false;
  ACH.forEach(a=>{if(unlocked.includes(a.id))return;if(a.check(state)){unlocked.push(a.id);nu=true;}});
  if(nu){state.unlockedAch=unlocked;save(state);}
  return {unlocked,newUnlock:nu,lastAch:nu?unlocked[unlocked.length-1]:null};
}
function getAllAchievements() { const u=getState().unlockedAch||[]; return ACH.map(a=>({...a,isUnlocked:u.includes(a.id)})); }
function getUnlockCount() { return (getState().unlockedAch||[]).length; }
function getComplaints() { try { const r=localStorage.getItem(COMPLAINTS_KEY); return r?JSON.parse(r):[]; } catch(e){return[]; } }
function addComplaint(text) {
  const list = getComplaints();
  list.unshift({text:text.trim(),time:Date.now(),id:Date.now()+'_'+Math.random().toString(36).slice(2,6)});
  if(list.length>50)list.length=50;
  try{localStorage.setItem(COMPLAINTS_KEY,JSON.stringify(list));}catch(e){}
  return list;
}
function getComplaintLabels() { return getComplaints().slice(0,10).map(c=>c.text.slice(0,18)); }
function generateDailyReport() {
  const state = getState(); const today = new Date().toDateString();
  if(state.stats.lastDate!==today) { return {date:new Date().toLocaleDateString('zh-CN'),shred:0,catch:0,coins:0,meditate:0,sessions:0,message:'今天还没摸鱼呢，快去释放一下压力吧！💪'}; }
  const s=state.stats;
  const msgs=[
    '今天你一共击碎了 '+s.dailyShred+' 个烦心事，拯救了宝贵的快乐时光。辛苦了，今晚去吃点好的！🍜',
    '你成功接到了 '+s.dailyCatch+' 个大饼，换来了 '+s.dailyCoins+' 枚金币——虽然老板的饼不能当真，但你的快乐是真的！💰',
    '地球离了你照样转，但你离了快乐不行。今天也是了不起的摸鱼大师！🌟',
    '恭喜你完成了今天的精神健身！那些破事都被你炸成烟花了，你是自己的英雄。🎆',
    '今天的工作压力评级：已被你全部消灭 ✅ 建议奖励自己一杯奶茶 🧋',
  ];
  const idx = Math.min(Math.floor(s.dailyShred/10), msgs.length-1);
  return {date:new Date().toLocaleDateString('zh-CN'),shred:s.dailyShred,catch:s.dailyCatch,coins:s.dailyCoins,meditate:s.dailyMeditate,sessions:s.sessions,message:msgs[Math.max(0,idx)]};
}
function getCustomNames() { return getState().customNames||['周一的大会','改了5次的PPT','老板的画饼','已读不回的Msg']; }
function setCustomNames(n) { const s=getState(); s.customNames=n; save(s); }
function vibrate(ms) { if(navigator.vibrate)navigator.vibrate(ms); }
let audioCtx=null;
function playNote(f,d,t,v){try{if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator();const g=audioCtx.createGain();o.type=t||'sine';o.frequency.value=f;g.gain.setValueAtTime(v||0.12,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(0.001,audioCtx.currentTime+d);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+d);}catch(e){}}
function playShred(){playNote(800,0.08,'square',0.06);playNote(1200,0.05,'sine',0.04);}
function playCoin(){playNote(1200,0.1,'sine',0.1);setTimeout(()=>playNote(1600,0.1,'sine',0.08),80);}
function playCatch(){playNote(600,0.08,'triangle',0.08);}
function playBoom(){playNote(200,0.15,'sawtooth',0.05);playNote(100,0.2,'square',0.03);}
SB.Storage={getState,updateStats,checkAchievements,getAllAchievements,getUnlockCount};
SB.Achievements={list:ACH,getAll:getAllAchievements,getUnlockCount,check:checkAchievements};
SB.Complaints={get:getComplaints,add:addComplaint,getLabels:getComplaintLabels};
SB.Report={generate:generateDailyReport};
SB.Names={get:getCustomNames,set:setCustomNames};
SB.resetData=function(){try{localStorage.removeItem(STORAGE_KEY);localStorage.removeItem(COMPLAINTS_KEY);}catch(e){}};
SB.Sound={playShred,playCoin,playCatch,playBoom,playNote};
SB.Haptic={vibrate};
})(window.StressBuster);