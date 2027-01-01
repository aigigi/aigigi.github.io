/* ============ 地铁抢座大作战 · 程序化可爱卡通美术 ============ */
'use strict';
const ART = (() => {
  const INK = '#33323e';
  const P = {
    skin: '#ffd9b8', skin2: '#f5c9a0', blush: '#ff9eb5',
    player:  { shirt: '#ff8a5c', dark: '#e0603a', pants: '#4a6fa5', hair: '#5a4a3a', cap: '#4dd9c0', bag: '#6cbf4a' },
    commuter:{ shirt: '#5aa7e8', dark: '#3d7fc0', pants: '#3a3a46', hair: '#3a3a46' },
    worker:  { shirt: '#4a6fa5', dark: '#3a5a8c', pants: '#2e2e40', hair: '#2e2e40', tie: '#ff5a4e', case: '#a9744f' },
    student: { shirt: '#ffd94a', dark: '#e8b020', pants: '#5aa7e8', hair: '#5a4a3a', cap: '#ff5a4e', bag: '#6cbf4a' },
    fitness: { shirt: '#6cbf4a', dark: '#4a9a30', pants: '#3a3a46', hair: '#8a5a2b', band: '#ff5a4e' },
    veteran: { shirt: '#a9744f', dark: '#8a5a3b', pants: '#5a5a68', hair: '#8a8a96', cap: '#8a5a3b', paper: '#fdf6ee' },
    strong:  { shirt: '#8a6fc9', dark: '#6a4fa9', pants: '#3e3350', hair: '#3a3a46' },
    master:  { shirt: '#ffd23e', dark: '#e8a020', pants: '#3a3a46', hair: '#2e2e40', crown: '#ffd23e', chain: '#fff3c9' },
    granny:  { shirt: '#ff9eb5', dark: '#e07a95', pants: '#8a6fc9', hair: '#cfcfe0', bag: '#6cbf4a' },
    seatN: { body: '#4dd9c0', dark: '#2bb39c', light: '#7ce8d4' },
    seatP: { body: '#ff9eb5', dark: '#e07a95', light: '#ffc4d2' },
    seatW: { body: '#5aa7e8', dark: '#3d7fc0', light: '#8fc4f0' },
    seatG: { body: '#ffd23e', dark: '#e8a020', light: '#ffe27a' },
    metal: '#b8c4cc', metalD: '#8fa0ac',
    wall: '#f5ead8', wallD: '#e0d4be', floor: '#9aa8b4', floorD: '#8494a2',
    tunnel: '#23223a', tunnel2: '#3a3a5c',
  };
  const SEAT_COL = { normal: P.seatN, priority: P.seatP, window: P.seatW, golden: P.seatG };
  const TYPE_COL = { player: P.player, commuter: P.commuter, worker: P.worker, student: P.student, fitness: P.fitness, veteran: P.veteran, strongman: P.strong, master: P.master, granny: P.granny };

  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function ell(c, x, y, rx, ry, fill, lw) {
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (lw !== 0) { c.lineWidth = lw || 4; c.strokeStyle = INK; c.stroke(); }
  }
  function circ(c, x, y, r, fill, lw) { ell(c, x, y, r, r, fill, lw); }
  function line(c, pts, lw, col) {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.lineWidth = lw || 4; c.strokeStyle = col || INK; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  }
  // 13 种随机表情：暴躁/郁闷/开心/难过/惊恐/发呆/傻子/生气/搞怪/兴奋/色眯眯/斜眼看/偷笑
  const EXPR = [
    { eye: 'half', mouth: 'angry', brow: 'angry', extra: 'anger' },                  // 0 暴躁
    { eye: 'blank', mouth: 'wavy', brow: 'sad', extra: 'gloom', pdy: 1 },            // 1 郁闷
    { eye: 'happy', mouth: 'open', brow: null, extra: null, blush: 1 },              // 2 开心
    { eye: 'open', mouth: 'sad', brow: 'sad', extra: 'tear', pdy: 1 },               // 3 难过
    { eye: 'wide', mouth: 'o', brow: 'raised', extra: 'sweat' },                     // 4 惊恐
    { eye: 'blank', mouth: 'flat', brow: null, extra: 'dots' },                      // 5 发呆
    { eye: 'cross', mouth: 'tongue', brow: 'raised', extra: null },                  // 6 傻子
    { eye: 'half', mouth: 'grit', brow: 'angry', extra: 'anger' },                   // 7 生气
    { eye: 'wink', mouth: 'tongue', brow: 'raised', extra: null },                   // 8 搞怪
    { eye: 'wide', mouth: 'grin', brow: 'raised', extra: 'sparkle', blush: 1 },      // 9 兴奋
    { eye: 'heart', mouth: 'smirk', brow: 'raised', extra: 'heart', blush: 1, look: 2 }, // 10 色眯眯
    { eye: 'half', mouth: 'flat', brow: 'flat', extra: null, look: 4 },              // 11 斜眼看
    { eye: 'sly', mouth: 'smirk', brow: 'raised', extra: null, blush: 1 },           // 12 偷笑
  ];
  function openEye(c, cx, cy, er, look, pdy, s) {
    ell(c, cx, cy, er, er * 1.15, '#fff', 3 * s);
    const pr = er * 0.45, py = cy + er * 0.15 + pdy * er * 0.3;
    circ(c, cx + look * s, py, pr, INK, 0);
    circ(c, cx + look * s - pr * 0.3, py - pr * 0.35, pr * 0.32, '#fff', 0);
  }
  function face(c, x, y, s, o = {}) {
    const ex = o.ex || 11 * s, ey = o.ey || 0;
    let er = (o.er || 7) * s;
    const E = (o.expr != null && EXPR[o.expr]) ? EXPR[o.expr] : null;
    const eye = o.shades ? 'shades' : (o.closed ? 'happy' : (E ? E.eye : 'open'));
    const mouth = o.mouth || (E ? E.mouth : 'smile');
    const brow = o.brow ? 'angry' : (E ? E.brow : null);
    const extra = E ? E.extra : null;
    const look = (o.look != null ? o.look : (E && E.look != null ? E.look : 0));
    const pdy = (E && E.pdy) ? E.pdy : 0;
    if (E && E.erMul) er *= E.erMul;
    const blushBig = E && E.blush === 1;
    c.lineCap = 'round'; c.lineJoin = 'round';
    // ---- 眼睛 ----
    if (eye === 'shades') {
      rr(c, x - ex - 7 * s, y - 6 * s, ex * 2 + 14 * s, 11 * s, 4 * s);
      c.fillStyle = '#2e2e40'; c.fill(); c.lineWidth = 2.5 * s; c.strokeStyle = INK; c.stroke();
      c.globalAlpha *= 0.5; line(c, [[x - ex - 2 * s, y - 3 * s], [x - ex + 4 * s, y - 3 * s]], 2 * s, '#fff'); c.globalAlpha /= 0.5;
    } else if (eye === 'happy' || eye === 'sly') {
      for (const side of [-1, 1]) {
        c.beginPath();
        if (eye === 'happy') c.arc(x + side * ex, y + 3 * s, er * 0.85, Math.PI * 1.15, Math.PI * 1.85);
        else c.arc(x + side * ex, y + 1 * s, er * 0.8, Math.PI * 1.05, Math.PI * 1.95);
        c.lineWidth = 3 * s; c.strokeStyle = INK; c.stroke();
      }
    } else if (eye === 'wink') {
      c.beginPath(); c.arc(x - ex, y + 3 * s, er * 0.85, Math.PI * 1.15, Math.PI * 1.85); c.lineWidth = 3 * s; c.strokeStyle = INK; c.stroke();
      openEye(c, x + ex, y + ey, er, look, pdy, s);
    } else if (eye === 'half') {
      for (const side of [-1, 1]) {
        const cx = x + side * ex, cy = y + ey + er * 0.18;
        ell(c, cx, cy, er, er * 0.62, '#fff', 2.6 * s);
        const pr = er * 0.42;
        circ(c, cx + look * s, cy + er * 0.05 + pdy * er * 0.2, pr, INK, 0);
        line(c, [[cx - er, cy - er * 0.5], [cx + er, cy - er * 0.5]], 3 * s);
      }
    } else if (eye === 'wide') {
      for (const side of [-1, 1]) {
        const cx = x + side * ex, cy = y + ey;
        ell(c, cx, cy, er * 1.18, er * 1.32, '#fff', 3 * s);
        const pr = er * 0.3;
        circ(c, cx + look * s * 0.5, cy + er * 0.1 + pdy * er * 0.2, pr, INK, 0);
        circ(c, cx + look * s * 0.5 - pr * 0.3, cy + er * 0.1 - pr * 0.4, pr * 0.4, '#fff', 0);
      }
    } else if (eye === 'blank') {
      for (const side of [-1, 1]) {
        const cx = x + side * ex, cy = y + ey;
        ell(c, cx, cy, er * 0.92, er, '#fff', 2.8 * s);
        circ(c, cx + look * s * 0.4, cy + er * 0.18 + pdy * er * 0.3, er * 0.34, INK, 0);
      }
    } else if (eye === 'cross') {
      const cy = y + ey, pr = er * 0.45;
      ell(c, x - ex, cy, er, er * 1.1, '#fff', 3 * s);
      ell(c, x + ex, cy, er, er * 1.1, '#fff', 3 * s);
      circ(c, x - ex + pr * 0.7, cy + er * 0.3, pr, INK, 0);
      circ(c, x + ex - pr * 0.7, cy - er * 0.15, pr, INK, 0);
    } else if (eye === 'heart') {
      for (const side of [-1, 1]) {
        const cx = x + side * ex, cy = y + ey + er * 0.1;
        ell(c, cx, cy, er, er * 0.7, '#fff', 2.6 * s);
        heart(c, cx + look * s * 0.3, cy + er * 0.05, er * 0.17, '#ff5a8a');
        line(c, [[cx - er, cy - er * 0.55], [cx + er, cy - er * 0.55]], 2.8 * s);
      }
    } else {
      for (const side of [-1, 1]) openEye(c, x + side * ex, y + ey, er, look, pdy, s);
    }
    // ---- 腮红 ----
    if (o.blush !== false && (!E || E.blush !== 0)) {
      const ba = blushBig ? 0.95 : 0.75, br = blushBig ? 6.5 * s : 5.5 * s;
      c.globalAlpha *= ba;
      ell(c, x - ex - 8 * s, y + 9 * s, br, br * 0.62, P.blush, 0);
      ell(c, x + ex + 8 * s, y + 9 * s, br, br * 0.62, P.blush, 0);
      c.globalAlpha /= ba;
    }
    if (o.glasses) {
      for (const side of [-1, 1]) ell(c, x + side * ex, y, er + 3 * s, er + 2 * s, null, 2.2 * s);
      line(c, [[x - ex + er + 3 * s, y], [x + ex - er - 3 * s, y]], 2.2 * s);
    }
    // ---- 嘴 ----
    c.lineWidth = 3 * s; c.strokeStyle = INK;
    if (mouth === 'open') { c.beginPath(); c.ellipse(x, y + 12 * s, 6 * s, 7 * s, 0, 0, Math.PI * 2); c.fillStyle = '#7a3b3b'; c.fill(); c.stroke(); }
    else if (mouth === 'grin') {
      c.beginPath(); c.moveTo(x - 8 * s, y + 9 * s); c.quadraticCurveTo(x, y + 21 * s, x + 8 * s, y + 9 * s); c.closePath(); c.fillStyle = '#7a3b3b'; c.fill(); c.stroke();
      c.save(); c.clip(); rr(c, x - 8 * s, y + 8 * s, 16 * s, 3.6 * s, 1 * s); c.fillStyle = '#fff'; c.fill(); c.restore();
    }
    else if (mouth === 'sad') { c.beginPath(); c.arc(x, y + 16 * s, 6 * s, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
    else if (mouth === 'angry') { c.beginPath(); c.moveTo(x - 6 * s, y + 14 * s); c.quadraticCurveTo(x, y + 10 * s, x + 6 * s, y + 14 * s); c.stroke(); }
    else if (mouth === 'grit') { rr(c, x - 6 * s, y + 10 * s, 12 * s, 5 * s, 2 * s); c.fillStyle = '#fff'; c.fill(); c.stroke(); line(c, [[x - 2 * s, y + 10 * s], [x - 2 * s, y + 15 * s]], 1.5 * s); line(c, [[x + 2 * s, y + 10 * s], [x + 2 * s, y + 15 * s]], 1.5 * s); }
    else if (mouth === 'o') { circ(c, x, y + 13 * s, 4.5 * s, '#7a3b3b', 3 * s); }
    else if (mouth === 'wavy') { c.beginPath(); c.moveTo(x - 6 * s, y + 13 * s); c.quadraticCurveTo(x - 3 * s, y + 10 * s, x, y + 13 * s); c.quadraticCurveTo(x + 3 * s, y + 16 * s, x + 6 * s, y + 13 * s); c.stroke(); }
    else if (mouth === 'flat') { line(c, [[x - 5 * s, y + 13 * s], [x + 5 * s, y + 13 * s]], 3 * s); }
    else if (mouth === 'tongue') {
      c.beginPath(); c.arc(x, y + 9 * s, 7 * s, Math.PI * 0.1, Math.PI * 0.9); c.stroke();
      c.beginPath(); c.ellipse(x + 1 * s, y + 15 * s, 4 * s, 5 * s, 0, 0, Math.PI * 2); c.fillStyle = '#ff7a9a'; c.fill(); c.lineWidth = 2.4 * s; c.stroke();
      line(c, [[x + 1 * s, y + 12 * s], [x + 1 * s, y + 18 * s]], 1.6 * s, '#e05a7a');
    }
    else if (mouth === 'smirk') { c.beginPath(); c.moveTo(x - 5 * s, y + 12 * s); c.quadraticCurveTo(x + 2 * s, y + 16 * s, x + 7 * s, y + 9 * s); c.stroke(); }
    else { c.beginPath(); c.arc(x, y + 9 * s, 7 * s, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); }
    // ---- 眉毛 ----
    if (brow === 'angry') {
      line(c, [[x - ex - 5 * s, y - 12 * s], [x - ex + 5 * s, y - 8 * s]], 3 * s);
      line(c, [[x + ex + 5 * s, y - 12 * s], [x + ex - 5 * s, y - 8 * s]], 3 * s);
    } else if (brow === 'sad') {
      line(c, [[x - ex - 5 * s, y - 8 * s], [x - ex + 5 * s, y - 12 * s]], 3 * s);
      line(c, [[x + ex + 5 * s, y - 8 * s], [x + ex - 5 * s, y - 12 * s]], 3 * s);
    } else if (brow === 'raised') {
      c.lineWidth = 2.6 * s;
      c.beginPath(); c.arc(x - ex, y - 9 * s, 6 * s, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      c.beginPath(); c.arc(x + ex, y - 13 * s, 6 * s, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    } else if (brow === 'flat') {
      line(c, [[x - ex - 5 * s, y - 11 * s], [x - ex + 5 * s, y - 11 * s]], 2.6 * s);
      line(c, [[x + ex - 5 * s, y - 11 * s], [x + ex + 5 * s, y - 11 * s]], 2.6 * s);
    }
    if (o.mustache) ell(c, x, y + 7 * s, 8 * s, 3.5 * s, o.mustache, 2 * s);
    // ---- 表情附加符号 ----
    if (extra === 'anger') {
      c.save(); c.translate(x + ex + 10 * s, y - 15 * s); c.strokeStyle = '#ff5a4e'; c.lineWidth = 2.2 * s;
      c.beginPath();
      c.moveTo(-5 * s, -1 * s); c.lineTo(-1 * s, -1 * s); c.lineTo(-1 * s, -5 * s);
      c.moveTo(1 * s, -5 * s); c.lineTo(1 * s, -1 * s); c.lineTo(5 * s, -1 * s);
      c.moveTo(5 * s, 1 * s); c.lineTo(1 * s, 1 * s); c.lineTo(1 * s, 5 * s);
      c.moveTo(-1 * s, 5 * s); c.lineTo(-1 * s, 1 * s); c.lineTo(-5 * s, 1 * s);
      c.stroke(); c.restore();
    } else if (extra === 'gloom') {
      c.globalAlpha *= 0.55;
      for (let i = -1; i <= 1; i++) line(c, [[x + i * 7 * s, y - 23 * s], [x + i * 7 * s, y - 16 * s]], 2.4 * s, '#5a6a8a');
      c.globalAlpha /= 0.55;
    } else if (extra === 'tear') {
      c.save(); c.translate(x - ex - 2 * s, y + 9 * s);
      c.beginPath(); c.moveTo(0, -4 * s); c.quadraticCurveTo(4 * s, 2 * s, 0, 5 * s); c.quadraticCurveTo(-4 * s, 2 * s, 0, -4 * s); c.closePath();
      c.fillStyle = '#7fd4ff'; c.fill(); c.lineWidth = 1.8 * s; c.strokeStyle = INK; c.stroke(); c.restore();
    } else if (extra === 'sweat') {
      sweat(c, x + ex + 11 * s, y - 12 * s, 0); sweat(c, x - ex - 11 * s, y - 5 * s, 1);
    } else if (extra === 'dots') {
      c.globalAlpha *= 0.7;
      for (let i = 0; i < 3; i++) circ(c, x + ex + 6 * s + i * 5 * s, y - 17 * s, 1.8 * s, '#8a8a96', 0);
      c.globalAlpha /= 0.7;
    } else if (extra === 'sparkle') {
      star(c, x - ex - 10 * s, y - 15 * s, 4 * s, '#ffd23e', 0.3);
      star(c, x + ex + 10 * s, y - 17 * s, 3.4 * s, '#fff3c9', 0.6);
    } else if (extra === 'heart') {
      heart(c, x + ex + 12 * s, y - 15 * s, 0.95 * s, '#ff5a8a');
    }
  }
  function star(c, x, y, r, col, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0);
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 ? r * 0.45 : r, a = Math.PI / 5 * i - Math.PI / 2;
      c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rad, Math.sin(a) * rad);
    }
    c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    c.restore();
  }
  function heart(c, x, y, s, col) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(0, 4);
    c.bezierCurveTo(-8, -3, -5, -9, 0, -4);
    c.bezierCurveTo(5, -9, 8, -3, 0, 4);
    c.closePath(); c.fillStyle = col || '#ff5a4e'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    c.restore();
  }
  function sweat(c, x, y, t) {
    c.save(); c.translate(x, y + Math.sin(t * 8) * 2);
    c.beginPath(); c.moveTo(0, -7); c.quadraticCurveTo(5, 0, 0, 5); c.quadraticCurveTo(-5, 0, 0, -7); c.closePath();
    c.fillStyle = '#7fe3d2'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    c.restore();
  }

  /* ---------- 随机乘客外观 ---------- */
  const SKIN_TONES = ['#ffd9b8', '#f5c9a0', '#e8b88a', '#c98d5e', '#8d5a3b'];
  const HAIR_COLS = ['#2e2e40', '#3a3a46', '#5a4a3a', '#8a5a2b', '#a9744f', '#c9a227', '#ff9eb5', '#5aa7e8', '#6cbf4a', '#8a6fc9'];
  const CLOTH_COLS = [
    { m: '#ff8a5c', d: '#e0603a' }, { m: '#4dd9c0', d: '#2bb39c' }, { m: '#ffd23e', d: '#e8a020' }, { m: '#5aa7e8', d: '#3d7fc0' },
    { m: '#8a6fc9', d: '#6a4fa9' }, { m: '#6cbf4a', d: '#4a9a30' }, { m: '#ff9eb5', d: '#e07a95' }, { m: '#ff9f43', d: '#e07a1f' },
    { m: '#c0e84a', d: '#9ac020' }, { m: '#ff5a4e', d: '#d63a30' }, { m: '#4a6fa5', d: '#3a5a8c' }, { m: '#b585e0', d: '#9565c0' },
    { m: '#a9744f', d: '#8a5a3b' }, { m: '#3e4a6b', d: '#2e3a5b' }, { m: '#fff3c9', d: '#e8d8a0' }, { m: '#e86a8a', d: '#c84a6a' },
    { m: '#4ac9e8', d: '#2aa9c8' }, { m: '#8a9a4a', d: '#6a7a2a' }, { m: '#e84a9a', d: '#c82a7a' }, { m: '#7a8a9a', d: '#5a6a7a' },
  ];
  function seededRng(seed) {
    let a = seed >>> 0;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  // 性别 / 7 年龄段 / 7 身高 / 7 发型 / 7 胖瘦 / 7 肌肉 / 20 款式 / 20 颜色，随机搭配
  function makeLook(type, rng) {
    const R = rng || Math.random;
    const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
    const pk = a => a[Math.floor(R() * a.length)];
    let g = R() < 0.5 ? 0 : 1;
    let age = ri(0, 6);
    if (type === 'granny') { g = 1; age = ri(5, 6); }
    else if (type === 'student') age = ri(0, 2);
    else if (type === 'veteran') age = ri(4, 6);
    else if (type === 'master') age = ri(3, 5);
    let hgt = ri(0, 6);
    if (age === 0) hgt = ri(0, 2); else if (age === 1) hgt = ri(1, 4);
    if (type === 'strongman') hgt = ri(4, 6);
    if (type === 'master') hgt = Math.max(hgt, ri(3, 6));
    const hair = ri(0, 6), fat = ri(0, 6);
    let mus = ri(0, 6);
    if (type === 'strongman' || type === 'fitness') mus = ri(4, 6);
    if (type === 'granny') mus = ri(0, 2);
    const cs = ri(0, 19), cc = ri(0, 19);
    const skin = pk(SKIN_TONES);
    let hairCol;
    if (age >= 5) hairCol = pk(['#cfcfe0', '#e8e8f0', '#b8b8c8']);
    else if (age >= 4) hairCol = pk(['#5a5a68', '#8a8a96', '#3a3a46', '#5a4a3a']);
    else hairCol = pk(HAIR_COLS);
    const glasses = (type === 'granny' || type === 'veteran') ? true : R() < (age >= 4 ? 0.5 : 0.22);
    const shades = type === 'master' ? true : R() < 0.07;
    const mustache = g === 0 && age >= 4 && R() < 0.45 ? hairCol : null;
    return {
      g, age, hgt, hair, fat, mus, cs, cc, skin, hairCol, glasses, shades, mustache,
      expr: ri(0, 12),
      wrinkles: age >= 5, blush: age <= 1,
      bag: (type === 'student' || type === 'granny' || type === 'commuter') ? true : R() < 0.3,
      bagCol: pk(['#6cbf4a', '#ff8a5c', '#5aa7e8', '#ffd23e', '#8a6fc9', '#ff9eb5']),
      earrings: g === 1 && R() < 0.35,
      hat: type === 'worker' ? 'helmet' : null,
      band: type === 'fitness' ? '#ff5a4e' : null,
      chain: type === 'master' ? '#fff3c9' : null,
      pants: pk(['#3a3a46', '#4a6fa5', '#5a4a3a', '#3e3350', '#5a5a68', '#8a5a3b', '#2e3a5b']),
      shoe: R() < 0.3 ? '#fff' : '#3a3a46',
    };
  }
  const _dlCache = {};
  function defaultLook(type) {
    if (_dlCache[type]) return _dlCache[type];
    let h = 0; for (const ch of type) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return (_dlCache[type] = makeLook(type, seededRng(h + 7)));
  }
  function drawHair(c, L) {
    const hc = L.hairCol;
    if (L.hat === 'helmet') {
      c.beginPath(); c.arc(0, -2, 25, Math.PI * 0.9, Math.PI * 2.1); c.closePath(); c.fillStyle = hc; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.arc(0, -6, 26, Math.PI * 0.95, Math.PI * 2.05); c.closePath(); c.fillStyle = '#ffd23e'; c.fill(); c.lineWidth = 3.5; c.stroke();
      rr(c, -30, -12, 60, 7, 3); c.fillStyle = '#e8a020'; c.fill(); c.stroke();
      line(c, [[0, -30], [0, -12]], 3, '#e8a020');
      return;
    }
    const s = L.hair;
    if (s === 5) {
      c.globalAlpha *= 0.35; ell(c, -8, -12, 7, 4, '#fff', 0); c.globalAlpha /= 0.35;
      if (L.age < 5) {
        c.lineWidth = 5; c.strokeStyle = hc;
        c.beginPath(); c.arc(0, -2, 25, Math.PI * 0.72, Math.PI * 0.95); c.stroke();
        c.beginPath(); c.arc(0, -2, 25, Math.PI * 2.05, Math.PI * 2.28); c.stroke();
      }
    } else if (s === 1) {
      rr(c, -28, -6, 13, 48, 6); c.fillStyle = hc; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
      rr(c, 15, -6, 13, 48, 6); c.fillStyle = hc; c.fill(); c.stroke();
      c.beginPath(); c.arc(0, -4, 25, Math.PI * 0.9, Math.PI * 2.1); c.closePath(); c.fillStyle = hc; c.fill(); c.lineWidth = 3.5; c.stroke();
    } else if (s === 2) {
      c.beginPath(); c.arc(0, -4, 25, Math.PI * 0.92, Math.PI * 2.08); c.closePath(); c.fillStyle = hc; c.fill(); c.lineWidth = 3.5; c.stroke();
      circ(c, 20, -20, 7, hc, 3.5);
      c.lineWidth = 8; c.strokeStyle = hc; c.beginPath(); c.moveTo(24, -18); c.quadraticCurveTo(35, 0, 26, 18); c.stroke();
      c.lineWidth = 2.5; c.strokeStyle = INK; c.beginPath(); c.moveTo(24, -18); c.quadraticCurveTo(35, 0, 26, 18); c.stroke();
    } else if (s === 3) {
      c.beginPath(); c.arc(0, -4, 25, Math.PI * 0.9, Math.PI * 2.1); c.closePath(); c.fillStyle = hc; c.fill(); c.lineWidth = 3.5; c.stroke();
      circ(c, 0, -28, 9, hc, 3.5);
    } else if (s === 4) {
      for (const [dx, dy, r] of [[-18, -14, 9], [-8, -22, 10], [4, -24, 10], [16, -18, 9], [22, -6, 8], [-22, -4, 8]]) circ(c, dx, dy, r, hc, 3);
      c.beginPath(); c.arc(0, -2, 24, Math.PI * 0.95, Math.PI * 2.05); c.closePath(); c.fillStyle = hc; c.fill(); c.lineWidth = 3; c.stroke();
    } else if (s === 6) {
      c.beginPath(); c.arc(0, -3, 25, Math.PI * 0.95, Math.PI * 2.05); c.closePath(); c.fillStyle = hc; c.fill(); c.lineWidth = 3.5; c.stroke();
      c.beginPath(); c.moveTo(-18, -18); c.lineTo(-12, -34); c.lineTo(-6, -20); c.lineTo(0, -36); c.lineTo(6, -20); c.lineTo(12, -32); c.lineTo(18, -18); c.closePath();
      c.fillStyle = hc; c.fill(); c.lineWidth = 3; c.stroke();
    } else {
      c.beginPath(); c.arc(0, -4, 25, Math.PI * 0.92, Math.PI * 2.08); c.closePath(); c.fillStyle = hc; c.fill(); c.lineWidth = 3.5; c.stroke();
      line(c, [[-4, -26], [6, -28]], 2.5, hc);
    }
    if (L.band) line(c, [[-24, -8], [24, -8]], 6, L.band);
  }
  function drawCloth(c, L, bodyY, bodyH, half) {
    const col = CLOTH_COLS[L.cc], m = col.m, d = col.d, w = half * 2, bot = bodyY + bodyH, light = '#fffdf4';
    switch (L.cs) {
      case 0: line(c, [[-half + 6, bodyY + 6], [half - 6, bodyY + 6]], 3, d); break;
      case 1:
        line(c, [[0, bodyY + 2], [0, bot - 4]], 2.5, d);
        for (let i = 0; i < 3; i++) circ(c, 0, bodyY + 10 + i * 10, 2, light, 0);
        c.beginPath(); c.moveTo(-8, bodyY + 2); c.lineTo(0, bodyY + 10); c.lineTo(8, bodyY + 2); c.lineWidth = 3; c.strokeStyle = d; c.stroke(); break;
      case 2:
        rr(c, -half + 4, bot - 16, w - 8, 12, 4); c.fillStyle = d; c.fill(); c.lineWidth = 2.5; c.stroke();
        line(c, [[-4, bodyY + 4], [-4, bodyY + 14]], 2, light); line(c, [[4, bodyY + 4], [4, bodyY + 14]], 2, light);
        c.beginPath(); c.arc(0, bodyY + 2, 12, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 4; c.strokeStyle = d; c.stroke(); break;
      case 3:
        c.beginPath(); c.moveTo(-9, bodyY + 2); c.lineTo(0, bodyY + 16); c.lineTo(9, bodyY + 2); c.closePath(); c.fillStyle = light; c.fill(); c.lineWidth = 2.5; c.stroke();
        c.beginPath(); c.moveTo(0, bodyY + 6); c.lineTo(-4, bodyY + 14); c.lineTo(0, bodyY + 28); c.lineTo(4, bodyY + 14); c.closePath(); c.fillStyle = '#ff5a4e'; c.fill(); c.stroke();
        line(c, [[-half, bodyY + 4], [-9, bodyY + 12]], 3, d); line(c, [[half, bodyY + 4], [9, bodyY + 12]], 3, d); break;
      case 4:
        rr(c, -half + 5, bodyY + 3, w - 10, bodyH - 6, 8); c.fillStyle = light; c.fill(); c.lineWidth = 2.5; c.stroke();
        c.beginPath(); c.moveTo(-half + 5, bodyY + 3); c.lineTo(0, bodyY + 18); c.lineTo(half - 5, bodyY + 3); c.lineWidth = 3; c.strokeStyle = d; c.stroke();
        circ(c, 0, bodyY + 24, 2, d, 0); circ(c, 0, bodyY + 32, 2, d, 0); break;
      case 5:
        for (let i = 0; i < 3; i++) line(c, [[-half + 4, bot - 6 - i * 4], [half - 4, bot - 6 - i * 4]], 1.5, d);
        rr(c, -9, bodyY - 2, 18, 8, 4); c.fillStyle = d; c.fill(); c.lineWidth = 2.5; c.stroke(); break;
      case 6: for (let i = 0; i < 3; i++) line(c, [[-half + 3, bodyY + 12 + i * 11], [half - 3, bodyY + 12 + i * 11]], 4, light); break;
      case 7:
        c.beginPath(); c.moveTo(-7, bodyY + 2); c.lineTo(0, bodyY + 8); c.lineTo(7, bodyY + 2); c.lineWidth = 3; c.strokeStyle = d; c.stroke();
        line(c, [[0, bodyY + 6], [0, bodyY + 14]], 2.5, d); circ(c, 0, bodyY + 10, 1.8, light, 0); break;
      case 8:
        c.beginPath(); c.moveTo(-half + 2, bot - 6); c.lineTo(-half - 8, bot + 16); c.lineTo(half + 8, bot + 16); c.lineTo(half - 2, bot - 6); c.closePath();
        c.fillStyle = m; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
        line(c, [[-half + 4, bodyY + 16], [half - 4, bodyY + 16]], 3, d);
        line(c, [[-half + 6, bodyY + 2], [-half + 6, bodyY - 4]], 4, m); line(c, [[half - 6, bodyY + 2], [half - 6, bodyY - 4]], 4, m); break;
      case 9:
        c.beginPath(); c.moveTo(-half + 2, bot - 8); c.lineTo(-half - 6, bot + 14); c.lineTo(half + 6, bot + 14); c.lineTo(half - 2, bot - 8); c.closePath();
        c.fillStyle = d; c.fill(); c.lineWidth = 3.5; c.stroke();
        for (let i = -1; i <= 1; i++) line(c, [[i * 8, bot - 6], [i * 10, bot + 12]], 2, m); break;
      case 10:
        line(c, [[-half + 6, bodyY + 2], [-half + 8, bodyY - 6]], 5, d); line(c, [[half - 6, bodyY + 2], [half - 8, bodyY - 6]], 5, d);
        rr(c, -half + 6, bodyY + 8, w - 12, bodyH - 12, 5); c.fillStyle = d; c.fill(); c.lineWidth = 2.5; c.stroke();
        rr(c, -7, bodyY + 16, 14, 10, 3); c.fillStyle = m; c.fill(); c.stroke();
        circ(c, -half + 7, bodyY + 9, 2.5, '#ffd23e', 0); circ(c, half - 7, bodyY + 9, 2.5, '#ffd23e', 0); break;
      case 11:
        line(c, [[-half + 7, bodyY + 2], [-half + 9, bodyY - 5]], 4, m); line(c, [[half - 7, bodyY + 2], [half - 9, bodyY - 5]], 4, m);
        c.beginPath(); c.arc(-half + 2, bodyY + 10, 7, Math.PI * 1.5, Math.PI * 0.5); c.lineWidth = 3; c.strokeStyle = d; c.stroke();
        c.beginPath(); c.arc(half - 2, bodyY + 10, 7, Math.PI * 0.5, Math.PI * 1.5); c.stroke(); break;
      case 12:
        for (let i = 0; i < 3; i++) line(c, [[-half + 2, bodyY + 12 + i * 11], [half - 2, bodyY + 12 + i * 11]], 3, d);
        rr(c, -10, bodyY - 2, 20, 8, 4); c.fillStyle = d; c.fill(); c.lineWidth = 2.5; c.stroke(); break;
      case 13:
        rr(c, -half - 2, bodyY, w + 4, bodyH + 14, 10); c.fillStyle = m; c.fill(); c.lineWidth = 3.5; c.stroke();
        line(c, [[-half - 2, bodyY + 24], [half + 2, bodyY + 24]], 4, d); rr(c, -4, bodyY + 21, 8, 6, 2); c.fillStyle = '#ffd23e'; c.fill(); c.lineWidth = 2; c.stroke();
        line(c, [[-8, bodyY + 2], [0, bodyY + 12]], 3, d); line(c, [[8, bodyY + 2], [0, bodyY + 12]], 3, d); break;
      case 14:
        line(c, [[-half + 2, bodyY + 6], [-half + 10, bodyY + 2]], 4, d); line(c, [[half - 2, bodyY + 6], [half - 10, bodyY + 2]], 4, d);
        c.font = 'bold 20px sans-serif'; c.fillStyle = light; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(L.cc % 9 + 1), 0, bodyY + 24); break;
      case 15:
        c.beginPath(); c.moveTo(-half + 2, bodyY + 2); c.lineTo(-half + 6, bodyY + 16); c.lineTo(0, bodyY + 8); c.lineTo(half - 6, bodyY + 16); c.lineTo(half - 2, bodyY + 2); c.closePath();
        c.fillStyle = d; c.fill(); c.lineWidth = 2.5; c.stroke();
        line(c, [[-half + 4, bodyY + 6], [half - 4, bodyY + 6]], 2, light);
        c.beginPath(); c.moveTo(0, bodyY + 10); c.lineTo(-6, bodyY + 16); c.lineTo(0, bodyY + 14); c.lineTo(6, bodyY + 16); c.closePath(); c.fillStyle = '#ff5a4e'; c.fill(); c.stroke(); break;
      case 16:
        rr(c, -half + 6, bodyY + 12, w - 12, bodyH - 12, 5); c.fillStyle = light; c.fill(); c.lineWidth = 2.5; c.stroke();
        line(c, [[-half + 8, bodyY + 12], [-6, bodyY + 2]], 3, light); line(c, [[half - 8, bodyY + 12], [6, bodyY + 2]], 3, light);
        rr(c, -8, bodyY + 24, 16, 10, 3); c.fillStyle = d; c.fill(); c.stroke(); break;
      case 17:
        line(c, [[-half / 2, bodyY + 2], [-half / 2, bot - 2]], 3, d); line(c, [[half / 2, bodyY + 2], [half / 2, bot - 2]], 3, d);
        line(c, [[-half + 2, bodyY + 16], [half - 2, bodyY + 16]], 3, d); line(c, [[-half + 2, bodyY + 30], [half - 2, bodyY + 30]], 3, d); break;
      case 18:
        rr(c, -half - 2, bodyY, w + 4, bodyH + 10, 9); c.fillStyle = light; c.fill(); c.lineWidth = 3.5; c.stroke();
        line(c, [[0, bodyY + 2], [0, bot + 6]], 2.5, '#cfcfe0');
        line(c, [[-8, bodyY + 2], [0, bodyY + 12]], 3, '#cfcfe0'); line(c, [[8, bodyY + 2], [0, bodyY + 12]], 3, '#cfcfe0');
        line(c, [[-half + 6, bodyY + 18], [-half + 12, bodyY + 18]], 3, '#ff5a4e'); line(c, [[-half + 9, bodyY + 15], [-half + 9, bodyY + 21]], 3, '#ff5a4e'); break;
      case 19:
        line(c, [[-half + 6, bodyY + 4], [half - 8, bot - 6]], 3, light); circ(c, half - 8, bot - 6, 2.5, '#b8c4cc', 0);
        c.beginPath(); c.moveTo(-9, bodyY + 2); c.lineTo(-3, bodyY + 8); c.lineTo(3, bodyY + 2); c.lineWidth = 3; c.strokeStyle = d; c.stroke(); break;
    }
    if (L.chain) {
      c.beginPath(); c.moveTo(-10, bodyY + 6); c.quadraticCurveTo(0, bodyY + 16, 10, bodyY + 6); c.lineWidth = 3.5; c.strokeStyle = L.chain; c.stroke();
      circ(c, 0, bodyY + 14, 4, L.chain, 2);
    }
  }

  /* ---------- 乘客 ---------- */
  function person(c, type, t, o = {}) {
    const isPlayer = type === 'player';
    const look = isPlayer ? null : (o.look || defaultLook(type));
    const col = TYPE_COL[type] || P.commuter;
    const pose = o.pose || 'stand';
    const dir = o.dir || 1;
    const sc = isPlayer ? 1 : (0.8 + look.hgt * 0.07);
    const seed = o.seed || 0;
    c.save();
    c.scale(sc * (o.flip ? -1 : 1), sc);
    c.lineJoin = 'round'; c.lineCap = 'round';
    const skin = isPlayer ? P.skin : look.skin;
    const cloth = isPlayer ? P.player : CLOTH_COLS[look.cc];
    const shirt = isPlayer ? P.player.shirt : cloth.m;
    const half = isPlayer ? 21 : (17 + look.fat * 2);
    const armW = isPlayer ? 8 : (6 + look.mus * 1.5);
    const legW = isPlayer ? 9 : (8 + look.fat * 0.5 + look.mus * 0.3);
    const pants = isPlayer ? P.player.pants : look.pants;
    const shoe = isPlayer ? '#fff' : look.shoe;
    const sleeve = isPlayer ? shirt : (look.cs === 8 || look.cs === 11) ? skin : look.cs === 4 ? '#fffdf4' : shirt;
    const run = pose === 'run';
    const push = pose === 'push';
    const sit = pose === 'sit';
    const happy = pose === 'happy';
    const sad = pose === 'sad';
    const exit = pose === 'exit';
    const hang = pose === 'hang';
    const spread = pose === 'spread';
    const dance = pose === 'dance';
    const seated = sit || (dance && o.seated);
    const dv = o.dance || 0;
    const dp = t * 7 + seed;
    const dsw = Math.sin(dp), dsw2 = Math.sin(dp * 2), dabs = Math.abs(Math.sin(dp * 0.5));
    const view = o.view || 'front';
    const walk = run || exit ? Math.sin(t * (run ? 13 : 8) + seed) : Math.sin(t * 2 + seed) * 0.3;
    const bob = run ? Math.abs(walk) * 4 : happy ? Math.abs(Math.sin(t * 6)) * 6 : sit ? 0 : Math.sin(t * 2.2 + seed) * 2;
    const fidget = o.fidget ? Math.max(0, Math.sin(t * 3 + seed)) * 3 : 0;
    if (dance) {
      let by = -Math.abs(dsw2) * 5, rot = dsw * 0.06, sx = 0, scx = 1;
      if (dv === 1) by = -Math.abs(dsw) * 16;
      else if (dv === 7) by = -dabs * 14;
      if (dv === 2) { rot = dsw * 0.18; sx = dsw * 6; }
      else if (dv === 4) scx = Math.cos(dp * 1.4);
      else if (dv === 9) rot = dsw * 0.12;
      else if (dv === 0) sx = dsw * 8;
      else if (dv === 6) sx = Math.sin(dp * 3) * 4;
      if (seated) by *= 0.35;
      c.translate(sx, -bob - fidget + by);
      c.rotate(rot);
      if (scx !== 1) c.scale(Math.max(0.15, Math.abs(scx)) * (scx < 0 ? -1 : 1), 1);
    } else {
      c.translate(0, -bob - fidget);
      if (push) { c.rotate(dir * 0.16); c.translate(dir * Math.sin(t * 26) * 1.2, 0); }
      else if (run || exit) c.rotate(dir * 0.1);
      else if (sad) c.rotate(-0.04);
    }
    const hipY = -34;
    const bodyY = seated ? -72 : -76;
    const bodyH = seated ? 40 : 46;
    const headY = seated ? -88 : -100;
    const ax = half - 6;
    // 腿
    if (seated) {
      line(c, [[-9, hipY], [-12, -16], [-12, -2]], legW, pants);
      line(c, [[9, hipY], [12, -16], [12, -2]], legW, pants);
      ell(c, -13, -1, 9, 4.5, shoe, 3);
      ell(c, 13, -1, 9, 4.5, shoe, 3);
    } else if (push) {
      line(c, [[-9, hipY], [-16 - dir * 6, 0]], legW, pants);
      line(c, [[9, hipY], [14 - dir * 2, 0]], legW, pants);
      ell(c, -17 - dir * 6, 0, 9, 4.5, shoe, 3);
      ell(c, 15 - dir * 2, 0, 9, 4.5, shoe, 3);
    } else if (hang) {
      line(c, [[-8, hipY], [-12, -10], [-9, 2]], legW, pants);
      line(c, [[8, hipY], [13, -12], [10, 0]], legW, pants);
      ell(c, -9, 3, 9, 4.5, shoe, 3);
      ell(c, 10, 1, 9, 4.5, shoe, 3);
    } else if (spread) {
      line(c, [[-8, hipY], [-26, 4]], legW, pants);
      line(c, [[8, hipY], [26, 4]], legW, pants);
      ell(c, -28, 5, 9, 4.5, shoe, 3);
      ell(c, 28, 5, 9, 4.5, shoe, 3);
    } else if (dance) {
      let l1 = [-8, 0], l2 = [8, 0];
      if (dv === 3) {
        const k = dsw;
        l1 = [-8 - Math.max(0, k) * 24, -Math.max(0, k) * 20];
        l2 = [8 + Math.max(0, -k) * 24, -Math.max(0, -k) * 20];
      } else if (dv === 7) {
        l1 = [-13, -dabs * 4]; l2 = [13, -dabs * 4];
      } else if (dv === 1) {
        l1 = [-11, -Math.abs(dsw) * 7]; l2 = [11, -Math.abs(dsw) * 7];
      } else if (dv === 2) {
        l1 = [-9 + dsw * 5, 0]; l2 = [9 + dsw * 5, 0];
      }
      line(c, [[-8, hipY], l1], legW, pants);
      line(c, [[8, hipY], l2], legW, pants);
      ell(c, l1[0], l1[1] + 1, 9, 4.5, shoe, 3);
      ell(c, l2[0], l2[1] + 1, 9, 4.5, shoe, 3);
    } else {
      const leg = walk * (run ? 12 : 5);
      line(c, [[-8, hipY], [-8 + leg, 0]], legW, pants);
      line(c, [[8, hipY], [8 - leg, 0]], legW, pants);
      ell(c, -8 + leg, 0, 9, 4.5, shoe, 3);
      ell(c, 8 - leg, 0, 9, 4.5, shoe, 3);
    }
    // 背包（身后）
    if (isPlayer || (look && look.bag && type !== 'granny')) {
      const bc = isPlayer ? col.bag : look.bagCol;
      rr(c, -half - 12, bodyY + 4, 14, 30, 6); c.fillStyle = bc; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
    }
    // 身体
    rr(c, -half, bodyY, half * 2, bodyH, 13);
    c.fillStyle = shirt; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    if (isPlayer) {
      line(c, [[-12, bodyY + 26], [12, bodyY + 26]], 3, col.dark);
      rr(c, -10, bodyY + 28, 20, 12, 5); c.fillStyle = col.dark; c.fill();
      line(c, [[-10, bodyY + 2], [-10, bodyY + 18]], 3.5, col.bag);
      line(c, [[10, bodyY + 2], [10, bodyY + 18]], 3.5, col.bag);
    } else {
      drawCloth(c, look, bodyY, bodyH, half);
    }
    // 手臂
    const shY = bodyY + 8;
    if (push) {
      line(c, [[-ax, shY], [dir * 26, shY + 6]], armW, sleeve);
      line(c, [[ax, shY], [dir * 30, shY + 14]], armW, sleeve);
      circ(c, dir * 28, shY + 6, 6.5, skin, 3);
      circ(c, dir * 32, shY + 14, 6.5, skin, 3);
    } else if (happy) {
      const wv = Math.sin(t * 8) * 5;
      line(c, [[-ax, shY], [-26, shY - 26 + wv]], armW, sleeve);
      line(c, [[ax, shY], [26, shY - 26 - wv]], armW, sleeve);
      circ(c, -27, shY - 28 + wv, 6.5, skin, 3);
      circ(c, 27, shY - 28 - wv, 6.5, skin, 3);
    } else if (sit) {
      line(c, [[-ax, shY], [-18, shY + 22]], armW, sleeve);
      line(c, [[ax, shY], [18, shY + 22]], armW, sleeve);
      circ(c, -18, shY + 24, 6, skin, 3);
      circ(c, 18, shY + 24, 6, skin, 3);
    } else if (hang) {
      line(c, [[-ax, shY], [-13, shY - 70]], armW, sleeve);
      line(c, [[ax, shY], [13, shY - 70]], armW, sleeve);
      circ(c, -13, shY - 72, 6.5, skin, 3);
      circ(c, 13, shY - 72, 6.5, skin, 3);
    } else if (spread) {
      line(c, [[-ax, shY], [-34, shY - 30]], armW, sleeve);
      line(c, [[ax, shY], [34, shY - 30]], armW, sleeve);
      circ(c, -35, shY - 32, 6.5, skin, 3);
      circ(c, 35, shY - 32, 6.5, skin, 3);
    } else if (dance) {
      let h1, h2;
      if (dv === 0) { h1 = [-22, shY + 20]; h2 = [26, shY - 34 + dsw * 8]; }
      else if (dv === 1) { h1 = [-18, shY - 46 + dsw2 * 4]; h2 = [18, shY - 46 - dsw2 * 4]; }
      else if (dv === 2) { h1 = [-half - 2, shY + 22]; h2 = [half + 2, shY + 22]; }
      else if (dv === 3) { h1 = [-30, shY - 6 + dsw * 4]; h2 = [30, shY - 6 - dsw * 4]; }
      else if (dv === 4) { h1 = [-30, shY - 12 + dsw * 6]; h2 = [30, shY - 12 - dsw * 6]; }
      else if (dv === 5) { const cl = Math.max(0, dsw); h1 = [-6 - (1 - cl) * 16, shY - 42]; h2 = [6 + (1 - cl) * 16, shY - 42]; }
      else if (dv === 6) { h1 = [-20, shY + 8 + Math.sin(dp * 3) * 5]; h2 = [20, shY + 8 - Math.sin(dp * 3) * 5]; }
      else if (dv === 7) { h1 = [-24, shY + 16 - dabs * 12]; h2 = [24, shY + 16 - dabs * 12]; }
      else if (dv === 8) { h1 = [-30, shY - 10 + Math.sin(dp) * 14]; h2 = [30, shY - 10 + Math.sin(dp + 1.5) * 14]; }
      else { h1 = [-16, shY - 20 + dsw * 10]; h2 = [16, shY - 20 - dsw * 10]; }
      line(c, [[-ax, shY], h1], armW, sleeve);
      line(c, [[ax, shY], h2], armW, sleeve);
      circ(c, h1[0], h1[1], 6.5, skin, 3);
      circ(c, h2[0], h2[1], 6.5, skin, 3);
    } else if (o.strap) {
      line(c, [[-ax, shY], [-20, shY + 24]], armW, sleeve);
      circ(c, -20, shY + 26, 6, skin, 3);
      line(c, [[ax, shY], [20, shY - 40]], armW, sleeve);
      circ(c, 20, shY - 42, 6, skin, 3);
    } else {
      const arm = walk * (run ? 8 : 3);
      line(c, [[-ax, shY], [-20 - arm, shY + 24]], armW, sleeve);
      line(c, [[ax, shY], [20 + arm, shY + 24]], armW, sleeve);
      circ(c, -21 - arm, shY + 26, 6, skin, 3);
      circ(c, 21 + arm, shY + 26, 6, skin, 3);
      if (type === 'worker' && !run) {
        rr(c, 14 + arm, shY + 26, 22, 16, 4); c.fillStyle = col.case; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
        line(c, [[20 + arm, shY + 26], [20 + arm, shY + 22], [30 + arm, shY + 22], [30 + arm, shY + 26]], 2.5, col.dark || INK);
      } else if (type === 'granny') {
        rr(c, 14 + arm, shY + 24, 18, 20, 4); c.fillStyle = look.bagCol; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
        c.beginPath(); c.arc(23 + arm, shY + 24, 6, Math.PI, 0); c.lineWidth = 2.5; c.stroke();
        circ(c, 20 + arm, shY + 30, 2, '#ff5a4e', 0); circ(c, 27 + arm, shY + 34, 2, '#ffd23e', 0);
      } else if (type === 'veteran' && !run) {
        c.save(); c.translate(-22 - arm, shY + 20); c.rotate(-0.15);
        rr(c, -10, -8, 20, 16, 2); c.fillStyle = col.paper; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
        line(c, [[-6, -3], [6, -3]], 1.8, '#8a8a96'); line(c, [[-6, 1], [6, 1]], 1.8, '#8a8a96'); line(c, [[-6, 5], [2, 5]], 1.8, '#8a8a96');
        c.restore();
      }
    }
    // 头
    c.save(); c.translate(sad ? -dir * 2 : 0, headY + (sad ? 4 : 0));
    if (sad) c.rotate(-0.08);
    if (dance && dv === 9) c.rotate(dsw * 0.22);
    else if (dance && dv === 2) c.rotate(-dsw * 0.1);
    circ(c, 0, 0, 25, skin, 4);
    if (isPlayer) {
      c.beginPath(); c.arc(0, -3, 25, Math.PI * 0.95, Math.PI * 2.05); c.closePath();
      c.fillStyle = col.cap; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
      rr(c, 8, -12, 22, 7, 3); c.fillStyle = col.cap; c.fill(); c.stroke();
      circ(c, 0, -26, 3.5, col.dark, 2);
    } else {
      drawHair(c, look);
    }
    // 脸（朝向：正面 / 后脑勺 / 侧脸）
    if (view === 'back') {
      const hc = look ? look.hairCol : '#3a3a46';
      ell(c, 0, 4, 22, 24, hc, 0);
      c.lineWidth = 3.5; c.strokeStyle = INK; c.beginPath(); c.arc(0, 0, 25, 0, Math.PI * 2); c.stroke();
      circ(c, -25, 3, 4.5, skin, 2.5); circ(c, 25, 3, 4.5, skin, 2.5);
      c.globalAlpha *= 0.35; c.lineWidth = 2; c.beginPath(); c.arc(2, -2, 8, 0.3, Math.PI * 1.6); c.stroke(); c.globalAlpha /= 0.35;
    } else if (view === 'side') {
      const sd = o.sideDir || 1;
      const hc = look ? look.hairCol : '#3a3a46';
      ell(c, -sd * 8, -2, 18, 23, hc, 0);
      c.beginPath(); c.moveTo(sd * 20, -3); c.lineTo(sd * 31, 4); c.lineTo(sd * 20, 9); c.closePath();
      c.fillStyle = skin; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
      circ(c, sd * 11, -2, 4.6, '#fff', 2); circ(c, sd * 12.5, -2, 2.3, INK, 0);
      line(c, [[sd * 6, -9], [sd * 16, -8]], 2.5, INK);
      line(c, [[sd * 15, 13], [sd * 23, 12]], 2.5, INK);
      circ(c, -sd * 4, 3, 5, skin, 2.5);
      if (look && look.glasses) line(c, [[sd * 6, -2], [sd * 17, -2]], 2, INK);
    } else {
      const fo = { ex: 9, er: 5.5 };
      let acted = true;
      if (push) { fo.brow = true; fo.mouth = 'grit'; }
      else if (happy || dance) { fo.mouth = 'open'; fo.closed = true; }
      else if (sad) { fo.mouth = 'sad'; }
      else if (run) { fo.mouth = 'o'; fo.look = dir * 2; }
      else if (o.fidget) { fo.look = (o.lookDoor || 1) * 3; fo.mouth = 'smile'; }
      else acted = false;
      if (!acted) fo.expr = isPlayer ? (o.expr != null ? o.expr : 0) : (look && look.expr != null ? look.expr : 0);
      if (look) {
        if (look.shades) fo.shades = true; else if (look.glasses) fo.glasses = true;
        if (look.mustache) fo.mustache = look.mustache;
        if (look.age <= 1) fo.er = 6;
      }
      if (type === 'strongman') { fo.brow = true; fo.er = Math.min(fo.er, 4.5); }
      face(c, 0, 2, 0.82, fo);
      if (look) {
        if (look.wrinkles) {
          c.globalAlpha *= 0.5;
          line(c, [[-17, -1], [-13, 1]], 1.5, '#8a6a5a'); line(c, [[17, -1], [13, 1]], 1.5, '#8a6a5a');
          line(c, [[-7, -15], [7, -15]], 1.5, '#8a6a5a');
          c.globalAlpha /= 0.5;
        }
        if (look.g === 1 && !look.shades) { line(c, [[-14, -3], [-17, -6]], 2, INK); line(c, [[14, -3], [17, -6]], 2, INK); }
        if (look.earrings) { circ(c, -24, 7, 2.5, '#ffd23e', 0); circ(c, 24, 7, 2.5, '#ffd23e', 0); }
      }
    }
    if (sad) sweat(c, 22, -14, t);
    if (push) { sweat(c, -20, -20, t); sweat(c, 24, -8, t + 1); }
    c.restore();
    c.restore();
  }

  /* ---------- 座位 ---------- */
  function seat(c, type, t, o = {}) {
    const col = SEAT_COL[type] || SEAT_COL.normal;
    c.save(); c.lineJoin = 'round';
    if (type === 'golden') {
      c.globalAlpha *= 0.25 + 0.1 * Math.sin(t * 3);
      circ(c, 0, -52, 58, '#ffd23e', 0);
      c.globalAlpha /= 0.25 + 0.1 * Math.sin(t * 3);
    }
    // 腿（座位抬高后仍落到地板 y=566）
    line(c, [[-32, -24], [-32, 26]], 6, P.metalD);
    line(c, [[32, -24], [32, 26]], 6, P.metalD);
    // 靠背（加高，坐下后头肩露出靠背之上，不被站立人群挡住）
    rr(c, -40, -104, 80, 72, 12); c.fillStyle = col.body; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    c.globalAlpha *= 0.4; rr(c, -32, -98, 64, 12, 6); c.fillStyle = col.light; c.fill(); c.globalAlpha /= 0.4;
    // 坐垫
    rr(c, -43, -38, 86, 17, 8); c.fillStyle = col.dark; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    c.globalAlpha *= 0.35; rr(c, -38, -36, 76, 6, 3); c.fillStyle = col.light; c.fill(); c.globalAlpha /= 0.35;
    // 扶手
    line(c, [[-43, -44], [-43, -66]], 5, P.metal);
    line(c, [[43, -44], [43, -66]], 5, P.metal);
    if (type === 'priority') heart(c, 0, -72, 1.6, '#ff5a4e');
    else if (type === 'golden') { star(c, 0, -72, 11, '#fff3c9', Math.sin(t * 2) * 0.2); star(c, -30, -110, 5, '#ffd23e', t * 2); star(c, 32, -104, 4, '#fff3c9', -t * 1.6); }
    else if (type === 'window') {
      rr(c, -12, -88, 24, 18, 4); c.fillStyle = '#c9f0ff'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
      line(c, [[0, -88], [0, -70]], 2, INK); line(c, [[-12, -79], [12, -79]], 2, INK);
    }
    if (o.hi) {
      c.globalAlpha *= 0.5 + 0.3 * Math.sin(t * 6);
      c.lineWidth = 4; c.strokeStyle = o.hi;
      rr(c, -48, -110, 96, 114, 14); c.stroke();
      c.globalAlpha /= 0.5 + 0.3 * Math.sin(t * 6);
    }
    c.restore();
  }

  /* ---------- 车厢 ---------- */
  function carriage(c, W, H, t, o = {}) {
    const door = o.door || 0;
    const scroll = o.scroll || 0;
    const stopped = o.stopped;
    const night = o.night;
    const lineCol = o.lineCol || '#ff5a4e';
    const sway = o.sway || 0;
    c.save();
    c.lineJoin = 'round'; c.lineCap = 'round';
    // 墙
    const wg = c.createLinearGradient(0, 0, 0, H);
    if (night) { wg.addColorStop(0, '#3a3170'); wg.addColorStop(0.6, '#4a3f8c'); wg.addColorStop(1, '#3e3350'); }
    else { wg.addColorStop(0, '#fdf6ee'); wg.addColorStop(0.6, P.wall); wg.addColorStop(1, P.wallD); }
    c.fillStyle = wg; c.fillRect(0, 0, W, H);
    // 天花板
    rr(c, -10, -14, W + 20, 84, 18); c.fillStyle = night ? '#2e2a5e' : '#e8e0d0'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    for (let i = 0; i < 4; i++) {
      const lx = 180 + i * 310;
      rr(c, lx, 12, 150, 20, 10); c.fillStyle = night ? '#ffe27a' : '#fffdf4'; c.fill(); c.lineWidth = 3; c.stroke();
      c.globalAlpha *= night ? 0.3 : 0.16; ell(c, lx + 75, 40, 100, 26, '#ffe27a', 0); c.globalAlpha /= night ? 0.3 : 0.16;
    }
    // 线路图
    rr(c, 300, 44, 680, 18, 9); c.fillStyle = night ? '#241f4e' : '#fffdf4'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    line(c, [[316, 53], [964, 53]], 5, lineCol);
    for (let i = 0; i < 8; i++) {
      const dx = 316 + i * 92.5;
      circ(c, dx, 53, i === (o.stationIdx || 0) ? 7 : 4.5, i === (o.stationIdx || 0) ? '#fff' : (night ? '#b9a8ff' : '#fffdf4'), 2.5);
    }
    // LED 屏
    rr(c, 540, 74, 200, 30, 8); c.fillStyle = '#2e2e40'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
    c.font = 'bold 19px "ZCOOL KuaiLe","Microsoft YaHei",sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#ffb02e';
    c.fillText(o.led || '下一站：起点站', 640, 90);
    // 人数显示屏（下一站屏右侧）：当前车厢人数 + 本站上/下车
    rr(c, 762, 64, 262, 60, 8); c.fillStyle = '#2e2e40'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold 11px "ZCOOL KuaiLe","Microsoft YaHei",sans-serif';
    c.fillStyle = '#9a9aa6'; c.fillText('当前车厢人数', 893, 74);
    c.font = 'bold 23px "ZCOOL KuaiLe","Microsoft YaHei",sans-serif';
    c.fillStyle = '#7ce8d4'; c.fillText((o.count || 0) + ' 人', 893, 93);
    c.font = 'bold 12px "ZCOOL KuaiLe","Microsoft YaHei",sans-serif';
    c.fillStyle = '#6cbf4a'; c.fillText('上车 +' + (o.boarded || 0), 828, 114);
    c.fillStyle = '#ff8a5c'; c.fillText('下车 −' + (o.alighted || 0), 958, 114);
    // 扶手横杆
    line(c, [[40, 128], [W - 40, 128]], 7, P.metal);
    line(c, [[40, 128], [W - 40, 128]], 2, '#d8e0e6');
    // 立柱
    for (const px of [232, 1048]) {
      line(c, [[px, 128], [px, 566]], 9, P.metal);
      line(c, [[px - 2, 132], [px - 2, 562]], 2, '#d8e0e6');
    }
    // 车窗
    for (const [wx, ww] of [[252, 368], [660, 368]]) {
      rr(c, wx, 152, ww, 178, 16); c.fillStyle = INK; c.fill();
      c.save();
      rr(c, wx + 6, 158, ww - 12, 166, 12); c.clip();
      if (stopped) {
        const pg = c.createLinearGradient(0, 158, 0, 324);
        if (night) { pg.addColorStop(0, '#241f4e'); pg.addColorStop(1, '#3a3170'); }
        else { pg.addColorStop(0, '#c9f0ff'); pg.addColorStop(1, '#e8f8ff'); }
        c.fillStyle = pg; c.fillRect(wx + 6, 158, ww - 12, 166);
        // 站台地面
        c.fillStyle = night ? '#3e3350' : '#d8d0c0'; c.fillRect(wx + 6, 272, ww - 12, 52);
        line(c, [[wx + 6, 272], [wx + ww - 6, 272]], 3, INK);
        c.fillStyle = night ? '#ffd23e' : '#ffb02e'; c.fillRect(wx + 6, 276, ww - 12, 5);
        // 站台柱
        for (let i = 0; i < 3; i++) {
          const px = wx + 50 + i * 130;
          rr(c, px, 170, 22, 102, 4); c.fillStyle = night ? '#4a3f8c' : '#b8c4cc'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
        }
        // 站名牌
        rr(c, wx + ww / 2 - 78, 186, 156, 40, 8); c.fillStyle = '#fffdf4'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
        circ(c, wx + ww / 2 - 56, 206, 12, lineCol, 2.5);
        c.font = 'bold 17px "ZCOOL KuaiLe","Microsoft YaHei",sans-serif'; c.fillStyle = INK; c.textAlign = 'center';
        c.fillText(o.stationName || '起点站', wx + ww / 2 + 12, 207);
      } else {
        const tg = c.createLinearGradient(0, 158, 0, 324);
        tg.addColorStop(0, P.tunnel); tg.addColorStop(1, P.tunnel2);
        c.fillStyle = tg; c.fillRect(wx + 6, 158, ww - 12, 166);
        for (let i = 0; i < 6; i++) {
          const lx = ((i * 150 - scroll * 0.9) % (ww + 150) + ww + 150) % (ww + 150) + wx - 70;
          c.globalAlpha = 0.7;
          rr(c, lx, 180 + (i % 3) * 40, 60, 6, 3); c.fillStyle = i % 2 ? '#ffe27a' : '#7fe3d2'; c.fill();
          c.globalAlpha = 0.15; rr(c, lx - 20, 176 + (i % 3) * 40, 100, 14, 7); c.fill();
          c.globalAlpha = 1;
        }
        for (let i = 0; i < 2; i++) {
          const px = ((i * 320 - scroll * 0.55) % (ww + 320) + ww + 320) % (ww + 320) + wx - 120;
          c.fillStyle = '#1a1930'; c.fillRect(px, 158, 26, 166);
        }
      }
      c.restore();
      c.lineWidth = 4; c.strokeStyle = INK; rr(c, wx, 152, ww, 178, 16); c.stroke();
      c.globalAlpha *= 0.12;
      c.beginPath(); c.moveTo(wx + 20, 320); c.lineTo(wx + 90, 160); c.lineTo(wx + 130, 160); c.lineTo(wx + 60, 320); c.closePath();
      c.fillStyle = '#fff'; c.fill(); c.globalAlpha /= 0.12;
    }
    // 车门（左右）
    for (const side of [0, 1]) {
      const dx = side ? 1072 : 72;
      const dw = 136;
      rr(c, dx - 6, 112, dw + 12, 458, 12); c.fillStyle = night ? '#2e2a5e' : '#e0d4be'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      c.save();
      rr(c, dx, 118, dw, 446, 8); c.clip();
      // 门外（站台）
      const pg2 = c.createLinearGradient(0, 118, 0, 564);
      if (night) { pg2.addColorStop(0, '#241f4e'); pg2.addColorStop(1, '#3a3170'); }
      else { pg2.addColorStop(0, '#c9f0ff'); pg2.addColorStop(1, '#e8f8ff'); }
      c.fillStyle = pg2; c.fillRect(dx, 118, dw, 446);
      c.fillStyle = night ? '#3e3350' : '#d8d0c0'; c.fillRect(dx, 470, dw, 94);
      line(c, [[dx, 470], [dx + dw, 470]], 3, INK);
      c.fillStyle = night ? '#ffd23e' : '#ffb02e'; c.fillRect(dx, 474, dw, 5);
      if (o.platformCrowd) {
        c.globalAlpha = 0.85;
        for (let i = 0; i < o.platformCrowd; i++) {
          c.save(); c.translate(dx + 34 + (i % 2) * 62, 468 + Math.floor(i / 2) * 6); c.scale(0.62, 0.62);
          person(c, ['commuter', 'worker', 'student', 'granny'][i % 4], t + i, { pose: 'stand', seed: i * 2 });
          c.restore();
        }
        c.globalAlpha = 1;
      }
      // 门板
      const open = door * (dw / 2 + 4);
      for (const ps of [0, 1]) {
        const px = ps ? dx + dw / 2 + open : dx - open;
        rr(c, px, 118, dw / 2, 446, 6); c.fillStyle = night ? '#4a3f8c' : '#cfe0e8'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
        rr(c, px + 10, 160, dw / 2 - 20, 180, 8); c.fillStyle = night ? '#241f4e' : '#a8d8f0'; c.fill(); c.lineWidth = 3; c.stroke();
        c.globalAlpha *= 0.2;
        c.beginPath(); c.moveTo(px + 14, 336); c.lineTo(px + 34, 164); c.lineTo(px + 44, 164); c.lineTo(px + 24, 336); c.closePath();
        c.fillStyle = '#fff'; c.fill(); c.globalAlpha /= 0.2;
        line(c, [[px + (ps ? 8 : dw / 2 - 8), 360], [px + (ps ? 8 : dw / 2 - 8), 400]], 5, P.metalD);
      }
      c.restore();
      c.lineWidth = 4; c.strokeStyle = INK; rr(c, dx, 118, dw, 446, 8); c.stroke();
      // 门灯
      circ(c, dx + dw / 2, 104, 7, door > 0.5 ? (Math.sin(t * 8) > 0 ? '#6cbf4a' : '#3a7a2a') : '#ff5a4e', 3);
      // 门槛警示
      c.fillStyle = '#ffd23e'; c.fillRect(dx, 560, dw, 8);
      for (let i = 0; i < 5; i++) { c.fillStyle = INK; c.fillRect(dx + 6 + i * 28, 560, 12, 8); }
    }
    // 吊环（挂在车窗前）
    for (let i = 1; i < 8; i++) {
      const sx = 150 + i * 122;
      c.save(); c.translate(sx, 128); c.rotate(Math.sin(t * 2.1 + i * 1.3) * 0.12 * (0.4 + sway));
      line(c, [[0, 0], [0, 34]], 4, P.metalD);
      c.beginPath(); c.moveTo(-11, 34); c.lineTo(11, 34); c.lineTo(0, 52); c.closePath();
      c.fillStyle = night ? '#6a5aa8' : '#ffd23e'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.arc(0, 58, 9, 0, Math.PI * 2); c.lineWidth = 5; c.strokeStyle = night ? '#8a7ac8' : '#ff8a5c'; c.stroke();
      c.lineWidth = 2; c.strokeStyle = INK; c.beginPath(); c.arc(0, 58, 12, 0, Math.PI * 2); c.stroke();
      c.restore();
    }
    // 地板
    const fg = c.createLinearGradient(0, 566, 0, H);
    fg.addColorStop(0, night ? '#3e3350' : P.floor); fg.addColorStop(1, night ? '#2e2a5e' : P.floorD);
    c.fillStyle = fg; c.fillRect(0, 566, W, H - 566);
    line(c, [[0, 566], [W, 566]], 4, INK);
    c.globalAlpha = 0.14; c.strokeStyle = INK; c.lineWidth = 2;
    for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(i * 100 - 30, 566); c.lineTo(i * 100 - 70, H); c.stroke(); }
    c.beginPath(); c.moveTo(0, 640); c.lineTo(W, 640); c.stroke();
    c.globalAlpha = 1;
    // 中央过道浅色带（柔边）
    const ag = c.createLinearGradient(240, 0, 1040, 0);
    ag.addColorStop(0, 'rgba(255,255,255,0)');
    ag.addColorStop(0.18, 'rgba(255,255,255,0.10)');
    ag.addColorStop(0.82, 'rgba(255,255,255,0.10)');
    ag.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = ag; c.fillRect(240, 578, 800, 142);
    // 爱心专座标识牌
    rr(c, 250, 340, 120, 26, 8); c.fillStyle = night ? '#4a3f8c' : '#fffdf4'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    heart(c, 268, 353, 1.2, '#ff5a4e');
    c.font = 'bold 15px "ZCOOL KuaiLe","Microsoft YaHei",sans-serif'; c.fillStyle = INK; c.textAlign = 'left';
    c.fillText('爱心专座', 284, 355);
    c.restore();
  }

  /* ---------- 扫描特效 ---------- */
  function aura(c, x, y, kind, t) {
    const cols = { green: ['#6cbf4a', '#d8ff9e'], yellow: ['#ffd23e', '#fff3c9'], red: ['#ff5a4e', '#ffc4be'], gold: ['#e8a020', '#ffe27a'] };
    const [main, light] = cols[kind] || cols.green;
    c.save();
    c.globalAlpha *= 0.3 + 0.12 * Math.sin(t * 4);
    rr(c, x - 50, y - 132, 100, 140, 16); c.fillStyle = light; c.fill();
    c.globalAlpha /= 0.3 + 0.12 * Math.sin(t * 4);
    c.lineWidth = 3.5; c.strokeStyle = main; c.setLineDash([8, 6]); c.lineDashOffset = -t * 20;
    rr(c, x - 50, y - 132, 100, 140, 16); c.stroke(); c.setLineDash([]);
    // 徽章
    circ(c, x, y - 146, 14, main, 3);
    c.font = 'bold 17px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
    c.fillText(kind === 'green' ? '✓' : kind === 'yellow' ? '?' : kind === 'red' ? '×' : '★', x, y - 145);
    c.restore();
  }
  function scanBeam(c, x, H, k) {
    c.save();
    c.globalAlpha = k;
    const g = c.createLinearGradient(x - 60, 0, x + 10, 0);
    g.addColorStop(0, '#4dd9c000'); g.addColorStop(1, '#4dd9c060');
    c.fillStyle = g; c.fillRect(x - 60, 100, 70, H - 100);
    line(c, [[x, 100], [x, H]], 4, '#4dd9c0');
    c.globalAlpha = k * 0.5;
    for (let y = 120; y < H; y += 40) line(c, [[x - 4, y], [x + 4, y]], 2, '#7ce8d4');
    c.restore();
  }

  /* ---------- UI 小图 ---------- */
  function icon(cv, kind) {
    const c = cv.getContext('2d');
    const s = cv.width / 72;
    c.clearRect(0, 0, cv.width, cv.height);
    c.save(); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    if (kind === 'shop') {
      rr(c, 14, 26, 44, 36, 6); c.fillStyle = '#c9f0ff'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
      rr(c, 20, 32, 14, 12, 3); c.fillStyle = '#5aa7e8'; c.fill(); c.stroke();
      rr(c, 38, 32, 14, 12, 3); c.fillStyle = '#ff9eb5'; c.fill(); c.stroke();
      rr(c, 20, 48, 32, 8, 3); c.fillStyle = '#ffd23e'; c.fill(); c.stroke();
      rr(c, 10, 14, 52, 12, 5); c.fillStyle = '#ff5a4e'; c.fill(); c.stroke();
      c.font = 'bold 10px sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('UPGRADE', 36, 23);
    } else if (kind === 'trophy') {
      c.beginPath(); c.moveTo(22, 14); c.lineTo(50, 14); c.lineTo(48, 34); c.quadraticCurveTo(36, 44, 24, 34); c.closePath();
      c.fillStyle = '#ffd23e'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.arc(18, 22, 8, Math.PI * 0.5, Math.PI * 1.5); c.lineWidth = 4; c.stroke();
      c.beginPath(); c.arc(54, 22, 8, -Math.PI * 0.5, Math.PI * 0.5); c.stroke();
      line(c, [[36, 42], [36, 50]], 5);
      rr(c, 24, 50, 24, 8, 3); c.fillStyle = '#e8b06b'; c.fill(); c.lineWidth = 3.5; c.stroke();
      star(c, 36, 26, 8, '#fff3c9', 0);
    } else if (kind === 'radar') {
      circ(c, 36, 38, 24, '#2e2e40', 3.5);
      c.strokeStyle = '#4dd9c0'; c.lineWidth = 2;
      for (const r of [8, 15, 22]) { c.beginPath(); c.arc(36, 38, r, 0, Math.PI * 2); c.stroke(); }
      c.beginPath(); c.moveTo(36, 38); c.lineTo(54, 24); c.lineWidth = 3; c.stroke();
      circ(c, 46, 30, 3, '#7ce8d4', 0); circ(c, 28, 46, 2.5, '#6cbf4a', 0);
      rr(c, 30, 60, 12, 6, 3); c.fillStyle = P.metal; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    } else if (kind === 'dumbbell') {
      line(c, [[20, 36], [52, 36]], 7, P.metal);
      for (const x of [14, 22, 50, 58]) { rr(c, x - 4, 22, 8, 28, 3); c.fillStyle = x < 36 ? '#ff5a4e' : '#ff8a5c'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
    } else if (kind === 'bolt') {
      c.beginPath(); c.moveTo(40, 8); c.lineTo(22, 38); c.lineTo(34, 38); c.lineTo(28, 64); c.lineTo(50, 30); c.lineTo(37, 30); c.closePath();
      c.fillStyle = '#ffd23e'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
    } else if (kind === 'battery') {
      rr(c, 16, 24, 40, 26, 6); c.fillStyle = '#6cbf4a'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
      rr(c, 56, 32, 6, 10, 2); c.fillStyle = P.metal; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(38, 28); c.lineTo(30, 38); c.lineTo(36, 38); c.lineTo(32, 46); c.lineTo(42, 35); c.lineTo(36, 35); c.closePath();
      c.fillStyle = '#fff3c9'; c.fill();
    } else if (kind === 'shoe') {
      c.beginPath(); c.moveTo(12, 48); c.quadraticCurveTo(12, 30, 26, 28); c.lineTo(34, 36); c.quadraticCurveTo(50, 40, 60, 46); c.quadraticCurveTo(64, 52, 58, 54); c.lineTo(16, 54); c.quadraticCurveTo(10, 52, 12, 48); c.closePath();
      c.fillStyle = '#ff8a5c'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
      line(c, [[12, 50], [60, 50]], 4, '#fff');
      line(c, [[26, 32], [32, 38]], 2.5, INK); line(c, [[30, 30], [36, 36]], 2.5, INK);
      star(c, 52, 22, 6, '#ffd23e', 0.3);
    } else if (kind === 'clover') {
      for (const [dx, dy] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) circ(c, 36 + dx, 34 + dy, 9, '#6cbf4a', 3);
      line(c, [[36, 40], [40, 62]], 4, '#4a9a30');
      circ(c, 36, 34, 4, '#d8ff9e', 0);
    } else if (kind === 'seat') {
      c.save(); c.translate(36, 62); c.scale(0.62, 0.62); seat(c, 'normal', 0.8, {}); c.restore();
    } else if (kind === 'heart') {
      heart(c, 36, 38, 3.4, '#ff5a4e');
    } else if (kind === 'audio') {
      rr(c, 12, 26, 24, 34, 6); c.fillStyle = '#5aa7e8'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
      circ(c, 24, 45, 8, '#fffdf4', 3); circ(c, 24, 45, 3, '#33323e', 0);
      circ(c, 24, 33, 3.5, '#ffd23e', 2.5);
      c.strokeStyle = '#4dd9c0'; c.lineWidth = 3;
      c.beginPath(); c.arc(40, 43, 8, -0.7, 0.7); c.stroke();
      c.beginPath(); c.arc(40, 43, 14, -0.7, 0.7); c.stroke();
      line(c, [[56, 34], [56, 14]], 4, INK);
      c.beginPath(); c.moveTo(56, 14); c.quadraticCurveTo(64, 18, 66, 25); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      ell(c, 51, 35, 6, 4.5, '#ff8a5c', 3);
    } else {
      circ(c, 36, 36, 24, '#4dd9c0', 3.5);
      c.font = 'bold 34px sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 3; c.strokeStyle = INK; c.strokeText('?', 36, 38); c.fillText('?', 36, 38);
    }
    c.restore();
  }
  function portrait(cv, type) {
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    c.save(); c.translate(cv.width / 2, cv.height * 0.96); c.scale(cv.width / 150, cv.width / 150);
    person(c, type, 0.8, { pose: 'stand' });
    c.restore();
  }
  function mascot(cv, t) {
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    const s = cv.width / 300;
    c.save(); c.scale(s, s);
    c.save(); c.translate(150, 268); c.scale(0.9, 0.9); seat(c, 'golden', t, {}); c.restore();
    c.save(); c.translate(84, 272); person(c, 'player', t, { pose: 'push', dir: 1 }); c.restore();
    c.save(); c.translate(218, 272); person(c, 'fitness', t + 1, { pose: 'push', dir: -1, flip: true }); c.restore();
    star(c, 150, 120, 12, '#ffd23e', t);
    c.restore();
  }
  function cast(cv, t) {
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    const s = cv.width / 900;
    c.save(); c.scale(s, s);
    c.save(); c.translate(450, 292); c.scale(1.1, 1.1); seat(c, 'golden', t, {}); c.restore();
    c.save(); c.translate(120, 288); c.scale(1.35, 1.35); person(c, 'granny', t, { pose: 'stand' }); c.restore();
    c.save(); c.translate(260, 290); c.scale(1.4, 1.4); person(c, 'player', t + 1, { pose: 'happy' }); c.restore();
    c.save(); c.translate(620, 290); c.scale(1.4, 1.4); person(c, 'worker', t + 2, { pose: 'run', dir: -1, flip: true }); c.restore();
    c.save(); c.translate(770, 292); c.scale(1.35, 1.35); person(c, 'strongman', t + 3, { pose: 'push', dir: -1, flip: true }); c.restore();
    c.restore();
  }
  function thumb(cv, lv) {
    const c = cv.getContext('2d');
    const W = cv.width, H = cv.height, s = W / 380;
    c.save(); c.scale(s, s);
    const h = H / s;
    const night = lv.night;
    const g = c.createLinearGradient(0, 0, 0, h);
    if (night) { g.addColorStop(0, '#241f4e'); g.addColorStop(1, '#4a3f8c'); }
    else { g.addColorStop(0, '#fdf6ee'); g.addColorStop(1, '#e0d4be'); }
    c.fillStyle = g; c.fillRect(0, 0, 380, h);
    // 顶部线路色带
    rr(c, 0, 0, 380, 34, 0); c.fillStyle = lv.color; c.fill();
    c.lineWidth = 3; c.strokeStyle = INK; line(c, [[0, 34], [380, 34]], 3, INK);
    circ(c, 26, 17, 12, '#fff', 2.5);
    c.font = 'bold 16px sans-serif'; c.fillStyle = lv.color; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(lv.num, 26, 18);
    c.font = 'bold 16px "ZCOOL KuaiLe","Microsoft YaHei",sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'left';
    c.fillText(lv.name, 46, 18);
    // 窗
    for (const wx of [30, 200]) {
      rr(c, wx, 48, 150, 52, 8); c.fillStyle = night ? '#241f4e' : '#a8d8f0'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
      if (!night) { c.globalAlpha = 0.4; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(wx + 14, 96); c.lineTo(wx + 40, 52); c.lineTo(wx + 56, 52); c.lineTo(wx + 30, 96); c.closePath(); c.fill(); c.globalAlpha = 1; }
    }
    // 座位排
    for (let i = 0; i < 5; i++) {
      c.save(); c.translate(60 + i * 66, 178); c.scale(0.62, 0.62);
      seat(c, i === 2 && lv.golden ? 'golden' : i === 0 ? 'priority' : 'normal', 1, {});
      c.restore();
    }
    // 人物
    const foe = lv.foe || 'commuter';
    c.save(); c.translate(96, 200); c.scale(0.78, 0.78); person(c, 'player', 1, { pose: 'run', dir: 1 }); c.restore();
    c.save(); c.translate(250, 202); c.scale(foe === 'strongman' ? 0.62 : 0.78, foe === 'strongman' ? 0.62 : 0.78); person(c, foe, 1.4, { pose: 'push', dir: -1, flip: true }); c.restore();
    c.restore();
  }
  function deco(cv, t) {
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    const s = cv.width / 560;
    c.save(); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    // 轨道
    line(c, [[20, 168], [540, 168]], 5, P.metalD);
    line(c, [[20, 158], [540, 158]], 5, P.metalD);
    for (let i = 0; i < 12; i++) line(c, [[30 + i * 46, 152], [30 + i * 46, 174]], 4, '#a9744f');
    // 可爱车头
    c.save(); c.translate(150 + Math.sin(t * 1.2) * 6, 118);
    rr(c, -90, -56, 180, 96, 26); c.fillStyle = '#4dd9c0'; c.fill(); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
    rr(c, -90, -56, 180, 30, 26); c.fillStyle = '#2bb39c'; c.fill();
    rr(c, -64, -40, 52, 36, 10); c.fillStyle = '#c9f0ff'; c.fill(); c.lineWidth = 3.5; c.stroke();
    rr(c, 12, -40, 52, 36, 10); c.fillStyle = '#c9f0ff'; c.fill(); c.stroke();
    face(c, 0, 8, 0.7, { ex: 26, er: 5, mouth: 'smile' });
    circ(c, -70, 26, 8, '#ffd23e', 3); circ(c, 70, 26, 8, '#ffd23e', 3);
    rr(c, -20, -70, 40, 16, 6); c.fillStyle = '#ff5a4e'; c.fill(); c.lineWidth = 3; c.stroke();
    for (const wx of [-52, 52]) { circ(c, wx, 44, 12, '#3a3a46', 3.5); circ(c, wx, 44, 4, P.metal, 2); }
    c.restore();
    // 信号灯
    line(c, [[420, 168], [420, 60]], 6, P.metalD);
    rr(c, 404, 30, 32, 52, 10); c.fillStyle = '#3a3a46'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
    circ(c, 420, 46, 8, Math.sin(t * 2) > 0 ? '#ff5a4e' : '#7a3b3b', 2.5);
    circ(c, 420, 68, 8, Math.sin(t * 2) > 0 ? '#3a7a2a' : '#6cbf4a', 2.5);
    // 等车小人
    c.save(); c.translate(490, 160); c.scale(0.8, 0.8); person(c, 'granny', t, { pose: 'stand' }); c.restore();
    c.save(); c.translate(30, 162); c.scale(0.8, 0.8); person(c, 'student', t + 1, { pose: 'stand', strap: false }); c.restore();
    star(c, 320, 50, 12, '#ffd23e', Math.sin(t) * 0.2);
    c.restore();
  }

  return { INK, P, SEAT_COL, TYPE_COL, CLOTH_COLS, rr, ell, circ, line, face, star, heart, sweat, makeLook, defaultLook, person, seat, carriage, aura, scanBeam, icon, portrait, mascot, cast, thumb, deco };
})();