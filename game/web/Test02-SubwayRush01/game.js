/* ============ 地铁抢座大作战 · 玩法引擎与 UI ============ */
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = arr => arr[ri(0, arr.length - 1)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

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
if (SV.ver !== 2) { SV.stars = {}; SV.ver = 2; }
SV.upg = Object.assign(defaultSave().upg, SV.upg);
SV.stats = Object.assign(defaultSave().stats, SV.stats);
SV.audio = Object.assign({ bgm: null, sfx: {}, musicVol: 0.13, sfxVol: 0.5 }, SV.audio);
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
  { name:"1号线·八通线", color:"#c23a30", pool:["commuter"], count:[2,2], mul:1, accPen:0, window:5.5, golden:0, goal:17, foe:"commuter", stations:["古城","八宝山","玉泉路","五棵松","万寿路","公主坟","军事博物馆","木樨地","南礼士路","复兴门","西单","天安门西","天安门东","王府井","东单","建国门","永安里","国贸","大望路","四惠","四惠东","高碑店","传媒大学","双桥","管庄","八里桥","通州北苑","果园","九棵树","梨园","临河里","土桥","花庄","环球度假区"] },
  { name:"2号线", color:"#006098", pool:["commuter"], count:[2,2], mul:1.02, accPen:0.01, window:5.4, golden:0, goal:9, foe:"commuter", stations:["西直门","积水潭","鼓楼大街","安定门","雍和宫","东直门","东四十条","朝阳门","建国门","北京站","崇文门","前门","和平门","宣武门","长椿街","复兴门","阜成门","车公庄"] },
  { name:"3号线", color:"#e4002b", pool:["commuter","worker"], count:[2,2], mul:1.04, accPen:0.01, window:5.4, golden:0, goal:5, foe:"worker", stations:["东四十条","工人体育场","团结湖","朝阳公园","石佛营","朝阳站","姚家园","东坝南","东坝","东坝北"] },
  { name:"4号线·大兴线", color:"#008e9c", pool:["worker","commuter"], count:[2,2], mul:1.05, accPen:0.02, window:5.3, golden:0, goal:18, foe:"worker", priority:true, stations:["安河桥北","北宫门","西苑","圆明园","北京大学东门","中关村","海淀黄庄","人民大学","魏公村","国家图书馆","动物园","西直门","新街口","平安里","西四","灵境胡同","西单","宣武门","菜市口","陶然亭","北京南站","马家堡","角门西","公益西桥","新宫","西红门","高米店北","高米店南","枣园","清源路","黄村西大街","黄村火车站","义和庄","生物医药基地","天宫院"] },
  { name:"5号线", color:"#a6217f", pool:["worker","commuter"], count:[2,2], mul:1.07, accPen:0.03, window:5.2, golden:0, goal:12, foe:"worker", stations:["天通苑北","天通苑","天通苑南","立水桥","立水桥南","北苑路北","大屯路东","惠新西街北口","惠新西街南口","和平西桥","和平里北街","雍和宫","北新桥","张自忠路","东四","灯市口","东单","崇文门","磁器口","天坛东门","蒲黄榆","刘家窑","宋家庄"] },
  { name:"6号线", color:"#d2a700", pool:["student","worker"], count:[2,3], mul:1.09, accPen:0.03, window:5.1, golden:0.09, goal:18, foe:"student", stations:["金安桥","苹果园","杨庄","西黄村","廖公庄","田村","海淀五路居","慈寿寺","花园桥","白石桥南","二里沟","车公庄西","车公庄","平安里","北海北","南锣鼓巷","东四","朝阳门","东大桥","呼家楼","金台路","十里堡","青年路","褡裢坡","黄渠","常营","草房","物资学院路","运河商务区","通运门","北运河西","北运河东","郝家府","东夏园","潞城","潞阳"] },
  { name:"7号线", color:"#f6c58b", pool:["fitness","student"], count:[2,3], mul:1.11, accPen:0.04, window:5.1, golden:0.09, goal:15, foe:"fitness", stations:["湾子","达官营","广安门内","菜市口","虎坊桥","珠市口","桥湾","磁器口","广渠门内","广渠门外","双井","九龙山","大郊亭","百子湾","化工","南楼梓庄","欢乐谷景区","垡头","双合","焦化厂","黄厂","郎辛庄","黑庄户","万盛西","万盛东","群芳","高楼金","花庄","环球度假区"] },
  { name:"8号线", color:"#009b6b", pool:["fitness","student"], count:[3,3], mul:1.13, accPen:0.04, window:5, golden:0.1, goal:18, foe:"fitness", stations:["朱辛庄","育知路","平西府","回龙观东大街","霍营","育新","西小口","永泰庄","林萃桥","森林公园南门","奥林匹克公园","奥体中心","北土城","安华桥","安德里北街","鼓楼大街","什刹海","南锣鼓巷","中国美术馆","金鱼胡同","王府井","前门","珠市口","天桥","永定门外","木樨园","海户屯","大红门","大红门南","和义","东高地","火箭万源","五福堂","德茂","瀛海"] },
  { name:"9号线", color:"#8fc41f", pool:["granny","veteran","commuter"], count:[3,3], mul:1.14, accPen:0.05, window:4.9, golden:0.11, goal:6, foe:"granny", stations:["国家图书馆","白石桥南","白堆子","军事博物馆","六里桥东","六里桥","七里庄","丰台东大街","丰台南路","科怡路","丰台科技园","郭公庄"] },
  { name:"10号线", color:"#009bc0", pool:["granny","worker","student"], count:[3,3], mul:1.16, accPen:0.06, window:4.9, golden:0.11, goal:22, foe:"granny", stations:["巴沟","苏州街","海淀黄庄","知春里","知春路","西土城","牡丹园","健德门","北土城","安贞门","惠新西街南口","芍药居","太阳宫","三元桥","亮马桥","农业展览馆","团结湖","呼家楼","金台夕照","国贸","双井","劲松","潘家园","十里河","分钟寺","成寿寺","宋家庄","石榴庄","大红门","角门东","角门西","草桥","纪家庙","首经贸","泥洼","西局","六里桥","莲花桥","公主坟","西钓鱼台","慈寿寺","车道沟","长春桥","火器营"] },
  { name:"11号线", color:"#e4002b", pool:["granny","worker","student"], count:[3,4], mul:1.18, accPen:0.06, window:4.8, golden:0.12, goal:3, foe:"granny", stations:["模式口","金安桥","北辛安","新首钢"] },
  { name:"12号线", color:"#b58500", pool:["veteran","student","commuter"], count:[3,4], mul:1.2, accPen:0.07, window:4.7, golden:0.13, goal:10, foe:"veteran", stations:["四季青桥","蓝靛厂","长春桥","苏州桥","人民大学","大钟寺","蓟门桥","北太平庄","马甸桥","安华桥","安贞桥","和平西桥","光熙门","西坝河","三元桥","将台西","高家园","驼房营","东坝西","东坝北"] },
  { name:"13号线", color:"#f9e200", pool:["worker","veteran"], count:[3,4], mul:1.21, accPen:0.08, window:4.6, golden:0.14, goal:8, foe:"veteran", stations:["西直门","大钟寺","知春路","五道口","上地","西二旗","龙泽","回龙观","霍营","立水桥","北苑","望京西","芍药居","光熙门","柳芳","东直门"] },
  { name:"14号线", color:"#d4a7c6", pool:["worker","veteran"], count:[3,4], mul:1.23, accPen:0.08, window:4.6, golden:0.14, goal:17, foe:"veteran", priority:true, stations:["张郭庄","园博园","大瓦窑","郭庄子","大井","七里庄","西局","东管头","丽泽商务区","菜户营","西铁营","景风门","北京南站","永定门外","景泰","蒲黄榆","方庄","十里河","北工大西门","平乐园","九龙山","大望路","红庙","金台路","朝阳公园","枣营","东风北桥","将台","望京南","阜通","望京","东湖渠","来广营","善各庄"] },
  { name:"15号线", color:"#5d2d8e", pool:["commuter","worker","student","granny"], count:[4,4], mul:1.25, accPen:0.09, window:4.5, golden:0.15, goal:10, foe:"worker", stations:["清华东路西口","六道口","北沙滩","奥林匹克公园","安立路","大屯路东","关庄","望京西","望京","望京东","崔各庄","马泉营","孙河","国展","花梨坎","后沙峪","南法信","石门","顺义","俸伯"] },
  { name:"16号线", color:"#6bb320", pool:["student","worker"], count:[4,5], mul:1.27, accPen:0.1, window:4.4, golden:0.16, goal:15, foe:"student", stations:["北安河","温阳路","稻香湖路","屯佃","永丰","永丰南","西北旺","马连洼","农大南路","西苑","万泉河桥","苏州街","苏州桥","万寿寺","国家图书馆","二里沟","甘家口","玉渊潭东门","木樨地","达官营","红莲南路","丽泽商务区","东管头南","丰台南路","富丰桥","看丹","榆树庄","洪泰庄","宛平城"] },
  { name:"17号线", color:"#00a9a5", pool:["student","worker"], count:[4,5], mul:1.29, accPen:0.1, window:4.4, golden:0.16, goal:10, foe:"student", stations:["未来科学城北","未来科学城","天通苑东","清河营","红军营","望京西","太阳宫","西坝河","左家庄","工人体育场","东大桥","永安里","潘家园西","十里河","周家庄","十八里店","北神树","次渠北","次渠","嘉会湖"] },
  { name:"18号线", color:"#6a5aa8", pool:["veteran","worker"], count:[4,5], mul:1.3, accPen:0.11, window:4.3, golden:0.17, goal:6, foe:"veteran", stations:["马连洼","上地软件园","东北旺","龙泽西","回龙观西大街","文华路","回龙观东大街","霍营东","天通苑","太平庄","天通苑东"] },
  { name:"19号线", color:"#d4a017", pool:["fitness","strongman"], count:[4,5], mul:1.32, accPen:0.12, window:4.2, golden:0.18, goal:5, foe:"strongman", stations:["牡丹园","北太平庄","积水潭","平安里","太平桥","牛街","景风门","草桥","新发地","新宫"] },
  { name:"22号线", color:"#e8603c", pool:["fitness","strongman"], count:[4,5], mul:1.34, accPen:0.12, window:4.1, golden:0.19, goal:10, foe:"strongman", stations:["红庙","慈云寺","甘露园","定福庄","管庄","永顺","运河商务区","芙蓉西路","北运河东","潞源","潞源东","燕郊","神威大街","潮白大街","高楼","齐心庄","马坊物流港","马昌营","国农港","平谷"] },
  { name:"亦庄线", color:"#e4002b", pool:["granny","veteran","fitness"], count:[4,5], mul:1.36, accPen:0.13, window:4.1, golden:0.19, goal:7, foe:"granny", stations:["宋家庄","肖村","小红门","旧宫","亦庄桥","亦庄文化园","万源街","荣京东街","荣昌东街","同济南路","经海路","次渠南","次渠"] },
  { name:"房山线", color:"#e8603c", pool:["worker","student","veteran"], count:[5,5], mul:1.38, accPen:0.14, window:4, golden:0.2, goal:8, foe:"worker", stations:["东管头南","首经贸","花乡东桥","白盆窑","郭公庄","大葆台","稻田","长阳","篱笆房","广阳城","良乡大学城北","良乡大学城","良乡大学城西","良乡南关","苏庄","阎村东"] },
  { name:"燕房线", color:"#e8603c", night:true, pool:["worker","student","veteran"], count:[5,5], mul:1.39, accPen:0.14, window:3.9, golden:0.21, goal:5, foe:"worker", stations:["阎村东","紫草坞","阎村","星城","大石河东","马各庄","饶乐府","房山城关","燕山"] },
  { name:"S1线", color:"#b58500", pool:["commuter","worker","fitness"], count:[5,5], mul:1.41, accPen:0.15, window:3.9, golden:0.21, goal:4, foe:"fitness", stations:["苹果园","金安桥","四道桥","桥户营","上岸","栗园庄","小园","石厂"] },
  { name:"昌平线", color:"#de82b1", pool:["veteran","strongman","worker"], count:[5,5], mul:1.43, accPen:0.15, window:3.8, golden:0.22, goal:10, foe:"strongman", stations:["昌平西山口","十三陵景区","昌平","昌平东关","北邵洼","南邵","沙河高教园","沙河","巩华城","朱辛庄","生命科学园","西二旗","朱房北","清河小营桥","学知园","六道口","学院桥","西土城","蓟门桥"] },
  { name:"西郊线", color:"#e4002b", pool:["veteran","strongman","worker"], count:[5,5], mul:1.45, accPen:0.16, window:3.7, golden:0.23, goal:3, foe:"strongman", stations:["巴沟","颐和园西门","茶棚","万安","国家植物园","香山"] },
  { name:"首都机场线", color:"#a2a5b5", pool:["strongman","veteran","fitness","worker"], count:[5,5], mul:1.46, accPen:0.17, window:3.6, golden:0.24, goal:3, foe:"strongman", stations:["北新桥","东直门","三元桥","3号航站楼","2号航站楼"] },
  { name:"大兴机场线", color:"#0050b5", night:true, pool:["master","strongman","veteran"], count:[5,5], mul:1.48, accPen:0.17, window:3.6, golden:0.24, goal:3, foe:"master", stations:["草桥","大兴新城","大兴机场"] },
  { name:"亦庄T1线", color:"#009bc0", pool:["master","strongman","veteran"], count:[5,5], mul:1.5, accPen:0.18, window:3.5, golden:0.25, goal:7, foe:"master", boss:true, stations:["屈庄（奔驰南）","融兴街","瑞合庄","太和桥北","四海庄","九号村（奔驰北）","泰河路","鹿圈东","亦庄同仁","荣昌东街","亦创会展中心","经海一路（京东方）","定海园西","定海园"] },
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
    musicGain = ctx.createGain(); musicGain.gain.value = A().musicVol; musicGain.connect(master);
    sfxGain = ctx.createGain(); sfxGain.gain.value = A().sfxVol; sfxGain.connect(master);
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
    const cid = A().sfx[name];
    if (cid && tracks.has(cid)) { playBuf(tracks.get(cid).buf, sfxGain, false, 1); return; }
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
  // ---- 导入音频：任意浏览器可解码的文件 → 背景音乐 / 音效槽 ----
  const tracks = new Map();
  let bgmSrc = null, prevSrc = null, prevId = null, changeCb = null, offCtx = null;
  function A() { return (SV.audio = SV.audio || { bgm: null, sfx: {}, musicVol: 0.13, sfxVol: 0.5 }); }
  function refreshAudioUI() { if (changeCb) changeCb(); }
  function db() {
    return new Promise((res, rej) => {
      if (!window.indexedDB) return rej(new Error('indexedDB unavailable'));
      const rq = indexedDB.open('sr-audio', 1);
      rq.onupgradeneeded = () => { rq.result.createObjectStore('tracks', { keyPath: 'id' }); };
      rq.onsuccess = () => res(rq.result);
      rq.onerror = () => rej(rq.error);
    });
  }
  function dbTx(mode, fn) {
    return db().then(d => new Promise((res, rej) => {
      const tx = d.transaction('tracks', mode);
      const out = fn(tx.objectStore('tracks'));
      tx.oncomplete = () => { d.close(); res(out && out.result !== undefined ? out.result : out); };
      tx.onerror = () => { d.close(); rej(tx.error); };
    }));
  }
  const dbPut = rec => dbTx('readwrite', st => st.put(rec));
  const dbDel = id => dbTx('readwrite', st => st.delete(id));
  const dbAll = () => dbTx('readonly', st => st.getAll());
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
  function playBuf(buf, dest, loop, vol, onended) {
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = !!loop;
    const g = ctx.createGain(); g.gain.value = vol == null ? 1 : vol;
    src.connect(g); g.connect(dest);
    if (onended) src.onended = onended;
    src.start();
    return src;
  }
  async function importFiles(files) {
    init();
    if (!ctx) { toast('当前浏览器不支持 Web Audio，无法导入'); return { ok: 0, fail: 0 }; }
    if (ctx.state === 'suspended') ctx.resume();
    let ok = 0, fail = 0;
    for (const file of Array.from(files)) {
      try {
        const ab = await file.arrayBuffer();
        const buf = await decode(ab.slice(0));
        const id = 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
        const rec = { id, name: file.name, type: file.type || 'audio', size: file.size, dur: buf.duration, data: ab };
        tracks.set(id, Object.assign({}, rec, { buf }));
        await dbPut(rec).catch(() => {});
        ok++;
      } catch (e) { fail++; }
    }
    if (ok) toast('导入成功 ' + ok + ' 个音频' + (fail ? '，' + fail + ' 个无法解码' : ''));
    else if (fail) toast('这些文件无法解码，试试 mp3 / wav / ogg / m4a');
    refreshAudioUI();
    return { ok, fail };
  }
  function startBgm() {
    if (!ctx) return;
    if (bgmSrc) { try { bgmSrc.stop(); } catch (e) {} bgmSrc = null; }
    const t = A().bgm && tracks.get(A().bgm);
    if (t) bgmSrc = playBuf(t.buf, musicGain, true, 1);
    else nextT = ctx.currentTime + 0.1;
  }
  function setBgm(id) { A().bgm = id || null; persist(); startBgm(); refreshAudioUI(); }
  function setSfx(slot, id) { const a = A(); if (id) a.sfx[slot] = id; else delete a.sfx[slot]; persist(); refreshAudioUI(); }
  function preview(id) {
    init(); if (!ctx) return null;
    if (ctx.state === 'suspended') ctx.resume();
    if (prevSrc) {
      const was = prevId;
      try { prevSrc.stop(); } catch (e) {}
      prevSrc = null; prevId = null;
      if (was === id) { refreshAudioUI(); return null; }
    }
    const t = tracks.get(id); if (!t) return null;
    prevId = id;
    prevSrc = playBuf(t.buf, sfxGain, false, 1, () => { if (prevId === id) { prevId = null; prevSrc = null; refreshAudioUI(); } });
    refreshAudioUI();
    return id;
  }
  function stopPreview() { if (prevSrc) { try { prevSrc.stop(); } catch (e) {} } prevSrc = null; prevId = null; refreshAudioUI(); }
  function removeTrack(id) {
    const a = A();
    if (a.bgm === id) a.bgm = null;
    for (const k in a.sfx) if (a.sfx[k] === id) delete a.sfx[k];
    tracks.delete(id);
    if (prevId === id) { try { prevSrc.stop(); } catch (e) {} prevSrc = null; prevId = null; }
    persist(); dbDel(id).catch(() => {}); startBgm(); refreshAudioUI();
  }
  function resetAudio() { const a = A(); a.bgm = null; a.sfx = {}; persist(); stopPreview(); startBgm(); refreshAudioUI(); }
  function setMusicVol(v) { A().musicVol = v; if (musicGain) musicGain.gain.value = v; persist(); }
  function setSfxVol(v) { A().sfxVol = v; if (sfxGain) sfxGain.gain.value = v; persist(); }
  async function loadTracks() {
    try {
      const recs = await dbAll();
      for (const r of recs || []) { try { const buf = await decode(r.data.slice(0)); tracks.set(r.id, Object.assign({}, r, { buf })); } catch (e) {} }
    } catch (e) { /* 无 IndexedDB 时仅本次会话可用 */ }
    if (musicGain) musicGain.gain.value = A().musicVol;
    if (sfxGain) sfxGain.gain.value = A().sfxVol;
    startBgm();
    refreshAudioUI();
  }
  function setMute(m) { if (master) master.gain.value = m ? 0 : 1; }
  return {
    init, sfx, setMute, importFiles, preview, stopPreview, setBgm, setSfx, removeTrack,
    resetAudio, setMusicVol, setSfxVol, loadTracks, startBgm,
    onChange(cb) { changeCb = cb; }, tracks, prefs: A,
    get previewId() { return prevId; },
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
  $('#adventure-sub').textContent = next === -1 ? '全部通关 · 自由重温' : LINES[next].name;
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
const SEAT_Y = 566;
const SIT_Y = 562;
const AISLE_Y = 614;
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
function startStation(first) {
  const line = B.line;
  // 玩家让出上一站座位
  if (B.player.seatIdx != null) {
    B.seats[B.player.seatIdx].occ = null;
    B.player.seatIdx = null;
  }
  B.player.state = 'stand'; B.player.x = 176; B.player.dir = 1;
  B.target = null; B.pred = null; B.contest = null; B.duels = []; B.wonThisStation = false;
  B.npcs = []; B.exits = []; B.rushGrace = 0;
  B.seats.forEach(s => { s.aura = null; s.revealed = false; s.glow = 0; });
  // 决定下车乘客（至少 1 人）
  const occSeats = B.seats.filter(s => s.occ);
  occSeats.forEach(s => { s.occ.alight = Math.random() < 0.42; s.occ.fidget = false; });
  if (occSeats.length && !occSeats.some(s => s.occ.alight)) pick(occSeats).occ.alight = true;
  // 车厢内站立乘客（拥挤的北京地铁）：十几个站着的人，开门后冲向空座
  const effLine = B.mode === 'endless' ? LINES[Math.min(LINES.length - 1, Math.floor(B.station / 2))] : line;
  const standCount = ri(12, 16);
  for (let i = 0; i < standCount; i++) {
    const type = pick(effLine.pool);
    B.npcs.push({
      type, str: NPCS[type].str, run: NPCS[type].run * (0.9 + effLine.mul * 0.1),
      x: 235 + (i + 0.5) / standCount * 820 + rnd(-14, 14), y: AISLE_Y + rnd(-4, 12),
      state: 'stand', target: null, seatIdx: null,
      dir: Math.random() < 0.5 ? -1 : 1, seed: rnd(0, 6), arrived: false, look: ART.makeLook(type),
    });
  }
  B.platformCrowd = ri(3, 7);
  B.phase = 'arrive'; B.phaseT = 0;
  const stName = B.mode === 'level' ? line.stations[B.station] : effLine.stations[B.station % effLine.stations.length];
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
      B.exits.push({ type: s.occ.type, x: s.x, y: SIT_Y, dir: doorX > s.x ? 1 : -1, doorX, t: 0, seed: s.occ.seed, look: s.occ.look });
      s.occ = null; s.glow = 1;
    }
  });
  // NPC 选座：多人冲向同几个空座（真实抢座），没有空座的继续站着
  const empties = B.seats.map((s, i) => ({ s, i })).filter(o => !o.s.occ);
  B.npcs.forEach(n => {
    if (!empties.length) { n.state = 'stand'; n.target = null; return; }
    let best = null, bestScore = -1e9;
    empties.forEach(({ s, i }) => {
      let v = SEAT_VALUE[s.type] * 2 - Math.abs(n.x - s.x) * 0.05 + rnd(0, 16);
      if (n.type === 'granny' && s.type === 'priority') v += 70;
      if (n.type === 'master' && s.type === 'golden') v += 90;
      if (n.type === 'veteran' && s.type === 'golden') v += 40;
      if (v > bestScore) { bestScore = v; best = i; }
    });
    n.target = best; n.state = 'run'; n.arrived = false; n.dir = B.seats[best].x > n.x ? 1 : -1;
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
    npc.x = s.x + 70; npc.dir = -1; retarget(npc);
    B.player.state = 'sit'; B.player.seatIdx = ct.seatIdx;
    s.occ = { type: 'player', seed: B.player.seed, expr: B.player.expr };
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
    s.occ = { type: npc.type, seed: npc.seed, look: npc.look };
    B.contestLost++;
    addText(s.x, SEAT_Y - 140, '被挤开了…', '#ff5a4e');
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
  const free = B.seats.map((s, i) => ({ s, i })).filter(o => !o.s.occ && B.target !== o.i
    && !B.duels.some(d => d.seatIdx === o.i)
    && !B.npcs.some(m => m !== n && m.target === o.i && (m.state === 'run' || m.state === 'push')));
  if (free.length) { const f = pick(free); n.target = f.i; n.state = 'run'; n.arrived = false; n.dir = f.s.x > n.x ? 1 : -1; }
  else { n.state = 'stand'; n.target = null; n.dir = Math.random() < 0.5 ? -1 : 1; claimStandSpot(n); }
}
// 站立的乘客分散到过道两侧，避免叠在一起挡住 seated 乘客
function claimStandSpot(n) {
  const taken = B.npcs.filter(m => m !== n && m.state === 'stand').map(m => m.x);
  const lo = 248, hi = 1032, slots = 16;
  let best = null, bd = 1e9;
  for (let k = 0; k < slots; k++) {
    const x = lo + (k + 0.5) / slots * (hi - lo);
    if (taken.some(tx => Math.abs(tx - x) < 42)) continue;
    const d = Math.abs(x - n.x);
    if (d < bd) { bd = d; best = x; }
  }
  if (best != null) n.x = best;
  n.y = AISLE_Y + rnd(-3, 9);
}
function startDuel(idx, arr) {
  const s = B.seats[idx];
  arr.forEach((n, k) => { n.state = 'push'; n.arrived = true; n.x = s.x + (k - (arr.length - 1) / 2) * 36; n.dir = n.x <= s.x ? 1 : -1; n.y = AISLE_Y; });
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
      if (B.phaseT >= (B.mode === 'endless' ? LINES[Math.min(LINES.length - 1, Math.floor(B.station / 2))].window : line.window)) openDoors();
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
    if (duel) { duel.npcs.push(n); n.state = 'push'; n.x = tx + (duel.npcs.length - 2) * 32; n.dir = -1; return; }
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
function render() {
  cx.setTransform(RS, 0, 0, RS, 0, 0);
  cx.clearRect(0, 0, W, H);
  cx.save();
  if (B.shake > 0) cx.translate(rnd(-B.shake, B.shake) * 0.5, rnd(-B.shake, B.shake) * 0.5);
  const stopped = ['scan', 'doors', 'rush', 'contest', 'settle'].includes(B.phase);
  ART.carriage(cx, W, H, B.t, {
    door: B.door, scroll: B.scroll, stopped, night: B.line.night,
    lineCol: B.line.color, sway: B.trainSpd / 380,
    led: '下一站：' + (B.stationName || ''), stationName: B.stationName,
    stationIdx: B.station % 8, platformCrowd: stopped ? (B.platformCrowd || 0) : 0,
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
    if (s.occ.type === 'player') ART.person(cx, 'player', B.t + s.occ.seed, { pose: 'sit', seed: s.occ.seed, expr: s.occ.expr });
    else ART.person(cx, s.occ.type, B.t + s.occ.seed, { pose: 'sit', seed: s.occ.seed, fidget: s.occ.fidget && B.phase === 'scan', lookDoor: s.x < 640 ? -1 : 1, look: s.occ.look });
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
    cx.save(); cx.translate(n.x, ny);
    const pose = n.state === 'run' ? 'run' : n.state === 'push' ? 'push' : n.state === 'sad' ? 'sad' : 'stand';
    ART.person(cx, n.type, B.t + n.seed, { pose, dir: n.dir, flip: n.dir < 0 && pose === 'run', seed: n.seed, look: n.look, strap: n.state === 'stand' });
    cx.restore();
    if (n.state === 'push' || n.state === 'run') {
      cx.font = 'bold 15px "ZCOOL KuaiLe","Microsoft YaHei",sans-serif';
      cx.textAlign = 'center'; cx.lineWidth = 4; cx.strokeStyle = ART.INK;
      cx.strokeText(NPCS[n.type].name, n.x, ny - 168);
      cx.fillStyle = '#fff'; cx.fillText(NPCS[n.type].name, n.x, ny - 168);
    }
  });
  // 玩家
  const pl = B.player;
  if (pl.state !== 'sit') {
    cx.save(); cx.translate(pl.x, AISLE_Y);
    ART.person(cx, 'player', B.t + pl.seed, { pose: pl.state === 'stand' ? 'stand' : pl.state, dir: pl.dir, flip: pl.dir < 0 && pl.state === 'run', seed: pl.seed, expr: pl.expr });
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
  if (!$('#modal-audio').classList.contains('hidden') || !$('#modal-help').classList.contains('hidden')) return;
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

/* ---------- 声音工坊 UI ---------- */
const SFX_SLOTS = [['click', '点击'], ['tap', '抢座点击'], ['perfect', '完美'], ['scan', '扫描'], ['door', '开门'], ['brake', '进站刹车'], ['depart', '发车'], ['sit', '落座'], ['winseat', '抢座成功'], ['lose', '对抗失败'], ['coin', '金币'], ['predict', '预测成功'], ['bad', '预测失误'], ['contest', '对抗开始'], ['star', '星星'], ['error', '错误'], ['unlock', '解锁'], ['win', '通关'], ['loselevel', '失败']];
const PLAY_SVG = '<svg viewBox="0 0 24 24"><path d="M8 5 l11 7 -11 7 z" fill="#33323e"/></svg>';
const STOP_SVG = '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="#e0603a"/></svg>';
const TRASH_SVG = '<svg viewBox="0 0 24 24"><path d="M5 7 h14 M9 7 V5 h6 v2 M7 7 l1 13 h8 l1 -13 M10 11 v6 M14 11 v6" fill="none" stroke="#c0392b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const fmtDur = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const fmtSize = b => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
function buildAudioPanel() {
  const list = $('#audio-list'); if (!list) return;
  const a = AU.prefs();
  const bt = a.bgm && AU.tracks.get(a.bgm);
  $('#bgm-name').textContent = bt ? bt.name : '内置合成音乐';
  $('#btn-bgm-synth').disabled = !a.bgm;
  $('#vol-music').value = a.musicVol;
  $('#vol-sfx').value = a.sfxVol;
  const mb = $('#btn-audio-mute');
  mb.textContent = SV.mute ? '取消静音' : '静音';
  mb.classList.toggle('on', SV.mute);
  const cus = $('#au-custom'); cus.innerHTML = '';
  for (const [slot, id] of Object.entries(a.sfx)) {
    const t = AU.tracks.get(id); if (!t) continue;
    const lab = (SFX_SLOTS.find(s => s[0] === slot) || [slot, slot])[1];
    const chip = document.createElement('span'); chip.className = 'au-chip';
    chip.innerHTML = '<span>' + lab + '：' + esc(t.name) + '</span>';
    const x = document.createElement('button'); x.textContent = '×'; x.title = '恢复该音效为内置';
    x.onclick = () => { AU.sfx('click'); AU.setSfx(slot, null); };
    chip.appendChild(x); cus.appendChild(chip);
  }
  list.innerHTML = '';
  if (!AU.tracks.size) { list.innerHTML = '<div class="au-empty">还没有导入音频。点上方虚线框选择文件，或直接把文件拖进来。</div>'; return; }
  for (const t of AU.tracks.values()) {
    const row = document.createElement('div'); row.className = 'au-row' + (a.bgm === t.id ? ' is-bgm' : '');
    const prev = document.createElement('button'); prev.className = 'au-prev round-btn small'; prev.title = '试听';
    prev.innerHTML = AU.previewId === t.id ? STOP_SVG : PLAY_SVG;
    prev.onclick = () => { AU.preview(t.id); };
    const body = document.createElement('div'); body.className = 'au-body';
    body.innerHTML = '<h3>' + esc(t.name) + '</h3><p>' + fmtDur(t.dur) + ' · ' + fmtSize(t.size) + ' · ' + esc((t.type || 'audio').replace('audio/', '')) + '</p>';
    const acts = document.createElement('div'); acts.className = 'au-acts';
    const bgmB = document.createElement('button'); bgmB.className = 'au-mini'; bgmB.textContent = a.bgm === t.id ? '已作BGM' : '设为BGM';
    bgmB.disabled = a.bgm === t.id;
    bgmB.onclick = () => { AU.sfx('click'); AU.setBgm(t.id); };
    const sel = document.createElement('select'); sel.className = 'au-slot'; sel.title = '把此音频设为某个音效';
    sel.innerHTML = '<option value="">设为音效…</option>' + SFX_SLOTS.map(([k, l]) => '<option value="' + k + '">' + l + '</option>').join('');
    const cur = Object.keys(a.sfx).find(k => a.sfx[k] === t.id);
    sel.value = cur || '';
    sel.onchange = () => { if (cur) AU.setSfx(cur, null); if (sel.value) { AU.setSfx(sel.value, t.id); AU.sfx(sel.value); } else buildAudioPanel(); };
    const del = document.createElement('button'); del.className = 'au-del round-btn small'; del.title = '删除'; del.innerHTML = TRASH_SVG;
    del.onclick = () => { AU.sfx('click'); AU.removeTrack(t.id); };
    acts.append(bgmB, sel, del);
    row.append(prev, body, acts);
    list.appendChild(row);
  }
}
function openAudio() { AU.init(); buildAudioPanel(); $('#modal-audio').classList.remove('hidden'); }
function closeAudio() { AU.stopPreview(); $('#modal-audio').classList.add('hidden'); }
$('#btn-audio').onclick = () => { AU.sfx('click'); openAudio(); };
$('#btn-audio-pause').onclick = () => { AU.sfx('click'); openAudio(); };
$('#btn-audio-close').onclick = () => { AU.sfx('click'); closeAudio(); };
$('#btn-bgm-synth').onclick = () => { AU.sfx('click'); AU.setBgm(null); };
$('#btn-audio-reset').onclick = () => { AU.sfx('click'); AU.resetAudio(); };
$('#btn-audio-mute').onclick = () => { AU.init(); SV.mute = !SV.mute; persist(); AU.setMute(SV.mute); muteIcon(); buildAudioPanel(); if (!SV.mute) AU.sfx('click'); };
$('#vol-music').oninput = e => AU.setMusicVol(parseFloat(e.target.value));
$('#vol-sfx').oninput = e => AU.setSfxVol(parseFloat(e.target.value));
$('#audio-drop').onclick = () => $('#audio-file').click();
$('#audio-file').onchange = e => { AU.importFiles(e.target.files); e.target.value = ''; };
['dragenter', 'dragover'].forEach(ev => $('#audio-drop').addEventListener(ev, e => { e.preventDefault(); $('#audio-drop').classList.add('over'); }));
['dragleave', 'drop'].forEach(ev => $('#audio-drop').addEventListener(ev, e => { e.preventDefault(); $('#audio-drop').classList.remove('over'); }));
$('#audio-drop').addEventListener('drop', e => { if (e.dataTransfer && e.dataTransfer.files.length) AU.importFiles(e.dataTransfer.files); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!$('#modal-audio').classList.contains('hidden')) { closeAudio(); return; }
  if (!$('#modal-help').classList.contains('hidden')) $('#modal-help').classList.add('hidden');
});

document.addEventListener('pointerdown', () => AU.init(), { once: true });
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
fsIcon();
AU.onChange(buildAudioPanel);
AU.loadTracks();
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