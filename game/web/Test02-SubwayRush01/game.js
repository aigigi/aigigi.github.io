/* ============ 地铁抢座大作战 · 玩法引擎与 UI ============ */
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = arr => arr[ri(0, arr.length - 1)];

/* ---------- 存档 / 账号（加密） ---------- */
const SAVE_KEY = 'subway-seat-rush-v1';
const DB_KEY = 'subway-seat-rush-accounts';
const DB_FILE = 'players.enc.json';
const defaultSave = () => ({
  coins: 100, stars: {}, ver: 3,
  upg: { str: 0, react: 0, scan: 0, energy: 0, shoes: 0, luck: 0 },
  claimed: {},
  stats: { seats: 0, wins: 0, perfect: 0, predicts: 0, golden: 0, contest: 0, strongman: 0, master: 0, night: 0 },
  bestEndless: 0, mute: false,
});
function mergeSave(raw) {
  const s = defaultSave();
  Object.assign(s, raw || {});
  if (s.ver !== 3) { s.stars = {}; s.ver = 3; }
  s.upg = Object.assign(defaultSave().upg, s.upg);
  s.stats = Object.assign(defaultSave().stats, s.stats);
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
  { name:"S1线·1号线·八通线", color:"#c23a30", pool:["commuter"], count:[2,2], mul:1, accPen:0, window:5.5, golden:0, goal:22, foe:"commuter", stations:["石厂","小园","栗园庄","上岸","桥户营","四道桥","金安桥","苹果园","古城","八角游乐园","八宝山","玉泉路","五棵松","万寿路","公主坟","军事博物馆","木樨地","南礼士路","复兴门","西单","天安门西","天安门东","王府井","东单","建国门","永安里","国贸","大望路","四惠","四惠东","高碑店","传媒大学","双桥","管庄","八里桥","通州北苑","果园","九棵树","梨园","临河里","土桥","花庄","环球度假区"] },
  { name:"2号线", color:"#006098", pool:["commuter"], count:[2,2], mul:1.02, accPen:0.01, window:5.4, golden:0, goal:9, foe:"commuter", stations:["西直门","积水潭","鼓楼大街","安定门","雍和宫","东直门","东四十条","朝阳门","建国门","北京站","崇文门","前门","和平门","宣武门","长椿街","复兴门","阜成门","车公庄"] },
  { name:"3号线", color:"#e4002b", pool:["commuter","worker"], count:[2,2], mul:1.04, accPen:0.01, window:5.4, golden:0, goal:5, foe:"worker", stations:["东四十条","工人体育场","团结湖","朝阳公园","石佛营","朝阳站","姚家园","东坝南","东坝","东坝北"] },
  { name:"4号线·大兴线", color:"#008e9c", pool:["worker","commuter"], count:[2,2], mul:1.05, accPen:0.02, window:5.3, golden:0, goal:18, foe:"worker", priority:true, stations:["安河桥北","北宫门","西苑","圆明园","北京大学东门","中关村","海淀黄庄","人民大学","魏公村","国家图书馆","动物园","西直门","新街口","平安里","西四","灵境胡同","西单","宣武门","菜市口","陶然亭","北京南站","马家堡","角门西","公益西桥","新宫","西红门","高米店北","高米店南","枣园","清源路","黄村西大街","黄村火车站","义和庄","生物医药基地","天宫院"] },
  { name:"5号线·亦庄线", color:"#a6217f", pool:["worker","commuter"], count:[2,2], mul:1.07, accPen:0.03, window:5.2, golden:0, goal:18, foe:"worker", stations:["天通苑北","天通苑","天通苑南","立水桥","立水桥南","北苑路北","大屯路东","惠新西街北口","惠新西街南口","和平西桥","和平里北街","雍和宫","北新桥","张自忠路","东四","灯市口","东单","崇文门","磁器口","天坛东门","蒲黄榆","刘家窑","宋家庄","肖村","小红门","旧宫","亦庄桥","亦庄文化园","万源街","荣京东街","荣昌东街","同济南路","经海路","次渠南","次渠","亦庄火车站"] },
  { name:"6号线", color:"#d2a700", pool:["student","worker"], count:[2,3], mul:1.09, accPen:0.03, window:5.1, golden:0.09, goal:18, foe:"student", stations:["金安桥","苹果园","杨庄","西黄村","廖公庄","田村","海淀五路居","慈寿寺","花园桥","白石桥南","二里沟","车公庄西","车公庄","平安里","北海北","南锣鼓巷","东四","朝阳门","东大桥","呼家楼","金台路","十里堡","青年路","褡裢坡","黄渠","常营","草房","物资学院路","运河商务区","通运门","北运河西","北运河东","郝家府","东夏园","潞城","潞阳"] },
  { name:"7号线", color:"#f6c58b", pool:["fitness","student"], count:[2,3], mul:1.11, accPen:0.04, window:5.1, golden:0.09, goal:15, foe:"fitness", stations:["北京西站","湾子","达官营","广安门内","菜市口","虎坊桥","珠市口","桥湾","磁器口","广渠门内","广渠门外","双井","九龙山","大郊亭","百子湾","化工","南楼梓庄","欢乐谷景区","垡头","双合","焦化厂","黄厂","郎辛庄","黑庄户","万盛西","万盛东","群芳","高楼金","花庄","环球度假区"] },
  { name:"8号线", color:"#009b6b", pool:["fitness","student"], count:[3,3], mul:1.13, accPen:0.04, window:5, golden:0.1, goal:18, foe:"fitness", stations:["朱辛庄","育知路","平西府","回龙观东大街","霍营","育新","西小口","永泰庄","林萃桥","森林公园南门","奥林匹克公园","奥体中心","北土城","安华桥","安德里北街","鼓楼大街","什刹海","南锣鼓巷","中国美术馆","金鱼胡同","王府井","前门","珠市口","天桥","永定门外","木樨园","海户屯","大红门","大红门南","和义","东高地","火箭万源","五福堂","德茂","瀛海"] },
  { name:"9号线", color:"#8fc41f", pool:["granny","veteran","commuter"], count:[3,3], mul:1.14, accPen:0.05, window:4.9, golden:0.11, goal:7, foe:"granny", stations:["国家图书馆","白石桥南","白堆子","军事博物馆","北京西站","六里桥东","六里桥","七里庄","丰台东大街","丰台南路","科怡路","丰台科技园","郭公庄"] },
  { name:"10号线", color:"#009bc0", pool:["granny","worker","student"], count:[3,3], mul:1.16, accPen:0.06, window:4.9, golden:0.11, goal:23, foe:"granny", stations:["巴沟","苏州街","海淀黄庄","知春里","知春路","西土城","牡丹园","健德门","北土城","安贞门","惠新西街南口","芍药居","太阳宫","三元桥","亮马桥","农业展览馆","团结湖","呼家楼","金台夕照","国贸","双井","劲松","潘家园","十里河","分钟寺","成寿寺","宋家庄","石榴庄","大红门","角门东","角门西","草桥","纪家庙","首经贸","丰台站","泥洼","西局","六里桥","莲花桥","公主坟","西钓鱼台","慈寿寺","车道沟","长春桥","火器营"] },
  { name:"11号线", color:"#e4002b", pool:["granny","worker","student"], count:[3,4], mul:1.18, accPen:0.06, window:4.8, golden:0.12, goal:2, foe:"granny", stations:["模式口","金安桥","北辛安","新首钢"] },
  { name:"12号线", color:"#b58500", pool:["veteran","student","commuter"], count:[3,4], mul:1.2, accPen:0.07, window:4.7, golden:0.13, goal:10, foe:"veteran", stations:["四季青桥","蓝靛厂","长春桥","苏州桥","人民大学","大钟寺","蓟门桥","北太平庄","马甸桥","安华桥","安贞桥","和平西桥","光熙门","西坝河","三元桥","将台西","高家园","驼房营","东坝西","东坝北"] },
  { name:"13号线", color:"#f9e200", pool:["worker","veteran"], count:[3,4], mul:1.21, accPen:0.08, window:4.6, golden:0.14, goal:9, foe:"veteran", stations:["西直门","大钟寺","知春路","五道口","上地","清河站","西二旗","龙泽","回龙观","霍营","立水桥","北苑","望京西","芍药居","光熙门","柳芳","东直门"] },
  { name:"14号线", color:"#d4a7c6", pool:["worker","veteran"], count:[3,4], mul:1.23, accPen:0.08, window:4.6, golden:0.14, goal:18, foe:"veteran", priority:true, stations:["张郭庄","园博园","大瓦窑","郭庄子","大井","七里庄","西局","东管头","丽泽商务区","菜户营","西铁营","景风门","北京南站","陶然桥","永定门外","景泰","蒲黄榆","方庄","十里河","北工大西门","平乐园","九龙山","大望路","红庙","金台路","朝阳公园","枣营","东风北桥","将台","望京南","阜通","望京","东湖渠","来广营","善各庄"] },
  { name:"15号线", color:"#5d2d8e", pool:["commuter","worker","student","granny"], count:[4,4], mul:1.25, accPen:0.09, window:4.5, golden:0.15, goal:10, foe:"worker", stations:["清华东路西口","六道口","北沙滩","奥林匹克公园","安立路","大屯路东","关庄","望京西","望京","望京东","崔各庄","马泉营","孙河","国展","花梨坎","后沙峪","南法信","石门","顺义","俸伯"] },
  { name:"16号线", color:"#6bb320", pool:["student","worker"], count:[4,5], mul:1.27, accPen:0.1, window:4.4, golden:0.16, goal:15, foe:"student", stations:["北安河","温阳路","稻香湖路","屯佃","永丰","永丰南","西北旺","马连洼","农大南路","西苑","万泉河桥","苏州街","苏州桥","万寿寺","国家图书馆","二里沟","甘家口","玉渊潭东门","木樨地","达官营","红莲南路","丽泽商务区","东管头南","丰台站","丰台南路","富丰桥","看丹","榆树庄","洪泰庄","宛平城"] },
  { name:"17号线", color:"#00a9a5", pool:["student","worker"], count:[4,5], mul:1.29, accPen:0.1, window:4.4, golden:0.16, goal:11, foe:"student", stations:["未来科学城北","未来科学城","天通苑东","清河营","红军营","望京西","太阳宫","西坝河","左家庄","工人体育场","东大桥","永安里","广渠门外","潘家园西","十里河","周家庄","十八里店","北神树","次渠北","次渠","嘉会湖"] },
  { name:"18号线", color:"#6a5aa8", pool:["veteran","worker"], count:[4,5], mul:1.3, accPen:0.11, window:4.3, golden:0.17, goal:6, foe:"veteran", stations:["马连洼","上地软件园","东北旺","龙泽西","回龙观西大街","文华路","霍营","霍营东","天通苑","太平庄","天通苑东"] },
  { name:"19号线", color:"#d4a017", pool:["fitness","strongman"], count:[4,5], mul:1.32, accPen:0.12, window:4.2, golden:0.18, goal:5, foe:"strongman", stations:["牡丹园","北太平庄","积水潭","平安里","太平桥","牛街","景风门","草桥","新发地","新宫"] },
  { name:"22号线", color:"#e8603c", pool:["fitness","strongman"], count:[4,5], mul:1.34, accPen:0.12, window:4.1, golden:0.19, goal:10, foe:"strongman", stations:["红庙","慈云寺","甘露园","定福庄","管庄","永顺","运河商务区","芙蓉西路","北运河东","潞源","潞源东","燕郊","神威大街","潮白大街","高楼","齐心庄","马坊物流港","马昌营","国农港","平谷"] },
  { name:"燕房线·房山线", color:"#e8603c", night:true, pool:["worker","student","veteran"], count:[5,5], mul:1.38, accPen:0.14, window:4, golden:0.2, goal:12, foe:"worker", stations:["燕山","房山城关","饶乐府","马各庄","大石河东","星城","阎村","紫草坞","阎村东","苏庄","良乡南关","良乡大学城西","良乡大学城","良乡大学城北","广阳城","篱笆房","长阳","稻田","大葆台","郭公庄","白盆窑","花乡东桥","首经贸","东管头南"] },
  { name:"昌平线", color:"#de82b1", pool:["veteran","strongman","worker"], count:[5,5], mul:1.43, accPen:0.15, window:3.8, golden:0.22, goal:10, foe:"strongman", stations:["昌平西山口","十三陵景区","昌平","昌平东关","北邵洼","南邵","沙河高教园","沙河","巩华城","朱辛庄","生命科学园","西二旗","清河站","朱房北","清河小营桥","学知园","六道口","学院桥","西土城","蓟门桥"] },
  { name:"西郊线", color:"#e4002b", pool:["veteran","strongman","worker"], count:[5,5], mul:1.45, accPen:0.16, window:3.7, golden:0.23, goal:3, foe:"strongman", stations:["巴沟","颐和园西门","茶棚","万安","国家植物园","香山"] },
  { name:"首都机场线", color:"#a2a5b5", pool:["strongman","veteran","fitness","worker"], count:[5,5], mul:1.46, accPen:0.17, window:3.6, golden:0.24, goal:2, foe:"strongman", stations:["东直门","三元桥","3号航站楼","2号航站楼"] },
  { name:"大兴机场线", color:"#0050b5", night:true, pool:["master","strongman","veteran"], count:[5,5], mul:1.48, accPen:0.17, window:3.6, golden:0.24, goal:2, foe:"master", stations:["草桥","大兴新城","大兴机场"] },
  { name:"亦庄T1线", color:"#009bc0", pool:["master","strongman","veteran"], count:[5,5], mul:1.5, accPen:0.18, window:3.5, golden:0.25, goal:8, foe:"master", boss:true, stations:["定海园","定海园西","经海一路","亦创会展中心","荣昌东街","亦庄同仁","鹿圈东","泰河路","九号村","四海庄","太和桥北","瑞合庄","融兴街","屈庄","老观里"] },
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
    startBgm();
  }
  const MEL = [67, 0, 69, 71, 74, 0, 71, 69, 67, 0, 69, 71, 76, 74, 71, 69];
  const BASS = [43, 45, 47, 45];
  const f = m => 440 * Math.pow(2, (m - 69) / 12);
  function schedule() {
    if (!ctx || bgmSrc) return;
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
    const ab = assets.sfx[name];
    if (ab) { playBuf(ab, sfxGain, false, 1); return; }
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
      case 'applause': {
        // 约 5 秒掌声：密集随机拍手噪声
        for (let i = 0; i < 90; i++) {
          const tt = t + Math.random() * 4.7;
          noise(tt, 0.045, 0.1 + Math.random() * 0.12, 1600 + Math.random() * 2600);
        }
        break;
      }
      case 'cheer': {
        // 约 5 秒人群欢呼：噪声 roar  swell + 口哨
        const dur = 4.9;
        const n = ctx.createBufferSource(), buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) { const k = i / d.length; d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * k); }
        n.buffer = buf;
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.8;
        bp.frequency.setValueAtTime(650, t); bp.frequency.linearRampToValueAtTime(1500, t + dur * 0.5); bp.frequency.linearRampToValueAtTime(900, t + dur);
        const g = ctx.createGain(); g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.32, t + 0.6); g.gain.setValueAtTime(0.32, t + dur - 1.1); g.gain.linearRampToValueAtTime(0.001, t + dur);
        n.connect(bp); bp.connect(g); g.connect(sfxGain); n.start(t);
        [0.3, 1.5, 2.7, 3.8].forEach((off, i) => sweep(900 + i * 110, 1900 + i * 90, t + off, 0.5, 'sine', 0.12));
        break;
      }
      case 'fwlaunch': sweep(300, 1100, t, 0.55, 'sine', 0.1); break;
      case 'firework': noise(t, 0.5, 0.32, 320); sweep(1400, 180, t, 0.45, 'sawtooth', 0.1); for (let i = 0; i < 8; i++) noise(t + 0.1 + Math.random() * 0.5, 0.03, 0.08, 3000 + Math.random() * 2000); break;
    }
  }
  // ---- 作者侧音频资产：audio/manifest.json 声明的文件 → 背景音乐 / 音效 ----
  const ASSET_V = '0.0.13-b2';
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
        try {
          let buf = await fetchBuf(rel);
          // 欢呼/鼓掌裁到 5 秒并淡出，与庆祝特效时长一致
          if (name === 'cheer' || name === 'applause') buf = trimBuf(buf, 5);
          assets.sfx[name] = buf;
        } catch (e) { /* 缺文件则保留合成音 */ }
      }
    }
    startBgm();
    return { bgm: !!assets.bgm, sfx: Object.keys(assets.sfx).length };
  }
  function trimBuf(buf, sec) {
    const c = ctx || offCtx;
    if (!c || buf.duration <= sec) return buf;
    const len = Math.floor(c.sampleRate * sec), fade = Math.floor(c.sampleRate * 0.4);
    const out = c.createBuffer(buf.numberOfChannels, len, c.sampleRate);
    for (let ch = 0; ch < buf.numberOfChannels; ch++) {
      const src = buf.getChannelData(ch), dst = out.getChannelData(ch);
      for (let i = 0; i < len; i++) dst[i] = src[i] * (i > len - fade ? (len - i) / fade : 1);
    }
    return out;
  }
  function setMute(m) { if (master) master.gain.value = m ? 0 : 1; }
  return {
    init, sfx, setMute, loadAssets, startBgm, assets,
    get bgmOn() { return !!bgmSrc; },
    get ctxState() { return ctx ? ctx.state : 'none'; },
    get _io() { return { ctx, master, musicGain, sfxGain }; },
  };
})();

/* ---------- 到站语音播报（中文 TTS） ---------- */
const VOICE = (() => {
  const synth = window.speechSynthesis || null;
  let voice = null;
  let lastProgress = 0;
  function pickVoice() {
    if (!synth) return null;
    const vs = synth.getVoices();
    if (!vs || !vs.length) return null;
    const zh = vs.filter(v => /^zh|cmn/i.test(v.lang) || /Chinese|中文|普通话/i.test(v.name));
    return zh.find(v => /Xiaoxiao|Huihui|Yaoyao|Kangkang|Tingting|Meijia|Yunxi|Xiaoyi/i.test(v.name))
      || zh.find(v => /zh-CN|zh_CN|cmn-Hans/i.test(v.lang)) || zh[0] || null;
  }
  function init() {
    if (!synth) return;
    voice = pickVoice();
    if (!voice) synth.addEventListener('voiceschanged', () => { voice = pickVoice(); }, { once: true });
  }
  // Chrome 的 speechSynthesis 切后台后会自行暂停，cancel() 后队列偶尔卡死
  // （speaking 恒为 true 却不出声，音乐/音效不受影响）。心跳 resume + 卡死看门狗自愈，
  // 只在确实卡住（>7s 无任何朗读进度）时才 cancel，正常排队朗读不会被截断。
  function unstick() {
    if (!synth) return;
    if (synth.paused) { try { synth.resume(); } catch (e) {} }
    if (synth.speaking && lastProgress && performance.now() - lastProgress > 7000) {
      try { synth.cancel(); synth.resume(); } catch (e) {}
      lastProgress = performance.now();
    }
  }
  let tickAcc = 0;
  function tick(dt) {
    if (!synth || SV.mute) return;
    tickAcc += dt;
    if (tickAcc < 1) return;
    tickAcc = 0;
    unstick();
  }
  function speak(text) {
    if (!synth || SV.mute || !text) return false;
    if (!voice) voice = pickVoice();
    try {
      unstick();
      // 排队播放而非 cancel：避免上一句被截断、几句挤在一起
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN'; if (voice) u.voice = voice;
      u.rate = 1.02; u.pitch = 1; u.volume = 1;
      const mark = () => { lastProgress = performance.now(); };
      u.onstart = mark; u.onboundary = mark; u.onend = mark; u.onerror = mark;
      synth.speak(u);
      return true;
    } catch (e) { return false; }
  }
  function announce(cur, terminal) {
    const txt = terminal
      ? cur + '站到了，本次列车终点站，请下车的乘客带好随身物品。'
      : cur + '站到了。';
    return speak(txt);
  }
  function preview(next, terminal) {
    if (terminal || !next) return false;
    return speak('下一站，' + next + '。');
  }
  function depart(next, terminal) {
    const txt = terminal || !next
      ? '本次列车已到达终点站，感谢您的乘坐，再见。'
      : '列车运行前方是' + next + '站，请下车的乘客提前做好准备。';
    return speak(txt);
  }
  function stop() { if (synth) { try { synth.cancel(); } catch (e) {} } lastProgress = 0; }
  return { init, speak, announce, preview, depart, stop, tick, get available() { return !!synth; }, get voiceName() { return voice ? voice.name : null; }, get speaking() { return !!synth && synth.speaking; } };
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
const CLOUD_SESSION_KEY = 'subway-seat-rush-cloud';
const cloud = {
  base: (typeof window !== 'undefined' && window.__SR_API) || localStorage.getItem('sr-api-base') || '/api',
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
// 云端为主，保留两边较高的无尽最佳与已领成就，静音偏好跟随本机。
function mergeCloudSave(cloudSave, localSave) {
  const s = mergeSave(cloudSave || {});
  if (localSave) {
    const l = mergeSave(localSave);
    s.bestEndless = Math.max(s.bestEndless || 0, l.bestEndless || 0);
    s.claimed = Object.assign({}, l.claimed, s.claimed);
    s.mute = l.mute;
  }
  return s;
}
// 一次性迁移：取进度更高的一侧为本体，合并成就与无尽最佳。
function migrateMerge(cloudSave, localSave) {
  const c = mergeSave(cloudSave || {}), l = mergeSave(localSave || {});
  const prog = x => (x.stats.seats || 0) + (x.stats.wins || 0) + (x.bestEndless || 0);
  const base = prog(l) > prog(c) ? l : c;
  base.bestEndless = Math.max(c.bestEndless || 0, l.bestEndless || 0);
  base.claimed = Object.assign({}, c.claimed, l.claimed);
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

/* ---------- 主菜单 / 线路 / 商店 / 成就 ---------- */
function refreshMenu() {
  const next = LINES.findIndex((l, i) => !SV.stars[i]);
  $('#adventure-sub').textContent = next === -1 ? '全部通关 · 自由重温' : LINES[next].name;
  $('#endless-sub').textContent = '最佳 ' + SV.bestEndless + ' 站';
  const mu = $('#menu-user'); if (mu) mu.textContent = CUR ? '乘客 · ' + CUR + (cloud.ready ? ' · 云同步' : '') : '访客';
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
    const nm = document.createElement('span'); nm.className = 'lc-name'; nm.textContent = lv.name; card.appendChild(nm);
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
const SEAT_Y = 540;
const SIT_Y = 536;
const AISLE_Y = 686;
// 拥挤度由"距市中心远近"决定：外郊起点站基础人数，向市中心逐站递增，
// 距二环核心 6 站以内加速挤到 500 人上限；换乘站另加 4~5 倍上下客潮
const STAND_BASE = 24, STAND_GROWTH = 7, STAND_CAP = 500;
const HUB_STAND_ALIGHT = 40;
// 换乘站：按官方 bjsubway.com 线网核对（2026-12-31，110 个换乘站）+ 铁路枢纽（北京站/朝阳站）+ 核心地标（天安门东/西）
const HUB = new Set(['苹果园', '公主坟', '军事博物馆', '木樨地', '复兴门', '西单', '王府井', '东单', '建国门', '永安里', '国贸', '大望路', '管庄', '花庄', '环球度假区', '西直门', '积水潭', '鼓楼大街', '雍和宫', '东直门', '东四十条', '朝阳门', '崇文门', '前门', '宣武门', '车公庄', '工人体育场', '团结湖', '朝阳公园', '东坝北', '西苑', '海淀黄庄', '人民大学', '国家图书馆', '平安里', '菜市口', '北京南站', '角门西', '新宫', '宋家庄', '蒲黄榆', '磁器口', '东四', '北新桥', '和平西桥', '惠新西街南口', '大屯路东', '立水桥', '天通苑', '金安桥', '慈寿寺', '白石桥南', '二里沟', '南锣鼓巷', '东大桥', '呼家楼', '金台路', '运河商务区', '北运河东', '北京西站', '达官营', '珠市口', '双井', '九龙山', '朱辛庄', '回龙观东大街', '霍营', '奥林匹克公园', '北土城', '安华桥', '永定门外', '大红门', '郭公庄', '丰台南路', '七里庄', '六里桥', '巴沟', '苏州街', '知春路', '西土城', '牡丹园', '芍药居', '太阳宫', '三元桥', '十里河', '草桥', '首经贸', '丰台站', '西局', '长春桥', '苏州桥', '大钟寺', '蓟门桥', '北太平庄', '光熙门', '西坝河', '清河站', '西二旗', '望京西', '望京', '红庙', '景风门', '丽泽商务区', '六道口', '马连洼', '东管头南', '天通苑东', '次渠', '荣昌东街', '阎村东', '北京站', '朝阳站', '天安门东', '天安门西']);
// 中心度：官方站序上从二环核心（2号线整环+各线内环站）BFS 最短站数；石厂=18、燕山=28
const NET = (() => {
  const adj = {};
  LINES.forEach(L => L.stations.forEach((n, i) => {
    adj[n] = adj[n] || [];
    if (i) { adj[n].push(L.stations[i - 1]); adj[L.stations[i - 1]].push(n); }
  }));
  const CORE = ['西直门', '积水潭', '鼓楼大街', '安定门', '雍和宫', '东直门', '东四十条', '朝阳门', '建国门', '北京站', '崇文门', '前门', '和平门', '宣武门', '长椿街', '复兴门', '阜成门', '车公庄', '西单', '王府井', '东单', '天安门西', '天安门东', '平安里', '西四', '灵境胡同', '北海北', '南锣鼓巷', '什刹海', '东四', '灯市口', '张自忠路', '北新桥', '金鱼胡同', '中国美术馆', '新街口'];
  const dist = {}; CORE.forEach(n => { if (adj[n]) dist[n] = 0; });
  const q = Object.keys(dist);
  while (q.length) { const n = q.shift(); adj[n].forEach(m => { if (dist[m] == null) { dist[m] = dist[n] + 1; q.push(m); } }); }
  return { dist, D0: dist['石厂'] || 18 };
})();
// 乘客外观池：每类型固定若干套外观，供精灵缓存复用（500 人也不爆内存）
const LOOK_POOL = {};
Object.keys(NPCS).forEach(tp => { LOOK_POOL[tp] = Array.from({ length: 14 }, () => ART.makeLook(tp)); });
// 车厢里一切可塞人的缝隙：地板站立优先，挤不下就挂横杆/吊环/车窗/车门/立柱/椅背/天花板，
// 可斜可倒、有正面有后脑勺有侧脸——只要有一点空隙就塞满
const SLOTS = (() => {
  const S = [];
  const R = Math.random;
  const view = () => { const r = R(); return r < 0.55 ? 'front' : r < 0.8 ? 'back' : 'side'; };
  const add = (x, y, pose, scale, rot) => S.push({
    x, y, pose, scale, rot, view: view(), flip: R() < 0.5, sideDir: R() < 0.5 ? -1 : 1,
    anchorY: pose === 'hang' ? -140 : pose === 'spread' ? -76 : 0,
  });
  // 地板站立：过道密排（先收集，稍后与吊挂交错排布）
  const floor = [];
  for (let row = 0; row < 6; row++) {
    const y = 640 + row * 14;
    for (let x = 216; x <= 1064; x += 24) floor.push([x + (R() * 8 - 4), y + (R() * 4 - 2), 0.82, R() * 0.3 - 0.15]);
  }
  // 吊环 + 横杆吊挂（合并后按 x 排序，低拥挤度起就有人吊在横杆/吊环上）
  const hangs = [];
  for (let i = 1; i < 8; i++) {
    const sx = 150 + i * 122;
    hangs.push([sx, 186, 0.72, R() * 0.3 - 0.15]);
    hangs.push([sx + 26, 190, 0.66, R() * 0.4 - 0.2]);
  }
  for (let x = 60; x <= 1220; x += 26) hangs.push([x, 128, 0.7, R() * 0.3 - 0.15]);
  hangs.sort((a, b) => a[0] - b[0]);
  // 交错：每 2 个地板站立配 1 个吊挂，确保横杆/吊环从很早就有人挂着（不再只在满员核心站才出现）
  let fi = 0, hi = 0;
  while (fi < floor.length || hi < hangs.length) {
    for (let k = 0; k < 2 && fi < floor.length; k++) { const f = floor[fi++]; add(f[0], f[1], 'stand', f[2], f[3]); }
    if (hi < hangs.length) { const h = hangs[hi++]; add(h[0], h[1], 'hang', h[2], h[3]); }
  }
  // 中段叠站（座位上方空间）：人挤人叠起来
  for (let row = 0; row < 2; row++) {
    const y = 352 + row * 40;
    for (let x = 224; x <= 1056; x += 26) add(x + (R() * 8 - 4), y, 'stand', 0.7, R() * 0.4 - 0.2);
  }
  // 5) 车窗：贴在玻璃上（正脸贴窗 / 倒挂 / 侧身）
  for (const [wx, ww] of [[252, 368], [660, 368]]) {
    for (let row = 0; row < 5; row++) {
      const y = 188 + row * 36;
      for (let x = wx + 22; x <= wx + ww - 22; x += 38) {
        const r = R();
        const rot = r < 0.2 ? Math.PI : r < 0.4 ? (R() < 0.5 ? 1 : -1) * Math.PI / 2 : R() * 0.7 - 0.35;
        add(x, y, 'spread', 0.64, rot);
      }
    }
  }
  // 6) 车门：挂在门上（斜挂 / 倒挂 / 侧身）
  for (const dx of [72, 1072]) {
    for (let row = 0; row < 8; row++) {
      const y = 150 + row * 52;
      for (let col = 0; col < 3; col++) {
        const x = dx + 24 + col * 44;
        const r = R();
        const rot = r < 0.25 ? Math.PI : r < 0.5 ? (R() < 0.5 ? 1 : -1) * (Math.PI / 2 + R() * 0.3) : R() * 0.8 - 0.4;
        add(x, y, R() < 0.5 ? 'hang' : 'spread', 0.62, rot);
      }
    }
  }
  // 7) 立柱：抱着柱子挂
  for (const px of [232, 1048]) {
    for (let y = 170; y <= 540; y += 46) add(px + (R() * 16 - 8), y, 'hang', 0.66, R() * 0.5 - 0.25);
  }
  // 8) 椅背顶：趴在椅背上
  for (let x = 286; x <= 940; x += 46) add(x, 414, 'spread', 0.58, R() * 0.6 - 0.3);
  // 9) 天花板倒挂（避开两块显示屏 x520~1040）
  for (let x = 120; x <= 1180; x += 64) {
    if (x > 520 && x < 1040) continue;
    add(x, 72, 'stand', 0.68, Math.PI + (R() * 0.2 - 0.1));
  }
  return S;
})();
const isHub = () => HUB.has(B.stationName);
const standTarget = () => {
  const d = NET.dist[B.stationName] ?? NET.D0;
  return Math.min(STAND_CAP, Math.round(STAND_BASE + STAND_GROWTH * Math.max(0, NET.D0 - d) + (d <= 6 ? (6 - d) * 58 : 0)));
};
function slotAt(k) { return SLOTS[k % SLOTS.length]; }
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
  const fs = Math.max(scale * 16, 9);
  stage.style.fontSize = fs + 'px';
  stage.classList.toggle('compact', scale * 16 < 11);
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
    player: { x: 176, state: 'stand', dir: 1, seatIdx: null, seed: rnd(0, 6), expr: ri(0, 12) },
    target: null, pred: null,
    contest: null, duels: [],
    energy: 2 + SV.upg.energy, scanAnim: null,
    score: 0, coins: 0, seatsWon: 0, predictsOK: 0, predictsBad: 0,
    contestWins: 0, contestLost: 0, perfects: 0,
    hearts: 3, wonThisStation: false,
    stationBoarded: 0, stationAlighted: 0,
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
  // 初始乘客：拥挤车厢，仅留 1-2 个空座，其余坐满
  const emptyIdx = [0, 1, 2, 3, 4, 5, 6, 7].sort(() => Math.random() - 0.5).slice(0, ri(1, 2));
  B.seats.forEach((s, i) => {
    if (!emptyIdx.includes(i)) { const ot = pick(line.pool.concat(['commuter', 'granny'])); s.occ = { type: ot, seed: rnd(0, 6), alight: false, fidget: false, look: ART.makeLook(ot) }; }
  });
  $('#battle-tag').textContent = opt.mode === 'level' ? line.name : '无尽高峰 · 第 1 站';
  const stList = opt.mode === 'level' ? line.stations : ['∞'];
  const stN = stList.length;
  $('#station-flags').innerHTML = stList.map((n, i) => '<i style="left:' + ((i + 0.5) / stN * 100) + '%" title="' + n + '"></i>').join('');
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
function nextStationInfo() {
  const ni = B.station + 1;
  if (B.mode === 'level') {
    return { next: ni < B.line.stations.length ? B.line.stations[ni] : null, terminal: ni >= B.line.stations.length };
  }
  const eff = LINES[Math.min(LINES.length - 1, Math.floor(ni / 2))];
  return { next: eff.stations[ni % eff.stations.length], terminal: false };
}
function startStation(first) {
  const line = B.line;
  // 玩家让出上一站座位
  if (B.player.seatIdx != null) {
    B.seats[B.player.seatIdx].occ = null;
    B.player.seatIdx = null;
  }
  // 玩家留在上一站的位置（让座/抢座失败后就地站着），不瞬移回门口
  if (first) { B.player.x = 176; B.player.dir = 1; }
  B.player.state = 'stand'; B.player.y = AISLE_Y;
  B.player.celebrate = null;
  B.player.x = clamp(B.player.x, 200, 1080);
  B.target = null; B.pred = null; B.contest = null; B.duels = []; B.wonThisStation = false;
  B.exits = []; B.rushGrace = 0; B.idleT = 0;
  B.seats.forEach(s => { s.aura = null; s.revealed = false; s.glow = 0; });
  // 本站名先算（供换乘站判定）
  const effLine = B.mode === 'endless' ? LINES[Math.min(LINES.length - 1, Math.floor(B.station / 2))] : line;
  const stName = B.mode === 'level' ? line.stations[B.station] : effLine.stations[B.station % effLine.stations.length];
  B.stationName = stName;
  const hub = HUB.has(stName);
  // 决定下车乘客：换乘站坐着的几乎全下（普通站约 42%）
  const occSeats = B.seats.filter(s => s.occ);
  occSeats.forEach(s => { s.occ.alight = Math.random() < (hub ? 1 : 0.42); s.occ.fidget = false; });
  if (occSeats.length && !occSeats.some(s => s.occ.alight)) pick(occSeats).occ.alight = true;
  // 站立乘客跨站保留原位（不跳来跳去），仅补充新上车的人
  const keep = B.npcs.filter(n => n.state === 'stand' || n.state === 'run' || n.state === 'push' || n.state === 'board');
  keep.forEach(n => {
    n.target = null; n.seatIdx = null; n.arrived = false; n.willAlight = false;
    if (n.state === 'board') { n.state = 'stand'; n.x = n.tx; n.y = n.ty; }
    else { n.state = 'stand'; if (n.slot == null) claimStandSpot(n, true); }
  });
  B.npcs = keep;
  // 下车人数：换乘站固定一批站立乘客下车（4~5 倍潮）；驶向外郊拥挤度下降时多余的人也下车，车厢明显变空
  const standers = keep.filter(n => n.state === 'stand');
  const base = standTarget();
  const alightN = Math.min(standers.length, Math.max(hub ? HUB_STAND_ALIGHT : 0, standers.length - base));
  for (let i = 0; i < alightN; i++) standers[i].willAlight = true;
  // 上车人数：中心度决定目标人数（上限 500）；换乘站再补入下车量
  const target = Math.min(STAND_CAP, base + alightN);
  B.stationAlighted = alightN + occSeats.filter(s => s.occ.alight).length;
  B.stationBoarded = Math.max(0, target - keep.length);
  const pool = hub ? Object.keys(NPCS) : effLine.pool;
  for (let i = B.npcs.length; i < target; i++) {
    const type = pick(pool);
    const lk = ri(0, LOOK_POOL[type].length - 1);
    const look = LOOK_POOL[type][lk];
    const n = {
      type, str: NPCS[type].str, run: NPCS[type].run * (0.9 + effLine.mul * 0.1),
      x: first ? 0 : (Math.random() < 0.5 ? 150 : 1130),
      y: AISLE_Y,
      state: 'stand', target: null, seatIdx: null, slot: null,
      dir: Math.random() < 0.5 ? -1 : 1, seed: rnd(0, 6), arrived: false,
      lookIdx: lk, look, psc: 0.8 + look.hgt * 0.07,
    };
    claimStandSpot(n, first);
    if (!first) n.state = 'board';
    B.npcs.push(n);
  }
  B.platformCrowd = hub ? ri(10, 16) : ri(3, 7);
  B.phase = 'arrive'; B.phaseT = 0;
  banner(stName + ' 到了');
  AU.sfx('brake');
  B.voiceStep = 0; B.voiceClock = 0;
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
function addText(x, y, txt, col, big) { B.texts.push({ x, y, txt, col, t: 0, big: !!big }); }

// 抢到座庆祝：随机跳舞（10 种）+ 欢呼鼓掌 + 彩带飘落 + 烟花，持续 5 秒
const RIB_COLS = ['#ff5a4e', '#ffd23e', '#7ce8d4', '#6cbf4a', '#ff8a5c', '#5aa9ff', '#ff6fd8'];
function celebrateWin(x) {
  B.player.celebrate = { dance: ri(0, 9), t: 0, dur: 5, ribAcc: 0, fwAcc: 0.45 };
  AU.sfx('cheer'); AU.sfx('applause');
  addParts(x, SIT_Y - 80, 24, '#ffd23e', 260, 'star');
  addText(x, SEAT_Y - 240, '抢到啦！', '#ffd23e', true);
  launchFirework();
}
function spawnRibbon() {
  B.parts.push({ kind: 'ribbon', x: rnd(40, W - 40), y: -12, vx: rnd(-30, 30), vy: rnd(70, 150), r: rnd(5, 9), col: pick(RIB_COLS), t: 0, life: rnd(2.8, 3.8), rot: rnd(0, 6.28), vr: rnd(-7, 7), sway: rnd(0, 6.28) });
}
function launchFirework() {
  B.parts.push({ kind: 'rocket', x: rnd(160, W - 160), y: H - 30, vx: rnd(-24, 24), vy: -rnd(560, 680), ty: rnd(110, 300), r: 3, col: pick(RIB_COLS), t: 0, life: 3 });
  AU.sfx('fwlaunch');
}
function burstFirework(x, y, col) {
  const n = 36;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rnd(-0.08, 0.08), v = rnd(130, 280);
    B.parts.push({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(2, 3.6), col: Math.random() < 0.28 ? '#fff' : col, t: 0, life: rnd(0.7, 1.25) });
  }
  AU.sfx('firework');
}
function updateCelebrate(dt) {
  const cel = B.player.celebrate;
  if (!cel) return;
  cel.t += dt;
  cel.ribAcc += dt;
  while (cel.ribAcc > 0.045) { cel.ribAcc -= 0.045; spawnRibbon(); }
  cel.fwAcc += dt;
  if (cel.fwAcc > 0.62) { cel.fwAcc = 0; launchFirework(); }
  if (cel.t >= cel.dur) B.player.celebrate = null;
}

const scanWindow = () => B.mode === 'endless' ? LINES[Math.min(LINES.length - 1, Math.floor(B.station / 2))].window : B.line.window;
// 选座随时可点；选定座位后进入超大倒计时，倒计时结束才开门抢座
function startCountdown() {
  if (!B || B.over || B.phase === 'countdown') return;
  if (B.voiceStep < 1) { VOICE.announce(B.stationName, nextStationInfo().terminal); B.voiceStep = 1; }
  B.seats.forEach(s => { if (s.occ && s.occ.alight) s.occ.fidget = true; });
  B.phase = 'countdown'; B.phaseT = 0;
  AU.sfx('click');
  updateHUD();
}
function doScan() {
  if (!B || B.over || B.paused) return;
  if (!['scan', 'countdown', 'doors', 'rush'].includes(B.phase) || B.contest) { AU.sfx('error'); return; }
  if (B.energy <= 0) { AU.sfx('error'); toast('扫描能量用完了，去商店升级电池吧'); return; }
  B.energy--;
  B.scanAnim = { t: 0, dur: 0.85, extra: (B.phase === 'scan' || B.phase === 'countdown') ? 0 : 0.08 };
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
  if (B.phase === 'arrive' || B.phase === 'scan' || B.phase === 'countdown') {
    B.target = i;
    if (s.occ) {
      B.pred = { idx: i, hadOcc: true };
      addText(s.x, SEAT_Y - 170, '预测目标！', '#ffd23e');
    } else {
      B.pred = { idx: i, hadOcc: false };
      addText(s.x, SEAT_Y - 170, '目标座位', '#7ce8d4');
    }
    AU.sfx('click');
    if (B.phase !== 'countdown') startCountdown();
  } else if (B.phase === 'doors' || B.phase === 'rush') {
    if (B.contest) return;
    if (s.occ && !(B.player.seatIdx === i)) { AU.sfx('error'); toast('这个座位有人啦'); return; }
    B.target = i;
    if (B.player.state === 'stand' || B.player.state === 'sad') { B.player.state = 'run'; B.player.dir = s.x > B.player.x ? 1 : -1; B.player.y = AISLE_Y; }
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
    addText(s.x, SEAT_Y - 210, '挺厉害啊，你怎么知道我要下车？', '#6cbf4a', true);
    AU.sfx('predict');
  } else {
    B.score = Math.max(0, B.score - 30); B.predictsBad++;
    addText(s.x, SEAT_Y - 140, '预测失误 -30', '#ff5a4e');
    addText(s.x, SEAT_Y - 210, '猜错咯，我才不下车！', '#ff5a4e', true);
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
  // 下车乘客（坐着的）
  B.seats.forEach(s => {
    if (s.occ && s.occ.alight) {
      const doorX = s.x < 640 ? 140 : 1140;
      B.exits.push({ type: s.occ.type, x: s.x, y: SIT_Y, dir: doorX > s.x ? 1 : -1, doorX, t: 0, seed: s.occ.seed, look: s.occ.look });
      s.occ = null; s.glow = 1;
    }
  });
  // 下车的站立乘客（换乘站潮 / 驶向外郊的多余人数）走出车门
  for (let i = B.npcs.length - 1; i >= 0; i--) {
    const n = B.npcs[i];
    if (n.state === 'stand' && n.willAlight) {
      const doorX = n.x < 640 ? 140 : 1140;
      B.exits.push({ type: n.type, x: n.x, y: n.y, dir: doorX > n.x ? 1 : -1, doorX, t: 0, seed: n.seed, look: n.look });
      B.npcs.splice(i, 1);
    }
  }
  // NPC 选座：每个空座吸引有限争夺者（真实抢座），其余乘客走回/留在站立位，避免全员踩踏
  const empties = B.seats.map((s, i) => ({ s, i })).filter(o => !o.s.occ);
  const seekers = new Set();
  if (empties.length) {
    const cand = B.npcs.filter(n => n.state === 'stand' || n.state === 'board');
    empties.forEach(({ s, i }) => {
      cand.filter(n => !seekers.has(n))
        .sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))
        .slice(0, 4)
        .forEach(n => { seekers.add(n); n.target = i; n.state = 'run'; n.arrived = false; n.dir = s.x > n.x ? 1 : -1; });
    });
  }
  B.npcs.forEach(n => { if (!seekers.has(n) && n.state === 'stand') n.target = null; });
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
  B.player.state = 'push'; B.player.x = s.x - 34; B.player.y = SEAT_Y - 30; B.player.dir = 1;
  npc.state = 'push'; npc.x = s.x + 34; npc.y = SEAT_Y - 30; npc.dir = -1; npc.arrived = true;
  B.phase = 'contest'; B.phaseT = 0;
  AU.sfx('contest');
  banner('抢座对抗！');
  addText(s.x, SEAT_Y - 300, 'VS ' + NPCS[npc.type].name, '#ff8a5c');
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
  if (perfect) { gain *= 2; ct.perfects++; B.perfects++; B.score += 10; addText(B.player.x, (B.player.y || AISLE_Y) - 150, '完美 ×2！', '#ffd23e'); AU.sfx('perfect'); }
  else AU.sfx('tap');
  ct.pProg = Math.min(100, ct.pProg + gain);
  const btn = $('#tap-btn');
  btn.classList.remove('pulse'); void btn.offsetWidth; btn.classList.add('pulse');
  addParts(B.player.x + 20, (B.player.y || AISLE_Y) - 70, perfect ? 6 : 2, perfect ? '#ffd23e' : '#ff8a5c', 120, perfect ? 'star' : 'circle');
  if (ct.pProg >= 100) endContest(true);
}
function endContest(playerWin) {
  const ct = B.contest;
  const s = B.seats[ct.seatIdx];
  const npc = ct.npc;
  B.contest = null;
  $('#tap-btn').classList.add('hidden');
  if (playerWin) {
    npc.x = s.x + 70; npc.dir = -1; retarget(npc);
    B.player.state = 'sit'; B.player.seatIdx = ct.seatIdx;
    s.occ = { type: 'player', seed: B.player.seed, expr: B.player.expr };
    winSeat(ct.seatIdx, true);
    celebrateWin(s.x);
    B.contestWins++; SV.stats.contest++;
    if (npc.type === 'strongman') SV.stats.strongman++;
    if (npc.type === 'master') SV.stats.master++;
    B.shake = 8;
    addParts(s.x, SIT_Y - 60, 18, '#ffd23e', 240, 'star');
    AU.sfx('winseat');
  } else {
    B.player.state = 'sad'; B.player.x = s.x - 70; B.player.y = AISLE_Y; B.player.dir = 1;
    npc.state = 'sit'; npc.seatIdx = ct.seatIdx;
    s.occ = { type: npc.type, seed: npc.seed, look: npc.look };
    B.contestLost++;
    addText(s.x, SEAT_Y - 140, '被挤开了…', '#ff5a4e');
    addText(s.x, SEAT_Y - 210, '你还得练啊！', '#ff5a4e', true);
    AU.sfx('lose');
  }
  B.phase = 'rush'; B.phaseT = 0;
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
  s.occ = { type: 'player', seed: B.player.seed, expr: B.player.expr };
  winSeat(idx, false);
  celebrateWin(s.x);
  AU.sfx('sit');
  updateHUD();
}
function npcSit(n, idx) {
  const s = B.seats[idx];
  n.state = 'sit'; n.seatIdx = idx; n.x = s.x; n.y = AISLE_Y;
  s.occ = { type: n.type, seed: n.seed, look: n.look };
  AU.sfx('sit');
}
// NPC 之间抢座：输家重新找空座，直到坐满
function retarget(n) {
  const open = B.seats.map((s, i) => ({ s, i })).filter(o => !o.s.occ);
  if (!open.length) { goStand(n); return; }
  const unclaimed = open.filter(o => B.target !== o.i
    && !B.duels.some(d => d.seatIdx === o.i)
    && !B.npcs.some(m => m !== n && m.target === o.i && (m.state === 'run' || m.state === 'push')));
  const pool = unclaimed.length ? unclaimed : open;
  let best = null, bd = 1e9;
  pool.forEach(o => { const d = Math.abs(o.s.x - n.x) - SEAT_VALUE[o.s.type] * 0.6; if (d < bd) { bd = d; best = o; } });
  n.target = best.i; n.state = 'run'; n.arrived = false; n.dir = best.s.x > n.x ? 1 : -1;
}
// 站立乘客分配密集网格槽位（多排纵深），挤而不叠成一团
function claimStandSpot(n, immediate) {
  const taken = new Set(B.npcs.filter(m => m !== n && (m.state === 'stand' || m.state === 'board')).map(m => m.slot));
  let k = 0; while (taken.has(k)) k++;
  n.slot = k;
  const s = slotAt(k);
  n.tx = s.x; n.ty = s.y;
  n.pose = s.pose; n.view = s.view; n.rot = s.rot; n.scale = s.scale; n.flip = s.flip; n.sideDir = s.sideDir; n.anchorY = s.anchorY;
  if (immediate) { n.x = s.x; n.y = s.y; }
}
// 回到站立人群：走回一个空槽位（不瞬移）
function goStand(n) { claimStandSpot(n, false); n.state = 'board'; n.target = null; }
function startDuel(idx, arr) {
  const s = B.seats[idx];
  arr.forEach((n, k) => { n.state = 'push'; n.arrived = true; n.x = s.x + (k - (arr.length - 1) / 2) * 36; n.dir = n.x <= s.x ? 1 : -1; n.y = SEAT_Y - 30; });
  B.duels.push({ seatIdx: idx, npcs: arr.slice(), t: 0, dur: 0.5 + Math.random() * 0.35 });
  AU.sfx('contest');
}
function resolveDuels(dt) {
  for (let i = B.duels.length - 1; i >= 0; i--) {
    const d = B.duels[i]; d.t += dt;
    if (d.t < d.dur) continue;
    const s = B.seats[d.seatIdx];
    if (s.occ) { d.npcs.forEach(n => { if (n.state === 'push') retarget(n); }); }
    else {
      let win = d.npcs[0], best = -1;
      d.npcs.forEach(n => { const sc = n.str + rnd(0, 28); if (sc > best) { best = sc; win = n; } });
      npcSit(win, d.seatIdx);
      addText(s.x, SEAT_Y - 150, NPCS[win.type].name + ' 抢到了', '#7ce8d4');
      d.npcs.forEach(n => { if (n !== win) retarget(n); });
    }
    B.duels.splice(i, 1);
  }
}
// 站间运行时长再翻倍（约原 1.3s/1.5s 的六倍）：到站→5 秒倒计时→报下一站→选座，播报员从容说完
const ARRIVE_T = 7.8, DEPART_T = 9.0, COUNTDOWN_T = 5;
function update(dt) {
  if (B.over) return;
  B.t += dt; B.elapsed += dt; B.phaseT += dt;
  VOICE.tick(dt);
  B.shake = Math.max(0, B.shake - dt * 30);
  // 抢到座庆祝：彩带飘落 + 烟花 + 跳舞，持续 5 秒
  updateCelebrate(dt);
  const line = B.line;
  // 扫描动画
  if (B.scanAnim) {
    B.scanAnim.t += dt;
    if (B.scanAnim.t >= B.scanAnim.dur) { revealScan(B.scanAnim.extra); B.scanAnim = null; }
  }
  // 门 & 列车
  const doorTarget = ['doors', 'rush', 'contest'].includes(B.phase) ? 1 : 0;
  B.door += (doorTarget - B.door) * Math.min(1, dt * 5);
  if (B.phase === 'arrive') B.trainSpd = Math.max(0, 380 * (1 - B.phaseT / ARRIVE_T));
  else if (B.phase === 'depart') B.trainSpd = Math.min(380, 380 * (B.phaseT / DEPART_T));
  else B.trainSpd = 0;
  B.scroll += B.trainSpd * dt;
  // 粒子 / 浮字
  for (let i = B.parts.length - 1; i >= 0; i--) {
    const p = B.parts[i]; p.t += dt;
    if (p.kind === 'ribbon') {
      p.x += (p.vx + Math.sin(p.t * 3 + p.sway) * 55) * dt;
      p.y += p.vy * dt; p.vy += 70 * dt; p.rot += p.vr * dt;
    } else if (p.kind === 'rocket') {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt;
      if (p.y <= p.ty || p.vy >= -40) { burstFirework(p.x, p.y, p.col); B.parts.splice(i, 1); continue; }
    } else if (p.kind === 'spark') {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 240 * dt; p.vx *= (1 - 1.6 * dt); p.vy *= (1 - 0.4 * dt);
    } else {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt;
    }
    if (p.t >= p.life) B.parts.splice(i, 1);
  }
  for (let i = B.texts.length - 1; i >= 0; i--) {
    const t = B.texts[i]; t.t += dt; t.y -= (t.big ? 26 : 40) * dt;
    if (t.t > (t.big ? 1.9 : 1.1)) B.texts.splice(i, 1);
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
  // 新上车乘客走进车厢到站立位（门开后）
  if (B.door > 0.5) {
    for (const n of B.npcs) {
      if (n.state !== 'board') continue;
      const dx = n.tx - n.x, dy = n.ty - n.y, dist = Math.hypot(dx, dy);
      const step = (n.run || 200) * dt;
      if (dx) n.dir = dx > 0 ? 1 : -1;
      if (dist <= step + 2) { n.x = n.tx; n.y = n.ty; n.state = 'stand'; }
      else { n.x += dx / dist * step; n.y += dy / dist * step; }
    }
  }
  switch (B.phase) {
    case 'arrive':
      if (B.phaseT >= ARRIVE_T) {
        B.phase = 'scan'; B.phaseT = 0;
        if (B.voiceStep < 1) { VOICE.announce(B.stationName, nextStationInfo().terminal); B.voiceStep = 1; }
        updateHUD();
      }
      break;
    case 'scan':
      // 选座随时可点（点座即触发倒计时）；超时未选也自动进入倒计时，避免卡住
      if (B.phaseT >= scanWindow()) startCountdown();
      break;
    case 'countdown':
      if (B.phaseT >= COUNTDOWN_T) {
        openDoors();
        // 倒计时结束后才报下一站
        if (B.voiceStep < 2) { const nx = nextStationInfo(); VOICE.preview(nx.next, nx.terminal); B.voiceStep = 2; }
      }
      break;
    case 'doors':
      if (B.phaseT >= 1.0) { B.phase = 'rush'; B.phaseT = 0; updateHUD(); }
      break;
    case 'rush':
    case 'contest':
      updateRush(dt);
      break;
    case 'settle':
      if (B.phaseT >= 1.7) {
        B.phase = 'depart'; B.phaseT = 0; AU.sfx('depart');
        const nx = nextStationInfo();
        VOICE.depart(nx.next, nx.terminal);
        updateHUD();
      }
      break;
    case 'depart':
      if (B.phaseT >= DEPART_T) nextStation();
      break;
  }
  updateHUD();
}
function updateRush(dt) {
  const ct = B.contest;
  // 站着的 NPC 定时找空座：有空座就去抢，不傻站
  B.idleT = (B.idleT || 0) + dt;
  if (B.idleT > 0.5) {
    B.idleT = 0;
    const empt = B.seats.filter(s => !s.occ).length;
    if (empt) {
      let quota = empt * 2;
      for (const n of B.npcs) { if (quota <= 0) break; if (n.state === 'stand') { retarget(n); quota--; } }
    }
  }
  // 玩家移动
  const pl = B.player;
  if (pl.state === 'run' && B.target != null) {
    pl.y = AISLE_Y;
    const tx = B.seats[B.target].x;
    const d = tx - pl.x;
    pl.dir = d > 0 ? 1 : -1;
    const step = playerSpeed() * dt;
    if (Math.abs(d) <= step + 4) {
      pl.x = tx;
      const s = B.seats[B.target];
      if (ct && ct.seatIdx === B.target) { pl.state = 'push'; pl.x = tx - 34; pl.y = SEAT_Y - 30; pl.dir = 1; }
      else if (!s.occ) {
        const rival = B.npcs.find(n => n.target === B.target && (n.state === 'run' || n.state === 'push'));
        if (rival) {
          const duel = B.duels.find(x => x.seatIdx === B.target);
          if (duel) { duel.npcs.forEach(m => { if (m !== rival) retarget(m); }); B.duels.splice(B.duels.indexOf(duel), 1); }
          startContest(B.target, rival, 'p');
        } else playerSit(B.target);
      } else {
        pl.state = 'sad';
        addText(pl.x, AISLE_Y - 140, '慢了一步！', '#ff5a4e');
        AU.sfx('error');
        B.target = null;
        setTimeout(() => { if (B && B.player.state === 'sad' && !B.contest && B.phase === 'rush') B.player.state = 'stand'; }, 600);
      }
    } else pl.x += Math.sign(d) * step;
  }
  // NPC 移动与抢座（多人争同一座则互抢）
  B.npcs.forEach(n => {
    if (n.state !== 'run') return;
    n.y = AISLE_Y;
    const tx = B.seats[n.target].x;
    const d = tx - n.x;
    n.dir = d > 0 ? 1 : -1;
    const step = n.run * dt;
    if (Math.abs(d) > step + 4) { n.x += Math.sign(d) * step; return; }
    n.x = tx; n.arrived = true; n.y = AISLE_Y;
    const s = B.seats[n.target];
    if (s.occ) { retarget(n); return; }
    if (ct && ct.seatIdx === n.target) { retarget(n); return; }
    const duel = B.duels.find(x => x.seatIdx === n.target);
    if (duel) { duel.npcs.push(n); n.state = 'push'; n.x = tx + (duel.npcs.length - 2) * 32; n.y = SEAT_Y - 30; n.dir = -1; return; }
    if (B.target === n.target && (pl.state === 'run' || pl.state === 'push' || pl.state === 'stand')) { startContest(n.target, n, 'n'); return; }
    const rivals = B.npcs.filter(m => m !== n && m.target === n.target && (m.state === 'run' || m.state === 'push'));
    if (rivals.length) startDuel(n.target, [n].concat(rivals.filter(m => m.arrived)));
    else npcSit(n, n.target);
  });
  resolveDuels(dt);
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
    // 无玩家对抗：等人群把空座抢完（或都站定）再结算
    const crowdActive = B.duels.length > 0 || B.npcs.some(n => n.state === 'run' || n.state === 'push');
    const playerDone = pl.state === 'sit' || pl.state === 'sad' || pl.state === 'stand';
    if (B.phase === 'rush') {
      if (!crowdActive && playerDone) {
        B.rushGrace += dt;
        if (B.rushGrace > 0.9) { B.phase = 'settle'; B.phaseT = 0; updateHUD(); }
      } else B.rushGrace = 0;
      if (B.phaseT > 14) { B.phase = 'settle'; B.phaseT = 0; updateHUD(); }
    }
  }
}
function nextStation() {
  if (B.mode === 'level') {
    B.station++;
    if (B.station >= B.line.stations.length) { endBattle(B.seatsWon >= B.line.goal); return; }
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
      if (B.li === LINES.length - 1) SV.stats.master = Math.max(SV.stats.master, 1);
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
  arrive: '列车进站中…随时点击座位选定目标',
  scan: '点击座位选座（选好后倒计时开始抢座）；按 S 扫描情报，预测下车成功 +100',
  countdown: '准备抢座！倒计时结束开门冲刺，期间仍可点击换座',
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
  const total = B.mode === 'level' ? B.line.stations.length : Math.max(6, B.station + 2);
  const frac = clamp((B.station + (['depart', 'settle'].includes(B.phase) ? 0.9 : 0.3)) / total, 0, 1);
  $('#station-fill').style.width = (frac * 100) + '%';
  const head = $('.station-head'); if (head) head.style.left = (frac * 100) + '%';
  $('#phase-hint').textContent = HINTS[B.phase] || '';
  $('#btn-open').classList.toggle('hidden', B.phase !== 'scan');
  $('#hearts').innerHTML = B.mode === 'endless' ? '❤'.repeat(B.hearts) + '<span class="off">' + '❤'.repeat(3 - B.hearts) + '</span>' : '';
  $('#led-hud').textContent = B.stationName || '';
}

/* ---------- 渲染 ---------- */
// 乘客精灵缓存：500 人密集车厢按「类型+外观+朝向+姿态+旋转+缩放」共享烘焙，逐帧仅 drawImage + 呼吸浮动
const SPR_CACHE = new Map();
function personSprite(n) {
  const rotK = Math.round((n.rot || 0) * 100) / 100;
  const key = n.type + '|' + n.lookIdx + '|' + (n.view || 'front') + '|' + (n.pose || 'stand') + '|' + rotK + '|' + (n.scale || 1) + '|' + (n.flip ? 1 : 0) + '|' + (n.sideDir || 1);
  let s = SPR_CACHE.get(key);
  if (s) return s;
  const pose = n.pose || 'stand', sc = n.scale || 1, psc = n.psc || 1, rot = n.rot || 0;
  const bb = pose === 'spread' ? [-62, -132, 62, 42] : pose === 'hang' ? [-48, -146, 48, 6] : [-48, -138, 48, 6];
  // 烘焙画布必须计入 anchorY 位移（吊挂/贴窗把人体下移），否则身体落在画布外被裁掉只剩手/头
  const ash = -(n.anchorY || 0);
  const by1 = bb[1] + ash, by3 = bb[3] + ash;
  const k = sc * psc, cos = Math.cos(rot), sin = Math.sin(rot);
  const pts = [[bb[0], by1], [bb[2], by1], [bb[0], by3], [bb[2], by3]].map(([x, y]) => {
    const X = x * k, Y = y * k; return [X * cos - Y * sin, X * sin + Y * cos];
  });
  const minX = Math.min(...pts.map(p => p[0])), maxX = Math.max(...pts.map(p => p[0]));
  const minY = Math.min(...pts.map(p => p[1])), maxY = Math.max(...pts.map(p => p[1]));
  const m = 7, cw = Math.ceil(maxX - minX + 2 * m), ch = Math.ceil(maxY - minY + 2 * m);
  const px = -minX + m, py = -minY + m, S = 1.3;
  const oc = document.createElement('canvas');
  oc.width = Math.ceil(cw * S); oc.height = Math.ceil(ch * S);
  const o = oc.getContext('2d');
  o.setTransform(S, 0, 0, S, 0, 0);
  o.translate(px, py); o.rotate(rot); o.scale(sc * (n.flip ? -1 : 1), sc); o.translate(0, -(n.anchorY || 0) * psc);
  ART.person(o, n.type, 0, { pose: pose === 'stand' ? 'stand' : pose, view: n.view || 'front', sideDir: n.sideDir || 1, seed: n.seed, look: n.look, strap: pose === 'stand', dir: 1 });
  s = { cv: oc, cw, ch, ax: px, ay: py };
  SPR_CACHE.set(key, s);
  return s;
}
// 跑动/上车帧缓存：把步行周期 sin(t*13+seed) 量化成 8 帧烘焙复用，
// 避免中心站数百人同时上车/抢座时逐帧程序化绘制导致掉帧
const RUN_PHASES = 8;
function moveSprite(n, ph) {
  const key = 'M|' + n.type + '|' + n.lookIdx + '|' + ph + '|' + (n.dir < 0 ? 1 : 0);
  let s = SPR_CACHE.get(key);
  if (s) return s;
  const t = (ph * Math.PI * 2 / RUN_PHASES - n.seed) / 13;
  const bb = [-58, -142, 58, 12], m = 7;
  const cw = bb[2] - bb[0] + 2 * m, ch = bb[3] - bb[1] + 2 * m;
  const px = -bb[0] + m, py = -bb[1] + m, S = 1.3;
  const oc = document.createElement('canvas');
  oc.width = Math.ceil(cw * S); oc.height = Math.ceil(ch * S);
  const o = oc.getContext('2d');
  o.setTransform(S, 0, 0, S, 0, 0);
  o.translate(px, py);
  ART.person(o, n.type, t, { pose: 'run', dir: n.dir, flip: n.dir < 0, seed: n.seed, look: n.look, strap: false });
  s = { cv: oc, cw, ch, ax: px, ay: py };
  SPR_CACHE.set(key, s);
  return s;
}
// 当前车厢总人数：未就座 NPC + 就座者（含玩家就座；已就座 NPC 仍留在 npcs 中，需排除以免重复计数）+ 站立中的玩家
function carriageCount() {
  return B.npcs.filter(n => n.state !== 'sit').length + B.seats.filter(s => s.occ).length + (B.player.state === 'sit' ? 0 : 1);
}
// 抢到座后头顶大号「你」：三倍字号、升高、不停闪烁 + 摇晃
function drawYouLabel(x, y) {
  const fl = 0.55 + 0.45 * Math.sin(B.t * 9);
  cx.save();
  cx.translate(x + Math.sin(B.t * 13) * 4, y + Math.cos(B.t * 11) * 3);
  cx.rotate(Math.sin(B.t * 7) * 0.12);
  cx.globalAlpha = fl;
  cx.font = 'bold 48px "ZCOOL KuaiLe","Microsoft YaHei",sans-serif';
  cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.lineWidth = 7; cx.strokeStyle = ART.INK; cx.strokeText('你', 0, 0);
  cx.fillStyle = Math.sin(B.t * 9) > 0 ? '#ffd23e' : '#ff8a5c'; cx.fillText('你', 0, 0);
  cx.restore();
}
function render() {
  cx.setTransform(RS, 0, 0, RS, 0, 0);
  cx.clearRect(0, 0, W, H);
  cx.save();
  if (B.shake > 0) cx.translate(rnd(-B.shake, B.shake) * 0.5, rnd(-B.shake, B.shake) * 0.5);
  const stopped = ['scan', 'doors', 'rush', 'contest', 'settle'].includes(B.phase);
  // 「下一站」LED：进站中显示即将停靠的本站；其余阶段显示真正的下一站（与播报一致）
  const ledNext = B.phase === 'arrive' ? B.stationName : (nextStationInfo().next || B.stationName);
  ART.carriage(cx, W, H, B.t, {
    door: B.door, scroll: B.scroll, stopped, night: B.line.night,
    lineCol: B.line.color, sway: B.trainSpd / 380,
    led: '下一站：' + (ledNext || ''), stationName: B.stationName,
    stationIdx: B.station % 8, platformCrowd: stopped ? (B.platformCrowd || 0) : 0,
    count: carriageCount(), boarded: B.stationBoarded || 0, alighted: B.stationAlighted || 0,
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
  // 就座者（玩家稍后绘制于人群之上，确保抢到座位清晰可见）
  B.seats.forEach((s, i) => {
    if (!s.occ || s.occ.type === 'player') return;
    cx.save(); cx.translate(s.x, SIT_Y);
    ART.person(cx, s.occ.type, B.t + s.occ.seed, { pose: 'sit', seed: s.occ.seed, fidget: s.occ.fidget && B.phase === 'scan', lookDoor: s.x < 640 ? -1 : 1, look: s.occ.look });
    cx.restore();
  });
  // 下车者
  B.exits.forEach(e => {
    cx.save(); cx.globalAlpha = 1 - (e.fade || 0); cx.translate(e.x, e.y);
    ART.person(cx, e.type, B.t + e.seed, { pose: 'exit', dir: e.dir, flip: e.dir < 0, seed: e.seed, look: e.look });
    cx.restore();
  });
  // 站立 / 跑动 / 互抢 NPC（按纵深排序）
  B.npcs.slice().sort((a, b) => (a.y || AISLE_Y) - (b.y || AISLE_Y)).forEach(n => {
    if (n.state === 'sit') return;
    const ny = n.y || AISLE_Y;
    if (n.state === 'stand') {
      const dy = Math.sin(n.seed) * 2 - Math.sin(B.t * 2.2 + n.seed) * 2;
      const spr = personSprite(n);
      cx.drawImage(spr.cv, n.x - spr.ax, ny - spr.ay + dy, spr.cw, spr.ch);
      return;
    }
    if (n.state === 'run' || n.state === 'board') {
      const ph = Math.floor(((B.t * 13 + n.seed * 3) % (Math.PI * 2)) / (Math.PI * 2) * RUN_PHASES) & (RUN_PHASES - 1);
      const spr = moveSprite(n, ph);
      cx.drawImage(spr.cv, n.x - spr.ax, ny - spr.ay, spr.cw, spr.ch);
    } else {
      cx.save(); cx.translate(n.x, ny);
      const pose = n.state === 'push' ? 'push' : n.state === 'sad' ? 'sad' : 'stand';
      ART.person(cx, n.type, B.t + n.seed, { pose, dir: n.dir, seed: n.seed, look: n.look, strap: false });
      cx.restore();
    }
  });
  // 玩家
  const pl = B.player;
  if (pl.state !== 'sit') {
    const py = pl.y || AISLE_Y;
    cx.save(); cx.translate(pl.x, py);
    ART.person(cx, 'player', B.t + pl.seed, { pose: pl.state === 'stand' ? 'stand' : pl.state, dir: pl.dir, flip: pl.dir < 0 && pl.state === 'run', seed: pl.seed, expr: pl.expr });
    cx.restore();
    cx.font = 'bold 16px "ZCOOL KuaiLe","Microsoft YaHei",sans-serif';
    cx.textAlign = 'center'; cx.lineWidth = 4; cx.strokeStyle = ART.INK;
    cx.strokeText('你', pl.x, py - 142);
    cx.fillStyle = '#ffd23e'; cx.fillText('你', pl.x, py - 142);
  } else if (pl.seatIdx != null) {
    // 抢到座位：立即坐下，在座位上坐着庆祝（随机 10 种坐姿庆祝动作）5 秒；头顶大号「你」闪烁摇晃
    const s = B.seats[pl.seatIdx];
    if (pl.celebrate) {
      cx.save(); cx.translate(s.x, SIT_Y);
      ART.person(cx, 'player', B.t + pl.seed, { pose: 'dance', dance: pl.celebrate.dance, seated: true, seed: pl.seed, expr: pl.expr });
      cx.restore();
      drawYouLabel(s.x, SIT_Y - 225);
    } else {
      cx.save(); cx.translate(s.x, SIT_Y);
      ART.person(cx, 'player', B.t + pl.seed, { pose: 'sit', seed: pl.seed, expr: pl.expr });
      cx.restore();
      drawYouLabel(s.x, SIT_Y - 176);
    }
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
    const nc = ct.npc.look ? ART.CLOTH_COLS[ct.npc.look.cc] : (ART.TYPE_COL[ct.npc.type] || ART.P.commuter);
    ART.rr(cx, bx - 98, by + 18, 196 * ct.nProg / 100, 12, 6); cx.fillStyle = nc.m || nc.shirt; cx.fill();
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
    const k = p.t / p.life;
    if (p.kind === 'ribbon') {
      cx.save(); cx.globalAlpha = clamp(1.25 - k, 0, 1); cx.translate(p.x, p.y); cx.rotate(p.rot);
      cx.fillStyle = p.col; cx.fillRect(-p.r * 0.5, -p.r * 1.4, p.r, p.r * 2.8);
      cx.globalAlpha *= 0.4; cx.fillStyle = '#fff'; cx.fillRect(-p.r * 0.5, -p.r * 1.4, p.r * 0.4, p.r * 2.8);
      cx.restore();
    } else if (p.kind === 'rocket') {
      cx.globalAlpha = 1; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(p.x, p.y, 3, 0, Math.PI * 2); cx.fill();
      cx.globalAlpha = 0.5; cx.fillStyle = p.col; cx.beginPath(); cx.arc(p.x - p.vx * 0.02, p.y + 9, 2.2, 0, Math.PI * 2); cx.fill();
    } else if (p.kind === 'spark') {
      cx.save(); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = clamp(1 - k, 0, 1);
      cx.fillStyle = p.col; cx.beginPath(); cx.arc(p.x, p.y, p.r * (1 - k * 0.5), 0, Math.PI * 2); cx.fill();
      cx.restore();
    } else if (p.kind === 'star') {
      cx.globalAlpha = 1 - k; ART.star(cx, p.x, p.y, p.r, p.col, p.t * 6);
    } else {
      cx.globalAlpha = 1 - k; cx.fillStyle = p.col; cx.beginPath(); cx.arc(p.x, p.y, p.r * (1 - k), 0, Math.PI * 2); cx.fill();
    }
  });
  cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
  // 浮字
  B.texts.forEach(t => {
    const life = t.big ? 1.9 : 1.1;
    cx.globalAlpha = clamp(life - t.t, 0, 1);
    const fs = t.big ? (t.txt.length > 12 ? 34 : 42) : 26;
    cx.font = 'bold ' + fs + 'px "ZCOOL KuaiLe","Microsoft YaHei",sans-serif';
    const half = t.txt.length * fs * 0.5 + 12;
    const tx = clamp(t.x, half, W - half);
    cx.textAlign = 'center'; cx.lineWidth = t.big ? 7 : 5; cx.strokeStyle = ART.INK; cx.strokeText(t.txt, tx, t.y);
    cx.fillStyle = t.col; cx.fillText(t.txt, tx, t.y);
  });
  cx.globalAlpha = 1;
  cx.restore();
  // 选座后倒计时：屏幕中央超大 5→1「准备抢座」，倒计时期间仍可点座换目标，结束才开门
  if (B.phase === 'countdown') {
    const n = Math.max(1, Math.ceil(COUNTDOWN_T - B.phaseT));
    const into = 1 - ((COUNTDOWN_T - B.phaseT) % 1);
    const pop = 1 + Math.max(0, into - 0.6) * 1.2;
    cx.save();
    cx.fillStyle = 'rgba(18,18,28,0.28)'; cx.fillRect(0, 0, W, H);
    cx.translate(W / 2, H / 2 - 24); cx.scale(pop, pop);
    cx.font = 'bold 210px "ZCOOL KuaiLe","Microsoft YaHei",sans-serif';
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.lineWidth = 16; cx.strokeStyle = ART.INK; cx.strokeText(n, 0, 0);
    cx.fillStyle = ['#ff5a4e', '#ff8a5c', '#ffd23e', '#7ce8d4', '#6cbf4a'][5 - n] || '#ffd23e';
    cx.fillText(n, 0, 0);
    cx.restore();
    cx.font = 'bold 30px "ZCOOL KuaiLe","Microsoft YaHei",sans-serif';
    cx.textAlign = 'center'; cx.lineWidth = 6; cx.strokeStyle = ART.INK;
    cx.strokeText('准备抢座！', W / 2, H / 2 + 132);
    cx.fillStyle = '#fff'; cx.fillText('准备抢座！', W / 2, H / 2 + 132);
  }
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
$('#btn-open').onclick = () => { AU.init(); if (B && B.phase === 'scan') { AU.sfx('click'); startCountdown(); } };
$('#tap-btn').addEventListener('pointerdown', e => { e.preventDefault(); AU.init(); doTap(); });
$('#btn-speed').onclick = () => { B.speed = B.speed === 1 ? 2 : 1; $('#btn-speed').textContent = B.speed + '×'; AU.sfx('click'); };
$('#btn-pause').onclick = () => { B.paused = true; $('#overlay-pause').classList.remove('hidden'); AU.sfx('click'); };
$('#btn-resume').onclick = () => { B.paused = false; $('#overlay-pause').classList.add('hidden'); AU.sfx('click'); };
$('#btn-restart-pause').onclick = () => { AU.sfx('click'); VOICE.stop(); startBattle({ mode: B.mode, li: B.li }); };
$('#btn-quit-pause').onclick = () => { AU.sfx('click'); VOICE.stop(); const m = B.mode; B = null; show(m === 'level' ? 'levels' : 'menu'); };
$('#btn-result-map').onclick = () => { AU.sfx('click'); VOICE.stop(); const m = B.mode; B = null; show(m === 'level' ? 'levels' : 'menu'); };
$('#btn-result-retry').onclick = () => { AU.sfx('click'); VOICE.stop(); startBattle({ mode: B.mode, li: B.li }); };
$('#btn-result-next').onclick = () => { AU.sfx('click'); VOICE.stop(); startBattle({ mode: 'level', li: B.li + 1 }); };
$('#btn-rotate-ok').onclick = () => $('#rotate-hint').classList.add('hidden');
document.addEventListener('keydown', e => {
  if (screen !== 'battle' || !B) return;
  if (!$('#modal-help').classList.contains('hidden')) return;
  if (e.key >= '1' && e.key <= '8') { markSeat(+e.key - 1); return; }
  if (e.key === 's' || e.key === 'S') { doScan(); return; }
  if (e.key === ' ') {
    e.preventDefault();
    if (B.contest) doTap();
    else { B.paused = !B.paused; $('#overlay-pause').classList.toggle('hidden', !B.paused); }
  } else if (e.key === 'Escape') { B.paused = false; $('#overlay-pause').classList.add('hidden'); }
  else if (e.key === 'f' || e.key === 'F') { toggleFullscreen(); }
});

/* ---------- 全局 UI ---------- */
$$('.mute-btn').forEach(b => b.onclick = () => {
  AU.init(); SV.mute = !SV.mute; persist(); AU.setMute(SV.mute); muteIcon();
  if (SV.mute) VOICE.stop(); else { VOICE.init(); AU.sfx('click'); }
});
$$('.back-btn').forEach(b => b.onclick = () => { AU.sfx('click'); show(b.dataset.back); });
$('#btn-adventure').onclick = () => { AU.init(); AU.sfx('click'); show('levels'); };
$('#btn-endless').onclick = () => { AU.init(); AU.sfx('click'); startBattle({ mode: 'endless' }); };
$('#btn-howto').onclick = () => { AU.init(); AU.sfx('click'); $('#modal-help').classList.remove('hidden'); };
$('#btn-shop').onclick = () => { AU.init(); AU.sfx('click'); show('shop'); };
$('#btn-ach').onclick = () => { AU.init(); AU.sfx('click'); show('ach'); };
$('#btn-help').onclick = () => { AU.init(); AU.sfx('click'); $('#modal-help').classList.remove('hidden'); };
$('#btn-help-close').onclick = () => { AU.sfx('click'); $('#modal-help').classList.add('hidden'); };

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

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#modal-help').classList.contains('hidden')) $('#modal-help').classList.add('hidden');
});

document.addEventListener('pointerdown', () => { AU.init(); VOICE.init(); }, { once: true });
// 回到前台时唤醒被 Chrome 暂停的语音引擎，避免切后台再回来后播报永久消失
document.addEventListener('visibilitychange', () => { if (!document.hidden) { VOICE.init(); VOICE.tick(1); } });
function onViewport() {
  if (screen === 'battle') fitCanvas();
  if (window.innerWidth > window.innerHeight) $('#rotate-hint').classList.add('hidden');
}
window.addEventListener('resize', onViewport);
window.addEventListener('orientationchange', onViewport);
if (window.visualViewport) window.visualViewport.addEventListener('resize', onViewport);
if (window.ResizeObserver) new ResizeObserver(onViewport).observe($('#stage'));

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
window.__SR = { get B() { return B; }, get SV() { return SV; }, get CUR() { return CUR; }, update, render, startBattle, show, doTap, doScan, markSeat, openDoors, LINES, cloud, cloudInit, cloudPush, cloudPull, cloudRegister, cloudLogin, accountSubmit, persist, refreshAccountHint, finishBoot };

/* ---------- 启动 ---------- */
muteIcon();
fsIcon();
AU.loadAssets();
VOICE.init();
$$('canvas[data-icon]').forEach(c => ART.icon(c, c.dataset.icon));
let prog = 0;
const loadTimer = setInterval(() => {
  prog = Math.min(100, prog + rnd(6, 16));
  $('#load-fill').style.width = prog + '%';
  $('.load-train').style.left = prog + '%';
  $('#load-tip').textContent = prog < 40 ? '正在加载…' : prog < 80 ? '乘客们正在候车…' : '抢座大师还在热身…';
  if (prog >= 100) {
    clearInterval(loadTimer);
    setTimeout(() => { finishBoot(); }, 350);
  }
}, 120);
requestAnimationFrame(loop);