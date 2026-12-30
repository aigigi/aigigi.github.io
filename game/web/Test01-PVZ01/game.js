/* ============ 果灵守卫 · 玩法引擎与 UI ============ */
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));

/* ---------- 存档 ---------- */
const SAVE_KEY = 'fruity-guardians-v1';
const defaultSave = () => ({
  coins: 120, stars: {}, unlocked: ['sunflower', 'berry', 'coconut'],
  upg: { sun: 0, val: 0, hp: 0, dmg: 0, cd: 0 },
  claimed: {}, stats: { kills: 0, wins: 0, perfect: 0, night: 0, king: 0, garg: 0, chomp: 0, yeti: 0, disarm: 0 },
  bestEndless: 0, mute: false,
});
let SV = defaultSave();
try { Object.assign(SV, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) { /* 新存档 */ }
SV.upg = Object.assign({ sun: 0, val: 0, hp: 0, dmg: 0, cd: 0 }, SV.upg);
SV.stats = Object.assign({ kills: 0, wins: 0, perfect: 0, night: 0, king: 0, garg: 0, chomp: 0, yeti: 0, disarm: 0 }, SV.stats);
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SV)); } catch (e) { /* 隐私模式 */ } };

/* ---------- 数据 ---------- */
const PLANTS = {
  sunflower: { name: '向阳花', cost: 50, cd: 5, hp: 120, desc: '每 22 秒产出一枚阳光' },
  berry:     { name: '蓝莓枪手', cost: 100, cd: 5, hp: 120, dmg: 20, rate: 1.4, desc: '发射蓝莓子弹攻击本车道' },
  coconut:   { name: '椰子胖胖', cost: 50, cd: 14, hp: 2100, desc: '高生命坚果墙，挡住僵尸' },
  banana:    { name: '香蕉拳手', cost: 150, cd: 6, hp: 150, dmg: 45, rate: 0.9, desc: '近战重拳，痛揍贴近的僵尸' },
  ice:       { name: '冰瓜薄荷', cost: 175, cd: 6, hp: 120, dmg: 20, rate: 1.8, desc: '冰弹减速僵尸 3 秒' },
  chili:     { name: '辣椒Boom', cost: 125, cd: 22, hp: 1, desc: '种下后爆炸，清空 3×3 区域' },
  shroom:    { name: '孢子小菇', cost: 25, cd: 4, hp: 100, dmg: 14, rate: 1.0, desc: '廉价短程孢子；黑夜免费且攻速更快' },
  chomper:   { name: '大嘴花', cost: 150, cd: 8, hp: 140, desc: '一口吞掉靠近的僵尸，然后咀嚼 12 秒' },
  lightning: { name: '闪电芦苇', cost: 225, cd: 9, hp: 120, dmg: 26, rate: 2.2, desc: '闪电链跳跃攻击最多 3 个目标' },
  melon:     { name: '西瓜投手', cost: 300, cd: 9, hp: 120, dmg: 80, rate: 2.8, desc: '抛物线重砸，溅射伤害，无视盾牌' },
  torch:     { name: '火炬树桩', cost: 175, cd: 8, hp: 160, desc: '点燃穿过的蓝莓与孢子，伤害翻倍' },
  magnet:    { name: '磁力菇', cost: 125, cd: 10, hp: 100, desc: '吸走盾牌、铁锅与跳跳杆，缴械僵尸' },
  three:     { name: '三线射手', cost: 325, cd: 9, hp: 120, dmg: 20, rate: 1.6, desc: '同时射击本车道与上下相邻车道' },
};
const PLANT_ORDER = ['sunflower', 'berry', 'coconut', 'banana', 'ice', 'chili', 'shroom', 'chomper', 'lightning', 'melon', 'torch', 'magnet', 'three'];
const ZOMBIES = {
  basic:  { name: '呆呆僵尸', hp: 100, speed: 22, dps: 30, coins: 5 },
  rabbit: { name: '兔兔跑者', hp: 80, speed: 40, dps: 30, coins: 6 },
  sheep:  { name: '绵羊胖胖', hp: 260, speed: 16, dps: 35, coins: 10 },
  pot:    { name: '铁锅骑士', hp: 420, speed: 20, dps: 35, coins: 12 },
  king:   { name: '僵尸大王', hp: 1600, speed: 12, dps: 60, coins: 100 },
  cone:   { name: '路障娃娃', hp: 220, speed: 22, dps: 30, coins: 8 },
  vault:  { name: '跳跳杆手', hp: 160, speed: 34, dps: 30, coins: 10 },
  news:   { name: '读报僵尸', hp: 180, speed: 16, dps: 30, coins: 9 },
  shield: { name: '盾牌卫兵', hp: 300, speed: 18, dps: 35, coins: 12 },
  garg:   { name: '巨锤巨人', hp: 2200, speed: 10, dps: 0, coins: 150 },
  imp:    { name: '捣蛋小鬼', hp: 60, speed: 44, dps: 25, coins: 4 },
  pogo:   { name: '弹簧跳跳', hp: 200, speed: 30, dps: 30, coins: 12 },
  dancer: { name: '迪斯科舞者', hp: 340, speed: 18, dps: 35, coins: 20 },
  catapult: { name: '投石车僵尸', hp: 500, speed: 14, dps: 0, coins: 25 },
  yeti:   { name: '雪怪毛毛', hp: 900, speed: 26, dps: 40, coins: 80 },
};
const LEVELS = [
  { name: '阳光草坪', night: false, start: 150, waves: [ { at: 8, list: [['basic', 3, 4]] }, { at: 34, list: [['basic', 4, 3]] }, { at: 62, list: [['basic', 5, 2.2]] } ] },
  { name: '兔兔来袭', night: false, start: 150, waves: [ { at: 8, list: [['basic', 3, 3.5]] }, { at: 30, list: [['rabbit', 3, 2.5], ['basic', 2, 4]] }, { at: 58, list: [['rabbit', 4, 2], ['basic', 4, 2.5]] } ] },
  { name: '胖胖登场', night: false, start: 175, waves: [ { at: 8, list: [['basic', 4, 3]] }, { at: 30, list: [['sheep', 2, 5], ['rabbit', 3, 2.5]] }, { at: 60, list: [['sheep', 3, 4], ['basic', 5, 2]] } ] },
  { name: '铁锅行军', night: false, start: 175, waves: [ { at: 8, list: [['basic', 4, 2.6], ['rabbit', 2, 3]] }, { at: 32, list: [['pot', 2, 5], ['sheep', 2, 4]] }, { at: 62, list: [['pot', 3, 4], ['rabbit', 4, 2]] } ] },
  { name: '混合突击', night: false, start: 200, waves: [ { at: 6, list: [['rabbit', 4, 2], ['basic', 4, 2.5]] }, { at: 30, list: [['sheep', 3, 3.5], ['pot', 2, 4]] }, { at: 58, list: [['pot', 3, 3], ['rabbit', 5, 1.6], ['basic', 4, 2]] } ] },
  { name: '夜幕降临', night: true, start: 225, waves: [ { at: 10, list: [['basic', 4, 3]] }, { at: 34, list: [['rabbit', 4, 2.2], ['basic', 3, 3]] }, { at: 62, list: [['sheep', 3, 3.5], ['rabbit', 4, 2]] } ] },
  { name: '月下胖胖', night: true, start: 250, waves: [ { at: 10, list: [['sheep', 3, 4], ['basic', 3, 3]] }, { at: 36, list: [['pot', 3, 4], ['rabbit', 4, 2]] }, { at: 66, list: [['sheep', 4, 3], ['pot', 3, 3.5]] } ] },
  { name: '高峰时刻', night: false, start: 250, waves: [ { at: 6, list: [['rabbit', 6, 1.6], ['basic', 4, 2]] }, { at: 30, list: [['pot', 3, 3], ['sheep', 3, 3]] }, { at: 56, list: [['rabbit', 8, 1.2], ['pot', 3, 3], ['basic', 5, 1.8]] } ] },
  { name: '大王亲卫', night: true, start: 275, waves: [ { at: 8, list: [['pot', 4, 3], ['sheep', 3, 3.5]] }, { at: 34, list: [['rabbit', 6, 1.6], ['pot', 3, 3]] }, { at: 62, list: [['sheep', 5, 2.6], ['pot', 4, 2.6], ['rabbit', 4, 1.6]] } ] },
  { name: '僵尸大王', night: true, boss: true, start: 300, waves: [ { at: 8, list: [['basic', 5, 2.4], ['rabbit', 3, 2.5]] }, { at: 32, list: [['pot', 3, 3], ['sheep', 3, 3]] }, { at: 58, list: [['king', 1, 1], ['pot', 4, 3], ['rabbit', 5, 1.8]] } ] },
  { name: '路障方阵', night: false, start: 200, foe: 'cone', waves: [ { at: 8, list: [['basic', 4, 3], ['cone', 2, 4]] }, { at: 32, list: [['cone', 4, 3], ['rabbit', 3, 2.2]] }, { at: 60, list: [['cone', 5, 2.4], ['basic', 5, 2], ['sheep', 2, 4]] } ] },
  { name: '跳跳运动会', night: false, start: 225, foe: 'vault', hero: 'chomper', waves: [ { at: 8, list: [['rabbit', 4, 2], ['vault', 2, 4]] }, { at: 30, list: [['vault', 4, 2.6], ['basic', 4, 2.4]] }, { at: 58, list: [['vault', 5, 2], ['rabbit', 6, 1.5], ['cone', 3, 3]] } ] },
  { name: '号外号外', night: true, start: 250, foe: 'news', waves: [ { at: 10, list: [['basic', 4, 3], ['news', 2, 4]] }, { at: 34, list: [['news', 4, 2.8], ['sheep', 3, 3.5]] }, { at: 64, list: [['news', 5, 2.2], ['rabbit', 5, 1.8], ['pot', 2, 4]] } ] },
  { name: '盾墙推进', night: false, start: 250, foe: 'shield', hero: 'melon', waves: [ { at: 8, list: [['shield', 2, 5], ['basic', 4, 2.6]] }, { at: 32, list: [['shield', 3, 4], ['cone', 3, 3]] }, { at: 60, list: [['shield', 4, 3], ['pot', 3, 3.5], ['rabbit', 5, 1.6]] } ] },
  { name: '午夜狂欢', night: true, start: 275, foe: 'vault', hero: 'lightning', waves: [ { at: 8, list: [['news', 3, 3], ['vault', 3, 3]] }, { at: 32, list: [['cone', 4, 2.6], ['sheep', 3, 3.5], ['news', 3, 3]] }, { at: 60, list: [['vault', 5, 2], ['shield', 3, 3.5], ['rabbit', 6, 1.4]] } ] },
  { name: '巨锤阴影', night: true, start: 300, foe: 'garg', waves: [ { at: 10, list: [['shield', 2, 4], ['news', 3, 3]] }, { at: 34, list: [['garg', 1, 1], ['pot', 3, 3.5], ['cone', 3, 3]] }, { at: 62, list: [['garg', 1, 1], ['shield', 3, 3], ['rabbit', 6, 1.5]] } ] },
  { name: '全面战争', night: false, start: 300, foe: 'garg', hero: 'melon', waves: [ { at: 6, list: [['rabbit', 6, 1.6], ['cone', 4, 2.4]] }, { at: 30, list: [['vault', 4, 2.2], ['news', 4, 2.4], ['shield', 3, 3.5]] }, { at: 56, list: [['garg', 1, 1], ['pot', 4, 2.8], ['sheep', 4, 2.6], ['rabbit', 6, 1.3]] } ] },
  { name: '双王会', night: true, boss: true, start: 325, foe: 'garg', waves: [ { at: 8, list: [['shield', 3, 3.5], ['news', 4, 2.6]] }, { at: 32, list: [['garg', 1, 1], ['pot', 4, 3], ['vault', 4, 2.2]] }, { at: 60, list: [['king', 1, 1], ['garg', 1, 1], ['shield', 4, 2.8], ['rabbit', 8, 1.2]] } ] },
  { name: '弹簧跳跳堂', night: false, start: 225, foe: 'pogo', hero: 'banana', waves: [ { at: 8, list: [['rabbit', 3, 2.5], ['pogo', 2, 4]] }, { at: 32, list: [['pogo', 4, 2.6], ['basic', 4, 2.4]] }, { at: 60, list: [['pogo', 5, 2], ['cone', 3, 3], ['rabbit', 5, 1.6]] } ] },
  { name: '磁力之夜', night: true, start: 250, foe: 'shield', hero: 'magnet', waves: [ { at: 10, list: [['shield', 2, 4], ['basic', 4, 2.8]] }, { at: 34, list: [['pot', 3, 3.5], ['shield', 2, 4]] }, { at: 64, list: [['shield', 4, 2.6], ['pot', 3, 3], ['news', 3, 3]] } ] },
  { name: '投篮大赛', night: false, start: 275, foe: 'catapult', hero: 'torch', waves: [ { at: 8, list: [['basic', 4, 2.6], ['catapult', 1, 1]] }, { at: 32, list: [['catapult', 2, 6], ['cone', 4, 2.6]] }, { at: 60, list: [['catapult', 2, 5], ['pot', 3, 3.5], ['rabbit', 6, 1.5]] } ] },
  { name: '迪斯科午夜', night: true, start: 275, foe: 'dancer', hero: 'three', waves: [ { at: 10, list: [['dancer', 1, 1], ['news', 3, 3]] }, { at: 34, list: [['dancer', 2, 6], ['vault', 4, 2.4]] }, { at: 62, list: [['dancer', 2, 5], ['shield', 3, 3.5], ['rabbit', 6, 1.4]] } ] },
  { name: '雪怪传说', night: false, start: 300, foe: 'yeti', hero: 'ice', waves: [ { at: 6, list: [['rabbit', 6, 1.6], ['cone', 4, 2.4]] }, { at: 30, list: [['yeti', 1, 1], ['pot', 4, 3], ['sheep', 3, 3.5]] }, { at: 58, list: [['yeti', 1, 1], ['vault', 4, 2.2], ['garg', 1, 1], ['rabbit', 6, 1.3]] } ] },
  { name: '终焉狂欢', night: true, boss: true, start: 325, foe: 'dancer', waves: [ { at: 8, list: [['dancer', 1, 1], ['shield', 3, 3.5], ['pogo', 3, 3]] }, { at: 32, list: [['catapult', 2, 5], ['garg', 1, 1], ['pot', 4, 3]] }, { at: 60, list: [['king', 1, 1], ['garg', 1, 1], ['dancer', 1, 1], ['catapult', 1, 1], ['rabbit', 8, 1.2]] } ] },
];
const SHOP = [
  { id: 'sun', name: '阳光背包', desc: '每局开场阳光 +50', max: 3, costs: [150, 300, 600], icon: 'sun' },
  { id: 'val', name: '放大镜', desc: '每枚阳光面值 +5', max: 2, costs: [200, 500], icon: 'sun' },
  { id: 'hp', name: '加固肥料', desc: '所有植物生命 +25%', max: 2, costs: [250, 600], icon: 'coconut' },
  { id: 'dmg', name: '特训手册', desc: '射手与拳手攻击 +20%', max: 2, costs: [300, 700], icon: 'berry' },
  { id: 'cd', name: '灵巧手套', desc: '所有卡片冷却 -15%', max: 2, costs: [350, 800], icon: 'banana' },
];
const ACH = [
  { id: 'win1', name: '初次胜利', desc: '通关任意一个关卡', reward: 100, goal: 1, get: s => s.stats.wins },
  { id: 'kill50', name: '僵尸克星', desc: '累计击败 50 只僵尸', reward: 150, goal: 50, get: s => s.stats.kills },
  { id: 'kill200', name: '百战园丁', desc: '累计击败 200 只僵尸', reward: 300, goal: 200, get: s => s.stats.kills },
  { id: 'kill500', name: '千军辟易', desc: '累计击败 500 只僵尸', reward: 500, goal: 500, get: s => s.stats.kills },
  { id: 'perfect', name: '完美三星', desc: '任意关卡取得 3 星', reward: 200, goal: 1, get: s => s.stats.perfect },
  { id: 'night', name: '夜行园丁', desc: '通关任意黑夜关卡', reward: 200, goal: 1, get: s => s.stats.night },
  { id: 'king', name: '弑君者', desc: '击败僵尸大王', reward: 500, goal: 1, get: s => s.stats.king },
  { id: 'garg', name: '巨人猎手', desc: '击败巨锤巨人', reward: 400, goal: 1, get: s => s.stats.garg },
  { id: 'chomp', name: '大胃王', desc: '大嘴花累计吞噬 15 只僵尸', reward: 250, goal: 15, get: s => s.stats.chomp },
  { id: 'allplant', name: '全员集合', desc: '解锁全部 13 种果灵', reward: 300, goal: 13, get: s => s.unlocked.length },
  { id: 'end10', name: '无尽十波', desc: '无尽模式撑过 10 波', reward: 300, goal: 10, get: s => s.bestEndless },
  { id: 'yeti', name: '雪怪猎手', desc: '击倒逃跑前的雪怪毛毛', reward: 400, goal: 1, get: s => s.stats.yeti },
  { id: 'disarm', name: '缴械专家', desc: '磁力菇累计缴械 10 件装备', reward: 250, goal: 10, get: s => s.stats.disarm },
  { id: 'finale', name: '草坪传说', desc: '通关最终关卡「终焉狂欢」', reward: 600, goal: 1, get: s => s.stars[23] ? 1 : 0 },
];
const UNLOCK_AT = { 1: 'banana', 3: 'ice', 5: 'chili', 7: 'shroom', 9: 'chomper', 11: 'lightning', 13: 'melon', 17: 'torch', 18: 'magnet', 20: 'three' };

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
    musicGain = ctx.createGain(); musicGain.gain.value = 0.14; musicGain.connect(master);
    sfxGain = ctx.createGain(); sfxGain.gain.value = 0.5; sfxGain.connect(master);
    nextT = ctx.currentTime + 0.1;
    timer = setInterval(schedule, 110);
  }
  const MEL = [72, 0, 74, 76, 79, 0, 76, 74, 72, 0, 74, 76, 81, 79, 76, 74];
  const BASS = [48, 43, 45, 43];
  const f = m => 440 * Math.pow(2, (m - 69) / 12);
  function schedule() {
    if (!ctx) return;
    const dur = 60 / 108 / 2;
    while (nextT < ctx.currentTime + 0.25) {
      const m = MEL[step % 16];
      if (m) pluck(f(m), nextT, 0.22, musicGain, 'triangle', 0.5);
      if (step % 4 === 0) pluck(f(BASS[(step / 4) % 4]), nextT, 0.4, musicGain, 'sine', 0.7);
      if (step % 8 === 4) pluck(f(MEL[step % 16] || 79) * 2, nextT, 0.1, musicGain, 'sine', 0.15);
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
    if (last[name] && t - last[name] < 0.06) return;
    last[name] = t;
    switch (name) {
      case 'click': pluck(660, t, 0.08, sfxGain, 'triangle', 0.3); break;
      case 'place': pluck(330, t, 0.1, sfxGain, 'triangle', 0.4); pluck(495, t + 0.06, 0.12, sfxGain, 'triangle', 0.35); noise(t, 0.08, 0.15, 800); break;
      case 'shoot': pluck(880, t, 0.07, sfxGain, 'square', 0.12); break;
      case 'hit': noise(t, 0.07, 0.22, 1600); pluck(220, t, 0.06, sfxGain, 'triangle', 0.2); break;
      case 'chomp': noise(t, 0.09, 0.2, 500); pluck(140, t, 0.08, sfxGain, 'sawtooth', 0.12); break;
      case 'sun': [784, 988, 1319].forEach((fr, i) => pluck(fr, t + i * 0.05, 0.14, sfxGain, 'sine', 0.25)); break;
      case 'coin': pluck(1046, t, 0.06, sfxGain, 'square', 0.12); pluck(1568, t + 0.05, 0.08, sfxGain, 'square', 0.1); break;
      case 'boom': noise(t, 0.4, 0.6, 400); pluck(80, t, 0.35, sfxGain, 'sine', 0.5); break;
      case 'mower': noise(t, 0.5, 0.3, 900); pluck(110, t, 0.5, sfxGain, 'sawtooth', 0.2); break;
      case 'star': pluck(1318, t, 0.2, sfxGain, 'sine', 0.3); break;
      case 'error': pluck(180, t, 0.15, sfxGain, 'sawtooth', 0.2); break;
      case 'unlock': [523, 659, 784, 1046].forEach((fr, i) => pluck(fr, t + i * 0.09, 0.2, sfxGain, 'triangle', 0.3)); break;
      case 'win': [523, 659, 784, 1046, 1318].forEach((fr, i) => pluck(fr, t + i * 0.12, 0.3, sfxGain, 'triangle', 0.35)); break;
      case 'lose': [392, 330, 262, 196].forEach((fr, i) => pluck(fr, t + i * 0.16, 0.3, sfxGain, 'triangle', 0.3)); break;
      case 'zap': sweep(1400, 180, t, 0.16, 'sawtooth', 0.18); noise(t, 0.1, 0.16, 3200); break;
      case 'gulp': sweep(320, 80, t, 0.22, 'sine', 0.35); noise(t + 0.04, 0.1, 0.12, 500); break;
      case 'smash': noise(t, 0.32, 0.5, 300); pluck(58, t, 0.3, sfxGain, 'sine', 0.5); break;
      case 'vault': sweep(300, 760, t, 0.18, 'sine', 0.25); pluck(900, t + 0.16, 0.08, sfxGain, 'triangle', 0.15); break;
      case 'rage': noise(t, 0.22, 0.3, 2400); sweep(240, 520, t, 0.2, 'sawtooth', 0.14); break;
      case 'throw': sweep(480, 900, t, 0.16, 'triangle', 0.22); break;
      case 'splat': noise(t, 0.16, 0.32, 700); pluck(170, t, 0.12, sfxGain, 'sine', 0.28); break;
      case 'ignite': sweep(220, 980, t, 0.14, 'sawtooth', 0.16); noise(t, 0.12, 0.2, 2400); break;
      case 'magnet': sweep(900, 300, t, 0.18, 'square', 0.14); pluck(1200, t + 0.14, 0.08, sfxGain, 'triangle', 0.16); break;
      case 'boing': sweep(180, 620, t, 0.16, 'sine', 0.26); break;
      case 'disco': [392, 494, 587, 784].forEach((fr, i) => pluck(fr, t + i * 0.06, 0.12, sfxGain, 'square', 0.12)); break;
      case 'ball': sweep(520, 860, t, 0.14, 'triangle', 0.2); break;
      case 'yeti': sweep(160, 60, t, 0.4, 'sawtooth', 0.3); noise(t, 0.3, 0.3, 300); break;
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

/* ---------- 主菜单 / 关卡 / 商店 / 成就 ---------- */
function refreshMenu() {
  const next = LEVELS.findIndex((l, i) => !SV.stars[i]);
  $('#adventure-sub').textContent = next === -1 ? '全部通关 · 自由重温' : (LEVELS[next].night ? '黑夜 ' : '白天 ') + '关卡' + (next + 1);
  $('#endless-sub').textContent = '最佳 ' + SV.bestEndless + ' 波';
}
function buildLevels() {
  const row = $('#level-row'); row.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const locked = i > 0 && !SV.stars[i - 1];
    const card = document.createElement('button');
    card.className = 'level-card' + (locked ? ' locked' : '');
    const cv = document.createElement('canvas'); cv.width = 380; cv.height = 210;
    ART.thumb(cv, lv);
    card.appendChild(cv);
    if (lv.night) { const n = document.createElement('span'); n.className = 'lc-night'; n.textContent = '黑夜'; card.appendChild(n); }
    const nm = document.createElement('span'); nm.className = 'lc-name'; nm.textContent = (i + 1) + ' ' + lv.name; card.appendChild(nm);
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
      if (locked) { AU.sfx('error'); toast('先通关上一关才能解锁哦'); return; }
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
    const c = cv.getContext('2d');
    if (it.icon === 'sun') { c.save(); c.translate(48, 50); ART.sun(c, 0.8, 26); c.restore(); }
    else { c.save(); c.translate(48, 92); c.scale(0.85, 0.85); ART.plant(c, it.icon, 0.8, {}); c.restore(); }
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
const LAWN = { left: 252, top: 128, cell: 100, cols: 9, rows: 5 };
const cv = $('#game-canvas'), cx = cv.getContext('2d');
let RS = 1;
function fitCanvas() {
  const stage = $('#stage');
  if (!stage.clientWidth) return;
  const scale = stage.clientWidth / W;
  const rs = Math.min(2, Math.max(1, scale * (window.devicePixelRatio || 1)));
  if (Math.abs(rs - RS) > 0.01) {
    RS = rs;
    cv.width = Math.round(W * RS); cv.height = Math.round(H * RS);
  }
  stage.style.fontSize = (scale * 16) + 'px';
}
let B = null;
function startBattle(opt) {
  const lv = opt.mode === 'level' ? LEVELS[opt.li] : null;
  B = {
    mode: opt.mode, li: opt.li || 0, lv,
    t: 0, elapsed: 0, speed: 1, paused: false, over: false,
    sun: opt.mode === 'zen' ? 999 : (lv ? lv.start : 200) + SV.upg.sun * 50,
    sunVal: 25 + SV.upg.val * 5,
    plants: new Map(), zombies: [], shots: [], suns: [], parts: [], texts: [], zaps: [], leaves: [],
    mowers: [0, 1, 2, 3, 4].map(r => ({ row: r, x: LAWN.left - 62, state: 'idle' })),
    queue: [], qi: 0, waveIdx: 0, skyTimer: 5 / 3, leafTimer: 0.6, hover: null,
    sel: null, shovel: false, shake: 0,
    coins: 0, kills: 0, lost: 0, mowerUsed: 0,
    endlessWave: 0, endlessNext: 6, endlessTotal: 0, endlessKilled: 0,
    cds: {}, cdMax: {}, bannerAt: -1,
  };
  PLANT_ORDER.forEach(p => { B.cds[p] = 0; B.cdMax[p] = PLANTS[p].cd * (1 - SV.upg.cd * 0.15); });
  if (opt.mode === 'level') {
    lv.waves.forEach(w => w.list.forEach(([type, n, gap]) => {
      for (let i = 0; i < n; i++) B.queue.push({ time: w.at + i * gap, type });
    }));
    // 开局 10 秒缓冲：先攒阳光种植，僵尸延迟入场
    B.queue.forEach(q => { q.time += 10; });
    B.queue.sort((a, b) => a.time - b.time);
    B.duration = lv.waves[lv.waves.length - 1].at + 24;
    $('#wave-flags').innerHTML = lv.waves.map(w => '<i style="left:' + ((w.at + 10) / B.duration * 100) + '%"></i>').join('');
    $('#battle-tag').textContent = (opt.li + 1) + ' ' + lv.name + (lv.night ? ' · 夜' : '');
  } else if (opt.mode === 'endless') {
    $('#wave-flags').innerHTML = '';
    $('#battle-tag').textContent = '无尽挑战 · 第 1 波';
    B.duration = 1;
  } else {
    $('#wave-flags').innerHTML = '';
    $('#battle-tag').textContent = '休闲花园 · 慢慢种';
    B.duration = 1;
  }
  $('#wave-fill').style.width = '0%';
  $('#btn-speed').textContent = '1×';
  buildTray();
  updateTray();
  $('#overlay-pause').classList.add('hidden');
  $('#overlay-result').classList.add('hidden');
  $('#banner').classList.add('hidden');
  show('battle');
  fitCanvas();
  if (window.innerHeight > window.innerWidth && window.innerWidth < 820) $('#rotate-hint').classList.remove('hidden');
  if (opt.mode === 'zen') toast('阳光无限，随便种，放松一下～');
  else if (opt.mode === 'endless') banner('无尽挑战 · 开始！');
  else banner('关卡 ' + (opt.li + 1) + ' · ' + lv.name);
}
function buildTray() {
  const tray = $('#seed-tray'); tray.innerHTML = '';
  tray.classList.toggle('dense', PLANT_ORDER.length > 7);
  tray.classList.toggle('mega', PLANT_ORDER.length > 10);
  $('#stage').classList.toggle('mega-tray', PLANT_ORDER.length > 10);
  PLANT_ORDER.forEach((p, i) => {
    const d = PLANTS[p];
    const b = document.createElement('button');
    b.className = 'seed-packet'; b.dataset.p = p; b.title = d.name + '（' + (i < 9 ? i + 1 : 0) + '） ' + d.desc;
    const c = document.createElement('canvas'); c.width = 72; c.height = 72;
    ART.portrait(c, p);
    b.appendChild(c);
    b.insertAdjacentHTML('beforeend', '<span class="cost">' + effCost(p) + '</span><span class="cd"></span>');
    b.onclick = () => {
      AU.init();
      if (!SV.unlocked.includes(p)) { AU.sfx('error'); toast(d.name + ' 尚未解锁：通关关卡 ' + (Object.keys(UNLOCK_AT).find(k => UNLOCK_AT[k] === p) * 1 + 1) + ' 获得'); return; }
      B.sel = B.sel === p ? null : p; B.shovel = false; AU.sfx('click');
    };
    tray.appendChild(b);
  });
}
function banner(txt) {
  const e = $('#banner');
  e.textContent = txt;
  e.classList.remove('hidden');
  e.style.animation = 'none'; void e.offsetWidth; e.style.animation = '';
  clearTimeout(e._t);
  e._t = setTimeout(() => e.classList.add('hidden'), 2400);
}
function cellAt(x, y) {
  const c = Math.floor((x - LAWN.left) / LAWN.cell), r = Math.floor((y - LAWN.top) / LAWN.cell);
  if (c < 0 || c >= LAWN.cols || r < 0 || r >= LAWN.rows) return null;
  return { r, c };
}
const key = (r, c) => r * 9 + c;
const plantX = c => LAWN.left + c * LAWN.cell + 50;
const plantY = r => LAWN.top + r * LAWN.cell + 88;
function addParts(x, y, n, col, spd, kind) {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, Math.PI * 2), v = rnd(spd * 0.3, spd);
    B.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - spd * 0.4, r: rnd(3, 7), col, t: 0, life: rnd(0.4, 0.8), kind: kind || 'circle' });
  }
}
function addText(x, y, txt, col) { B.texts.push({ x, y, txt, col, t: 0 }); }
function spawnSun(x, y, fromPlant) {
  B.suns.push({ x, y, ty: fromPlant ? y : rnd(LAWN.top + 40, LAWN.top + 460), state: fromPlant ? 'rest' : 'fall', t: 0, life: 9, value: B.sunVal, pop: fromPlant ? 1 : 0 });
}
const effCost = p => (p === 'shroom' && B && B.lv && B.lv.night) ? 0 : PLANTS[p].cost;
function placePlant(p, r, c) {
  const d = PLANTS[p];
  const hpMul = 1 + SV.upg.hp * 0.25;
  B.plants.set(key(r, c), { type: p, r, c, hp: d.hp * hpMul, maxHp: d.hp * hpMul, timer: p === 'sunflower' ? 12 : rnd(0.3, 0.8), act: 0, fuse: p === 'chili' ? 0.9 : 0, chew: 0, hurt: 0, hold: null, holdT: 0, seed: rnd(0, 6) });
  if (B.mode !== 'zen') B.sun -= effCost(p);
  B.cds[p] = B.cdMax[p];
  addParts(plantX(c), plantY(r) - 20, 10, '#c9f0ff', 120);
  AU.sfx('place');
}
function hurt(z, dmg) {
  z.hp -= dmg; z.hit = 0.14;
  if (z.hp <= 0) killZombie(z);
}
function makeZombie(type, row, x) {
  const d = ZOMBIES[type];
  const z = { type, row, x, hp: d.hp, maxHp: d.hp, slow: 0, eat: false, dying: 0, hit: 0, seed: rnd(0, 6) };
  if (type === 'vault') { z.vault = 'ready'; z.jumpT = 0; z.jumpH = 0; }
  if (type === 'news') z.rage = false;
  if (type === 'cone') z.coneOff = false;
  if (type === 'garg') { z.smash = 1.2; z.smashAct = 0; z.threw = false; z.throwAct = 0; }
  if (type === 'pogo') { z.pogo = 'on'; z.pogoState = 'ready'; z.jumpT = 0; z.jumpH = 0; }
  if (type === 'dancer') { z.summon = 6; z.summonAct = 0; }
  if (type === 'catapult') { z.halt = false; z.lob = 3.5; z.lobAct = 0; }
  if (type === 'yeti') { z.flee = false; z.fleeT = 12; }
  return z;
}
function killZombie(z, byMower) {
  z.dying = 0.001;
  B.kills++; SV.stats.kills++;
  const coin = ZOMBIES[z.type].coins;
  B.coins += coin;
  addText(z.x, plantY(z.row) - 110, '+' + coin, '#ffd23e');
  addParts(z.x, plantY(z.row) - 50, 8, '#9fb8a4', 140);
  AU.sfx('hit');
  if (z.type === 'king') { SV.stats.king++; B.shake = 14; AU.sfx('boom'); }
  if (z.type === 'garg') { SV.stats.garg++; B.shake = 12; AU.sfx('smash'); }
  if (z.type === 'yeti') { SV.stats.yeti++; B.shake = 10; addText(z.x, plantY(z.row) - 150, '雪怪击倒！', '#7fe3d2'); AU.sfx('yeti'); }
}
function melonImpact(s) {
  const gy = plantY(s.row) - 16;
  B.shake = Math.max(B.shake, 5);
  addParts(s.x, gy, 14, '#4a9a30', 200);
  addParts(s.x, gy, 8, '#ff5a4e', 160);
  AU.sfx('splat');
  let direct = null;
  B.zombies.forEach(z => { if (!z.dying && z.row === s.row && Math.abs(z.x - s.x) < 34) direct = z; });
  B.zombies.forEach(z => {
    if (z.dying) return;
    const dx = Math.abs(z.x - s.x), dr = Math.abs(z.row - s.row);
    if (dr <= 1 && dx < 88) {
      hurt(z, z === direct ? s.dmg : s.splash);
    }
  });
}
function explode(r, c) {
  B.shake = 12;
  AU.sfx('boom');
  addParts(plantX(c), plantY(r) - 40, 34, '#ff8a5c', 320);
  addParts(plantX(c), plantY(r) - 40, 18, '#ffd23e', 260, 'star');
  B.zombies.forEach(z => {
    if (Math.abs(z.row - r) <= 1 && Math.abs(z.x - plantX(c)) < LAWN.cell * 1.6 && !z.dying) { z.hp = 0; killZombie(z); }
  });
  B.plants.delete(key(r, c));
}
function endlessWave(n) {
  const pool = n < 3 ? ['basic']
    : n < 5 ? ['basic', 'rabbit']
    : n < 8 ? ['basic', 'rabbit', 'sheep', 'cone']
    : n < 11 ? ['basic', 'rabbit', 'sheep', 'cone', 'pot', 'news']
    : n < 14 ? ['basic', 'rabbit', 'sheep', 'cone', 'pot', 'news', 'vault', 'shield', 'pogo']
    : ['rabbit', 'sheep', 'cone', 'pot', 'news', 'vault', 'shield', 'pogo', 'dancer', 'catapult', 'garg'];
  const count = 4 + n * 2;
  const gap = Math.max(0.7, 2.6 - n * 0.12);
  const boss = n % 5 === 0 ? 'king' : (n % 7 === 0 ? 'garg' : null);
  B.endlessTotal = count + (boss ? 1 : 0) + (n >= 8 && n % 4 === 0 ? 1 : 0);
  B.endlessKilled = 0;
  for (let i = 0; i < count; i++) B.queue.push({ time: B.elapsed + 1 + i * gap, type: pool[ri(0, pool.length - 1)] });
  if (boss) B.queue.push({ time: B.elapsed + 2 + count * gap, type: boss });
  if (n >= 8 && n % 4 === 0) B.queue.push({ time: B.elapsed + 3 + count * gap, type: 'yeti' });
  B.queue.sort((a, b) => a.time - b.time);
  $('#battle-tag').textContent = '无尽挑战 · 第 ' + n + ' 波';
  banner(boss === 'king' ? '第 ' + n + ' 波 · 大王驾到！' : boss === 'garg' ? '第 ' + n + ' 波 · 巨锤来袭！' : '第 ' + n + ' 波');
}
function update(dt) {
  B.t += dt; B.elapsed += dt;
  B.shake = Math.max(0, B.shake - dt * 30);
  PLANT_ORDER.forEach(p => {
    const before = B.cds[p];
    B.cds[p] = Math.max(0, before - dt);
    if (before > 0 && B.cds[p] === 0) {
      const b = document.querySelector('.seed-packet[data-p=' + p + ']');
      if (b) { b.classList.remove('ready'); void b.offsetWidth; b.classList.add('ready'); }
    }
  });
  // 天空阳光
  if (B.mode !== 'zen' && !(B.lv && B.lv.night)) {
    B.skyTimer -= dt;
    if (B.skyTimer <= 0) { B.skyTimer = 8 / 3; spawnSun(rnd(LAWN.left + 40, LAWN.left + 860), -30, false); }
  }
  // 波次
  if (B.mode === 'level') {
    const w = B.lv.waves[B.waveIdx];
    if (w && B.elapsed >= w.at + 10) {
      banner(B.waveIdx === B.lv.waves.length - 1 ? '最后一波！' : '僵尸来袭！');
      AU.sfx('mower');
      B.waveIdx++;
    }
    $('#wave-fill').style.width = clamp(B.elapsed / B.duration * 100, 0, 100) + '%';
    const head = $('.wave-head'); if (head) head.style.left = clamp(B.elapsed / B.duration * 100, 0, 100) + '%';
  } else if (B.mode === 'endless') {
    if (B.endlessWave === 0 ? B.elapsed >= 10 : (B.qi >= B.queue.length && B.zombies.length === 0 && B.elapsed >= B.endlessNext)) {
      B.endlessWave++;
      B.endlessNext = B.elapsed + 22;
      endlessWave(B.endlessWave);
    }
    $('#wave-fill').style.width = clamp(B.endlessTotal ? B.endlessKilled / B.endlessTotal * 100 : 0, 0, 100) + '%';
  }
  // 出怪
  while (B.qi < B.queue.length && B.queue[B.qi].time <= B.elapsed) {
    const q = B.queue[B.qi++];
    B.zombies.push(makeZombie(q.type, ri(0, 4), W + 40));
  }
  // 阳光
  for (let i = B.suns.length - 1; i >= 0; i--) {
    const s = B.suns[i]; s.t += dt;
    if (s.state === 'fall') { s.y += 62 * dt; if (s.y >= s.ty) { s.y = s.ty; s.state = 'rest'; } }
    else if (s.state === 'rest') { s.life -= dt; s.pop = Math.max(0, s.pop - dt * 3); if (s.life <= 0) B.suns.splice(i, 1); }
    else if (s.state === 'fly') {
      s.fx = s.fx === undefined ? s.x : s.fx; s.fy = s.fy === undefined ? s.y : s.fy;
      s.fx += (70 - s.fx) * Math.min(1, dt * 9); s.fy += (46 - s.fy) * Math.min(1, dt * 9);
      s.x = s.fx; s.y = s.fy;
      if (Math.abs(s.x - 70) < 14 && Math.abs(s.y - 46) < 14) B.suns.splice(i, 1);
    }
  }
  // 植物
  const dmgMul = 1 + SV.upg.dmg * 0.2;
  for (const [k, p] of Array.from(B.plants)) {
    p.act = Math.max(0, p.act - dt * 4);
    p.hurt = Math.max(0, (p.hurt || 0) - dt);
    const px = plantX(p.c), py = plantY(p.r);
    if (p.type === 'sunflower') {
      p.timer -= dt;
      if (p.timer <= 0) { p.timer = 22; spawnSun(px + rnd(-14, 14), py - 60, true); p.act = 1; }
    } else if (p.type === 'chili') {
      p.fuse -= dt;
      if (p.fuse <= 0) explode(p.r, p.c);
    } else if (p.type === 'berry' || p.type === 'ice') {
      p.timer -= dt;
      const target = B.zombies.some(z => z.row === p.r && !z.dying && z.x > px + 10 && z.x < W + 60);
      if (p.timer <= 0 && target) {
        p.timer = PLANTS[p.type].rate; p.act = 1;
        B.shots.push({ x: px + 30, y: py - 52, row: p.r, kind: p.type === 'ice' ? 'ice' : 'berry', dmg: PLANTS[p.type].dmg * dmgMul, t: 0 });
        AU.sfx('shoot');
      }
    } else if (p.type === 'banana') {
      p.timer -= dt;
      const target = B.zombies.find(z => z.row === p.r && !z.dying && z.x > px - 20 && z.x < px + 160);
      if (p.timer <= 0 && target) {
        p.timer = PLANTS.banana.rate; p.act = 1;
        hurt(target, PLANTS.banana.dmg * dmgMul);
        addParts(target.x - 10, plantY(target.row) - 60, 6, '#ffd94a', 160, 'star');
        AU.sfx('hit');
      }
    } else if (p.type === 'shroom') {
      p.timer -= dt;
      const night = B.lv && B.lv.night;
      const target = B.zombies.some(z => z.row === p.r && !z.dying && z.x > px + 10 && z.x < px + 350);
      if (p.timer <= 0 && target) {
        p.timer = PLANTS.shroom.rate * (night ? 0.65 : 1); p.act = 1;
        B.shots.push({ x: px + 22, y: py - 40, row: p.r, kind: 'spore', dmg: PLANTS.shroom.dmg * dmgMul, t: 0, dist: 0 });
        AU.sfx('shoot');
      }
    } else if (p.type === 'chomper') {
      if (p.chew > 0) { p.chew -= dt; }
      else {
        p.timer -= dt;
        const target = B.zombies.find(z => z.row === p.r && !z.dying && !z.jumpH && z.x > px - 24 && z.x < px + 135);
        if (p.timer <= 0 && target) {
          p.act = 1;
          if (target.type === 'garg' || target.type === 'king') {
            hurt(target, 300 * dmgMul); p.timer = 1.6;
            addParts(target.x - 10, plantY(target.row) - 60, 8, '#6cbf4a', 180);
            AU.sfx('chomp');
          } else {
            killZombie(target); target.dying = 0.55;
            SV.stats.chomp++; p.chew = 12; p.timer = 0.5;
            addText(px, py - 90, '啊呜！', '#6cbf4a');
            addParts(px + 30, py - 50, 10, '#6cbf4a', 160);
            AU.sfx('gulp');
          }
        }
      }
    } else if (p.type === 'lightning') {
      p.timer -= dt;
      const first = B.zombies.filter(z => z.row === p.r && !z.dying && z.x > px && z.x < px + 470).sort((a, b) => a.x - b.x)[0];
      if (p.timer <= 0 && first) {
        p.timer = PLANTS.lightning.rate; p.act = 1;
        const chain = [first];
        for (let n = 0; n < 2; n++) {
          const lastZ = chain[chain.length - 1];
          const next = B.zombies.filter(z => !z.dying && !chain.includes(z) && Math.hypot(z.x - lastZ.x, (z.row - lastZ.row) * 100) < 175)
            .sort((a, b) => Math.hypot(a.x - lastZ.x, (a.row - lastZ.row) * 100) - Math.hypot(b.x - lastZ.x, (b.row - lastZ.row) * 100))[0];
          if (!next) break;
          chain.push(next);
        }
        const pts = [{ x: px + 8, y: py - 72 }];
        chain.forEach((z, i) => {
          hurt(z, PLANTS.lightning.dmg * dmgMul * [1, 0.7, 0.5][i]);
          pts.push({ x: z.x, y: plantY(z.row) - 60 });
          addParts(z.x, plantY(z.row) - 60, 5, '#7fe3d2', 150, 'star');
        });
        B.zaps.push({ pts, t: 0, life: 0.22 });
        AU.sfx('zap');
      }
    } else if (p.type === 'melon') {
      p.timer -= dt;
      const target = B.zombies.filter(z => z.row === p.r && !z.dying && z.x > px + 40 && z.x < W + 60).sort((a, b) => a.x - b.x)[0];
      if (p.timer <= 0 && target) {
        p.timer = PLANTS.melon.rate; p.act = 1;
        const dist = target.x - px - 20;
        const T = clamp(dist / 380, 0.45, 1.4);
        B.shots.push({ x: px + 20, y: py - 60, row: p.r, kind: 'melon', dmg: PLANTS.melon.dmg * dmgMul, splash: 40 * dmgMul, vx: dist / T, vy: 44 / T - 310 * T, g: 620, t: 0 });
        AU.sfx('shoot');
      }
    } else if (p.type === 'magnet') {
      if (p.holdT > 0) { p.holdT -= dt; if (p.holdT <= 0) p.hold = null; }
      else {
        p.timer -= dt;
        if (p.timer <= 0) {
          const dist = z => Math.hypot(z.x - px, (z.row - p.r) * 100);
          const metal = B.zombies.filter(z => !z.dying && dist(z) < 300)
            .map(z => ({ z, item: z.type === 'shield' && !z.disarmed ? 'shield' : z.type === 'pot' && !z.potOff ? 'pot' : z.type === 'pogo' && z.pogo === 'on' ? 'pogo' : null }))
            .filter(m => m.item).sort((a, b) => dist(a.z) - dist(b.z))[0];
          if (metal) {
            p.timer = 6; p.act = 1; p.hold = metal.item; p.holdT = 3;
            const z = metal.z;
            if (metal.item === 'shield') z.disarmed = true;
            if (metal.item === 'pot') z.potOff = true;
            if (metal.item === 'pogo') { z.pogo = 'off'; z.jumpH = 0; }
            SV.stats.disarm++;
            addParts(z.x, plantY(z.row) - 70, 8, '#b8c4cc', 170, 'star');
            addText(z.x, plantY(z.row) - 120, '缴械！', '#4dd9c0');
            AU.sfx('magnet');
          } else p.timer = 0.5;
        }
      }
    } else if (p.type === 'three') {
      p.timer -= dt;
      const rows = [p.r - 1, p.r, p.r + 1].filter(r => r >= 0 && r < 5);
      const target = rows.some(r => B.zombies.some(z => z.row === r && !z.dying && z.x > px + 10 && z.x < W + 60));
      if (p.timer <= 0 && target) {
        p.timer = PLANTS.three.rate; p.act = 1;
        rows.forEach((r, i) => B.shots.push({ x: px + 30, y: py - 74 + i * 22, row: r, kind: 'berry', dmg: PLANTS.three.dmg * dmgMul, t: 0, ty: plantY(r) - 52, conv: true }));
        AU.sfx('shoot');
      }
    }
  }
  // 子弹
  for (let i = B.shots.length - 1; i >= 0; i--) {
    const s = B.shots[i]; s.t += dt;
    if (s.kind === 'melon') {
      s.vy += s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.y >= plantY(s.row) - 16) { melonImpact(s); B.shots.splice(i, 1); }
      else if (s.x > W + 60) B.shots.splice(i, 1);
      continue;
    }
    if (s.kind === 'ball') {
      s.vy += s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.y >= plantY(s.row) - 30) {
        const tp = B.plants.get(s.targetK);
        B.shake = Math.max(B.shake, 7);
        addParts(s.x, plantY(s.row) - 40, 12, '#e8843a', 190);
        AU.sfx('smash');
        if (tp) {
          B.plants.delete(s.targetK); B.lost++;
          addParts(plantX(tp.c), plantY(tp.r) - 30, 14, '#6cbf4a', 200);
          addText(plantX(tp.c), plantY(tp.r) - 80, '砸扁！', '#ff5a4e');
        }
        B.shots.splice(i, 1);
      } else if (s.x < 140) B.shots.splice(i, 1);
      continue;
    }
    s.x += 430 * dt;
    if (s.conv) s.y += (s.ty - s.y) * Math.min(1, dt * 10);
    if (!s.lit && (s.kind === 'berry' || s.kind === 'spore')) {
      const tp = Array.from(B.plants.values()).find(pp => pp.type === 'torch' && pp.r === s.row && Math.abs(plantX(pp.c) - s.x) < 34);
      if (tp) { s.lit = true; s.kind = 'fire'; s.dmg *= 2; tp.act = 1; addParts(s.x, s.y, 6, '#ff8a5c', 140); AU.sfx('ignite'); }
    }
    if (s.kind === 'spore') {
      s.dist += 430 * dt;
      if (s.dist > 345) { addParts(s.x, s.y, 4, '#d8b8f0', 70); B.shots.splice(i, 1); continue; }
    }
    const hit = B.zombies.find(z => z.row === s.row && !z.dying && Math.abs(z.x - s.x) < 26);
    if (hit) {
      let dmg = s.dmg;
      const straight = s.kind === 'berry' || s.kind === 'ice' || s.kind === 'spore' || s.kind === 'fire';
      if (hit.type === 'shield' && !hit.disarmed && straight) { dmg *= 0.25; addParts(s.x - 14, s.y, 4, '#b8c4cc', 110); }
      hurt(hit, dmg);
      if (s.kind === 'ice') hit.slow = Math.max(hit.slow, hit.type === 'shield' && !hit.disarmed ? 1.5 : 3);
      addParts(s.x, s.y, 5, s.kind === 'ice' ? '#7fe3d2' : s.kind === 'spore' ? '#b98ae8' : s.kind === 'fire' ? '#ff8a5c' : '#5aa7e8', 120);
      AU.sfx('hit');
      B.shots.splice(i, 1);
    } else if (s.x > W + 40) B.shots.splice(i, 1);
  }
  // 僵尸
  for (let i = B.zombies.length - 1; i >= 0; i--) {
    const z = B.zombies[i];
    if (z.dying) { z.dying += dt * 1.5; if (z.dying >= 1) { B.zombies.splice(i, 1); if (B.mode === 'endless') B.endlessKilled++; } continue; }
    z.slow = Math.max(0, z.slow - dt);
    z.hit = Math.max(0, (z.hit || 0) - dt);
    const d = ZOMBIES[z.type];
    if (z.type === 'news' && !z.rage && z.hp < z.maxHp * 0.5) {
      z.rage = true;
      addParts(z.x - 20, plantY(z.row) - 60, 10, '#fdf6ee', 160);
      addText(z.x, plantY(z.row) - 120, '狂暴！', '#ff5a4e');
      AU.sfx('rage');
    }
    if (z.type === 'cone' && !z.coneOff && z.hp < z.maxHp * 0.5) {
      z.coneOff = true;
      addParts(z.x, plantY(z.row) - 100, 8, '#ff8a5c', 180);
      AU.sfx('hit');
    }
    if (z.type === 'garg') {
      z.smashAct = Math.max(0, z.smashAct - dt * 3);
      z.throwAct = Math.max(0, z.throwAct - dt * 3);
      if (!z.threw && z.hp < z.maxHp * 0.5) {
        z.threw = true; z.throwAct = 1;
        B.zombies.push(makeZombie('imp', z.row, Math.max(170, z.x - 130)));
        addText(z.x, plantY(z.row) - 170, '小鬼出击！', '#ff9eb5');
        AU.sfx('throw');
      }
    }
    if (z.type === 'dancer') {
      z.summonAct = Math.max(0, z.summonAct - dt * 2);
      z.summon -= dt;
      if (z.summon <= 0 && B.zombies.length < 40) {
        z.summon = 9; z.summonAct = 1;
        [z.row - 1, z.row + 1].filter(r => r >= 0 && r < 5).forEach(r => B.zombies.push(makeZombie('rabbit', r, z.x + 30)));
        addText(z.x, plantY(z.row) - 130, '伴舞上场！', '#ff4f9a');
        addParts(z.x, plantY(z.row) - 80, 10, '#ff4f9a', 180, 'star');
        AU.sfx('disco');
      }
    }
    if (z.type === 'yeti' && !z.flee) {
      z.fleeT -= dt;
      if (z.fleeT <= 0 || z.x < 650) {
        z.flee = true; z.eat = false;
        addText(z.x, plantY(z.row) - 140, '雪怪溜了！', '#7fe3d2');
        AU.sfx('throw');
      }
    }
    if (z.type === 'vault' && z.vault === 'ready') {
      const p = Array.from(B.plants.values()).find(pp => pp.r === z.row && plantX(pp.c) > z.x - 95 && plantX(pp.c) < z.x - 8);
      if (p) { z.vault = 'jump'; z.jumpT = 0; z.vaultFrom = z.x; AU.sfx('vault'); }
    }
    if (z.type === 'pogo' && z.pogo === 'on' && z.pogoState === 'ready') {
      const p = Array.from(B.plants.values()).find(pp => pp.r === z.row && plantX(pp.c) > z.x - 95 && plantX(pp.c) < z.x - 8);
      if (p) { z.pogoState = 'jump'; z.jumpT = 0; z.vaultFrom = z.x; AU.sfx('boing'); }
    }
    const jumping = (z.type === 'vault' && z.vault === 'jump') || (z.type === 'pogo' && z.pogo === 'on' && z.pogoState === 'jump');
    if (jumping) {
      z.jumpT += dt;
      const dur = z.type === 'vault' ? 0.62 : 0.5, span = z.type === 'vault' ? 155 : 120, hgt = z.type === 'vault' ? 95 : 46;
      const k = Math.min(1, z.jumpT / dur);
      z.x = z.vaultFrom - span * k;
      z.jumpH = Math.sin(Math.PI * k) * hgt;
      z.eat = false;
      if (k >= 1) {
        if (z.type === 'vault') z.vault = 'done'; else z.pogoState = 'ready';
        z.jumpH = 0; addParts(z.x, plantY(z.row), 6, '#c9f0ff', 100);
      }
    } else {
      const speed = (z.type === 'vault' ? (z.vault === 'done' ? 18 : 34)
        : z.type === 'news' ? (z.rage ? 46 : 16)
        : z.type === 'cone' ? (z.coneOff ? 27 : 22)
        : z.type === 'pogo' ? (z.pogo === 'on' ? 30 : 20)
        : z.type === 'pot' ? (z.potOff ? 24 : 20)
        : z.type === 'yeti' ? (z.flee ? -52 : 26)
        : d.speed) / 3;
      const slowMul = z.slow > 0 ? 0.45 : 1;
      if (z.type === 'garg') {
        const tp = Array.from(B.plants.values()).find(p => p.r === z.row && plantX(p.c) > z.x - 78 && plantX(p.c) < z.x + 6);
        z.eat = false;
        if (tp) {
          z.smash -= dt;
          if (z.smash <= 0) {
            z.smash = 2.4; z.smashAct = 1;
            B.plants.delete(key(tp.r, tp.c)); B.lost++;
            B.shake = Math.max(B.shake, 9);
            addParts(plantX(tp.c), plantY(tp.r) - 30, 16, '#6cbf4a', 220);
            addText(plantX(tp.c), plantY(tp.r) - 80, '砸扁！', '#ff5a4e');
            AU.sfx('smash');
          }
        } else z.x -= speed * slowMul * dt;
      } else if (z.type === 'catapult') {
        z.lobAct = Math.max(0, z.lobAct - dt * 3);
        if (!z.halt && z.x <= 980) z.halt = true;
        z.eat = false;
        if (z.halt) {
          z.lob -= dt;
          if (z.lob <= 0) {
            const tp = Array.from(B.plants.values()).filter(p => p.r === z.row).sort((a, b) => b.c - a.c)[0];
            if (tp) {
              z.lob = 4.5; z.lobAct = 1;
              const dist = plantX(tp.c) - z.x;
              const T = clamp(Math.abs(dist) / 380, 0.45, 1.4);
              B.shots.push({ x: z.x - 16, y: plantY(z.row) - 74, row: z.row, kind: 'ball', vx: dist / T, vy: 44 / T - 310 * T, g: 620, t: 0, targetK: key(tp.r, tp.c) });
              AU.sfx('ball');
            } else z.halt = false;
          }
        } else z.x -= speed * slowMul * dt;
      } else if (z.flee) {
        z.eat = false;
        z.x -= speed * slowMul * dt;
        if (z.x > W + 60) { B.zombies.splice(i, 1); toast('雪怪毛毛跑掉了…'); continue; }
      } else {
        const target = Array.from(B.plants.values()).find(p => p.r === z.row && plantX(p.c) > z.x - 62 && plantX(p.c) < z.x - 4);
        if (target) {
          z.eat = true;
          target.hp -= d.dps * 0.5 * dt;
          target.hurt = 0.2;
          if (Math.random() < dt * 2) AU.sfx('chomp');
          if (target.hp <= 0) {
            B.plants.delete(key(target.r, target.c));
            B.lost++;
            addParts(plantX(target.c), plantY(target.r) - 40, 12, '#6cbf4a', 160);
            AU.sfx('place');
          }
        } else {
          z.eat = false;
          z.x -= speed * slowMul * dt;
        }
      }
    }
    // 拖车
    const mw = B.mowers[z.row];
    if (mw.state === 'idle' && z.x < LAWN.left - 14) { mw.state = 'run'; B.mowerUsed++; AU.sfx('mower'); B.shake = 6; }
    if (z.x < 150) { endBattle(false); return; }
  }
  // 拖车运行
  B.mowers.forEach(mw => {
    if (mw.state !== 'run') return;
    mw.x += 640 * dt;
    B.zombies.forEach(z => { if (z.row === mw.row && !z.dying && z.x < mw.x + 36) { z.hp = 0; killZombie(z, true); } });
    if (mw.x > W + 80) mw.state = 'gone';
  });
  // 粒子 / 文字
  for (let i = B.parts.length - 1; i >= 0; i--) {
    const p = B.parts[i]; p.t += dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt;
    if (p.t >= p.life) B.parts.splice(i, 1);
  }
  B.leafTimer -= dt;
  if (B.leafTimer <= 0) {
    B.leafTimer = rnd(0.9, 2.4);
    const tr = [[W - 78, LAWN.top + 74, 1], [W - 20, LAWN.top + 232, 0.82]][ri(0, 1)];
    B.leaves.push({ x: tr[0] + rnd(-44, 44) * tr[2], y: tr[1] + rnd(-24, 30) * tr[2], vx: rnd(-16, 4), vy: rnd(26, 44), rot: rnd(0, 6), vr: rnd(-2, 2), t: 0, life: rnd(3.5, 5), s: tr[2] });
  }
  for (let i = B.leaves.length - 1; i >= 0; i--) {
    const l = B.leaves[i]; l.t += dt;
    l.x += (l.vx + Math.sin(l.t * 3 + l.rot) * 18) * dt; l.y += l.vy * dt; l.rot += l.vr * dt;
    if (l.t >= l.life || l.y > H + 20) B.leaves.splice(i, 1);
  }
  for (let i = B.texts.length - 1; i >= 0; i--) {
    const t = B.texts[i]; t.t += dt; t.y -= 40 * dt;
    if (t.t > 1) B.texts.splice(i, 1);
  }
  for (let i = B.zaps.length - 1; i >= 0; i--) {
    const z = B.zaps[i]; z.t += dt;
    if (z.t >= z.life) B.zaps.splice(i, 1);
  }
  // 胜负
  if (B.mode === 'level' && B.qi >= B.queue.length && B.zombies.length === 0 && B.elapsed > B.lv.waves[B.lv.waves.length - 1].at + 2) endBattle(true);
  if (B.mode === 'endless' && B.zombies.length === 0 && B.qi >= B.queue.length) { /* 等待下一波 */ }
  updateTray();
}
function updateTray() {
  $$('.seed-packet').forEach(b => {
    const p = b.dataset.p, d = PLANTS[p];
    const unlocked = SV.unlocked.includes(p);
    b.classList.toggle('locked', !unlocked);
    b.classList.toggle('sel', B.sel === p);
    b.classList.toggle('poor', unlocked && B.sun < effCost(p));
    b.querySelector('.cd').style.height = (B.cds[p] / B.cdMax[p] * 100) + '%';
  });
  $('#btn-shovel').classList.toggle('sel', B.shovel);
  const sc = $('#sun-count');
  sc.textContent = B.sun;
  sc.style.fontSize = (B.sun >= 10000 ? 0.95 : B.sun >= 1000 ? 1.1 : 1.35) + 'em';
}
function endBattle(win) {
  if (B.over) return;
  B.over = true;
  const panel = $('#overlay-result');
  const starsEl = $('#result-stars');
  const lines = $('#result-lines');
  let stars = 0, bonus = 0;
  if (B.mode === 'level') {
    if (win) {
      stars = 1 + (B.lost === 0 ? 1 : 0) + (B.mowerUsed === 0 ? 1 : 0);
      const prev = SV.stars[B.li] || 0;
      SV.stars[B.li] = Math.max(prev, stars);
      SV.stats.wins++;
      if (stars === 3) SV.stats.perfect++;
      if (B.lv.night) SV.stats.night++;
      bonus = 40 + B.li * 10 + stars * 15;
      const un = UNLOCK_AT[B.li];
      if (un && !SV.unlocked.includes(un)) { SV.unlocked.push(un); setTimeout(() => { toast('新果灵加入：' + PLANTS[un].name + '！'); AU.sfx('unlock'); }, 900); }
    }
    $('#result-title').textContent = win ? '胜利！' : '草坪失守…';
    $('#btn-result-next').style.display = win && B.li < LEVELS.length - 1 ? '' : 'none';
    starsEl.style.display = '';
    lines.innerHTML =
      '<div><span>击败僵尸</span><b>' + B.kills + '</b></div>' +
      '<div><span>损失植物</span><b>' + B.lost + '</b></div>' +
      '<div><span>拖车出动</span><b>' + B.mowerUsed + '</b></div>' +
      '<div><span>用时</span><b>' + Math.round(B.elapsed) + ' 秒</b></div>';
  } else if (B.mode === 'endless') {
    const waves = Math.max(0, B.endlessWave - 1);
    SV.bestEndless = Math.max(SV.bestEndless, waves);
    bonus = waves * 12;
    $('#result-title').textContent = '撑过了 ' + waves + ' 波！';
    starsEl.style.display = 'none';
    $('#btn-result-next').style.display = 'none';
    lines.innerHTML =
      '<div><span>击败僵尸</span><b>' + B.kills + '</b></div>' +
      '<div><span>历史最佳</span><b>' + SV.bestEndless + ' 波</b></div>';
  }
  const total = B.coins + bonus;
  SV.coins += total;
  persist();
  $('#result-coins').textContent = '+' + total;
  Array.from(starsEl.children).forEach(s => s.classList.remove('on'));
  panel.classList.remove('hidden');
  if (win || B.mode === 'endless') AU.sfx('win'); else AU.sfx('lose');
  if (B.mode === 'level' && win) {
    for (let i = 0; i < stars; i++) setTimeout(() => { starsEl.children[i].classList.add('on'); AU.sfx('star'); }, 400 + i * 350);
  }
  refreshCoins();
}
function render() {
  cx.setTransform(RS, 0, 0, RS, 0, 0);
  cx.clearRect(0, 0, W, H);
  cx.save();
  if (B.shake > 0) cx.translate(rnd(-B.shake, B.shake) * 0.5, rnd(-B.shake, B.shake) * 0.5);
  const night = B.lv ? B.lv.night : false;
  ART.background(cx, W, H, night, B.t, LAWN);
  B.leaves.forEach(l => {
    cx.globalAlpha = clamp(1.2 - l.t / l.life, 0, 1);
    ART.leaf(cx, l.x, l.y, 7 * l.s, l.rot, night ? '#6f8f7a' : '#8bc34a');
    cx.globalAlpha = 1;
  });
  // 悬停格
  if (B.hover && (B.sel || B.shovel)) {
    const { r, c } = B.hover;
    cx.globalAlpha = 0.28; cx.fillStyle = '#fff';
    ART.rr(cx, LAWN.left + c * 100 + 2, LAWN.top + r * 100 + 2, 96, 96, 8); cx.fill();
    cx.globalAlpha = 1;
  }
  // 拖车
  if (B.mode !== 'zen') B.mowers.forEach(mw => { if (mw.state !== 'gone') { cx.save(); cx.translate(mw.x, plantY(mw.row) + 6); ART.mower(cx, B.t, mw.state === 'run'); cx.restore(); } });
  // 按行深度绘制
  for (let r = 0; r < 5; r++) {
    for (const p of B.plants.values()) if (p.r === r) {
      cx.save(); cx.translate(plantX(p.c), plantY(p.r));
      if (p.hurt > 0) cx.translate(rnd(-2.5, 2.5), rnd(-1.5, 1.5));
      if (B.hover && B.shovel && B.hover.r === r && B.hover.c === p.c) cx.globalAlpha = 0.6;
      ART.plant(cx, p.type, B.t + p.seed, { act: p.act, hp: p.hp / p.maxHp, fuse: p.type === 'chili' ? 1 - p.fuse / 0.9 : 0, chew: p.chew > 0 ? p.chew / 12 : 0, hold: p.hold, seed: p.seed });
      cx.restore();
      if (p.hp < p.maxHp && p.type !== 'chili') {
        const x = plantX(p.c), y = plantY(p.r) - 100;
        cx.fillStyle = '#3b3a46aa'; ART.rr(cx, x - 24, y, 48, 7, 4); cx.fill();
        cx.fillStyle = p.hp / p.maxHp > 0.35 ? '#6cbf4a' : '#ff5a4e';
        ART.rr(cx, x - 22, y + 1.5, 44 * clamp(p.hp / p.maxHp, 0, 1), 4, 2); cx.fill();
      }
    }
    // 幽灵预览
    if (B.sel && B.hover && B.hover.r === r && !B.plants.has(key(r, B.hover.c))) {
      cx.save(); cx.globalAlpha = 0.5; cx.translate(plantX(B.hover.c), plantY(r));
      ART.plant(cx, B.sel, B.t, {}); cx.restore();
    }
    for (const z of B.zombies) if (z.row === r) {
      cx.save(); cx.translate(z.x, plantY(r) + 4);
      const hk = z.hit || 0;
      if (hk > 0) cx.scale(1 + hk * 0.8, 1 - hk * 0.6);
      ART.zombie(cx, z.type, B.t + z.seed, { eat: z.eat, slow: z.slow > 0, dying: z.dying, hp: z.hp / z.maxHp, seed: z.seed, jump: z.jumpH || 0, vault: z.vault, rage: z.rage, coneOff: z.coneOff, smash: z.smashAct || 0, threw: z.threw, pogoOff: z.pogo === 'off', disarmed: z.disarmed, potOff: z.potOff, summon: z.summonAct || 0, flee: z.flee, lob: z.lobAct || 0 });
      cx.restore();
      if (!z.dying && z.hp < z.maxHp) {
        const y = plantY(r) - (z.type === 'king' || z.type === 'garg' ? 175 : z.type === 'imp' ? 72 : z.type === 'yeti' ? 126 : z.type === 'catapult' ? 150 : 116);
        cx.fillStyle = '#3b3a46aa'; ART.rr(cx, z.x - 24, y, 48, 7, 4); cx.fill();
        cx.fillStyle = '#ff5a4e'; ART.rr(cx, z.x - 22, y + 1.5, 44 * clamp(z.hp / z.maxHp, 0, 1), 4, 2); cx.fill();
      }
    }
  }
  // 子弹
  B.shots.forEach(s => { cx.save(); cx.translate(s.x, s.y); ART.shot(cx, s.kind, s.t); cx.restore(); });
  B.zaps.forEach(z => ART.zap(cx, z.pts, 1 - z.t / z.life));
  // 阳光
  B.suns.forEach(s => {
    cx.save(); cx.translate(s.x, s.y);
    const sc = 1 + s.pop * 0.4;
    cx.scale(sc, sc);
    if (s.state === 'rest' && s.life < 1.5) cx.globalAlpha = s.life / 1.5;
    cx.globalAlpha *= 0.25; circGlow(cx, 34); cx.globalAlpha /= 0.25;
    ART.sun(cx, B.t + s.x, 24);
    cx.restore();
  });
  // 粒子
  B.parts.forEach(p => {
    cx.globalAlpha = 1 - p.t / p.life;
    if (p.kind === 'star') ART.star(cx, p.x, p.y, p.r, p.col, p.t * 6);
    else { cx.fillStyle = p.col; cx.beginPath(); cx.arc(p.x, p.y, p.r * (1 - p.t / p.life), 0, Math.PI * 2); cx.fill(); }
  });
  cx.globalAlpha = 1;
  // 浮字
  B.texts.forEach(t => {
    cx.globalAlpha = 1 - t.t;
    cx.font = 'bold 26px ' + '"ZCOOL KuaiLe","Microsoft YaHei",sans-serif';
    cx.textAlign = 'center'; cx.lineWidth = 5; cx.strokeStyle = ART.INK; cx.strokeText(t.txt, t.x, t.y);
    cx.fillStyle = t.col; cx.fillText(t.txt, t.x, t.y);
  });
  cx.globalAlpha = 1;
  cx.restore();
}
function circGlow(c, r) { c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); }

/* ---------- 输入 ---------- */
function canvasPos(e) {
  const rect = cv.getBoundingClientRect();
  return { x: (e.clientX - rect.left) / rect.width * W, y: (e.clientY - rect.top) / rect.height * H };
}
cv.addEventListener('pointermove', e => { if (B) B.hover = cellAt(...Object.values(canvasPos(e))); });
cv.addEventListener('pointerleave', () => { if (B) B.hover = null; });
cv.addEventListener('pointerdown', e => {
  if (!B || B.paused || B.over) return;
  AU.init();
  const { x, y } = canvasPos(e);
  // 阳光优先
  for (let i = B.suns.length - 1; i >= 0; i--) {
    const s = B.suns[i];
    if (s.state !== 'fly' && Math.hypot(s.x - x, s.y - y) < 38) {
      B.sun += s.value; s.state = 'fly';
      const scEl = document.querySelector('.sun-counter');
      scEl.classList.remove('pulse'); void scEl.offsetWidth; scEl.classList.add('pulse');
      addText(s.x, s.y - 30, '+' + s.value, '#ffd23e');
      AU.sfx('sun');
      return;
    }
  }
  const cell = cellAt(x, y);
  if (!cell) { B.sel = null; B.shovel = false; return; }
  const k = key(cell.r, cell.c);
  if (B.shovel) {
    if (B.plants.has(k)) {
      const p = B.plants.get(k);
      addParts(plantX(cell.c), plantY(cell.r) - 30, 10, '#c99a6b', 140);
      B.plants.delete(k); AU.sfx('place');
    }
    B.shovel = false;
    return;
  }
  if (B.sel) {
    if (B.plants.has(k)) { AU.sfx('error'); toast('这里已经有植物啦'); return; }
    if (B.sun < effCost(B.sel)) { AU.sfx('error'); toast('阳光不够啦'); return; }
    if (B.cds[B.sel] > 0) { AU.sfx('error'); return; }
    placePlant(B.sel, cell.r, cell.c);
    if (B.sun < effCost(B.sel)) B.sel = null;
  }
});
cv.addEventListener('contextmenu', e => e.preventDefault());
$('#btn-shovel').onclick = () => { AU.init(); B.shovel = !B.shovel; B.sel = null; AU.sfx('click'); };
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
  const ki = e.key === '0' ? 9 : (e.key >= '1' && e.key <= '9' ? +e.key - 1 : -1);
  if (ki >= 0 && ki < PLANT_ORDER.length) {
    const p = PLANT_ORDER[ki];
    if (SV.unlocked.includes(p)) { B.sel = B.sel === p ? null : p; B.shovel = false; }
  } else if (e.key === 's' || e.key === 'S') { B.shovel = !B.shovel; B.sel = null; }
  else if (e.key === ' ') { e.preventDefault(); B.paused = !B.paused; $('#overlay-pause').classList.toggle('hidden', !B.paused); }
  else if (e.key === 'Escape') { B.paused = false; $('#overlay-pause').classList.add('hidden'); }
  else if (e.key === 'f' || e.key === 'F') { toggleFullscreen(); }
});

/* ---------- 全局 UI ---------- */
$$('.mute-btn').forEach(b => b.onclick = () => {
  AU.init(); SV.mute = !SV.mute; persist(); AU.setMute(SV.mute); muteIcon();
  if (!SV.mute) AU.sfx('click');
});
$$('.back-btn').forEach(b => b.onclick = () => { AU.sfx('click'); show(b.dataset.back); });
$('#btn-adventure').onclick = () => { AU.init(); AU.sfx('click'); show('levels'); };
$('#btn-endless').onclick = () => { AU.init(); AU.sfx('click'); startBattle({ mode: 'endless' }); };
$('#btn-garden').onclick = $('#btn-garden2').onclick = () => { AU.init(); AU.sfx('click'); startBattle({ mode: 'zen' }); };
$('#btn-shop').onclick = () => { AU.init(); AU.sfx('click'); show('shop'); };
$('#btn-ach').onclick = () => { AU.init(); AU.sfx('click'); show('ach'); };
$('#btn-help').onclick = () => { AU.init(); AU.sfx('click'); $('#modal-help').classList.remove('hidden'); };
$('#btn-help-close').onclick = () => { AU.sfx('click'); $('#modal-help').classList.add('hidden'); };
document.addEventListener('pointerdown', () => AU.init(), { once: true });
function onViewport() {
  if (screen === 'battle') fitCanvas();
  if (window.innerWidth > window.innerHeight) $('#rotate-hint').classList.add('hidden');
}
window.addEventListener('resize', onViewport);
window.addEventListener('orientationchange', onViewport);
if (window.visualViewport) window.visualViewport.addEventListener('resize', onViewport);

/* ---------- 全屏 ---------- */
const FS_IN = '<svg viewBox="0 0 24 24"><path d="M4 9 V4 h5 M20 9 V4 h-5 M4 15 v5 h5 M20 15 v5 h-5" fill="none" stroke="#33323e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const FS_OUT = '<svg viewBox="0 0 24 24"><path d="M9 4 v5 H4 M15 4 v5 h5 M9 20 v-5 H4 M15 20 v-5 h5" fill="none" stroke="#33323e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement; }
function fsIcon() {
  const on = !!fsEl();
  $$('[data-fullscreen]').forEach(b => { b.innerHTML = on ? FS_OUT : FS_IN; b.title = on ? '退出全屏 (F)' : '全屏 (F)'; });
}
function toggleFullscreen() {
  if (fsEl()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
  if (navigator.userActivation && !navigator.userActivation.isActive) { toast('全屏需要真实点击触发'); return; }
  const el = $('#app');
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!req) { toast('当前浏览器不支持全屏，画面已自适应铺满窗口'); return; }
  const p = req.call(el, { navigationUI: 'hide' });
  if (p && p.catch) p.catch(() => toast('浏览器拒绝了全屏请求'));
}
$$('[data-fullscreen]').forEach(b => b.onclick = () => { AU.init(); AU.sfx('click'); toggleFullscreen(); });
document.addEventListener('fullscreenchange', () => { fsIcon(); onViewport(); });
document.addEventListener('webkitfullscreenchange', () => { fsIcon(); onViewport(); });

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

/* ---------- 启动 ---------- */
muteIcon(); fsIcon();
$$('canvas[data-icon]').forEach(c => ART.icon(c, c.dataset.icon));
(() => { const c = $('#sun-icon').getContext('2d'); c.save(); c.translate(28, 28); ART.sun(c, 0.8, 17); c.restore(); })();
let prog = 0;
const loadTimer = setInterval(() => {
  prog = Math.min(100, prog + rnd(6, 16));
  $('#load-fill').style.width = prog + '%';
  $('.load-flower').style.left = prog + '%';
  $('#load-tip').textContent = prog < 40 ? '正在加载…' : prog < 80 ? '果灵们正在排队入场…' : '僵尸还在化妆…';
  if (prog >= 100) {
    clearInterval(loadTimer);
    setTimeout(() => { show('menu'); }, 350);
  }
}, 120);
requestAnimationFrame(loop);