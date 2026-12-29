/* ============ 地铁抢座大作战 · 玩法引擎与 UI ============ */
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = arr => arr[ri(0, arr.length - 1)];

/* ---------- 存档 ---------- */
const SAVE_KEY = 'subway-seat-rush-v1';
const defaultSave = () => ({
  coins: 100, stars: {},
  upg: { str: 0, react: 0, scan: 0, energy: 0, shoes: 0, luck: 0 },
  claimed: {},
  stats: { seats: 0, wins: 0, perfect: 0, predicts: 0, golden: 0, contest: 0, strongman: 0, master: 0, night: 0 },
  bestEndless: 0, mute: false,
});
let SV = defaultSave();
try { Object.assign(SV, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) { /* 新存档 */ }
SV.upg = Object.assign(defaultSave().upg, SV.upg);
SV.stats = Object.assign(defaultSave().stats, SV.stats);
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SV)); } catch (e) { /* 隐私模式 */ } };

/* ---------- 数据 ---------- */
const NPCS = {
  commuter: { name: '普通乘客', str: 20, run: 155 },
  worker:   { name: '年轻上班族', str: 40, run: 195 },
  student:  { name: '学生党', str: 25, run: 235 },
  fitness:  { name: '健身达人', str: 80, run: 165 },
  veteran:  { name: '老练通勤者', str: 90, run: 148 },
  strongman:{ name: '大力士', str: 150, run: 126 },
  master:   { name: '抢座大师', str: 200, run: 185 },
  granny:   { name: '买菜奶奶', str: 30, run: 136 },
};
const SEAT_VALUE = { normal: 18, window: 24, priority: 26, golden: 60 };
const SEAT_SCORE = { normal: 100, window: 120, priority: 130, golden: 400 };
const SEAT_NAME = { normal: '普通座', window: '靠窗座', priority: '爱心座', golden: '黄金座' };
const LINES = [
  { name: '普通通勤线', color: '#ff5a4e', pool: ['commuter'], count: [2, 2], mul: 1.00, accPen: 0, window: 5.5, golden: 0, goal: 3, foe: 'commuter', stations: ['起点站', '公园前', '文化宫', '中心医院', '老城口', '终点站'] },
  { name: '早高峰线', color: '#5aa7e8', pool: ['commuter', 'worker'], count: [2, 3], mul: 1.03, accPen: 0, window: 5.3, golden: 0, goal: 3, foe: 'worker', stations: ['早起站', '早餐街', '换乘口', '办公区', '打卡站', '公司站'] },
  { name: '商业中心线', color: '#4dd9c0', pool: ['worker', 'commuter'], count: [2, 3], mul: 1.06, accPen: 0.02, window: 5.2, golden: 0, goal: 3, foe: 'worker', stations: ['购物东', '商场口', '步行街', '咖啡巷', '商务楼', '金融城'] },
  { name: '学生专线', color: '#6cbf4a', pool: ['student', 'worker'], count: [3, 3], mul: 1.09, accPen: 0.02, window: 5.0, golden: 0, goal: 3, foe: 'student', stations: ['大学北', '学院路', '图书馆', '操场站', '宿舍区', '校门站'] },
  { name: '体育中心线', color: '#8a6fc9', pool: ['fitness', 'student'], count: [2, 3], mul: 1.12, accPen: 0.04, window: 5.0, golden: 0, goal: 3, foe: 'fitness', stations: ['体育馆', '健身房', '球场站', '游泳馆', '运动城', '冠军站'] },
  { name: '老城区线', color: '#ff8a5c', pool: ['granny', 'veteran', 'commuter'], count: [3, 4], mul: 1.15, accPen: 0.05, window: 4.8, golden: 0, goal: 3, foe: 'granny', stations: ['胡同口', '老茶馆', '旧书市', '城墙根', '集市站', '老街尾'] },
  { name: '购物中心线', color: '#ff9eb5', pool: ['granny', 'worker', 'student'], count: [3, 4], mul: 1.18, accPen: 0.06, window: 4.8, golden: 0.10, goal: 3, foe: 'granny', stations: ['超市东', '百货楼', '美食城', '影院站', '购物西', '血拼站'] },
  { name: '旅游专线', color: '#ffd23e', pool: ['veteran', 'student', 'commuter'], count: [3, 4], mul: 1.21, accPen: 0.07, window: 4.6, golden: 0.12, goal: 4, foe: 'veteran', stations: ['景点口', '博物馆', '古街站', '湖畔站', '山脚站', '游客中心'] },
  { name: '夜间线路', color: '#6a5aa8', night: true, pool: ['worker', 'veteran'], count: [3, 4], mul: 1.24, accPen: 0.08, window: 4.5, golden: 0.12, goal: 4, foe: 'veteran', stations: ['夜班车', '月光站', '星河口', '不夜城', '灯火站', '末班车'] },
  { name: '超级拥挤线', color: '#2bb39c', pool: ['commuter', 'worker', 'student', 'granny'], count: [4, 5], mul: 1.27, accPen: 0.09, window: 4.4, golden: 0.12, goal: 4, foe: 'worker', stations: ['人海站', '挤挤站', '推推站', '贴贴站', '满满站', '爆满站'] },
  { name: '快速通勤线', color: '#8fc452', pool: ['student', 'worker'], count: [3, 4], mul: 1.30, accPen: 0.10, window: 4.0, golden: 0.14, goal: 4, foe: 'student', stations: ['飞车站', '疾风站', '闪电口', '极速站', '冲刺站', '光速站'] },
  { name: '商务专线', color: '#a9744f', pool: ['veteran', 'worker'], count: [3, 4], mul: 1.33, accPen: 0.11, window: 4.0, golden: 0.14, goal: 4, foe: 'veteran', stations: ['CBD站', '写字楼', '会议厅', '谈判桌', '签约站', '上市站'] },
  { name: '体育竞技线', color: '#e0603a', pool: ['fitness', 'strongman'], count: [3, 4], mul: 1.36, accPen: 0.12, window: 4.0, golden: 0.15, goal: 4, foe: 'strongman', stations: ['力量站', '肌肉口', '爆发站', '极限口', '冠军路', '大力站'] },
  { name: '特殊车厢线', color: '#ff4f9a', pool: ['granny', 'veteran', 'fitness'], count: [3, 4], mul: 1.38, accPen: 0.12, window: 3.9, golden: 0.15, goal: 4, foe: 'granny', priority: true, stations: ['爱心站', '礼让口', '关怀站', '温暖口', '特殊厢', '和谐站'] },
  { name: '黄金座位线', color: '#e8b020', pool: ['worker', 'student', 'veteran'], count: [3, 4], mul: 1.40, accPen: 0.13, window: 3.8, golden: 0.35, goal: 4, foe: 'worker', stations: ['金砖站', '黄金口', '宝藏站', '金库口', '钻石站', '黄金乡'] },
  { name: '极限挑战线', color: '#8fa0ac', pool: ['commuter', 'worker', 'fitness'], count: [4, 5], mul: 1.42, accPen: 0.20, window: 3.7, golden: 0.16, goal: 4, foe: 'fitness', stations: ['迷雾站', '模糊口', '干扰站', '雪花口', '极限站', '盲区站'] },
  { name: '精英通勤线', color: '#7fc4e8', pool: ['veteran', 'strongman', 'worker'], count: [3, 4], mul: 1.44, accPen: 0.15, window: 3.6, golden: 0.18, goal: 4, foe: 'strongman', stations: ['精英站', '高手口', '大师路', '专家站', '王牌口', '精英城'] },
  { name: '地铁大师线', color: '#b98ae8', pool: ['strongman', 'veteran', 'fitness', 'worker'], count: [4, 5], mul: 1.47, accPen: 0.16, window: 3.5, golden: 0.20, goal: 4, foe: 'strongman', stations: ['大师站', '传说口', '史诗站', '王者口', '巅峰站', '大师城'] },
  { name: '终极线路', color: '#3a3a46', pool: ['master', 'strongman', 'veteran'], count: [3, 4], mul: 1.50, accPen: 0.18, window: 3.5, golden: 0.22, goal: 4, foe: 'master', boss: true, stations: ['终极站', '抢座口', '大师殿', '王者座', '巅峰口', '传说站'] },
];
const SHOP = [
  { id: 'str', name: '力量训练', desc: '抢座点击力度 +25%，对抗更猛', max: 3, costs: [150, 350, 700], icon: 'dumbbell' },
  { id: 'react', name: '反应神经', desc: '完美点击判定更宽，点击更有力', max: 3, costs: [200, 450, 900], icon: 'bolt' },
  { id: 'scan', name: '扫描精度', desc: '扫描仪预测准确率 +8%', max: 3, costs: [200, 500, 1000], icon: 'radar' },
  { id: 'energy', name: '扫描电池', desc: '每局扫描能量 +1', max: 2, costs: [250, 600], icon: 'battery' },
  { id: 'shoes', name: '疾跑跑鞋', desc: '跑向座位速度 +20%，抢占先机', max: 2, costs: [300, 700], icon: 'shoe' },
  { id: 'luck', name: '幸运徽章', desc: '黄金座位出现概率 +8%', max: 2, costs: [350, 800], icon: 'clover' },
];
const ACH = [
  { id: 'win1', name: '初次胜利', desc: '通关任意一条线路', reward: 100, goal: 1, get: s => s.stats.wins },
  { id: 'seat50', name: '抢座新手', desc: '累计抢到 50 个座位', reward: 150, goal: 50, get: s => s.stats.seats },
  { id: 'seat200', name: '车厢常客', desc: '累计抢到 200 个座位', reward: 300, goal: 200, get: s => s.stats.seats },
  { id: 'predict10', name: '神机妙算', desc: '累计预测下车成功 10 次', reward: 200, goal: 10, get: s => s.stats.predicts },
  { id: 'perfect', name: '完美三星', desc: '任意线路取得 3 星', reward: 200, goal: 1, get: s => s.stats.perfect },
  { id: 'golden5', name: '黄金猎人', desc: '累计抢到 5 个黄金座位', reward: 300, goal: 5, get: s => s.stats.golden },
  { id: 'contest20', name: '对抗高手', desc: '累计赢得 20 场抢座对抗', reward: 250, goal: 20, get: s => s.stats.contest },
  { id: 'strong', name: '力拔山河', desc: '在对抗中战胜大力士', reward: 400, goal: 1, get: s => s.stats.strongman },
  { id: 'night', name: '夜行乘客', desc: '通关夜间线路', reward: 200, goal: 1, get: s => s.stats.night },
  { id: 'end10', name: '高峰幸存者', desc: '无尽高峰撑过 10 站', reward: 300, goal: 10, get: s => s.bestEndless },
  { id: 'master', name: '抢座之王', desc: '通关终极线路，击败抢座大师', reward: 600, goal: 1, get: s => s.stats.master },
  { id: 'allup', name: '全副武装', desc: '所有升级达到满级', reward: 500, goal: 14, get: s => Object.values(s.upg).reduce((a, b) => a + b, 0) },
];

/* ---------- 音效 ---------- */
const AU = (() => {
  let ctx = null, master = null, musicGain = null, sfxGain = null, timer = null, step = 0, nextT = 0;
  const last = {};
  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = SV.mute ? 0 : 1; master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = 0.13; musicGain.connect(master);
    sfxGain = ctx.createGain(); sfxGain.gain.value = 0.5; sfxGain.connect(master);
    nextT = ctx.currentTime + 0.1;
    timer = setInterval(schedule, 110);
  }
  const MEL = [67, 0, 69, 71, 74, 0, 71, 69, 67, 0, 69, 71, 76, 74, 71, 69];
  const BASS = [43, 45, 47, 45];
  const f = m => 440 * Math.pow(2, (m - 69) / 12);
  function schedule() {
    if (!ctx) return;
    const dur = 60 / 116 / 2;
    while (nextT < ctx.currentTime + 0.25) {
      const m = MEL[step % 16];
      if (m) pluck(f(m), nextT, 0.2, musicGain, 'triangle', 0.5);
      if (step % 4 === 0) pluck(f(BASS[(step / 4) % 4]), nextT, 0.38, musicGain, 'sine', 0.7);
      if (step % 8 === 4) pluck(f(MEL[step % 16] || 74) * 2, nextT, 0.1, musicGain, 'sine', 0.14);
      step++; nextT += dur;
    }
  }
  function pluck(freq, t, dur, dest, type, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
  }
  function sweep(f0, f1, t, dur, type, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(t, dur, vol, freq) {
    const n = ctx.createBufferSource(), buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    n.buffer = buf;
    const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = freq || 1200;
    const g = ctx.createGain(); g.gain.value = vol;
    n.connect(fl); fl.connect(g); g.connect(sfxGain); n.start(t);
  }
  function sfx(name) {
    if (!ctx || SV.mute) return;
    const t = ctx.currentTime;
    if (last[name] && t - last[name] < 0.05) return;
    last[name] = t;
    switch (name) {
      case 'click': pluck(660, t, 0.08, sfxGain, 'triangle', 0.3); break;
      case 'tap': pluck(300 + Math.min(12, (B && B.contest ? B.contest.combo : 0)) * 30, t, 0.06, sfxGain, 'square', 0.14); noise(t, 0.04, 0.1, 900); break;
      case 'perfect': pluck(1046, t, 0.1, sfxGain, 'sine', 0.28); pluck(1568, t + 0.05, 0.12, sfxGain, 'sine', 0.22); break;
      case 'scan': sweep(400, 1600, t, 0.5, 'sine', 0.16); pluck(1200, t + 0.5, 0.1, sfxGain, 'triangle', 0.2); break;
      case 'door': pluck(988, t, 0.22, sfxGain, 'sine', 0.3); pluck(784, t + 0.24, 0.3, sfxGain, 'sine', 0.3); noise(t + 0.5, 0.4, 0.12, 700); break;
      case 'brake': noise(t, 0.7, 0.2, 2600); sweep(900, 200, t, 0.7, 'sawtooth', 0.06); break;
      case 'depart': sweep(120, 420, t, 0.8, 'sawtooth', 0.1); noise(t, 0.6, 0.12, 500); break;
      case 'sit': noise(t, 0.1, 0.25, 400); pluck(180, t, 0.1, sfxGain, 'sine', 0.3); break;
      case 'winseat': [523, 659, 784, 1046].forEach((fr, i) => pluck(fr, t + i * 0.08, 0.22, sfxGain, 'triangle', 0.32)); break;
      case 'lose': [330, 262, 196].forEach((fr, i) => pluck(fr, t + i * 0.14, 0.25, sfxGain, 'triangle', 0.28)); break;
      case 'coin': pluck(1046, t, 0.06, sfxGain, 'square', 0.12); pluck(1568, t + 0.05, 0.08, sfxGain, 'square', 0.1); break;
      case 'predict': [784, 988, 1319].forEach((fr, i) => pluck(fr, t + i * 0.06, 0.16, sfxGain, 'sine', 0.26)); break;
      case 'bad': pluck(220, t, 0.18, sfxGain, 'sawtooth', 0.2); pluck(160, t + 0.12, 0.2, sfxGain, 'sawtooth', 0.18); break;
      case 'contest': noise(t, 0.2, 0.35, 300); pluck(110, t, 0.2, sfxGain, 'sine', 0.4); pluck(110, t + 0.18, 0.2, sfxGain, 'sine', 0.35); break;
      case 'star': pluck(1318, t, 0.2, sfxGain, 'sine', 0.3); break;
      case 'error': pluck(180, t, 0.15, sfxGain, 'sawtooth', 0.2); break;
      case 'unlock': [523, 659, 784, 1046].forEach((fr, i) => pluck(fr, t + i * 0.09, 0.2, sfxGain, 'triangle', 0.3)); break;
      case 'win': [523, 659, 784, 1046, 1318].forEach((fr, i) => pluck(fr, t + i * 0.12, 0.3, sfxGain, 'triangle', 0.35)); break;
      case 'loselevel': [392, 330, 262, 196].forEach((fr, i) => pluck(fr, t + i * 0.16, 0.3, sfxGain, 'triangle', 0.3)); break;
    }
  }
  function setMute(m) { if (master) master.gain.value = m ? 0 : 1; }
  return { init, sfx, setMute };
})();

/* ---------- 屏幕管理 ---------- */
let screen = 'loading';
function show(id) {
  screen = id;
  $$('.screen').forEach(s => s.classList.toggle('hidden', s.id !== 'screen-' + id));
  if (id === 'menu') refreshMenu();
  if (id === 'levels') buildLevels();
  if (id === 'shop') buildShop();
  if (id === 'ach') buildAch();
  refreshCoins();
}
function refreshCoins() {
  ['menu-coins', 'levels-coins', 'shop-coins', 'ach-coins'].forEach(i => { const e = $('#' + i); if (e) e.textContent = SV.coins; });
}
let toastTimer = null;
function toast(msg) {
  const e = $('#toast');
  e.textContent = msg; e.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => e.classList.add('hidden'), 2200);
}
function muteIcon() {
  const on = !SV.mute;
  $$('.mute-btn').forEach(b => {
    b.innerHTML = on
      ? '<svg viewBox="0 0 24 24"><path d="M4 9 v6 h4 l5 4 V5 L8 9 Z" fill="#33323e"/><path d="M16 9 q3 3 0 6 M18.5 7 q5 5 0 10" fill="none" stroke="#33323e" stroke-width="2" stroke-linecap="round"/></svg>'
      : '<svg viewBox="0 0 24 24"><path d="M4 9 v6 h4 l5 4 V5 L8 9 Z" fill="#9a9aa6"/><path d="M16 9 l6 6 M22 9 l-6 6" stroke="#e0603a" stroke-width="2.5" stroke-linecap="round"/></svg>';
    b.title = on ? '声音：开' : '声音：关';
  });
}

/* ---------- 主菜单 / 线路 / 商店 / 成就 ---------- */
function refreshMenu() {
  const next = LINES.findIndex((l, i) => !SV.stars[i]);
  $('#adventure-sub').textContent = next === -1 ? '全部通关 · 自由重温' : (next + 1) + '号线 · ' + LINES[next].name;
  $('#endless-sub').textContent = '最佳 ' + SV.bestEndless + ' 站';
}
function buildLevels() {
  const row = $('#level-row'); row.innerHTML = '';
  LINES.forEach((lv, i) => {
    const locked = i > 0 && !SV.stars[i - 1];
    const card = document.createElement('button');
    card.className = 'level-card' + (locked ? ' locked' : '');
    const cv = document.createElement('canvas'); cv.width = 380; cv.height = 220;
    ART.thumb(cv, Object.assign({ num: i + 1 }, lv));
    card.appendChild(cv);
    if (lv.night) { const n = document.createElement('span'); n.className = 'lc-night'; n.textContent = '夜班'; card.appendChild(n); }
    if (lv.boss) { const n = document.createElement('span'); n.className = 'lc-boss'; n.textContent = 'BOSS'; card.appendChild(n); }
    const nm = document.createElement('span'); nm.className = 'lc-name'; nm.textContent = (i + 1) + '号线 ' + lv.name; card.appendChild(nm);
    const st = document.createElement('span'); st.className = 'lc-stars';
    const got = SV.stars[i] || 0;
    st.innerHTML = [0, 1, 2].map(k => '<span class="st' + (k < got ? '' : ' off') + '">★</span>').join('') + '<span class="num">' + got + '/3</span>';
    card.appendChild(st);
    if (locked) {
      const lk = document.createElement('span'); lk.className = 'lock';
      lk.innerHTML = '<svg viewBox="0 0 40 40"><rect x="8" y="17" width="24" height="18" rx="5" fill="#b8c4cc" stroke="#33323e" stroke-width="3"/><path d="M13 17 v-5 a7 7 0 0 1 14 0 v5" fill="none" stroke="#33323e" stroke-width="4"/><circle cx="20" cy="26" r="3" fill="#33323e"/></svg>';
      card.appendChild(lk);
    }
    card.onclick = () => {
      AU.init(); AU.sfx('click');
      if (locked) { AU.sfx('error'); toast('先通关上一条线路才能解锁哦'); return; }
      startBattle({ mode: 'level', li: i });
    };
    row.appendChild(card);
  });
}
function buildShop() {
  const g = $('#shop-grid'); g.innerHTML = '';
  SHOP.forEach(it => {
    const tier = SV.upg[it.id], maxed = tier >= it.max;
    const card = document.createElement('div'); card.className = 'shop-card';
    const cv = document.createElement('canvas'); cv.width = 96; cv.height = 96;
    ART.icon(cv, it.icon);
    card.appendChild(cv);
    card.insertAdjacentHTML('beforeend', '<h3>' + it.name + '</h3><p>' + it.desc + '</p><span class="tier">' + '●'.repeat(tier) + '○'.repeat(it.max - tier) + ' 等级 ' + tier + '/' + it.max + '</span>');
    if (maxed) card.insertAdjacentHTML('beforeend', '<span class="owned">已满级</span>');
    else {
      const cost = it.costs[tier];
      const btn = document.createElement('button'); btn.className = 'buy';
      btn.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#ffd23e" stroke="#33323e" stroke-width="2"/><circle cx="12" cy="12" r="5" fill="none" stroke="#e8a020" stroke-width="2"/></svg>' + cost;
      btn.disabled = SV.coins < cost;
      btn.onclick = () => {
        if (SV.coins < cost) { AU.sfx('error'); return; }
        SV.coins -= cost; SV.upg[it.id]++; persist();
        AU.sfx('unlock'); toast(it.name + ' 升级到 ' + SV.upg[it.id] + ' 级！');
        buildShop(); refreshCoins();
      };
      card.appendChild(btn);
    }
    g.appendChild(card);
  });
}
function buildAch() {
  const list = $('#ach-list'); list.innerHTML = '';
  ACH.forEach(a => {
    const cur = Math.min(a.get(SV), a.goal), done = cur >= a.goal, claimed = SV.claimed[a.id];
    const row = document.createElement('div'); row.className = 'ach-row';
    const cv = document.createElement('canvas'); cv.width = 56; cv.height = 56; cv.className = 'a-ic';
    ART.icon(cv, 'trophy');
    row.appendChild(cv);
    const body = document.createElement('div'); body.className = 'a-body';
    body.innerHTML = '<h3>' + a.name + '</h3><p>' + a.desc + ' · 奖励 ' + a.reward + ' 金币</p><div class="a-bar"><i style="width:' + (cur / a.goal * 100) + '%"></i></div>';
    row.appendChild(body);
    if (claimed) row.insertAdjacentHTML('beforeend', '<span class="a-done">已领取</span>');
    else {
      const btn = document.createElement('button'); btn.className = 'a-claim'; btn.textContent = done ? '领取 ' + a.reward : cur + '/' + a.goal;
      btn.disabled = !done;
      btn.onclick = () => { SV.claimed[a.id] = true; SV.coins += a.reward; persist(); AU.sfx('coin'); toast('+' + a.reward + ' 金币！'); buildAch(); refreshCoins(); };
      row.appendChild(btn);
    }
    list.appendChild(row);
  });
}

/* ---------- 战斗 ---------- */
const W = 1280, H = 720;
const SEAT_X = i => 292 + i * 92;
const SEAT_Y = 566;
const SIT_Y = 562;
const AISLE_Y = 614;
const cv = $('#game-canvas'), cx = cv.getContext('2d');
let RS = 1;
function fitCanvas() {
  RS = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W * RS; cv.height = H * RS;
  const stage = $('#stage');
  stage.style.fontSize = (stage.clientWidth / W * 16) + 'px';
}
let B = null;
const tapPower = () => 5.5 + SV.upg.str * 1.5 + SV.upg.react * 0.4;
const perfectWin = () => 0.12 + SV.upg.react * 0.03;
const scanAcc = extra => clamp(0.72 + SV.upg.scan * 0.08 - (B.line ? B.line.accPen : 0) + (extra || 0), 0.3, 0.97);
const playerSpeed = () => 265 * (1 + SV.upg.shoes * 0.2);

function startBattle(opt) {
  const li = opt.mode === 'level' ? opt.li : 0;
  const line = LINES[li];
  B = {
    mode: opt.mode, li, line,
    t: 0, elapsed: 0, speed: 1, paused: false, over: false,
    phase: 'arrive', phaseT: 0,
    station: 0,
    seats: [], npcs: [], exits: [],
    player: { x: 176, state: 'stand', dir: 1, seatIdx: null, seed: rnd(0, 6) },
    target: null, pred: null,
    contest: null,
    energy: 2 + SV.upg.energy, scanAnim: null,
    score: 0, coins: 0, seatsWon: 0, predictsOK: 0, predictsBad: 0,
    contestWins: 0, contestLost: 0, perfects: 0,
    hearts: 3, wonThisStation: false,
    scroll: 0, trainSpd: 380, door: 0, shake: 0,
    parts: [], texts: [],
    rushGrace: 0,
  };
  // 座位类型
  for (let i = 0; i < 8; i++) {
    let type = 'normal';
    if (i === 0 || (line.priority && i === 1)) type = 'priority';
    else if (i === 6 || i === 7) type = 'window';
    B.seats.push({ x: SEAT_X(i), type, occ: null, aura: null, revealed: false, glow: 0 });
  }
  const gChance = line.golden + SV.upg.luck * 0.08;
  const gCount = line.golden >= 0.3 ? ri(2, 3) : (Math.random() < gChance ? 1 : 0);
  const gIdx = [2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, gCount);
  gIdx.forEach(i => { if (Math.random() < gChance || gCount > 1) B.seats[i].type = 'golden'; });
  // 初始乘客
  B.seats.forEach(s => {
    if (Math.random() < 0.88) s.occ = { type: pick(line.pool.concat(['commuter', 'granny'])), seed: rnd(0, 6), alight: false, fidget: false };
  });
  $('#battle-tag').textContent = opt.mode === 'level' ? (li + 1) + '号线 · ' + line.name : '无尽高峰 · 第 1 站';
  $('#station-flags').innerHTML = (opt.mode === 'level' ? line.stations : ['∞']).map((n, i) => '<i style="left:' + ((i + 0.5) / (opt.mode === 'level' ? 6 : 1) * 100) + '%" title="' + n + '"></i>').join('');
  $('#station-fill').style.width = '0%';
  $('#btn-speed').textContent = '1×';
  $('#overlay-pause').classList.add('hidden');
  $('#overlay-result').classList.add('hidden');
  $('#banner').classList.add('hidden');
  $('#hearts').style.display = opt.mode === 'endless' ? '' : 'none';
  show('battle');
  fitCanvas();
  if (window.innerHeight > window.innerWidth && window.innerWidth < 820) $('#rotate-hint').classList.remove('hidden');
  startStation(true);
}
function startStation(first) {
  const line = B.line;
  // 玩家让出上一站座位
  if (B.player.seatIdx != null) {
    B.seats[B.player.seatIdx].occ = null;
    B.player.seatIdx = null;
  }
  B.player.state = 'stand'; B.player.x = 176; B.player.dir = 1;
  B.target = null; B.pred = null; B.contest = null; B.wonThisStation = false;
  B.npcs = []; B.exits = []; B.rushGrace = 0;
  B.seats.forEach(s => { s.aura = null; s.revealed = false; s.glow = 0; });
  // 决定下车乘客（至少 1 人）
  const occSeats = B.seats.filter(s => s.occ);
  occSeats.forEach(s => { s.occ.alight = Math.random() < 0.42; s.occ.fidget = false; });
  if (occSeats.length && !occSeats.some(s => s.occ.alight)) pick(occSeats).occ.alight = true;
  if (!occSeats.length) { /* 全空也正常 */ }
  // 门外候车 NPC
  const effLine = B.mode === 'endless' ? LINES[Math.min(18, Math.floor(B.station / 2))] : line;
  const count = ri(effLine.count[0], effLine.count[1]);
  for (let i = 0; i < count; i++) {
    const type = pick(effLine.pool);
    const side = i % 2;
    B.npcs.push({
      type, str: NPCS[type].str, run: NPCS[type].run * (0.9 + effLine.mul * 0.1),
      x: side ? 1200 : 80, state: 'wait', target: null, seatIdx: null,
      dir: side ? -1 : 1, seed: rnd(0, 6), side, arrived: false,
    });
  }
  B.phase = 'arrive'; B.phaseT = 0;
  const stName = B.mode === 'level' ? line.stations[B.station] : '高峰第 ' + (B.station + 1) + ' 站';
  B.stationName = stName;
  banner(stName + ' 到了');
  AU.sfx('brake');
  updateHUD();
}
function banner(txt) {
  const e = $('#banner');
  e.textContent = txt;
  e.classList.remove('hidden');
  e.style.animation = 'none'; void e.offsetWidth; e.style.animation = '';
  clearTimeout(e._t);
  e._t = setTimeout(() => e.classList.add('hidden'), 2200);
}
function addParts(x, y, n, col, spd, kind) {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, Math.PI * 2), v = rnd(spd * 0.3, spd);
    B.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - spd * 0.4, r: rnd(3, 7), col, t: 0, life: rnd(0.4, 0.8), kind: kind || 'circle' });
  }
}
function addText(x, y, txt, col) { B.texts.push({ x, y, txt, col, t: 0 }); }

function doScan() {
  if (!B || B.over || B.paused) return;
  if (!['scan', 'doors', 'rush'].includes(B.phase) || B.contest) { AU.sfx('error'); return; }
  if (B.energy <= 0) { AU.sfx('error'); toast('扫描能量用完了，去商店升级电池吧'); return; }
  B.energy--;
  B.scanAnim = { t: 0, dur: 0.85, extra: B.phase === 'scan' ? 0 : 0.08 };
  AU.sfx('scan');
  updateHUD();
}
function revealScan(extra) {
  const acc = scanAcc(extra);
  B.seats.forEach(s => {
    s.revealed = true;
    if (!s.occ) { s.aura = 'green'; return; }
    if (s.type === 'golden') { s.aura = 'gold'; return; }
    if (Math.random() < 0.12) { s.aura = 'yellow'; return; }
    const truth = s.occ.alight;
    const right = Math.random() < acc;
    const says = right ? truth : !truth;
    s.aura = says ? 'green' : 'red';
  });
}
function markSeat(i) {
  if (!B || B.over || B.paused) return;
  const s = B.seats[i];
  if (B.phase === 'scan') {
    B.target = i;
    if (s.occ) {
      B.pred = { idx: i, hadOcc: true };
      addText(s.x, SEAT_Y - 170, '预测目标！', '#ffd23e');
    } else {
      B.pred = { idx: i, hadOcc: false };
      addText(s.x, SEAT_Y - 170, '目标座位', '#7ce8d4');
    }
    AU.sfx('click');
  } else if (B.phase === 'doors' || B.phase === 'rush') {
    if (B.contest) return;
    if (s.occ && !(B.player.seatIdx === i)) { AU.sfx('error'); toast('这个座位有人啦'); return; }
    B.target = i;
    if (B.player.state === 'stand' || B.player.state === 'sad') { B.player.state = 'run'; B.player.dir = s.x > B.player.x ? 1 : -1; }
    AU.sfx('click');
  }
}
function resolvePrediction() {
  if (!B.pred || !B.pred.hadOcc) return;
  const s = B.seats[B.pred.idx];
  // 该座位原乘客是否下车（在 doors 开始前 occ 还在）
  if (B.pred.alight) {
    B.score += 100; B.predictsOK++; SV.stats.predicts++;
    addText(s.x, SEAT_Y - 140, '预测成功 +100', '#6cbf4a');
    AU.sfx('predict');
  } else {
    B.score = Math.max(0, B.score - 30); B.predictsBad++;
    addText(s.x, SEAT_Y - 140, '预测失误 -30', '#ff5a4e');
    AU.sfx('bad');
  }
}
function openDoors() {
  // 记录预测结果（趁 occ 还在）
  if (B.pred && B.pred.hadOcc) {
    const s = B.seats[B.pred.idx];
    B.pred.alight = s.occ ? s.occ.alight : false;
  }
  resolvePrediction();
  B.phase = 'doors'; B.phaseT = 0;
  AU.sfx('door');
  // 下车乘客
  B.seats.forEach(s => {
    if (s.occ && s.occ.alight) {
      const doorX = s.x < 640 ? 140 : 1140;
      B.exits.push({ type: s.occ.type, x: s.x, y: SIT_Y, dir: doorX > s.x ? 1 : -1, doorX, t: 0, seed: s.occ.seed });
      s.occ = null; s.glow = 1;
    }
  });
  // NPC 选座
  const empties = B.seats.map((s, i) => ({ s, i })).filter(o => !o.s.occ);
  const sorted = B.npcs.slice().sort((a, b) => b.str - a.str);
  const taken = new Set();
  sorted.forEach(n => {
    let best = null, bestScore = -1e9;
    empties.forEach(({ s, i }) => {
      if (taken.has(i)) return;
      let v = SEAT_VALUE[s.type] * 2 - Math.abs(n.x - s.x) * 0.06 + rnd(0, 14);
      if (n.type === 'granny' && s.type === 'priority') v += 70;
      if (n.type === 'master' && s.type === 'golden') v += 90;
      if (n.type === 'veteran' && s.type === 'golden') v += 40;
      if (v > bestScore) { bestScore = v; best = i; }
    });
    if (best != null) { taken.add(best); n.target = best; n.state = 'run'; n.dir = B.seats[best].x > n.x ? 1 : -1; }
    else { n.state = 'sad'; }
  });
  // 玩家冲向目标
  if (B.target != null && !B.seats[B.target].occ) {
    B.player.state = 'run';
    B.player.dir = B.seats[B.target].x > B.player.x ? 1 : -1;
  } else if (B.target == null) {
    toast('点击一个空座位，冲过去抢！');
  }
  updateHUD();
}
function startContest(seatIdx, npc, headStartWho) {
  const s = B.seats[seatIdx];
  B.contest = {
    seatIdx, npc, pProg: headStartWho === 'p' ? 10 : 0, nProg: headStartWho === 'n' ? 10 : 0,
    time: 6.5, ringT: 0, combo: 0, taps: 0, perfects: 0,
    rate: (8 + npc.str * 0.13) * B.line.mul,
  };
  B.player.state = 'push'; B.player.x = s.x - 40; B.player.dir = 1;
  npc.state = 'push'; npc.x = s.x + 40; npc.dir = -1; npc.arrived = true;
  B.phase = 'contest'; B.phaseT = 0;
  AU.sfx('contest');
  banner('抢座对抗！');
  addText(s.x, SEAT_Y - 180, 'VS ' + NPCS[npc.type].name, '#ff8a5c');
  $('#tap-btn').classList.remove('hidden');
  updateHUD();
}
function doTap() {
  if (!B || !B.contest || B.paused || B.over) return;
  const ct = B.contest;
  const scale = 1.6 - ct.ringT;
  const perfect = Math.abs(scale - 1) <= perfectWin();
  ct.taps++; ct.combo++;
  let gain = tapPower();
  if (perfect) { gain *= 2; ct.perfects++; B.perfects++; B.score += 10; addText(B.player.x, AISLE_Y - 150, '完美 ×2！', '#ffd23e'); AU.sfx('perfect'); }
  else AU.sfx('tap');
  ct.pProg = Math.min(100, ct.pProg + gain);
  const btn = $('#tap-btn');
  btn.classList.remove('pulse'); void btn.offsetWidth; btn.classList.add('pulse');
  addParts(B.player.x + 20, AISLE_Y - 70, perfect ? 6 : 2, perfect ? '#ffd23e' : '#ff8a5c', 120, perfect ? 'star' : 'circle');
  if (ct.pProg >= 100) endContest(true);
}
function endContest(playerWin) {
  const ct = B.contest;
  const s = B.seats[ct.seatIdx];
  const npc = ct.npc;
  B.contest = null;
  $('#tap-btn').classList.add('hidden');
  if (playerWin) {
    npc.state = 'sad'; npc.x = s.x + 70; npc.dir = -1;
    B.player.state = 'sit'; B.player.seatIdx = ct.seatIdx;
    s.occ = { type: 'player', seed: B.player.seed };
    winSeat(ct.seatIdx, true);
    B.contestWins++; SV.stats.contest++;
    if (npc.type === 'strongman') SV.stats.strongman++;
    if (npc.type === 'master') SV.stats.master++;
    B.shake = 8;
    addParts(s.x, SIT_Y - 60, 18, '#ffd23e', 240, 'star');
    AU.sfx('winseat');
  } else {
    B.player.state = 'sad'; B.player.x = s.x - 70; B.player.dir = 1;
    npc.state = 'sit'; npc.seatIdx = ct.seatIdx;
    s.occ = { type: npc.type, seed: npc.seed };
    B.contestLost++;
    addText(s.x, SEAT_Y - 140, '被挤开了…', '#ff5a4e');
    AU.sfx('lose');
  }
  B.phase = 'settle'; B.phaseT = 0;
  updateHUD();
}
function winSeat(idx, contested) {
  const s = B.seats[idx];
  const coin = Math.round(SEAT_VALUE[s.type] * (1 + B.li * 0.06));
  B.coins += coin; B.seatsWon++; B.wonThisStation = true;
  B.score += SEAT_SCORE[s.type];
  SV.stats.seats++;
  if (s.type === 'golden') { SV.stats.golden++; addText(s.x, SEAT_Y - 170, '黄金座 +300！', '#ffd23e'); }
  addText(s.x, SEAT_Y - 130, '+' + coin + ' 金币', '#ffd23e');
  if (!contested) { AU.sfx('winseat'); addParts(s.x, SIT_Y - 60, 12, '#7ce8d4', 200, 'star'); }
  AU.sfx('coin');
}
function playerSit(idx) {
  const s = B.seats[idx];
  B.player.state = 'sit'; B.player.seatIdx = idx; B.player.x = s.x;
  s.occ = { type: 'player', seed: B.player.seed };
  winSeat(idx, false);
  AU.sfx('sit');
  B.phase = 'settle'; B.phaseT = 0;
  updateHUD();
}
function npcSit(n, idx) {
  const s = B.seats[idx];
  n.state = 'sit'; n.seatIdx = idx; n.x = s.x;
  s.occ = { type: n.type, seed: n.seed };
  AU.sfx('sit');
}
function update(dt) {
  if (B.over) return;
  B.t += dt; B.elapsed += dt; B.phaseT += dt;
  B.shake = Math.max(0, B.shake - dt * 30);
  const line = B.line;
  // 扫描动画
  if (B.scanAnim) {
    B.scanAnim.t += dt;
    if (B.scanAnim.t >= B.scanAnim.dur) { revealScan(B.scanAnim.extra); B.scanAnim = null; }
  }
  // 门 & 列车
  const doorTarget = ['doors', 'rush', 'contest'].includes(B.phase) ? 1 : 0;
  B.door += (doorTarget - B.door) * Math.min(1, dt * 5);
  if (B.phase === 'arrive') B.trainSpd = Math.max(0, 380 * (1 - B.phaseT / 1.2));
  else if (B.phase === 'depart') B.trainSpd = Math.min(380, 380 * (B.phaseT / 1.2));
  else B.trainSpd = 0;
  B.scroll += B.trainSpd * dt;
  // 粒子 / 浮字
  for (let i = B.parts.length - 1; i >= 0; i--) {
    const p = B.parts[i]; p.t += dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt;
    if (p.t >= p.life) B.parts.splice(i, 1);
  }
  for (let i = B.texts.length - 1; i >= 0; i--) {
    const t = B.texts[i]; t.t += dt; t.y -= 40 * dt;
    if (t.t > 1.1) B.texts.splice(i, 1);
  }
  // 下车乘客移动
  for (let i = B.exits.length - 1; i >= 0; i--) {
    const e = B.exits[i]; e.t += dt;
    if (e.y < AISLE_Y) { e.y = Math.min(AISLE_Y, e.y + 120 * dt); }
    else {
      e.x += e.dir * 170 * dt;
      if ((e.dir > 0 && e.x >= e.doorX) || (e.dir < 0 && e.x <= e.doorX)) {
        e.fade = (e.fade || 0) + dt * 2;
        if (e.fade >= 1) B.exits.splice(i, 1);
      }
    }
  }
  switch (B.phase) {
    case 'arrive':
      if (B.phaseT >= 1.3) {
        B.phase = 'scan'; B.phaseT = 0;
        B.seats.forEach(s => { if (s.occ && s.occ.alight) s.occ.fidget = true; });
        updateHUD();
      }
      break;
    case 'scan':
      if (B.phaseT >= (B.mode === 'endless' ? LINES[Math.min(18, Math.floor(B.station / 2))].window : line.window)) openDoors();
      break;
    case 'doors':
      if (B.phaseT >= 1.0) { B.phase = 'rush'; B.phaseT = 0; updateHUD(); }
      break;
    case 'rush':
    case 'contest':
      updateRush(dt);
      break;
    case 'settle':
      if (B.phaseT >= 1.7) { B.phase = 'depart'; B.phaseT = 0; AU.sfx('depart'); updateHUD(); }
      break;
    case 'depart':
      if (B.phaseT >= 1.5) nextStation();
      break;
  }
  updateHUD();
}
function updateRush(dt) {
  const ct = B.contest;
  // 玩家移动
  const pl = B.player;
  if (pl.state === 'run' && B.target != null) {
    const tx = B.seats[B.target].x;
    const d = tx - pl.x;
    pl.dir = d > 0 ? 1 : -1;
    const step = playerSpeed() * dt;
    if (Math.abs(d) <= step + 4) {
      pl.x = tx;
      const s = B.seats[B.target];
      if (ct && ct.seatIdx === B.target) { pl.state = 'push'; pl.x = tx - 40; pl.dir = 1; }
      else if (!s.occ) {
        const rival = B.npcs.find(n => n.target === B.target && (n.state === 'run' || n.state === 'push'));
        if (rival) startContest(B.target, rival, 'p');
        else playerSit(B.target);
      } else {
        pl.state = 'sad';
        addText(pl.x, AISLE_Y - 140, '慢了一步！', '#ff5a4e');
        AU.sfx('error');
        B.target = null;
        setTimeout(() => { if (B && B.player.state === 'sad' && !B.contest && B.phase === 'rush') B.player.state = 'stand'; }, 600);
      }
    } else pl.x += Math.sign(d) * step;
  }
  // NPC 移动
  B.npcs.forEach(n => {
    if (n.state !== 'run') return;
    const tx = B.seats[n.target].x;
    const d = tx - n.x;
    n.dir = d > 0 ? 1 : -1;
    const step = n.run * dt;
    if (Math.abs(d) <= step + 4) {
      n.x = tx; n.arrived = true;
      const s = B.seats[n.target];
      if (ct && ct.seatIdx === n.target) { n.state = 'push'; n.x = tx + 40; n.dir = -1; }
      else if (!s.occ) {
        if (B.target === n.target && (pl.state === 'run' || pl.state === 'push' || pl.state === 'stand')) {
          startContest(n.target, n, 'n');
        } else npcSit(n, n.target);
      } else {
        // 座位被占，重新找
        const free = B.seats.map((ss, i) => ({ ss, i })).filter(o => !o.ss.occ && !B.npcs.some(m => m !== n && m.target === o.i && (m.state === 'run' || m.state === 'sit' || m.state === 'push')) && B.target !== o.i);
        if (free.length) { const f = pick(free); n.target = f.i; n.dir = f.ss.x > n.x ? 1 : -1; }
        else { n.state = 'sad'; n.target = null; }
      }
    } else n.x += Math.sign(d) * step;
  });
  // 对抗进行
  if (ct) {
    ct.time -= dt;
    ct.ringT = (ct.ringT + dt / 0.85) % 1;
    const npcMoving = ct.npc.state === 'run';
    ct.nProg = Math.min(100, ct.nProg + ct.rate * dt * (npcMoving ? 0.5 : 1));
    // 完美圈 DOM
    const ring = $('#tap-ring');
    if (ring) ring.style.transform = 'translate(-50%,-50%) scale(' + (1.6 - ct.ringT).toFixed(3) + ')';
    if (ct.nProg >= 100) endContest(false);
    else if (ct.time <= 0) endContest(ct.pProg >= ct.nProg);
  } else {
    // 无对抗时的收尾
    const allDone = B.npcs.every(n => n.state !== 'run' && n.state !== 'wait');
    const playerDone = pl.state === 'sit' || pl.state === 'sad' || pl.state === 'stand';
    if (B.phase === 'rush') {
      if (pl.state === 'sit') { /* playerSit 已切 settle */ }
      else if (allDone && playerDone) {
        B.rushGrace += dt;
        if (B.rushGrace > 1.2) { B.phase = 'settle'; B.phaseT = 0; updateHUD(); }
      } else B.rushGrace = 0;
      // 玩家站着不选座超时
      if (B.phaseT > 8 && pl.state !== 'run') { B.phase = 'settle'; B.phaseT = 0; updateHUD(); }
    }
  }
}
function nextStation() {
  if (B.mode === 'level') {
    B.station++;
    if (B.station >= 6) { endBattle(B.seatsWon >= B.line.goal); return; }
    startStation(false);
  } else {
    if (!B.wonThisStation) {
      B.hearts--;
      addText(640, 300, '错过座位 −1 ❤', '#ff5a4e');
      AU.sfx('bad');
      if (B.hearts <= 0) { endBattle(false); return; }
    }
    B.station++;
    SV.bestEndless = Math.max(SV.bestEndless, B.station);
    $('#battle-tag').textContent = '无尽高峰 · 第 ' + (B.station + 1) + ' 站';
    startStation(false);
  }
}
function endBattle(win) {
  if (B.over) return;
  B.over = true;
  $('#tap-btn').classList.add('hidden');
  const panel = $('#overlay-result');
  const starsEl = $('#result-stars');
  const lines = $('#result-lines');
  let stars = 0, bonus = 0;
  if (B.mode === 'level') {
    if (win) {
      stars = 1 + (B.predictsOK >= 2 ? 1 : 0) + (B.contestLost === 0 ? 1 : 0);
      SV.stars[B.li] = Math.max(SV.stars[B.li] || 0, stars);
      SV.stats.wins++;
      if (stars === 3) SV.stats.perfect++;
      if (B.line.night) SV.stats.night++;
      if (B.li === 18) SV.stats.master = Math.max(SV.stats.master, 1);
      bonus = 40 + B.li * 12 + stars * 15;
    }
    $('#result-title').textContent = win ? '到站胜利！' : '没抢到足够的座位…';
    $('#btn-result-next').style.display = win && B.li < LINES.length - 1 ? '' : 'none';
    starsEl.style.display = '';
    lines.innerHTML =
      '<div><span>抢到座位</span><b>' + B.seatsWon + ' / ' + B.line.goal + '</b></div>' +
      '<div><span>预测下车成功</span><b>' + B.predictsOK + ' 次</b></div>' +
      '<div><span>对抗获胜</span><b>' + B.contestWins + ' 场</b></div>' +
      '<div><span>完美点击</span><b>' + B.perfects + ' 次</b></div>' +
      '<div><span>最终得分</span><b>' + B.score + '</b></div>';
  } else {
    SV.bestEndless = Math.max(SV.bestEndless, B.station);
    bonus = B.station * 10;
    $('#result-title').textContent = '撑过了 ' + B.station + ' 站！';
    starsEl.style.display = 'none';
    $('#btn-result-next').style.display = 'none';
    lines.innerHTML =
      '<div><span>抢到座位</span><b>' + B.seatsWon + '</b></div>' +
      '<div><span>历史最佳</span><b>' + SV.bestEndless + ' 站</b></div>' +
      '<div><span>最终得分</span><b>' + B.score + '</b></div>';
  }
  const total = B.coins + bonus;
  SV.coins += total;
  persist();
  $('#result-coins').textContent = '+' + total;
  Array.from(starsEl.children).forEach(s => s.classList.remove('on'));
  panel.classList.remove('hidden');
  if (win || B.mode === 'endless') AU.sfx('win'); else AU.sfx('loselevel');
  if (B.mode === 'level' && win) {
    for (let i = 0; i < stars; i++) setTimeout(() => { starsEl.children[i].classList.add('on'); AU.sfx('star'); }, 400 + i * 350);
  }
  refreshCoins();
}

/* ---------- HUD ---------- */
const HINTS = {
  arrive: '列车进站中…',
  scan: '按 S 或点「扫描」查看座位情报，点击座位标记预测目标（预测下车成功 +100）',
  doors: '车门开了！看准空座，点击它冲过去！',
  rush: '点击空座位冲过去抢！有人争就拼命点「抢！」',
  contest: '疯狂点击「抢！」按钮（或空格），金圈对齐时点击 = 完美 ×2！',
  settle: '本站结束…',
  depart: '列车出发，下一站…',
};
function updateHUD() {
  if (!B) return;
  $('#score-num').textContent = B.score;
  $('#seat-num').textContent = B.mode === 'level' ? B.seatsWon + '/' + B.line.goal : B.seatsWon;
  $('#energy-pips').innerHTML = Array.from({ length: 2 + SV.upg.energy }, (_, i) => '<i class="' + (i < B.energy ? 'on' : '') + '"></i>').join('');
  $('#btn-scan').classList.toggle('empty', B.energy <= 0);
  const total = B.mode === 'level' ? 6 : Math.max(6, B.station + 2);
  const frac = clamp((B.station + (['depart', 'settle'].includes(B.phase) ? 0.9 : 0.3)) / total, 0, 1);
  $('#station-fill').style.width = (frac * 100) + '%';
  const head = $('.station-head'); if (head) head.style.left = (frac * 100) + '%';
  $('#phase-hint').textContent = HINTS[B.phase] || '';
  $('#btn-open').classList.toggle('hidden', B.phase !== 'scan');
  $('#hearts').innerHTML = B.mode === 'endless' ? '❤'.repeat(B.hearts) + '<span class="off">' + '❤'.repeat(3 - B.hearts) + '</span>' : '';
  $('#led-hud').textContent = B.stationName || '';
}

/* ---------- 渲染 ---------- */
function render() {
  cx.setTransform(RS, 0, 0, RS, 0, 0);
  cx.clearRect(0, 0, W, H);
  cx.save();
  if (B.shake > 0) cx.translate(rnd(-B.shake, B.shake) * 0.5, rnd(-B.shake, B.shake) * 0.5);
  const stopped = ['scan', 'doors', 'rush', 'contest', 'settle'].includes(B.phase);
  const waiters = B.npcs.filter(n => n.state === 'wait').length;
  ART.carriage(cx, W, H, B.t, {
    door: B.door, scroll: B.scroll, stopped, night: B.line.night,
    lineCol: B.line.color, sway: B.trainSpd / 380,
    led: '下一站：' + (B.stationName || ''), stationName: B.stationName,
    stationIdx: B.station % 8, platformCrowd: stopped ? waiters : 0,
  });
  // 座位
  B.seats.forEach((s, i) => {
    cx.save(); cx.translate(s.x, SEAT_Y);
    ART.seat(cx, s.type, B.t + i, { hi: B.target === i ? '#ff8a5c' : (s.glow > 0 ? '#6cbf4a' : null) });
    cx.restore();
    if (s.glow > 0) s.glow = Math.max(0, s.glow - 0.008);
    if (s.revealed && s.aura && !s.occ) ART.aura(cx, s.x, SEAT_Y, 'green', B.t);
    else if (s.revealed && s.aura && s.occ && B.phase === 'scan') ART.aura(cx, s.x, SEAT_Y, s.aura, B.t);
    // 目标旗
    if (B.target === i) {
      cx.save(); cx.translate(s.x + 34, SEAT_Y - 108);
      ART.line(cx, [[0, 0], [0, -34]], 4, ART.INK);
      cx.beginPath(); cx.moveTo(0, -34); cx.lineTo(26, -26); cx.lineTo(0, -18); cx.closePath();
      cx.fillStyle = '#ff8a5c'; cx.fill(); cx.lineWidth = 3; cx.strokeStyle = ART.INK; cx.stroke();
      cx.restore();
    }
  });
  // 就座者
  B.seats.forEach((s, i) => {
    if (!s.occ) return;
    cx.save(); cx.translate(s.x, SIT_Y);
    if (s.occ.type === 'player') ART.person(cx, 'player', B.t + s.occ.seed, { pose: 'sit', seed: s.occ.seed });
    else ART.person(cx, s.occ.type, B.t + s.occ.seed, { pose: 'sit', seed: s.occ.seed, fidget: s.occ.fidget && B.phase === 'scan', lookDoor: s.x < 640 ? -1 : 1 });
    cx.restore();
  });
  // 下车者
  B.exits.forEach(e => {
    cx.save(); cx.globalAlpha = 1 - (e.fade || 0); cx.translate(e.x, e.y);
    ART.person(cx, e.type, B.t + e.seed, { pose: 'exit', dir: e.dir, flip: e.dir < 0, seed: e.seed });
    cx.restore();
  });
  // 站立 / 跑动 NPC
  B.npcs.forEach(n => {
    if (n.state === 'wait' || n.state === 'sit') return;
    cx.save(); cx.translate(n.x, AISLE_Y);
    const pose = n.state === 'run' ? 'run' : n.state === 'push' ? 'push' : 'sad';
    ART.person(cx, n.type, B.t + n.seed, { pose, dir: n.dir, flip: n.dir < 0 && pose === 'run', seed: n.seed });
    cx.restore();
    if (n.state === 'push' || n.state === 'run') {
      cx.font = 'bold 15px "ZCOOL KuaiLe","Microsoft YaHei",sans-serif';
      cx.textAlign = 'center'; cx.lineWidth = 4; cx.strokeStyle = ART.INK;
      cx.strokeText(NPCS[n.type].name, n.x, AISLE_Y - 168);
      cx.fillStyle = '#fff'; cx.fillText(NPCS[n.type].name, n.x, AISLE_Y - 168);
    }
  });
  // 玩家
  const pl = B.player;
  if (pl.state !== 'sit') {
    cx.save(); cx.translate(pl.x, AISLE_Y);
    ART.person(cx, 'player', B.t + pl.seed, { pose: pl.state === 'stand' ? 'stand' : pl.state, dir: pl.dir, flip: pl.dir < 0 && pl.state === 'run', seed: pl.seed });
    cx.restore();
    cx.font = 'bold 16px "ZCOOL KuaiLe","Microsoft YaHei",sans-serif';
    cx.textAlign = 'center'; cx.lineWidth = 4; cx.strokeStyle = ART.INK;
    cx.strokeText('你', pl.x, AISLE_Y - 142);
    cx.fillStyle = '#ffd23e'; cx.fillText('你', pl.x, AISLE_Y - 142);
  }
  // 对抗进度条
  if (B.contest) {
    const ct = B.contest, s = B.seats[ct.seatIdx];
    const bx = clamp(s.x, 180, 1100), by = 288;
    cx.save();
    ART.rr(cx, bx - 110, by - 26, 220, 84, 12); cx.fillStyle = '#3b3a46dd'; cx.fill(); cx.lineWidth = 3.5; cx.strokeStyle = ART.INK; cx.stroke();
    cx.font = 'bold 15px "ZCOOL KuaiLe","Microsoft YaHei",sans-serif'; cx.textAlign = 'left';
    cx.fillStyle = '#ffd23e'; cx.fillText('你', bx - 98, by - 6);
    cx.fillStyle = '#fff'; cx.textAlign = 'right'; cx.fillText(NPCS[ct.npc.type].name, bx + 98, by + 46);
    // 条
    ART.rr(cx, bx - 98, by, 196, 12, 6); cx.fillStyle = '#2e2e40'; cx.fill();
    ART.rr(cx, bx - 98, by, 196 * ct.pProg / 100, 12, 6); cx.fillStyle = '#ff8a5c'; cx.fill();
    ART.rr(cx, bx - 98, by + 18, 196, 12, 6); cx.fillStyle = '#2e2e40'; cx.fill();
    const nc = ART.TYPE_COL[ct.npc.type] || ART.P.commuter;
    ART.rr(cx, bx - 98, by + 18, 196 * ct.nProg / 100, 12, 6); cx.fillStyle = nc.shirt; cx.fill();
    // 计时
    cx.textAlign = 'center'; cx.fillStyle = ct.time < 2 ? '#ff5a4e' : '#7ce8d4';
    cx.fillText(ct.time.toFixed(1) + 's', bx, by - 8);
    cx.restore();
  }
  // 扫描光束
  if (B.scanAnim) {
    const k = B.scanAnim.t / B.scanAnim.dur;
    ART.scanBeam(cx, 120 + k * 1040, H, 1 - k * 0.3);
  }
  // 粒子
  B.parts.forEach(p => {
    cx.globalAlpha = 1 - p.t / p.life;
    if (p.kind === 'star') ART.star(cx, p.x, p.y, p.r, p.col, p.t * 6);
    else { cx.fillStyle = p.col; cx.beginPath(); cx.arc(p.x, p.y, p.r * (1 - p.t / p.life), 0, Math.PI * 2); cx.fill(); }
  });
  cx.globalAlpha = 1;
  // 浮字
  B.texts.forEach(t => {
    cx.globalAlpha = clamp(1.1 - t.t, 0, 1);
    cx.font = 'bold 26px "ZCOOL KuaiLe","Microsoft YaHei",sans-serif';
    cx.textAlign = 'center'; cx.lineWidth = 5; cx.strokeStyle = ART.INK; cx.strokeText(t.txt, t.x, t.y);
    cx.fillStyle = t.col; cx.fillText(t.txt, t.x, t.y);
  });
  cx.globalAlpha = 1;
  cx.restore();
}

/* ---------- 输入 ---------- */
function canvasPos(e) {
  const rect = cv.getBoundingClientRect();
  return { x: (e.clientX - rect.left) / rect.width * W, y: (e.clientY - rect.top) / rect.height * H };
}
cv.addEventListener('pointerdown', e => {
  if (!B || B.paused || B.over) return;
  AU.init();
  if (B.contest) { doTap(); return; }
  const { x, y } = canvasPos(e);
  if (y > 380 && y < 640) {
    const i = Math.round((x - 292) / 92);
    if (i >= 0 && i < 8 && Math.abs(SEAT_X(i) - x) < 52) markSeat(i);
  }
});
cv.addEventListener('contextmenu', e => e.preventDefault());
$('#btn-scan').onclick = () => { AU.init(); doScan(); };
$('#btn-open').onclick = () => { AU.init(); if (B && B.phase === 'scan') { AU.sfx('click'); openDoors(); } };
$('#tap-btn').addEventListener('pointerdown', e => { e.preventDefault(); AU.init(); doTap(); });
$('#btn-speed').onclick = () => { B.speed = B.speed === 1 ? 2 : 1; $('#btn-speed').textContent = B.speed + '×'; AU.sfx('click'); };
$('#btn-pause').onclick = () => { B.paused = true; $('#overlay-pause').classList.remove('hidden'); AU.sfx('click'); };
$('#btn-resume').onclick = () => { B.paused = false; $('#overlay-pause').classList.add('hidden'); AU.sfx('click'); };
$('#btn-restart-pause').onclick = () => { AU.sfx('click'); startBattle({ mode: B.mode, li: B.li }); };
$('#btn-quit-pause').onclick = () => { AU.sfx('click'); const m = B.mode; B = null; show(m === 'level' ? 'levels' : 'menu'); };
$('#btn-result-map').onclick = () => { AU.sfx('click'); const m = B.mode; B = null; show(m === 'level' ? 'levels' : 'menu'); };
$('#btn-result-retry').onclick = () => { AU.sfx('click'); startBattle({ mode: B.mode, li: B.li }); };
$('#btn-result-next').onclick = () => { AU.sfx('click'); startBattle({ mode: 'level', li: B.li + 1 }); };
$('#btn-rotate-ok').onclick = () => $('#rotate-hint').classList.add('hidden');
document.addEventListener('keydown', e => {
  if (screen !== 'battle' || !B) return;
  if (e.key >= '1' && e.key <= '8') { markSeat(+e.key - 1); return; }
  if (e.key === 's' || e.key === 'S') { doScan(); return; }
  if (e.key === ' ') {
    e.preventDefault();
    if (B.contest) doTap();
    else { B.paused = !B.paused; $('#overlay-pause').classList.toggle('hidden', !B.paused); }
  } else if (e.key === 'Escape') { B.paused = false; $('#overlay-pause').classList.add('hidden'); }
});

/* ---------- 全局 UI ---------- */
$$('.mute-btn').forEach(b => b.onclick = () => {
  AU.init(); SV.mute = !SV.mute; persist(); AU.setMute(SV.mute); muteIcon();
  if (!SV.mute) AU.sfx('click');
});
$$('.back-btn').forEach(b => b.onclick = () => { AU.sfx('click'); show(b.dataset.back); });
$('#btn-adventure').onclick = () => { AU.init(); AU.sfx('click'); show('levels'); };
$('#btn-endless').onclick = () => { AU.init(); AU.sfx('click'); startBattle({ mode: 'endless' }); };
$('#btn-howto').onclick = () => { AU.init(); AU.sfx('click'); $('#modal-help').classList.remove('hidden'); };
$('#btn-shop').onclick = () => { AU.init(); AU.sfx('click'); show('shop'); };
$('#btn-ach').onclick = () => { AU.init(); AU.sfx('click'); show('ach'); };
$('#btn-help').onclick = () => { AU.init(); AU.sfx('click'); $('#modal-help').classList.remove('hidden'); };
$('#btn-help-close').onclick = () => { AU.sfx('click'); $('#modal-help').classList.add('hidden'); };
document.addEventListener('pointerdown', () => AU.init(), { once: true });
window.addEventListener('resize', () => { if (screen === 'battle') fitCanvas(); });

/* ---------- 主循环 ---------- */
let lastT = performance.now();
function loop(now) {
  const dt = clamp((now - lastT) / 1000, 0, 0.05);
  lastT = now;
  const t = now / 1000;
  if (screen === 'loading') ART.cast($('#load-cast'), t);
  if (screen === 'menu') ART.mascot($('#menu-mascot'), t);
  if (screen === 'levels') ART.deco($('#levels-deco-canvas'), t);
  if (screen === 'battle' && B) {
    if (!B.paused && !B.over) update(dt * B.speed);
    render();
  }
  requestAnimationFrame(loop);
}

/* ---------- QA 钩子 ---------- */
window.__SR = { get B() { return B; }, update, render, startBattle, show, SV, doTap, doScan, markSeat, openDoors, LINES };

/* ---------- 启动 ---------- */
muteIcon();
$$('canvas[data-icon]').forEach(c => ART.icon(c, c.dataset.icon));
let prog = 0;
const loadTimer = setInterval(() => {
  prog = Math.min(100, prog + rnd(6, 16));
  $('#load-fill').style.width = prog + '%';
  $('.load-train').style.left = prog + '%';
  $('#load-tip').textContent = prog < 40 ? '正在加载…' : prog < 80 ? '乘客们正在候车…' : '抢座大师还在热身…';
  if (prog >= 100) {
    clearInterval(loadTimer);
    setTimeout(() => { show('menu'); }, 350);
  }
}, 120);
requestAnimationFrame(loop);