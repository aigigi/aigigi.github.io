/* ============ 果灵守卫 · 玩法引擎与 UI ============ */
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));

/* ---------- 存档 / 账号（加密） ---------- */
const SAVE_KEY = 'fruity-guardians-v1';
const DB_KEY = 'fruity-guardians-accounts';
const DB_FILE = 'players.enc.json';
const defaultSave = () => ({
  coins: 120, stars: {}, unlocked: ['sunflower', 'berry', 'coconut'],
  upg: { sun: 0, val: 0, hp: 0, dmg: 0, cd: 0 },
  claimed: {}, stats: { kills: 0, wins: 0, perfect: 0, night: 0, king: 0, garg: 0, chomp: 0, yeti: 0, disarm: 0, zomboss: 0 },
  bestEndless: 0, mute: false,
});
function mergeSave(raw) {
  const s = defaultSave();
  Object.assign(s, raw || {});
  s.upg = Object.assign(defaultSave().upg, s.upg);
  s.stats = Object.assign(defaultSave().stats, s.stats);
  if (!Array.isArray(s.unlocked)) s.unlocked = defaultSave().unlocked;
  return s;
}
let SV = defaultSave();
let CUR = null;
let CURPW = null;
let DB = { accounts: {} };

/* 轻量加密：优先 WebCrypto AES-GCM；非安全上下文回退 RC4+校验和 */
const te = new TextEncoder(), td = new TextDecoder();
const b64e = u => btoa(String.fromCharCode(...u));
const b64d = s => Uint8Array.from(atob(s), ch => ch.charCodeAt(0));
function fnv(str) { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
function kdfBytes(pw, salt) {
  let s = fnv(pw + '|' + salt) || 1;
  const out = new Uint8Array(32);
  for (let i = 0; i < 32; i++) { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; out[i] = (s ^ (pw.charCodeAt(i % pw.length) || 0)) & 255; }
  return out;
}
function rc4(key, data) {
  const S = new Uint8Array(256); for (let i = 0; i < 256; i++) S[i] = i;
  let j = 0;
  for (let i = 0; i < 256; i++) { j = (j + S[i] + key[i % key.length]) & 255; const t = S[i]; S[i] = S[j]; S[j] = t; }
  let i = 0; j = 0; const out = new Uint8Array(data.length);
  for (let n = 0; n < data.length; n++) { i = (i + 1) & 255; j = (j + S[i]) & 255; const t = S[i]; S[i] = S[j]; S[j] = t; out[n] = data[n] ^ S[(S[i] + S[j]) & 255]; }
  return out;
}
const hasSubtle = () => !!(window.crypto && crypto.subtle);
async function aesKey(pw, salt) {
  const base = await crypto.subtle.importKey('raw', te.encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: te.encode(salt), iterations: 60000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function encryptSave(pw, salt, obj) {
  const json = JSON.stringify(obj);
  if (hasSubtle()) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await aesKey(pw, salt);
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(json)));
    return { scheme: 2, iv: b64e(iv), data: b64e(ct) };
  }
  const ct = rc4(kdfBytes(pw, salt), te.encode(json));
  return { scheme: 1, data: b64e(ct), sum: fnv(json) };
}
async function decryptSave(pw, rec) {
  if (rec.scheme === 2) {
    const key = await aesKey(pw, rec.salt);
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(rec.iv) }, key, b64d(rec.data));
    return JSON.parse(td.decode(pt));
  }
  const json = td.decode(rc4(kdfBytes(pw, rec.salt), b64d(rec.data)));
  if (fnv(json) !== rec.sum) throw new Error('bad password');
  return JSON.parse(json);
}
function loadLocalDB() { try { return JSON.parse(localStorage.getItem(DB_KEY) || '{"accounts":{}}'); } catch (e) { return { accounts: {} }; } }
async function loadDB() {
  DB = loadLocalDB();
  try {
    const r = await fetch(DB_FILE, { cache: 'no-store' });
    if (r.ok) { const f = await r.json(); if (f && f.accounts) Object.keys(f.accounts).forEach(u => { if (!DB.accounts[u]) DB.accounts[u] = f.accounts[u]; }); }
  } catch (e) { /* 程序目录无存档文件 */ }
  return DB;
}
function saveDB() { try { localStorage.setItem(DB_KEY, JSON.stringify(DB)); } catch (e) { /* 隐私模式 */ } }
const persist = () => {
  if (cloud.ready) { writeLocalCache(cloud.username); cloudSchedulePush(); return; }
  if (CUR && CURPW && DB.accounts[CUR]) {
    const rec = DB.accounts[CUR];
    encryptSave(CURPW, rec.salt, SV).then(enc => { rec.iv = enc.iv; rec.data = enc.data; rec.scheme = enc.scheme; rec.sum = enc.sum; saveDB(); markDirty(); });
  } else { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SV)); } catch (e) { /* 隐私模式 */ } }
};
let dbDirty = false;
function markDirty() { dbDirty = true; const b = $('#btn-save-dir'); if (b) b.classList.add('dirty'); }
function exportDB() {
  const blob = new Blob([JSON.stringify(DB, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = DB_FILE; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  dbDirty = false; const b = $('#btn-save-dir'); if (b) b.classList.remove('dirty');
  toast('已导出 ' + DB_FILE + '，放到游戏目录即可自动读取');
}
async function writeDBToDir() {
  if (!window.showSaveFilePicker) { exportDB(); return; }
  try {
    const h = await window.showSaveFilePicker({ suggestedName: DB_FILE, types: [{ description: '加密存档', accept: { 'application/json': ['.json'] } }] });
    const w = await h.createWritable(); await w.write(JSON.stringify(DB, null, 1)); await w.close();
    dbDirty = false; const b = $('#btn-save-dir'); if (b) b.classList.remove('dirty');
    toast('已写入程序目录 ' + DB_FILE);
  } catch (e) { if (e && e.name !== 'AbortError') exportDB(); }
}
function importDB(file) {
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const f = JSON.parse(rd.result);
      if (!f || !f.accounts) throw 0;
      Object.keys(f.accounts).forEach(u => { DB.accounts[u] = f.accounts[u]; });
      saveDB(); toast('导入成功，共 ' + Object.keys(DB.accounts).length + ' 个账号'); refreshAccountHint();
    } catch (e) { toast('存档文件无效'); }
  };
  rd.readAsText(file);
}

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
  magnet:    { name: '磁力菇', cost: 125, cd: 10, hp: 100, desc: '吸走盾牌、铁桶、铁网与橄榄盔，缴械僵尸' },
  three:     { name: '三线射手', cost: 325, cd: 9, hp: 120, dmg: 20, rate: 1.6, desc: '同时射击本车道与上下相邻车道' },
  twin:      { name: '双子向阳', cost: 150, cd: 8, hp: 120, desc: '一次产出两枚阳光' },
  sunshroom: { name: '阳光小菇', cost: 25, cd: 5, hp: 100, desc: '廉价阳光；长大后产出更多' },
  iceshroom: { name: '寒冰菇', cost: 150, cd: 30, hp: 1, desc: '冻结全场僵尸 4 秒' },
  doom:      { name: '毁灭菇', cost: 250, cd: 45, hp: 1, desc: '超大范围毁灭爆炸，留下弹坑' },
  kernel:    { name: '玉米投手', cost: 100, cd: 6, hp: 120, dmg: 20, rate: 1.6, desc: '抛玉米粒，偶尔黄油眩晕' },
  winter:    { name: '冰西瓜投手', cost: 400, cd: 10, hp: 120, dmg: 60, rate: 3.0, desc: '冰西瓜溅射并减速' },
  scaredy:   { name: '胆小菇', cost: 25, cd: 5, hp: 100, dmg: 16, rate: 1.2, desc: '远程孢子；僵尸贴近会躲起来' },
  fume:      { name: '大喷菇', cost: 150, cd: 7, hp: 120, dmg: 18, rate: 1.6, desc: '穿透烟雾攻击整排近距僵尸' },
  cactus:    { name: '仙人掌', cost: 125, cd: 6, hp: 140, dmg: 22, rate: 1.5, desc: '尖刺可戳破气球僵尸' },
  blover:    { name: '三叶草', cost: 100, cd: 20, hp: 1, desc: '吹走全场气球僵尸' },
  garlic:    { name: '大蒜', cost: 50, cd: 8, hp: 200, desc: '把咬它的僵尸赶到相邻车道' },
  pumpkin:   { name: '南瓜护甲', cost: 125, cd: 12, hp: 400, desc: '套在已有植物外，提供护甲' },
  umbrella:  { name: '叶子保护伞', cost: 100, cd: 10, hp: 160, desc: '保护 3×3 免受蹦极与投石' },
  spikeweed: { name: '地刺', cost: 100, cd: 6, hp: 140, dmg: 20, desc: '扎伤路过僵尸，不会被啃食' },
  spikerock: { name: '地刺王', cost: 250, cd: 10, hp: 400, dmg: 40, desc: '强化地刺，伤害翻倍' },
  star:      { name: '星星果', cost: 150, cd: 7, hp: 120, dmg: 18, rate: 1.6, desc: '向五个方向发射星弹' },
  gatling:   { name: '机枪射手', cost: 350, cd: 9, hp: 120, dmg: 20, rate: 1.8, desc: '一次四连发蓝莓' },
  goldmagnet:{ name: '吸金磁', cost: 100, cd: 10, hp: 100, desc: '定期吸附金币' },
  cob:       { name: '玉米加农炮', cost: 500, cd: 25, hp: 120, dmg: 300, rate: 20, desc: '自动重炮轰击僵尸密集区' },
  tallnut:   { name: '高坚果', cost: 125, cd: 16, hp: 3000, desc: '高墙，跳跳杆与弹簧无法越过' },
};
const PLANT_ORDER = ['sunflower', 'berry', 'coconut', 'banana', 'ice', 'chili', 'shroom', 'chomper', 'lightning', 'melon', 'torch', 'magnet', 'three', 'twin', 'sunshroom', 'iceshroom', 'doom', 'kernel', 'winter', 'scaredy', 'fume', 'cactus', 'blover', 'garlic', 'pumpkin', 'umbrella', 'spikeweed', 'spikerock', 'star', 'gatling', 'goldmagnet', 'cob', 'tallnut'];
const ZOMBIES = {
  basic:  { name: '呆呆僵尸', hp: 100, speed: 22, dps: 30, coins: 5 },
  rabbit: { name: '兔兔跑者', hp: 80, speed: 40, dps: 30, coins: 6 },
  sheep:  { name: '绵羊胖胖', hp: 260, speed: 16, dps: 35, coins: 10 },
  pot:    { name: '铁锅骑士', hp: 420, speed: 20, dps: 35, coins: 12 },
  king:   { name: '僵尸大王', hp: 6400, speed: 12, dps: 300, coins: 100 }, // 咬伤×5、攻速×2 → DPS 为普通僵尸 10 倍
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
  bucket: { name: '铁桶僵尸', hp: 500, speed: 20, dps: 35, coins: 14 },
  football: { name: '橄榄球僵尸', hp: 460, speed: 40, dps: 40, coins: 18 },
  screen: { name: '铁网门僵尸', hp: 340, speed: 18, dps: 35, coins: 13 },
  mummy:  { name: '木乃伊僵尸', hp: 420, speed: 14, dps: 35, coins: 14 },
  balloon: { name: '气球僵尸', hp: 120, speed: 30, dps: 0, coins: 12 },
  jack:   { name: '玩偶匣僵尸', hp: 200, speed: 24, dps: 30, coins: 15 },
  bungee: { name: '蹦极僵尸', hp: 150, speed: 0, dps: 0, coins: 12 },
  zomboni: { name: '冰车僵尸', hp: 700, speed: 20, dps: 0, coins: 30 },
  flag:   { name: '旗帜僵尸', hp: 120, speed: 30, dps: 30, coins: 6 },
  digger: { name: '矿工僵尸', hp: 260, speed: 26, dps: 35, coins: 16 },
  zomboss: { name: '僵王博士', hp: 6000, speed: 8, dps: 0, coins: 500 },
};
const LEVEL_META = [
  { name: '阳光草坪', night: false },
  { name: '兔兔来袭', night: false },
  { name: '胖胖登场', night: false },
  { name: '铁锅行军', night: false },
  { name: '混合突击', night: false },
  { name: '夜幕降临', night: true },
  { name: '月下胖胖', night: true },
  { name: '高峰时刻', night: false },
  { name: '大王亲卫', night: true },
  { name: '僵尸大王', night: true, boss: 'king', foe: 'king' },
  { name: '路障方阵', night: false, foe: 'cone' },
  { name: '跳跳运动会', night: false, foe: 'vault', hero: 'chomper' },
  { name: '号外号外', night: true, foe: 'news' },
  { name: '盾墙推进', night: false, foe: 'shield', hero: 'melon' },
  { name: '午夜狂欢', night: true, foe: 'vault', hero: 'lightning' },
  { name: '巨锤阴影', night: true, foe: 'garg' },
  { name: '全面战争', night: false, foe: 'garg', hero: 'melon' },
  { name: '双王会', night: true, boss: 'king', foe: 'garg' },
  { name: '弹簧跳跳堂', night: false, foe: 'pogo', hero: 'banana' },
  { name: '磁力之夜', night: true, foe: 'shield', hero: 'magnet' },
  { name: '投篮大赛', night: false, foe: 'catapult', hero: 'torch' },
  { name: '迪斯科午夜', night: true, foe: 'dancer', hero: 'three' },
  { name: '雪怪传说', night: false, foe: 'yeti', hero: 'ice' },
  { name: '僵王博士', night: true, boss: 'zomboss', foe: 'zomboss', hero: 'cob' },
];
function poolFor(i) {
  const p = ['basic', 'rabbit'];
  if (i >= 2) p.push('sheep', 'cone');
  if (i >= 4) p.push('pot', 'news');
  if (i >= 6) p.push('vault', 'shield');
  if (i >= 8) p.push('pogo', 'dancer');
  if (i >= 10) p.push('bucket', 'screen');
  if (i >= 12) p.push('football', 'mummy');
  if (i >= 14) p.push('catapult', 'garg');
  if (i >= 16) p.push('balloon', 'jack');
  if (i >= 18) p.push('bungee', 'zomboni');
  if (i >= 20) p.push('flag', 'digger');
  if (i >= 22) p.push('yeti', 'king');
  return p;
}
function genWaves(i, meta) {
  const wc = 6 + i * 3;
  const spacing = clamp(300 / wc, 4, 22);
  const pool = poolFor(i);
  const gap = clamp(2.4 - i * 0.05, 0.8, 2.4);
  const waves = [];
  for (let k = 0; k < wc; k++) {
    const list = [];
    const nTypes = 1 + (k % 3 === 2 ? 1 : 0) + (i > 10 && k % 2 === 0 ? 1 : 0);
    for (let n = 0; n < nTypes; n++) {
      let type = pool[ri(0, pool.length - 1)];
      if (meta.foe && k % 4 === 1 && pool.includes(meta.foe)) type = meta.foe;
      const count = clamp(2 + Math.floor(i / 5) + ri(0, 2), 2, 8);
      list.push([type, count, gap]);
    }
    if (meta.boss && k === wc - 1) list.push([meta.boss, 1, 1]);
    waves.push({ at: 8 + k * spacing, list });
  }
  return waves;
}
const LEVELS = LEVEL_META.map((m, i) => Object.assign({}, m, { start: 350, waves: genWaves(i, m) }));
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
  { id: 'allplant', name: '全员集合', desc: '解锁全部 33 种果灵', reward: 300, goal: 33, get: s => s.unlocked.length },
  { id: 'end10', name: '无尽十波', desc: '无尽模式撑过 10 波', reward: 300, goal: 10, get: s => s.bestEndless },
  { id: 'yeti', name: '雪怪猎手', desc: '击倒逃跑前的雪怪毛毛', reward: 400, goal: 1, get: s => s.stats.yeti },
  { id: 'disarm', name: '缴械专家', desc: '磁力菇累计缴械 10 件装备', reward: 250, goal: 10, get: s => s.stats.disarm },
  { id: 'finale', name: '草坪传说', desc: '通关最终关卡「僵王博士」', reward: 600, goal: 1, get: s => s.stars[23] ? 1 : 0 },
  { id: 'zomboss', name: '博士克星', desc: '击败僵王博士的机甲', reward: 800, goal: 1, get: s => s.stats.zomboss },
];
const UNLOCK_AT = {
  1: ['banana', 'sunshroom'], 2: ['kernel'], 3: ['ice', 'garlic'], 4: ['spikeweed'], 5: ['chili', 'tallnut'],
  6: ['scaredy'], 7: ['shroom', 'pumpkin'], 8: ['cactus'], 9: ['chomper', 'fume'], 10: ['star'],
  11: ['lightning', 'umbrella'], 12: ['spikerock'], 13: ['melon', 'goldmagnet'], 14: ['blover'], 15: ['gatling'],
  16: ['iceshroom'], 17: ['torch', 'winter'], 18: ['magnet', 'twin'], 19: ['cob'], 20: ['three', 'doom'],
};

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
    startBgm();
  }
  const MEL = [72, 0, 74, 76, 79, 0, 76, 74, 72, 0, 74, 76, 81, 79, 76, 74];
  const BASS = [48, 43, 45, 43];
  const f = m => 440 * Math.pow(2, (m - 69) / 12);
  function schedule() {
    if (!ctx || bgmSrc) return;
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
    const ab = assets.sfx[name];
    if (ab) { playBuf(ab, sfxGain, false, 1); return; }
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
  // ---- 作者侧音频资产：audio/manifest.json 声明的文件 → 背景音乐 / 音效 ----
  const ASSET_V = '0.0.7';
  const assets = { bgm: null, sfx: {} };
  let bgmSrc = null, offCtx = null;
  function decode(ab) {
    let c = ctx;
    if (!c) {
      const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (!OAC) return Promise.reject(new Error('no audio context'));
      c = offCtx = offCtx || new OAC(1, 1, 44100);
    }
    return new Promise((res, rej) => {
      const p = c.decodeAudioData(ab, res, rej);
      if (p && p.then) p.then(res, rej);
    });
  }
  function playBuf(buf, dest, loop, vol) {
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = !!loop;
    const g = ctx.createGain(); g.gain.value = vol == null ? 1 : vol;
    src.connect(g); g.connect(dest);
    src.start();
    return src;
  }
  function startBgm() {
    if (!ctx) return;
    if (bgmSrc) { try { bgmSrc.stop(); } catch (e) {} bgmSrc = null; }
    if (assets.bgm) bgmSrc = playBuf(assets.bgm, musicGain, true, 1);
    else nextT = ctx.currentTime + 0.1;
  }
  async function fetchBuf(rel) {
    const r = await fetch('audio/' + rel + '?v=' + ASSET_V);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return decode(await r.arrayBuffer());
  }
  async function loadAssets() {
    let man = null;
    try {
      const r = await fetch('audio/manifest.json?v=' + ASSET_V);
      if (r.ok) man = await r.json();
    } catch (e) { man = null; }
    if (man && man.bgm) { try { assets.bgm = await fetchBuf(man.bgm); } catch (e) { assets.bgm = null; } }
    if (man && man.sfx) {
      for (const name of Object.keys(man.sfx)) {
        const rel = man.sfx[name];
        if (!rel) continue;
        try { assets.sfx[name] = await fetchBuf(rel); } catch (e) { /* 缺文件则保留合成音 */ }
      }
    }
    startBgm();
    return { bgm: !!assets.bgm, sfx: Object.keys(assets.sfx).length };
  }
  function setMute(m) { if (master) master.gain.value = m ? 0 : 1; }
  return {
    init, sfx, setMute, loadAssets, startBgm, assets,
    get bgmOn() { return !!bgmSrc; },
    get ctxState() { return ctx ? ctx.state : 'none'; },
    get _io() { return { ctx, master, musicGain, sfxGain }; },
  };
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
  if (id === 'account') refreshAccountHint();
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

/* ---------- 账号登录 / 注册 ---------- */
let accMode = 'login';
function refreshAccountHint() {
  const n = Object.keys(DB.accounts).length;
  const e = $('#acc-hint');
  if (e) {
    if (cloud.ok) e.textContent = cloud.ready ? ('云端已登录 · ' + cloud.username + ' · 进度自动同步') : '云端同步可用 · 输入用户名登录，未注册会自动转为注册';
    else e.textContent = n ? ('离线模式 · 本机已有 ' + n + ' 个账号 · 输入用户名登录') : '离线模式 · 输入用户名与密码即可注册（本机保存）';
  }
  const cs = $('#acc-cloud-status');
  if (cs) { cs.textContent = cloud.ok ? '云端同步已连接' : '云端不可达 · 离线本机存档'; cs.classList.toggle('off', !cloud.ok); }
  const legacy = localStorage.getItem(SAVE_KEY);
  const lg = $('#acc-legacy');
  if (lg) lg.classList.toggle('hidden', !(legacy && !n && !cloud.ok));
}
function setAccMode(m) {
  accMode = m;
  $('#acc-title').textContent = m === 'login' ? '欢迎回来' : '创建账号';
  $('#acc-sub').textContent = m === 'login' ? '登录以加载你的游戏进度' : '设置用户名与密码，进度将加密保存';
  $('#acc-confirm-row').classList.toggle('hidden', m !== 'register');
  $('#acc-submit').textContent = m === 'login' ? '登录 / 检测用户名' : '注册并进入';
  $('#acc-switch').textContent = m === 'login' ? '没有账号？直接注册' : '已有账号？返回登录';
  $('#acc-pass').autocomplete = m === 'login' ? 'current-password' : 'new-password';
}
function accError(msg) { const e = $('#acc-error'); e.textContent = msg; e.classList.remove('hidden'); AU.sfx('error'); }
function accClearError() { $('#acc-error').classList.add('hidden'); }
async function accountSubmit() {
  accClearError();
  const u = $('#acc-user').value.trim();
  const p = $('#acc-pass').value;
  if (!u) { accError('请输入用户名'); return; }
  if (!/^[A-Za-z0-9_\u4e00-\u9fa5]{2,16}$/.test(u)) { accError('用户名 2-16 位，仅限中英文 / 数字 / 下划线'); return; }
  if (!p) { accError('请输入密码'); return; }
  if (cloud.ok) { await cloudAccountSubmit(u, p); return; }
  const rec = DB.accounts[u];
  if (accMode === 'login' && !rec) { setAccMode('register'); $('#acc-user').value = u; $('#acc-pass').value = ''; $('#acc-pass2').value = ''; accError('未检测到该用户名，已转为注册，请设置密码'); return; }
  if (accMode === 'register') {
    if (rec) { accError('该用户名已注册，请直接登录'); setAccMode('login'); return; }
    if (p.length < 4) { accError('密码至少 4 位'); return; }
    if (p !== $('#acc-pass2').value) { accError('两次密码不一致'); return; }
    const salt = b64e(crypto.getRandomValues(new Uint8Array(8)));
    let initial = defaultSave();
    try { const lg = localStorage.getItem(SAVE_KEY); if (lg) initial = mergeSave(JSON.parse(lg)); } catch (e) { /* 无旧存档 */ }
    const enc = await encryptSave(p, salt, initial);
    DB.accounts[u] = { salt, scheme: enc.scheme, iv: enc.iv, data: enc.data, sum: enc.sum, created: Date.now() };
    CUR = u; CURPW = p; SV = initial; saveDB(); markDirty();
    AU.sfx('unlock'); toast('注册成功，欢迎 ' + u + '！');
    enterGame();
    return;
  }
  try {
    const save = await decryptSave(p, rec);
    CUR = u; CURPW = p; SV = mergeSave(save); saveDB();
    AU.sfx('unlock'); toast('欢迎回来，' + u + '！');
    enterGame();
  } catch (e) { accError('密码不正确'); }
}
function enterGame() { $('#acc-pass').value = ''; $('#acc-pass2').value = ''; accClearError(); show('menu'); }
function logout() { CUR = null; CURPW = null; dbDirty = false; cloudClearSession(); setAccMode('login'); $('#acc-user').value = ''; $('#acc-pass').value = ''; show('account'); }

/* ---------- 云同步（Cloudflare Workers + D1） ---------- */
const CLOUD_SESSION_KEY = 'fruity-guardians-cloud';
const cloud = {
  base: (typeof window !== 'undefined' && window.__FG_API) || localStorage.getItem('fg-api-base') || '/pvz-api',
  ok: false, ready: false, username: null, token: null, pushTimer: null,
};
function cloudHeaders(auth) {
  const h = { 'content-type': 'application/json' };
  if (auth && cloud.token) h['authorization'] = 'Bearer ' + cloud.token;
  return h;
}
async function cloudFetch(path, opts = {}, timeout = 6000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeout);
  try {
    const r = await fetch(cloud.base + path, Object.assign({}, opts, { signal: ctrl.signal }));
    let body = null; try { body = await r.json(); } catch (e) { /* 非 JSON */ }
    return { status: r.status, ok: r.ok, body };
  } finally { clearTimeout(t); }
}
function cloudSaveSession(username, token) {
  cloud.username = username; cloud.token = token; cloud.ready = true;
  try { localStorage.setItem(CLOUD_SESSION_KEY, JSON.stringify({ username, token })); } catch (e) { /* 隐私模式 */ }
}
function cloudClearSession() {
  cloud.username = null; cloud.token = null; cloud.ready = false;
  clearTimeout(cloud.pushTimer);
  try { localStorage.removeItem(CLOUD_SESSION_KEY); } catch (e) { /* ignore */ }
}
function cloudReadSession() { try { return JSON.parse(localStorage.getItem(CLOUD_SESSION_KEY) || 'null'); } catch (e) { return null; } }
async function cloudInit() {
  try { const r = await cloudFetch('/health', { method: 'GET' }, 3500); cloud.ok = !!(r.ok && r.body && r.body.ok); }
  catch (e) { cloud.ok = false; }
  return cloud.ok;
}
async function cloudRegister(username, password, seedSave) {
  const r = await cloudFetch('/register', { method: 'POST', headers: cloudHeaders(false), body: JSON.stringify({ username, password, save: seedSave || defaultSave() }) });
  if (r.ok && r.body && r.body.token) { cloudSaveSession(username, r.body.token); return { ok: true, save: r.body.save }; }
  return { ok: false, status: r.status, error: (r.body && r.body.error) || '云端注册失败' };
}
async function cloudLogin(username, password) {
  const r = await cloudFetch('/login', { method: 'POST', headers: cloudHeaders(false), body: JSON.stringify({ username, password }) });
  if (r.ok && r.body && r.body.token) { cloudSaveSession(username, r.body.token); return { ok: true, save: r.body.save }; }
  return { ok: false, status: r.status, error: (r.body && r.body.error) || '云端登录失败' };
}
async function cloudPull() {
  const r = await cloudFetch('/save', { method: 'GET', headers: cloudHeaders(true) });
  if (r.ok && r.body && r.body.save) return r.body.save;
  if (r.status === 401) cloudClearSession();
  return null;
}
async function cloudPush() {
  if (!cloud.ready || !cloud.token) return false;
  const r = await cloudFetch('/save', { method: 'PUT', headers: cloudHeaders(true), body: JSON.stringify({ save: SV }) });
  if (r.status === 401) { cloudClearSession(); return false; }
  return r.ok;
}
function cloudSchedulePush() {
  if (!cloud.ready) return;
  clearTimeout(cloud.pushTimer);
  cloud.pushTimer = setTimeout(() => { cloudPush().catch(() => {}); }, 1200);
}
function localCacheKey(u) { return SAVE_KEY + ':' + u; }
function readLocalCache(u) { try { return JSON.parse(localStorage.getItem(localCacheKey(u)) || 'null'); } catch (e) { return null; } }
function writeLocalCache(u) { try { localStorage.setItem(localCacheKey(u), JSON.stringify(SV)); } catch (e) { /* ignore */ } }
// 云端为主，保留两边较高的关卡星级 / 无尽最佳与已领成就，解锁取并集，静音偏好跟随本机。
function mergeCloudSave(cloudSave, localSave) {
  const s = mergeSave(cloudSave || {});
  if (localSave) {
    const l = mergeSave(localSave);
    s.bestEndless = Math.max(s.bestEndless || 0, l.bestEndless || 0);
    s.claimed = Object.assign({}, l.claimed, s.claimed);
    s.mute = l.mute;
    const stars = Object.assign({}, l.stars);
    Object.keys(s.stars).forEach(k => { stars[k] = Math.max(stars[k] || 0, s.stars[k] || 0); });
    s.stars = stars;
    s.unlocked = Array.from(new Set([].concat(l.unlocked, s.unlocked)));
  }
  return s;
}
// 一次性迁移：取进度更高的一侧为本体，合并星级 / 成就 / 无尽最佳 / 解锁。
function migrateMerge(cloudSave, localSave) {
  const c = mergeSave(cloudSave || {}), l = mergeSave(localSave || {});
  const prog = x => Object.values(x.stars).reduce((a, b) => a + (b || 0), 0) + (x.stats.wins || 0) + (x.bestEndless || 0);
  const base = prog(l) > prog(c) ? l : c;
  base.bestEndless = Math.max(c.bestEndless || 0, l.bestEndless || 0);
  base.claimed = Object.assign({}, c.claimed, l.claimed);
  const stars = Object.assign({}, c.stars);
  Object.keys(l.stars).forEach(k => { stars[k] = Math.max(stars[k] || 0, l.stars[k] || 0); });
  base.stars = stars;
  base.unlocked = Array.from(new Set([].concat(c.unlocked, l.unlocked)));
  return base;
}
async function cloudAccountSubmit(u, p) {
  const btn = $('#acc-submit'); const old = btn.textContent; btn.disabled = true; btn.textContent = '连接云端…';
  try {
    if (accMode === 'register') {
      if (p.length < 4) { accError('密码至少 4 位'); return; }
      if (p !== $('#acc-pass2').value) { accError('两次密码不一致'); return; }
      let seed = defaultSave();
      try { const lg = localStorage.getItem(SAVE_KEY); if (lg) seed = mergeSave(JSON.parse(lg)); } catch (e) { /* 无旧存档 */ }
      const res = await cloudRegister(u, p, seed);
      if (!res.ok) {
        if (res.status === 409) { accError('该用户名已注册，请直接登录'); setAccMode('login'); }
        else accError(res.error);
        return;
      }
      CUR = u; CURPW = null; SV = mergeSave(res.save); writeLocalCache(u);
      AU.sfx('unlock'); toast('注册成功，欢迎 ' + u + '！'); enterGame(); cloudSchedulePush();
      return;
    }
    const res = await cloudLogin(u, p);
    if (!res.ok) {
      if (res.status === 404) { setAccMode('register'); $('#acc-user').value = u; $('#acc-pass').value = ''; $('#acc-pass2').value = ''; accError('未检测到该用户名，已转为注册，请设置密码'); }
      else if (res.status === 401) accError('密码不正确');
      else accError(res.error);
      return;
    }
    let save = res.save;
    const localRec = DB.accounts[u];
    if (localRec) { try { save = migrateMerge(save, await decryptSave(p, localRec)); } catch (e) { /* 本地密码不一致则忽略 */ } }
    try { const lg = localStorage.getItem(SAVE_KEY); if (lg) save = migrateMerge(save, JSON.parse(lg)); } catch (e) { /* ignore */ }
    CUR = u; CURPW = null; SV = mergeSave(save); writeLocalCache(u);
    AU.sfx('unlock'); toast('欢迎回来，' + u + '！'); enterGame(); cloudSchedulePush();
  } finally { btn.disabled = false; btn.textContent = old; }
}

/* ---------- 主菜单 / 关卡 / 商店 / 成就 ---------- */
function refreshMenu() {
  const next = LEVELS.findIndex((l, i) => !SV.stars[i]);
  $('#adventure-sub').textContent = next === -1 ? '全部通关 · 自由重温' : (LEVELS[next].night ? '黑夜 ' : '白天 ') + '关卡' + (next + 1);
  $('#endless-sub').textContent = '最佳 ' + SV.bestEndless + ' 波';
  const mu = $('#menu-user'); if (mu) mu.textContent = CUR ? '园丁 · ' + CUR + (cloud.ready ? ' · 云同步' : '') : '访客';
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
    sun: opt.mode === 'zen' ? 999 : (lv ? lv.start : 350) + SV.upg.sun * 50,
    sunVal: 25 + SV.upg.val * 5,
    plants: new Map(), zombies: [], shots: [], suns: [], parts: [], texts: [], zaps: [], leaves: [], fumes: [], craters: {},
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
  if (opt.mode === 'zen') banner('僵尸不会来了！慢慢种吧！');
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
      if (!SV.unlocked.includes(p)) { AU.sfx('error'); toast(d.name + ' 尚未解锁：通关关卡 ' + (Object.keys(UNLOCK_AT).find(k => UNLOCK_AT[k].includes(p)) * 1 + 1) + ' 获得'); return; }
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
function addSmoke(x, y, n, big) {
  for (let i = 0; i < n; i++) B.parts.push({ x: x + rnd(-14, 14), y: y + rnd(-10, 6), vx: rnd(-24, 24), vy: rnd(-70, -30), r: rnd(big ? 16 : 8, big ? 30 : 14), col: ['#5b5b66', '#6e6e7a', '#494954'][ri(0, 2)], t: 0, life: rnd(0.7, 1.3), kind: 'smoke' });
}
function addAsh(x, y, gy, n) {
  for (let i = 0; i < n; i++) B.parts.push({ x: x + rnd(-16, 16), y: y + rnd(-70, -10), vx: rnd(-70, 70), vy: rnd(-40, 30), r: rnd(2.5, 5.5), col: ['#26262e', '#33333c', '#1c1c22'][ri(0, 2)], t: 0, life: rnd(0.9, 1.5), kind: 'ash', gy, rot: rnd(0, 6), vr: rnd(-6, 6) });
}
function spawnSun(x, y, fromPlant, value) {
  B.suns.push({ x, y, ty: fromPlant ? y : rnd(LAWN.top + 40, LAWN.top + 460), state: fromPlant ? 'rest' : 'fall', t: 0, life: 9, value: value || B.sunVal, pop: fromPlant ? 1 : 0 });
}
const effCost = p => (p === 'shroom' && B && B.lv && B.lv.night) ? 0 : PLANTS[p].cost;
const FUSE = { chili: 1.0, iceshroom: 1.2, doom: 1.5, blover: 0.8 };
const isSpike = t => t === 'spikeweed' || t === 'spikerock';
const isWall = t => t === 'coconut' || t === 'tallnut' || t === 'garlic';
function umbrellaNear(r, c) {
  for (const p of B.plants.values()) if (p.type === 'umbrella' && Math.abs(p.r - r) <= 1 && Math.abs(p.c - c) <= 1) return true;
  return false;
}
function placePlant(p, r, c) {
  const d = PLANTS[p];
  const hpMul = 1 + SV.upg.hp * 0.25;
  B.plants.set(key(r, c), {
    type: p, r, c, hp: d.hp * hpMul, maxHp: d.hp * hpMul,
    timer: p === 'sunflower' || p === 'twin' ? 12 : p === 'sunshroom' ? 10 : p === 'goldmagnet' ? 6 : p === 'cob' ? 8 : rnd(0.3, 0.8),
    act: 0, fuse: FUSE[p] || 0, chew: 0, hurt: 0, hold: null, holdT: 0, seed: rnd(0, 6),
    lungeT: 0, lungeDx: 0,
    grow: 0, age: 0, hide: false, shell: 0, shellMax: 0,
  });
  if (B.mode !== 'zen') B.sun -= effCost(p);
  B.cds[p] = B.cdMax[p];
  addParts(plantX(c), plantY(r) - 20, 10, '#c9f0ff', 120);
  AU.sfx('place');
}
function addPumpkin(r, c) {
  const p = B.plants.get(key(r, c));
  const hpMul = 1 + SV.upg.hp * 0.25;
  p.shell = 400 * hpMul; p.shellMax = 400 * hpMul;
  if (B.mode !== 'zen') B.sun -= effCost('pumpkin');
  B.cds.pumpkin = B.cdMax.pumpkin;
  addParts(plantX(c), plantY(r) - 30, 12, '#ff8a5c', 140);
  AU.sfx('place');
}
function freezeAll(sec) {
  B.zombies.forEach(z => { if (!z.dying && z.type !== 'zomboni' && z.type !== 'zomboss') z.freeze = Math.max(z.freeze || 0, sec); });
  B.shake = Math.max(B.shake, 8);
  addParts(W / 2, H / 2, 40, '#bff4ea', 300, 'star');
  AU.sfx('yeti');
}
function popBalloons() {
  B.zombies.forEach(z => { if (z.type === 'balloon' && !z.dying) { killZombie(z); addParts(z.x, plantY(z.row) - 90, 10, '#ff9eb5', 180); } });
  B.shake = Math.max(B.shake, 5);
  AU.sfx('boom');
}
function explodePlants(r, c, rad) {
  for (const [k, p] of Array.from(B.plants)) {
    if (Math.abs(p.r - r) <= rad && Math.abs(p.c - c) <= rad) { B.plants.delete(k); B.lost++; addParts(plantX(p.c), plantY(p.r) - 30, 10, '#6cbf4a', 160); }
  }
}
function doomBlast(r, c) {
  B.shake = 18; AU.sfx('boom');
  addParts(plantX(c), plantY(r) - 40, 50, '#8a5fc0', 380);
  addParts(plantX(c), plantY(r) - 40, 26, '#ffd23e', 300, 'star');
  B.zombies.forEach(z => { if (!z.dying && Math.abs(z.row - r) <= 2 && Math.abs(z.x - plantX(c)) < LAWN.cell * 2.6) { z.hp = 0; killZombie(z); } });
  B.plants.delete(key(r, c));
  B.craters[key(r, c)] = 20;
}
function hurt(z, dmg) {
  if (z.invuln) return;
  z.hp -= dmg; z.hit = 0.14;
  if (z.hp <= 0) killZombie(z);
}
function bite(z, target, d, dt) {
  if (target.type === 'garlic' && !z.diverted) {
    z.diverted = true;
    const opts = [z.row - 1, z.row + 1].filter(r => r >= 0 && r < 5);
    if (opts.length) { z.row = opts[ri(0, opts.length - 1)]; addText(z.x, plantY(z.row) - 90, '换道！', '#c9f0a0'); }
    target.hp -= d.dps * 0.5 * dt; target.hurt = 0.2; z.eat = false;
    return;
  }
  z.eat = true; target.hurt = 0.2;
  if (Math.random() < dt * (z.type === 'king' ? 4 : 2)) AU.sfx('chomp');
  if (target.shell > 0) {
    target.shell -= d.dps * 0.5 * dt;
    if (target.shell <= 0) { target.shell = 0; addParts(plantX(target.c), plantY(target.r) - 40, 10, '#e8843a', 160); }
  } else {
    target.hp -= d.dps * 0.5 * dt;
    if (target.hp <= 0) {
      B.plants.delete(key(target.r, target.c)); B.lost++;
      addParts(plantX(target.c), plantY(target.r) - 40, 12, '#6cbf4a', 160); AU.sfx('place');
    }
  }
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
  if (type === 'bucket') z.bucketOff = false;
  if (type === 'football') z.helmOff = false;
  if (type === 'screen') z.screenOff = false;
  if (type === 'balloon') { z.fly = true; z.pop = false; }
  if (type === 'jack') { z.fuse = 7; z.open = false; }
  if (type === 'bungee') { z.bstate = 'drop'; z.by = -260; z.targetK = null; z.grabT = 0; }
  if (type === 'zomboni') { z.crush = 0; }
  if (type === 'digger') { z.dstate = 'dig'; }
  if (type === 'zomboss') { z.halt = false; z.spawn = 5; z.missile = 4; z.stomp = 7; z.act = 0; }
  z.freeze = 0;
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
  if (z.type === 'zomboss') { SV.stats.zomboss++; B.shake = 22; addText(z.x, plantY(z.row) - 200, '僵王博士击破！', '#ffd23e'); AU.sfx('boom'); AU.sfx('win'); }
  if (z.type === 'balloon') z.pop = true;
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
function cobImpact(s) {
  B.shake = Math.max(B.shake, 14);
  addParts(s.x, plantY(s.row) - 30, 40, '#ffd23e', 320);
  addParts(s.x, plantY(s.row) - 30, 20, '#ff8a5c', 260, 'star');
  AU.sfx('boom');
  B.zombies.forEach(z => {
    if (!z.dying && Math.abs(z.row - s.row) <= 1 && Math.abs(z.x - s.x) < LAWN.cell * 1.5) { z.hp = 0; killZombie(z); }
  });
}
const canHitFly = k => k === 'spike' || k === 'star' || k === 'melon' || k === 'wmelon' || k === 'cob' || k === 'kernel' || k === 'butter';
function explode(r, c) {
  const px = plantX(c), py = plantY(r) - 40;
  B.shake = 16;
  AU.sfx('boom');
  B.parts.push({ x: px, y: py, vx: 0, vy: 0, r: LAWN.cell * 1.7, col: '#ffd23e', t: 0, life: 0.32, kind: 'flash' });
  B.parts.push({ x: px, y: py, vx: 0, vy: 0, r: LAWN.cell * 1.75, col: '#ff8a5c', t: 0, life: 0.5, kind: 'ring' });
  addParts(px, py, 46, '#ff8a5c', 380);
  addParts(px, py, 26, '#ffd23e', 300, 'star');
  addParts(px, py, 18, '#ff5a4e', 220);
  addSmoke(px, py - 10, 22, true);
  B.zombies.forEach(z => {
    if (Math.abs(z.row - r) <= 1 && Math.abs(z.x - px) < LAWN.cell * 1.6 && !z.dying) { z.hp = 0; z.burnt = true; killZombie(z); addAsh(z.x, plantY(z.row), plantY(z.row) + 2, 10); }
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
      SV.bestEndless = Math.max(SV.bestEndless, B.endlessWave - 1);
      persist();
    }
    $('#wave-fill').style.width = clamp(B.endlessTotal ? B.endlessKilled / B.endlessTotal * 100 : 0, 0, 100) + '%';
  }
  // 出怪
  while (B.qi < B.queue.length && B.queue[B.qi].time <= B.elapsed) {
    const q = B.queue[B.qi++];
    B.zombies.push(makeZombie(q.type, q.type === 'zomboss' ? 2 : ri(0, 4), W + 40));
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
      p.lungeT = Math.max(0, p.lungeT - dt);
      if (p.chew > 0) { p.chew -= dt; }
      else {
        p.timer -= dt;
        const target = B.zombies.find(z => z.row === p.r && !z.dying && !z.jumpH && z.x > px - 24 && z.x < px + 235);
        if (p.timer <= 0 && target) {
          p.act = 1;
          p.lungeT = 0.5; p.lungeDx = clamp(target.x - px, 0, 235);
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
            .map(z => ({ z, item: z.type === 'shield' && !z.disarmed ? 'shield' : z.type === 'pot' && !z.potOff ? 'pot' : z.type === 'pogo' && z.pogo === 'on' ? 'pogo' : z.type === 'bucket' && !z.bucketOff ? 'bucket' : z.type === 'football' && !z.helmOff ? 'helm' : z.type === 'screen' && !z.screenOff ? 'screen' : null }))
            .filter(m => m.item).sort((a, b) => dist(a.z) - dist(b.z))[0];
          if (metal) {
            p.timer = 6; p.act = 1; p.hold = metal.item; p.holdT = 3;
            const z = metal.z;
            if (metal.item === 'shield') z.disarmed = true;
            if (metal.item === 'pot') z.potOff = true;
            if (metal.item === 'pogo') { z.pogo = 'off'; z.jumpH = 0; }
            if (metal.item === 'bucket') z.bucketOff = true;
            if (metal.item === 'helm') z.helmOff = true;
            if (metal.item === 'screen') z.screenOff = true;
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
    } else if (p.type === 'twin') {
      p.timer -= dt;
      if (p.timer <= 0) { p.timer = 22; spawnSun(px - 16, py - 60, true); spawnSun(px + 16, py - 66, true); p.act = 1; }
    } else if (p.type === 'sunshroom') {
      p.age += dt; p.grow = Math.min(1, p.age / 60);
      p.timer -= dt;
      if (p.timer <= 0) { p.timer = 18; spawnSun(px, py - 40, true, p.grow > 0.5 ? B.sunVal : 15); p.act = 1; }
    } else if (p.type === 'iceshroom') {
      p.fuse -= dt;
      if (p.fuse <= 0) { freezeAll(4); B.plants.delete(key(p.r, p.c)); }
    } else if (p.type === 'doom') {
      p.fuse -= dt;
      if (p.fuse <= 0) doomBlast(p.r, p.c);
    } else if (p.type === 'blover') {
      p.fuse -= dt;
      if (p.fuse <= 0) { popBalloons(); B.plants.delete(key(p.r, p.c)); addParts(px, py - 50, 20, '#c9f0ff', 260); }
    } else if (p.type === 'kernel' || p.type === 'winter') {
      p.timer -= dt;
      const target = B.zombies.filter(z => z.row === p.r && !z.dying && !z.fly && z.x > px + 40 && z.x < W + 60).sort((a, b) => a.x - b.x)[0];
      if (p.timer <= 0 && target) {
        p.timer = PLANTS[p.type].rate; p.act = 1;
        const dist = target.x - px - 20;
        const T = clamp(dist / 380, 0.45, 1.4);
        const butter = p.type === 'kernel' && Math.random() < 0.25;
        B.shots.push({ x: px + 20, y: py - 60, row: p.r, kind: p.type === 'winter' ? 'wmelon' : butter ? 'butter' : 'kernel', dmg: PLANTS[p.type].dmg * dmgMul, splash: p.type === 'winter' ? 30 * dmgMul : 0, vx: dist / T, vy: 44 / T - 310 * T, g: 620, t: 0 });
        AU.sfx('shoot');
      }
    } else if (p.type === 'scaredy') {
      p.age += dt;
      const near = B.zombies.some(z => z.row === p.r && !z.dying && !z.fly && z.x > px - 20 && z.x < px + 130);
      p.hide = near;
      if (!near) {
        p.timer -= dt;
        const target = B.zombies.some(z => z.row === p.r && !z.dying && !z.fly && z.x > px + 10 && z.x < px + 620);
        if (p.timer <= 0 && target) {
          p.timer = PLANTS.scaredy.rate; p.act = 1;
          B.shots.push({ x: px + 22, y: py - 44, row: p.r, kind: 'spore', dmg: PLANTS.scaredy.dmg * dmgMul, t: 0, dist: 0, far: true });
          AU.sfx('shoot');
        }
      }
    } else if (p.type === 'fume') {
      p.timer -= dt;
      const targets = B.zombies.filter(z => z.row === p.r && !z.dying && !z.fly && z.x > px && z.x < px + 400);
      if (p.timer <= 0 && targets.length) {
        p.timer = PLANTS.fume.rate; p.act = 1;
        targets.forEach(z => hurt(z, PLANTS.fume.dmg * dmgMul));
        B.fumes.push({ row: p.r, x0: px + 20, x1: px + 400, t: 0, life: 0.5 });
        AU.sfx('shoot');
      }
    } else if (p.type === 'cactus') {
      p.timer -= dt;
      const target = B.zombies.some(z => z.row === p.r && !z.dying && z.x > px + 10 && z.x < W + 60);
      if (p.timer <= 0 && target) {
        p.timer = PLANTS.cactus.rate; p.act = 1;
        B.shots.push({ x: px + 26, y: py - 60, row: p.r, kind: 'spike', dmg: PLANTS.cactus.dmg * dmgMul, t: 0 });
        AU.sfx('shoot');
      }
    } else if (p.type === 'star') {
      p.timer -= dt;
      const dirs = [{ r: p.r, d: 1 }, { r: p.r, d: -1 }, { r: p.r - 1, d: 1 }, { r: p.r + 1, d: 1 }, { r: p.r - 1, d: -1 }];
      const target = B.zombies.some(z => !z.dying && z.x > px - 300 && z.x < W + 60 && Math.abs(z.row - p.r) <= 1);
      if (p.timer <= 0 && target) {
        p.timer = PLANTS.star.rate; p.act = 1;
        dirs.forEach(dd => {
          if (dd.r < 0 || dd.r > 4) return;
          B.shots.push({ x: px, y: py - 50, row: dd.r, kind: 'star', dmg: PLANTS.star.dmg * dmgMul, t: 0, vx: 430 * dd.d, ty: plantY(dd.r) - 52, conv: true });
        });
        AU.sfx('shoot');
      }
    } else if (p.type === 'gatling') {
      p.timer -= dt;
      const target = B.zombies.some(z => z.row === p.r && !z.dying && z.x > px + 10 && z.x < W + 60);
      if (p.timer <= 0 && target) {
        p.timer = PLANTS.gatling.rate; p.act = 1;
        for (let i = 0; i < 4; i++) B.shots.push({ x: px + 30 - i * 10, y: py - 52, row: p.r, kind: 'berry', dmg: PLANTS.gatling.dmg * dmgMul, t: 0 });
        AU.sfx('shoot');
      }
    } else if (p.type === 'goldmagnet') {
      p.timer -= dt;
      if (p.timer <= 0) { p.timer = 6; B.coins += 5; p.act = 1; addText(px, py - 80, '+5', '#ffd23e'); AU.sfx('coin'); }
    } else if (p.type === 'cob') {
      p.timer -= dt;
      if (p.timer <= 0) {
        let best = null, bestN = 0;
        for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) {
          const cx = plantX(c);
          const n = B.zombies.filter(z => !z.dying && Math.abs(z.row - r) <= 1 && Math.abs(z.x - cx) < 120).length;
          if (n > bestN) { bestN = n; best = { r, c, x: cx }; }
        }
        if (best && bestN >= 2) {
          p.timer = PLANTS.cob.rate; p.act = 1;
          const dist = best.x - px;
          const T = clamp(Math.abs(dist) / 420, 0.5, 1.5);
          B.shots.push({ x: px, y: py - 70, row: best.r, kind: 'cob', dmg: PLANTS.cob.dmg * dmgMul, splash: 150 * dmgMul, vx: dist / T, vy: 44 / T - 310 * T, g: 620, t: 0, tx: best.x });
          AU.sfx('throw');
        } else p.timer = 1;
      }
    }
  }
  // 弹坑 / 烟雾
  for (const k in B.craters) { B.craters[k] -= dt; if (B.craters[k] <= 0) delete B.craters[k]; }
  for (let i = B.fumes.length - 1; i >= 0; i--) { const f = B.fumes[i]; f.t += dt; if (f.t >= f.life) B.fumes.splice(i, 1); }
  // 子弹
  for (let i = B.shots.length - 1; i >= 0; i--) {
    const s = B.shots[i]; s.t += dt;
    const lob = s.kind === 'melon' || s.kind === 'wmelon' || s.kind === 'kernel' || s.kind === 'butter' || s.kind === 'cob';
    if (lob) {
      s.vy += s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      const groundY = plantY(s.row) - 16;
      const cobLand = s.kind === 'cob' && s.tx !== undefined && s.vy > 0 && Math.abs(s.x - s.tx) < 22;
      if (s.y >= groundY || cobLand) {
        if (s.kind === 'melon') melonImpact(s);
        else if (s.kind === 'wmelon') {
          melonImpact(s);
          B.zombies.forEach(z => { if (!z.dying && z.row === s.row && Math.abs(z.x - s.x) < 92) z.slow = Math.max(z.slow, 3); });
        } else if (s.kind === 'cob') cobImpact(s);
        else {
          const t = B.zombies.find(z => z.row === s.row && !z.dying && Math.abs(z.x - s.x) < 34);
          if (t) {
            hurt(t, s.dmg);
            if (s.kind === 'butter') { t.freeze = Math.max(t.freeze || 0, 1.2); addText(t.x, plantY(t.row) - 120, '黄油！', '#ffd23e'); }
          }
          addParts(s.x, groundY, 6, s.kind === 'butter' ? '#ffd23e' : '#ffd94a', 120);
          AU.sfx('splat');
        }
        B.shots.splice(i, 1);
      } else if (s.x > W + 60 || s.x < -60) B.shots.splice(i, 1);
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
          if (umbrellaNear(tp.r, tp.c)) {
            addParts(plantX(tp.c), plantY(tp.r) - 60, 8, '#7fe3d2', 150);
            addText(plantX(tp.c), plantY(tp.r) - 90, '弹开！', '#7fe3d2');
          } else {
            B.plants.delete(s.targetK); B.lost++;
            addParts(plantX(tp.c), plantY(tp.r) - 30, 14, '#6cbf4a', 200);
            addText(plantX(tp.c), plantY(tp.r) - 80, '砸扁！', '#ff5a4e');
          }
        }
        B.shots.splice(i, 1);
      } else if (s.x < 140) B.shots.splice(i, 1);
      continue;
    }
    const vx = s.vx !== undefined ? s.vx : 430;
    s.x += vx * dt;
    if (s.conv) s.y += (s.ty - s.y) * Math.min(1, dt * 10);
    if (!s.lit && (s.kind === 'berry' || s.kind === 'spore')) {
      const tp = Array.from(B.plants.values()).find(pp => pp.type === 'torch' && pp.r === s.row && Math.abs(plantX(pp.c) - s.x) < 34);
      if (tp) { s.lit = true; s.kind = 'fire'; s.dmg *= 2; tp.act = 1; addParts(s.x, s.y, 6, '#ff8a5c', 140); AU.sfx('ignite'); }
    }
    if (s.kind === 'spore') {
      s.dist += Math.abs(vx) * dt;
      const range = s.far ? 620 : 345;
      if (s.dist > range) { addParts(s.x, s.y, 4, '#d8b8f0', 70); B.shots.splice(i, 1); continue; }
    }
    const hit = B.zombies.find(z => z.row === s.row && !z.dying && !z.invuln && Math.abs(z.x - s.x) < 26 && !(z.fly && !canHitFly(s.kind)));
    if (hit) {
      let dmg = s.dmg;
      const straight = s.kind === 'berry' || s.kind === 'ice' || s.kind === 'spore' || s.kind === 'fire' || s.kind === 'spike';
      if (((hit.type === 'shield' && !hit.disarmed) || (hit.type === 'screen' && !hit.screenOff)) && straight && s.kind !== 'spike') {
        dmg *= 0.25; addParts(s.x - 14, s.y, 4, '#b8c4cc', 110);
      }
      hurt(hit, dmg);
      if (s.kind === 'ice') hit.slow = Math.max(hit.slow, hit.type === 'shield' && !hit.disarmed ? 1.5 : 3);
      addParts(s.x, s.y, 5, s.kind === 'ice' ? '#7fe3d2' : s.kind === 'spore' ? '#b98ae8' : s.kind === 'fire' ? '#ff8a5c' : s.kind === 'spike' ? '#8ed14a' : '#5aa7e8', 120);
      AU.sfx('hit');
      B.shots.splice(i, 1);
    } else if (s.x > W + 40 || s.x < -40) B.shots.splice(i, 1);
  }
  // 僵尸
  for (let i = B.zombies.length - 1; i >= 0; i--) {
    const z = B.zombies[i];
    if (z.dying) {
      z.dying += dt * (z.burnt ? 0.9 : 1.5);
      if (z.burnt) {
        const gy = plantY(z.row) + 2;
        if (z.dying < 0.4 && Math.random() < dt * 26) addSmoke(z.x, plantY(z.row) - 60, 1);
        if (z.dying > 0.3 && z.dying < 0.85 && Math.random() < dt * 40) addAsh(z.x, plantY(z.row), gy, 1);
      }
      if (z.dying >= 1) { B.zombies.splice(i, 1); if (B.mode === 'endless') B.endlessKilled++; }
      continue;
    }
    z.slow = Math.max(0, z.slow - dt);
    z.hit = Math.max(0, (z.hit || 0) - dt);
    z.freeze = Math.max(0, (z.freeze || 0) - dt);
    const d = ZOMBIES[z.type];
    const frozen = z.freeze > 0;
    const slowMul = z.slow > 0 ? 0.45 : 1;
    if (z.type === 'news' && !z.rage && z.hp < z.maxHp * 0.5) {
      z.rage = true;
      addParts(z.x - 20, plantY(z.row) - 60, 10, '#fdf6ee', 160);
      addText(z.x, plantY(z.row) - 120, '狂暴！', '#ff5a4e');
      AU.sfx('rage');
    }
    if (z.type === 'cone' && !z.coneOff && z.hp < z.maxHp * 0.5) {
      z.coneOff = true; addParts(z.x, plantY(z.row) - 100, 8, '#ff8a5c', 180); AU.sfx('hit');
    }
    if (z.type === 'bucket' && !z.bucketOff && z.hp < z.maxHp * 0.5) {
      z.bucketOff = true; addParts(z.x, plantY(z.row) - 104, 8, '#b8c4cc', 180); AU.sfx('hit');
    }
    if (z.type === 'football' && !z.helmOff && z.hp < z.maxHp * 0.5) {
      z.helmOff = true; addParts(z.x, plantY(z.row) - 104, 8, '#ff5a4e', 180); AU.sfx('hit');
    }
    if (z.type === 'screen' && !z.screenOff && z.hp < z.maxHp * 0.5) {
      z.screenOff = true; addParts(z.x - 16, plantY(z.row) - 70, 8, '#b8c4cc', 180); AU.sfx('hit');
    }
    if (!frozen) {
      if (z.type === 'jack') {
        z.fuse -= dt; z.open = z.fuse < 2.5;
        if (z.fuse <= 0) {
          const col = Math.round((z.x - LAWN.left - 50) / LAWN.cell);
          explodePlants(z.row, col, 1);
          addParts(z.x, plantY(z.row) - 40, 26, '#ff5a4e', 300);
          addParts(z.x, plantY(z.row) - 40, 16, '#ffd23e', 260, 'star');
          B.shake = Math.max(B.shake, 12); AU.sfx('boom');
          addText(z.x, plantY(z.row) - 120, '小丑爆炸！', '#ff5a4e');
          z.hp = 0; killZombie(z); continue;
        }
      }
      if (z.type === 'bungee') {
        z.eat = false;
        if (z.bstate === 'drop') {
          if (z.targetK === null) {
            const plants = Array.from(B.plants.values());
            if (plants.length) { const tp = plants[ri(0, plants.length - 1)]; z.targetK = key(tp.r, tp.c); z.x = plantX(tp.c); z.row = tp.r; }
            else z.targetK = -1;
          }
          z.by += 330 * dt;
          if (z.by >= 0) {
            z.by = 0; z.bstate = 'grab'; z.grabT = 0.45;
            const tp = B.plants.get(z.targetK);
            if (tp && !umbrellaNear(tp.r, tp.c)) {
              B.plants.delete(z.targetK); B.lost++;
              addParts(z.x, plantY(z.row) - 30, 12, '#6cbf4a', 180);
              addText(z.x, plantY(z.row) - 80, '偷走！', '#ff5a4e'); AU.sfx('smash');
            } else if (tp) { addText(z.x, plantY(z.row) - 80, '弹开！', '#7fe3d2'); addParts(z.x, plantY(z.row) - 60, 8, '#7fe3d2', 150); }
          }
        } else if (z.bstate === 'grab') { z.grabT -= dt; if (z.grabT <= 0) z.bstate = 'rise'; }
        else { z.by -= 300 * dt; if (z.by < -280) { B.zombies.splice(i, 1); } }
        continue;
      }
      if (z.type === 'digger') {
        if (z.dstate === 'dig') {
          z.eat = false; z.invuln = true;
          z.x -= 130 * dt;
          if (z.x <= LAWN.left + 60) {
            z.dstate = 'walk'; z.invuln = false;
            addParts(z.x, plantY(z.row), 12, '#c9a06a', 180); AU.sfx('smash');
            addText(z.x, plantY(z.row) - 90, '出土！', '#c9a06a');
          }
        } else {
          z.invuln = false;
          const target = Array.from(B.plants.values()).find(p => p.r === z.row && p.type !== 'chili' && plantX(p.c) < z.x + 62 && plantX(p.c) > z.x + 4);
          if (target) bite(z, target, d, dt);
          else { z.eat = false; z.x += (d.speed / 3) * slowMul * dt; }
          if (z.x > W + 60) B.zombies.splice(i, 1);
        }
        continue;
      }
      if (z.type === 'balloon') {
        z.eat = false;
        z.x -= (d.speed / 3) * slowMul * dt;
        if (z.x < 150) { endBattle(false); return; }
        continue;
      }
      if (z.type === 'zomboni') {
        z.slow = 0; z.eat = false;
        const tp = Array.from(B.plants.values()).find(p => p.r === z.row && plantX(p.c) > z.x - 74 && plantX(p.c) < z.x + 12);
        if (tp) {
          B.plants.delete(key(tp.r, tp.c)); B.lost++;
          addParts(plantX(tp.c), plantY(tp.r) - 30, 14, '#9fd8e8', 200); AU.sfx('smash'); B.shake = Math.max(B.shake, 6);
        }
        z.x -= (d.speed / 3) * dt;
        const mw = B.mowers[z.row];
        if (mw.state === 'idle' && z.x < LAWN.left - 14) { mw.state = 'run'; B.mowerUsed++; AU.sfx('mower'); B.shake = 6; }
        if (z.x < 150) { endBattle(false); return; }
        continue;
      }
      if (z.type === 'zomboss') {
        z.act = Math.max(0, z.act - dt * 2);
        if (!z.halt && z.x <= 1050) z.halt = true;
        z.eat = false;
        if (z.halt) {
          z.spawn -= dt; z.missile -= dt; z.stomp -= dt;
          if (z.spawn <= 0 && B.zombies.length < 45) {
            z.spawn = 5; z.act = 1;
            const types = ['basic', 'cone', 'bucket', 'football', 'rabbit'];
            B.zombies.push(makeZombie(types[ri(0, types.length - 1)], ri(0, 4), z.x - 50));
            addText(z.x, plantY(z.row) - 210, '召唤！', '#ff5a4e'); AU.sfx('throw');
          }
          if (z.missile <= 0) {
            z.missile = 4; z.act = 1;
            const plants = Array.from(B.plants.values());
            if (plants.length) {
              const tp = plants[ri(0, plants.length - 1)];
              const dist = plantX(tp.c) - z.x, T = clamp(Math.abs(dist) / 420, 0.5, 1.5);
              B.shots.push({ x: z.x - 30, y: plantY(z.row) - 130, row: tp.r, kind: 'ball', vx: dist / T, vy: 44 / T - 310 * T, g: 620, t: 0, targetK: key(tp.r, tp.c) });
              AU.sfx('ball');
            }
          }
          if (z.stomp <= 0) {
            z.stomp = 7; z.act = 1; B.shake = Math.max(B.shake, 16);
            const col = Math.round((z.x - LAWN.left - 50) / LAWN.cell);
            explodePlants(z.row, col, 1);
            addParts(z.x, plantY(z.row), 30, '#c9a06a', 260); AU.sfx('smash');
            addText(z.x, plantY(z.row) - 210, '践踏！', '#ff5a4e');
          }
        } else z.x -= (d.speed / 3) * dt;
        if (z.x < 150) { endBattle(false); return; }
        continue;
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
        const p = Array.from(B.plants.values()).find(pp => pp.r === z.row && pp.type !== 'tallnut' && plantX(pp.c) > z.x - 95 && plantX(pp.c) < z.x - 8);
        if (p) { z.vault = 'jump'; z.jumpT = 0; z.vaultFrom = z.x; AU.sfx('vault'); }
      }
      if (z.type === 'pogo' && z.pogo === 'on' && z.pogoState === 'ready') {
        const p = Array.from(B.plants.values()).find(pp => pp.r === z.row && pp.type !== 'tallnut' && plantX(pp.c) > z.x - 95 && plantX(pp.c) < z.x - 8);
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
          : z.type === 'bucket' ? (z.bucketOff ? 24 : 18)
          : z.type === 'football' ? (z.helmOff ? 30 : 40)
          : z.type === 'pogo' ? (z.pogo === 'on' ? 30 : 20)
          : z.type === 'pot' ? (z.potOff ? 24 : 20)
          : z.type === 'yeti' ? (z.flee ? -52 : 26)
          : d.speed) / 3;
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
          } else {
            z.smash = 2.4;
            z.x -= speed * slowMul * dt;
          }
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
          const target = Array.from(B.plants.values()).find(p => p.r === z.row && p.type !== 'chili' && plantX(p.c) > z.x - 62 && plantX(p.c) < z.x - 4);
          if (target && isSpike(target.type)) {
            z.eat = false;
            if (!z.fly) hurt(z, (target.type === 'spikerock' ? 45 : 22) * dt);
            target.hp -= d.dps * 0.15 * dt;
            if (target.hp <= 0) B.plants.delete(key(target.r, target.c));
            z.x -= speed * slowMul * dt;
          } else if (target) {
            bite(z, target, d, dt);
          } else {
            z.eat = false;
            z.x -= speed * slowMul * dt;
          }
        }
      }
    }
    // 拖车
    const mw = B.mowers[z.row];
    if (mw.state === 'idle' && z.x < LAWN.left - 14 && !z.fly) { mw.state = 'run'; B.mowerUsed++; AU.sfx('mower'); B.shake = 6; }
    if (z.x < 150 && !z.fly) { endBattle(false); return; }
  }
  // 拖车运行
  B.mowers.forEach(mw => {
    if (mw.state !== 'run') return;
    mw.x += 640 * dt;
    B.zombies.forEach(z => { if (z.row === mw.row && !z.dying && !z.fly && !z.invuln && z.type !== 'zomboss' && z.x < mw.x + 36) { z.hp = 0; killZombie(z, true); } });
    if (mw.x > W + 80) mw.state = 'gone';
  });
  // 粒子 / 文字
  for (let i = B.parts.length - 1; i >= 0; i--) {
    const p = B.parts[i]; p.t += dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.kind === 'smoke') { p.vy -= 60 * dt; p.vx *= 0.98; }
    else if (p.kind === 'ash') {
      p.vy += 500 * dt; p.rot += p.vr * dt;
      if (p.y >= p.gy) { p.y = p.gy; p.vy = 0; p.vx *= 0.8; p.vr *= 0.8; }
    } else if (p.kind !== 'flash' && p.kind !== 'ring') p.vy += 500 * dt;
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
      const un = UNLOCK_AT[B.li] || [];
      un.forEach(u2 => { if (!SV.unlocked.includes(u2)) { SV.unlocked.push(u2); setTimeout(() => { toast('新果灵加入：' + PLANTS[u2].name + '！'); AU.sfx('unlock'); }, 900); } });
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
  // 弹坑
  for (const k in B.craters) {
    const r = Math.floor(k / 9), c = k % 9;
    cx.save(); cx.globalAlpha = clamp(B.craters[k] / 20, 0, 1) * 0.7;
    cx.fillStyle = '#4a3a2a'; cx.beginPath(); cx.ellipse(plantX(c), plantY(r) - 6, 40, 22, 0, 0, Math.PI * 2); cx.fill();
    cx.fillStyle = '#2e2418'; cx.beginPath(); cx.ellipse(plantX(c), plantY(r) - 6, 28, 14, 0, 0, Math.PI * 2); cx.fill();
    cx.restore();
  }
  // 拖车
  if (B.mode !== 'zen') B.mowers.forEach(mw => { if (mw.state !== 'gone') { cx.save(); cx.translate(mw.x, plantY(mw.row) + 6); ART.mower(cx, B.t, mw.state === 'run'); cx.restore(); } });
  // 按行深度绘制
  for (let r = 0; r < 5; r++) {
    for (const p of B.plants.values()) if (p.r === r) {
      cx.save(); cx.translate(plantX(p.c), plantY(p.r));
      if (p.hurt > 0) cx.translate(rnd(-2.5, 2.5), rnd(-1.5, 1.5));
      if (B.hover && B.shovel && B.hover.r === r && B.hover.c === p.c) cx.globalAlpha = 0.6;
      ART.plant(cx, p.type, B.t + p.seed, { act: p.act, hp: p.hp / p.maxHp, fuse: FUSE[p.type] ? 1 - p.fuse / FUSE[p.type] : 0, chew: p.chew > 0 ? p.chew / 12 : 0, hold: p.hold, seed: p.seed, shell: p.shellMax ? p.shell / p.shellMax : 0, hide: p.hide, grow: p.grow, lunge: p.lungeT > 0 ? Math.sin(Math.PI * (1 - p.lungeT / 0.5)) : 0, lungeDx: p.lungeDx });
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
      if (z.burnt) {
        const d = z.dying || 0;
        const mound = clamp((d - 0.3) / 0.4, 0, 1);
        const fade = 1 - clamp((d - 0.7) / 0.3, 0, 1);
        cx.save(); cx.globalAlpha = fade * 0.9;
        cx.fillStyle = '#26262e';
        cx.beginPath(); cx.ellipse(z.x, plantY(r) + 3, 26 * mound + 6, 8 * mound + 2, 0, 0, Math.PI * 2); cx.fill();
        cx.fillStyle = '#3d3d47';
        cx.beginPath(); cx.ellipse(z.x, plantY(r) + 1, 17 * mound + 3, 5 * mound + 1, 0, 0, Math.PI * 2); cx.fill();
        cx.restore();
      }
      cx.save();
      let zy = plantY(r) + 4;
      if (z.type === 'balloon') zy -= 80;
      if (z.type === 'bungee') zy += (z.by || 0);
      cx.translate(z.x, zy);
      const hk = z.hit || 0;
      if (hk > 0) cx.scale(1 + hk * 0.8, 1 - hk * 0.6);
      ART.zombie(cx, z.type, B.t + z.seed, { eat: z.eat, slow: z.slow > 0, dying: z.dying, burnt: z.burnt, hp: z.hp / z.maxHp, seed: z.seed, jump: z.jumpH || 0, vault: z.vault, rage: z.rage, coneOff: z.coneOff, bucketOff: z.bucketOff, helmOff: z.helmOff, screenOff: z.screenOff, smash: z.smashAct || 0, wind: z.type === 'garg' ? clamp(1 - z.smash / 2.4, 0, 1) : 0, threw: z.threw, pogoOff: z.pogo === 'off', disarmed: z.disarmed, potOff: z.potOff, summon: z.summonAct || 0, flee: z.flee, lob: z.lobAct || 0, fly: z.fly, pop: z.pop, dig: z.dstate === 'dig', bungee: z.bstate, freeze: z.freeze > 0, boss: z.act || 0, open: z.open, halt: z.halt });
      cx.restore();
      if (!z.dying && z.hp < z.maxHp && z.dstate !== 'dig') {
        const y = plantY(r) - (z.type === 'zomboss' ? 372 : z.type === 'king' || z.type === 'garg' ? 175 : z.type === 'imp' ? 72 : z.type === 'yeti' ? 126 : z.type === 'catapult' || z.type === 'zomboni' ? 150 : z.type === 'balloon' ? 190 : 116);
        cx.fillStyle = '#3b3a46aa'; ART.rr(cx, z.x - 24, y, 48, 7, 4); cx.fill();
        cx.fillStyle = '#ff5a4e'; ART.rr(cx, z.x - 22, y + 1.5, 44 * clamp(z.hp / z.maxHp, 0, 1), 4, 2); cx.fill();
      }
    }
  }
  // 子弹
  B.shots.forEach(s => { cx.save(); cx.translate(s.x, s.y); ART.shot(cx, s.kind, s.t); cx.restore(); });
  B.zaps.forEach(z => ART.zap(cx, z.pts, 1 - z.t / z.life));
  // 烟雾
  B.fumes.forEach(f => {
    const a = 1 - f.t / f.life;
    cx.save(); cx.globalAlpha = a * 0.4;
    const g = cx.createLinearGradient(f.x0, 0, f.x1, 0);
    g.addColorStop(0, '#b98ae8'); g.addColorStop(1, 'rgba(185,138,232,0)');
    cx.fillStyle = g;
    ART.rr(cx, f.x0, plantY(f.row) - 74, f.x1 - f.x0, 62, 22); cx.fill();
    cx.restore();
  });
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
    const k = p.t / p.life;
    cx.globalAlpha = 1 - k;
    if (p.kind === 'star') ART.star(cx, p.x, p.y, p.r, p.col, p.t * 6);
    else if (p.kind === 'smoke') { cx.globalAlpha = (1 - k) * 0.45; cx.fillStyle = p.col; cx.beginPath(); cx.arc(p.x, p.y, p.r * (0.6 + k * 2.0), 0, Math.PI * 2); cx.fill(); }
    else if (p.kind === 'ring') { cx.globalAlpha = (1 - k) * 0.8; cx.strokeStyle = p.col; cx.lineWidth = 2 + 8 * (1 - k); cx.beginPath(); cx.arc(p.x, p.y, p.r * (0.25 + k * 0.75), 0, Math.PI * 2); cx.stroke(); }
    else if (p.kind === 'flash') { cx.globalAlpha = (1 - k) * 0.7; cx.fillStyle = p.col; cx.beginPath(); cx.arc(p.x, p.y, p.r * (0.4 + k * 0.6), 0, Math.PI * 2); cx.fill(); }
    else if (p.kind === 'ash') { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot || 0); cx.fillStyle = p.col; cx.fillRect(-p.r, -p.r * 0.7, p.r * 2, p.r * 1.4); cx.restore(); }
    else { cx.fillStyle = p.col; cx.beginPath(); cx.arc(p.x, p.y, p.r * (1 - k), 0, Math.PI * 2); cx.fill(); }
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
    if (B.craters[k] > 0) { AU.sfx('error'); toast('弹坑还没恢复，种不了'); return; }
    if (B.sel === 'pumpkin') {
      if (!B.plants.has(k)) { AU.sfx('error'); toast('南瓜头要套在植物上'); return; }
      if (B.plants.get(k).shell > 0) { AU.sfx('error'); toast('已经有南瓜头啦'); return; }
      if (B.sun < effCost('pumpkin')) { AU.sfx('error'); toast('阳光不够啦'); return; }
      if (B.cds.pumpkin > 0) { AU.sfx('error'); return; }
      addPumpkin(cell.r, cell.c);
      if (B.sun < effCost('pumpkin')) B.sel = null;
      return;
    }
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
$('#btn-quit-pause').onclick = () => { AU.sfx('click'); const m = B.mode; if (m === 'endless' && B) { SV.bestEndless = Math.max(SV.bestEndless, Math.max(0, B.endlessWave - 1)); persist(); } B = null; show(m === 'level' ? 'levels' : 'menu'); };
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

/* ---------- 账号 UI ---------- */
const accForm = $('#acc-form');
if (accForm) accForm.addEventListener('submit', e => { e.preventDefault(); AU.init(); accountSubmit(); });
const accSwitch = $('#acc-switch');
if (accSwitch) accSwitch.onclick = () => { AU.sfx('click'); accClearError(); setAccMode(accMode === 'login' ? 'register' : 'login'); };
const accUser = $('#acc-user');
if (accUser) accUser.addEventListener('input', accClearError);
const btnExport = $('#btn-export'); if (btnExport) btnExport.onclick = () => { AU.sfx('click'); exportDB(); };
const fileImport = $('#file-import');
const btnImport = $('#btn-import'); if (btnImport && fileImport) btnImport.onclick = () => { AU.sfx('click'); fileImport.click(); };
if (fileImport) fileImport.onchange = () => { if (fileImport.files[0]) importDB(fileImport.files[0]); fileImport.value = ''; };
const btnSaveDir = $('#btn-save-dir'); if (btnSaveDir) btnSaveDir.onclick = () => { AU.sfx('click'); writeDBToDir(); };
const btnLogout = $('#btn-logout'); if (btnLogout) btnLogout.onclick = () => { AU.sfx('click'); logout(); };
const btnPauseLogout = $('#btn-pause-logout'); if (btnPauseLogout) btnPauseLogout.onclick = () => { AU.sfx('click'); B = null; logout(); };
const btnPauseExport = $('#btn-pause-export'); if (btnPauseExport) btnPauseExport.onclick = () => { AU.sfx('click'); exportDB(); };
const btnPauseSync = $('#btn-pause-sync'); if (btnPauseSync) btnPauseSync.onclick = async () => { AU.sfx('click'); if (!cloud.ready) { toast('当前为离线本机存档'); return; } btnPauseSync.disabled = true; const ok = await cloudPush().catch(() => false); btnPauseSync.disabled = false; toast(ok ? '已同步到云端' : '同步失败，请稍后再试'); };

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
  if (screen === 'account') { const am = $('#acc-mascot'); if (am) ART.mascot(am, t); }
  if (screen === 'levels') ART.deco($('#levels-deco-canvas'), t);
  if (screen === 'battle' && B) {
    if (!B.paused && !B.over) update(dt * B.speed);
    render();
  }
  requestAnimationFrame(loop);
}

/* ---------- 启动收尾：探测云端，有有效会话则自动登录 ---------- */
async function finishBoot() {
  await loadDB();
  await cloudInit();
  const sess = cloudReadSession();
  if (cloud.ok && sess && sess.token) {
    cloud.token = sess.token; cloud.username = sess.username;
    const save = await cloudPull();
    if (save) {
      cloud.ready = true; CUR = sess.username; CURPW = null;
      SV = mergeCloudSave(save, readLocalCache(sess.username)); writeLocalCache(sess.username);
      setAccMode('login'); show('menu'); cloudSchedulePush();
      return;
    }
    cloudClearSession();
  }
  setAccMode('login'); show('account');
}

/* ---------- QA 钩子 ---------- */
window.__FG = { get B() { return B; }, get SV() { return SV; }, get CUR() { return CUR; }, update, render, startBattle, show, AU, cloud, cloudInit, cloudPush, cloudPull, cloudRegister, cloudLogin, accountSubmit, persist, refreshAccountHint, finishBoot };

/* ---------- 启动 ---------- */
muteIcon(); fsIcon();
AU.loadAssets();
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
    setTimeout(() => { finishBoot(); }, 350);
  }
}, 120);
requestAnimationFrame(loop);