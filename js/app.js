window.StressBuster = window.StressBuster || {};
(function(SB){
'use strict';

var canvas, ctx;
var currentMode = null;
var W, H, dpr;
var animFrame = null;
var lastTime = 0;
var isPointerDown = false;
var isMeditateMode = false;

// ---- Canvas Setup ----
function setupCanvas() {
  canvas = document.getElementById('game-canvas');
  if(!canvas) return;
  var rect = canvas.parentElement.getBoundingClientRect();
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = rect.width;
  H = rect.height;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';
  ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
}

// ---- Navigation ----
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(function(s){s.classList.remove('active');});
  document.getElementById(id).classList.add('active');
}

function goToMenu() {
  if(animFrame) { cancelAnimationFrame(animFrame); animFrame = null; }
  if(currentMode && currentMode.cleanup) currentMode.cleanup();
  currentMode = null;
  isMeditateMode = false;
  SB.Particles.list = [];
  showScreen('screen-menu');
  updateMenuUI();
}

function startMode(modeName) {
  showScreen('screen-game');
  setupCanvas();
  if(!canvas) return;

  var modeMap = { shred: SB.Shred, catch: SB.Catch, meditate: SB.Meditate, kegel: SB.Kegel };
  var mode = modeMap[modeName];
  if(!mode) return;

  currentMode = mode;
  isMeditateMode = (modeName === 'meditate' || modeName === 'kegel');

  document.getElementById('game-score-label').textContent = modeName==='catch'?'金币':(modeName==='kegel'?'组数':'得分');
  document.getElementById('game-score').textContent = '0';
  document.getElementById('game-timer').textContent = (modeName==='meditate'||modeName==='kegel')?'∞':'60';
  document.getElementById('game-overlay').classList.add('hidden');

  mode.init(W, H);
  mode.updateHUD && mode.updateHUD();
  lastTime = performance.now();
  if(animFrame) cancelAnimationFrame(animFrame);
  gameLoop(lastTime);
}

// ---- Game Loop ----
function gameLoop(timestamp) {
  var dt = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;

  if(currentMode) {
    currentMode.update(dt);
    SB.Particles.update(dt);
    currentMode.render(ctx);
    SB.Particles.render(ctx);

    if(!currentMode.isGameOver()) {
      document.getElementById('game-timer').textContent = currentMode.getTimeLeft();
      document.getElementById('game-score').textContent = currentMode.getScore();
    }
  }

  animFrame = requestAnimationFrame(gameLoop);
}

// ---- Input ----
function getPos(e) {
  var rect = canvas.getBoundingClientRect();
  var cx, cy;
  if(e.touches) { cx = e.touches[0].clientX; cy = e.touches[0].clientY; }
  else { cx = e.clientX; cy = e.clientY; }
  return { x: cx - rect.left, y: cy - rect.top };
}

function onPointerDown(e) {
  if(!currentMode || !canvas) return;
  isPointerDown = true;
  var pos = getPos(e);
  currentMode.pointerDown(pos.x, pos.y);
}

function onPointerMove(e) {
  if(!currentMode || !canvas) return;
  e.preventDefault();
  var pos = getPos(e);
  currentMode.pointerMove(pos.x, pos.y, isPointerDown);
}

function onPointerUp(e) {
  if(!currentMode) return;
  isPointerDown = false;
  var pos = getPos(e);
  currentMode.pointerUp(pos.x, pos.y);
}

function bindEvents() {
  if(!canvas) canvas = document.getElementById('game-canvas');
  if(!canvas) return;
  canvas.addEventListener('mousedown', onPointerDown);
  canvas.addEventListener('mousemove', onPointerMove);
  window.addEventListener('mouseup', onPointerUp);
  canvas.addEventListener('touchstart', onPointerDown, {passive:true});
  canvas.addEventListener('touchmove', onPointerMove, {passive:false});
  canvas.addEventListener('touchend', onPointerUp);
}

// ---- UI ----
function initUI() {
  document.querySelectorAll('.mode-card').forEach(function(card){
    card.addEventListener('click', function(){ startMode(this.dataset.mode); });
  });

  document.getElementById('game-back').addEventListener('click', goToMenu);

  document.getElementById('overlay-replay').addEventListener('click', function(){
    document.getElementById('game-overlay').classList.add('hidden');
    if(currentMode) startMode(currentMode.mode);
  });
  document.getElementById('overlay-menu').addEventListener('click', goToMenu);

  document.querySelectorAll('.modal').forEach(function(modal){
    var closeBtn = modal.querySelector('.modal-close');
    var backdrop = modal.querySelector('.modal-backdrop');
    if(closeBtn) closeBtn.addEventListener('click', function(){ modal.classList.add('hidden'); });
    if(backdrop) backdrop.addEventListener('click', function(){ modal.classList.add('hidden'); });
  });

  document.getElementById('btn-achievements').addEventListener('click', openAchievements);
  document.getElementById('btn-complaints').addEventListener('click', openComplaints);
  document.getElementById('btn-report').addEventListener('click', openReport);
  document.getElementById('btn-reset-name').addEventListener('click', openCustomName);
  document.getElementById('btn-reset-data').addEventListener('click', function(){
    if(window.confirm('确定要清除所有游戏数据吗？\n成就、吐槽、统计和自定义项都会被删除。')){
      SB.resetData();
      window.location.reload();
    }
  });

  document.getElementById('complaint-submit').addEventListener('click', function(){
    var input = document.getElementById('complaint-input');
    var text = input.value.trim();
    if(!text) return;
    SB.Complaints.add(text);
    input.value = '';
    renderComplaints();
    SB.Achievements.check();
    updateMenuUI();
  });

  document.getElementById('custom-name-save').addEventListener('click', function(){
    var inputs = document.querySelectorAll('.custom-name-input');
    var names = [];
    inputs.forEach(function(inp){ if(inp.value.trim()) names.push(inp.value.trim()); });
    if(names.length < 1) return;
    while(names.length < 4) names.push('烦心事' + (names.length+1));
    SB.Names.set(names);
    document.getElementById('modal-custom-name').classList.add('hidden');
  });

  window.addEventListener('resize', function(){
    if(!currentMode || !document.getElementById('screen-game').classList.contains('active')) return;
    setupCanvas();
    if(currentMode) { currentMode.init(W, H); currentMode.updateHUD && currentMode.updateHUD(); }
  });
}

// ---- Achievements ----
function openAchievements() {
  var list = document.getElementById('achievements-list');
  var all = SB.Achievements.getAll();
  list.innerHTML = all.map(function(a){
    var status = a.isUnlocked ? 'unlocked' : 'locked';
    var label = a.isUnlocked ? '已解锁' : '未解锁';
    return '<div class="achievement-item">' +
      '<div class="achievement-icon">' + a.icon + '</div>' +
      '<div class="achievement-info">' +
      '<div class="achievement-name">' + a.name + '</div>' +
      '<div class="achievement-desc">' + a.desc + '</div></div>' +
      '<div class="achievement-status ' + status + '">' + label + '</div></div>';
  }).join('');
  document.getElementById('modal-achievements').classList.remove('hidden');
}

// ---- Complaints ----
function openComplaints() { renderComplaints(); document.getElementById('modal-complaints').classList.remove('hidden'); }
function renderComplaints() {
  var list = document.getElementById('complaints-list');
  var data = SB.Complaints.get();
  if(data.length === 0) {
    list.innerHTML = '<div style="color:#BDC3C7;text-align:center;padding:20px;">还没有吐槽，来发射第一条吧！</div>';
    return;
  }
  list.innerHTML = data.map(function(c){
    var t = new Date(c.time);
    var ts = t.getHours().toString().padStart(2,'0') + ':' + t.getMinutes().toString().padStart(2,'0');
    return '<div class="complaint-item">' + c.text + '<div class="meta">匿名 · ' + ts + '</div></div>';
  }).join('');
}

// ---- Report ----
function openReport() {
  var report = SB.Report.generate();
  var body = document.getElementById('report-body');
  body.innerHTML =
    '<div style="text-align:center;font-size:12px;color:#BDC3C7;margin-bottom:12px;">' + report.date + ' 摸鱼考勤</div>' +
    '<div class="report-stat"><span class="label">粉碎文件</span><span class="value">' + report.shred + ' 份</span></div>' +
    '<div class="report-stat"><span class="label">接住大饼</span><span class="value">' + report.catch + ' 个</span></div>' +
    '<div class="report-stat"><span class="label">摸鱼金币</span><span class="value">' + report.coins + ' 枚</span></div>' +
    '<div class="report-stat"><span class="label">工位冥想</span><span class="value">' + report.meditate + ' 秒</span></div>' +
    '<div class="report-stat"><span class="label">摸鱼次数</span><span class="value">' + report.sessions + ' 次</span></div>' +
    '<div class="report-message">' + report.message + '</div>';
  document.getElementById('modal-report').classList.remove('hidden');
}

// ---- Custom Name ----
function openCustomName() {
  var names = SB.Names.get();
  document.querySelectorAll('.custom-name-input').forEach(function(inp, i){ inp.value = names[i] || ''; });
  document.getElementById('modal-custom-name').classList.remove('hidden');
}

// ---- Update Menu UI ----
function updateMenuUI() {
  var count = SB.Achievements.getUnlockCount();
  var badge = document.getElementById('ach-badge');
  badge.textContent = count;
  badge.style.display = count > 0 ? 'flex' : 'none';
}

// ---- Init ----
function init() {
  initUI();
  bindEvents();
  updateMenuUI();
  document.addEventListener('click', function(){
    if(!window._audioWarm) {
      try {
        var ac = new (window.AudioContext || window.webkitAudioContext)();
        ac.resume();
      } catch(e) {}
      window._audioWarm = true;
    }
  }, {once:true});
  console.log('工位摸鱼日志 v1.0 已加载 — 把压力变烟花！');
}

SB.App = { init:init, goToMenu:goToMenu, startMode:startMode };

})(window.StressBuster);

document.addEventListener('DOMContentLoaded', function(){
  window.StressBuster.App.init();
});