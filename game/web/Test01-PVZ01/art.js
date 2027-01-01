/* ============ 果灵守卫 · 程序化可爱卡通美术 ============ */
'use strict';
const ART = (() => {
  const INK = '#33323e';
  const P = {
    sunflower: { petal: '#ffd23e', center: '#fff3c9', stem: '#6cbf4a' },
    berry:     { body: '#5aa7e8', dark: '#3d7fc0', leaf: '#6cbf4a' },
    coconut:   { body: '#a9744f', dark: '#8a5a3b', light: '#c99a6b' },
    banana:    { body: '#ffd94a', dark: '#e8b020', band: '#ff5a4e', glove: '#ff8a5c' },
    ice:       { body: '#7fe3d2', dark: '#3dbfa8', stripe: '#2bb39c' },
    chili:     { body: '#ff5a4e', dark: '#d63a30', stem: '#6cbf4a' },
    shroom:    { cap: '#b98ae8', dark: '#8a5fc0', spot: '#f0e0ff', stem: '#f5ead8' },
    chomper:   { body: '#6cbf4a', dark: '#4a9a30', mouth: '#7a3b3b', lip: '#ff8a5c' },
    lightning: { bulb: '#ffd23e', glow: '#fff3c9', stem: '#6cbf4a', spark: '#7fe3d2' },
    melon:     { body: '#4a9a30', stripe: '#2e7a1e', arm: '#8a5a2b', basket: '#c99a6b' },
    torch:     { body: '#a9744f', dark: '#8a5a3b', ring: '#c99a6b', flame: '#ff8a5c', flame2: '#ffd23e' },
    magnet:    { cap: '#ff5a4e', dark: '#d63a30', spot: '#fff3c9', stem: '#f5ead8', metal: '#b8c4cc' },
    three:     { body: '#6cbf4a', dark: '#4a9a30', leaf: '#8fc452' },
    zbasic:    { head: '#9fb8a4', body: '#4a6fa5', dark: '#3a5a8c' },
    zrabbit:   { hood: '#fdf6ee', inner: '#ff9eb5' },
    zsheep:    { wool: '#fdf6ee', horn: '#e8b06b' },
    zpot:      { pot: '#b8c4cc', dark: '#8fa0ac' },
    zking:     { robe: '#8a6fc9', dark: '#6a4fa9', crown: '#ffd23e' },
    zcone:     { cone: '#ff8a5c', dark: '#e0603a', stripe: '#fff3c9' },
    zvault:    { pole: '#b8c4cc', band: '#ff5a4e' },
    znews:     { paper: '#fdf6ee', print: '#8a8a96' },
    zshield:   { shield: '#4dd9c0', dark: '#2bb39c', rim: '#b8c4cc' },
    zgarg:     { body: '#5a4a6a', dark: '#3e3350', head: '#7a8a7e', hammer: '#8a5a2b' },
    zimp:      { body: '#ff9eb5', dark: '#e07a95' },
    zpogo:     { helmet: '#ff5a4e', dark: '#d63a30', stick: '#b8c4cc', spring: '#8fa0ac' },
    zdancer:   { suit: '#ff4f9a', dark: '#d63a7a', afro: '#3a3a46', chain: '#ffd23e' },
    zcatapult: { wood: '#a9744f', dark: '#8a5a3b', ball: '#e8843a', line: '#8a4a1e' },
    zyeti:     { fur: '#fdf6ee', dark: '#d8d0c0', face: '#7fe3d2', ice: '#bff4ea' },
    twin:      { petal: '#ffd23e', center: '#fff3c9', stem: '#6cbf4a' },
    sunshroom: { cap: '#ffd23e', dark: '#e8a020', spot: '#fff3c9', stem: '#f5ead8' },
    iceshroom: { cap: '#7fe3d2', dark: '#3dbfa8', spot: '#eafffb', stem: '#f5ead8' },
    doom:      { cap: '#8a5fc0', dark: '#5a3a8a', spot: '#ff5a4e', stem: '#3a3a46' },
    kernel:    { body: '#ffd94a', dark: '#e8b020', husk: '#6cbf4a' },
    winter:    { body: '#7fe3d2', stripe: '#3dbfa8', arm: '#8a5a2b', basket: '#c99a6b' },
    scaredy:   { cap: '#b98ae8', dark: '#8a5fc0', spot: '#f0e0ff', stem: '#f5ead8' },
    fume:      { cap: '#8a5fc0', dark: '#5a3a8a', spot: '#d8b8f0', stem: '#f5ead8' },
    cactus:    { body: '#6cbf4a', dark: '#4a9a30', spike: '#f0e0ff', flower: '#ff9eb5' },
    blover:    { leaf: '#6cbf4a', dark: '#4a9a30', stem: '#8fc452' },
    garlic:    { body: '#f5ead8', dark: '#d8d0c0', tip: '#c9f0a0' },
    pumpkin:   { body: '#ff8a5c', dark: '#e0603a', rib: '#d6543a' },
    umbrella:  { leaf: '#6cbf4a', dark: '#4a9a30', stem: '#8fc452', spot: '#c9f0a0' },
    spikeweed: { body: '#8ed14a', dark: '#5da53f', spike: '#f0e0ff' },
    spikerock: { body: '#b8c4cc', dark: '#8fa0ac', spike: '#f0e0ff' },
    star:      { body: '#ffd23e', dark: '#e8a020', face: '#fff3c9' },
    gatling:   { body: '#4a9a30', dark: '#2e7a1e', barrel: '#8fa0ac', helmet: '#6cbf4a' },
    goldmagnet:{ cap: '#ffd23e', dark: '#e8a020', spot: '#fff3c9', stem: '#f5ead8', metal: '#ffd23e' },
    cob:       { body: '#ffd94a', dark: '#e8b020', husk: '#6cbf4a' },
    tallnut:   { body: '#a9744f', dark: '#8a5a3b', light: '#c99a6b' },
    zbucket:   { bucket: '#b8c4cc', dark: '#8fa0ac' },
    zfootball: { helm: '#ff5a4e', dark: '#d63a30', jersey: '#4a6fa5', stripe: '#fff3c9' },
    zscreen:   { screen: '#b8c4cc', dark: '#8fa0ac', mesh: '#8fa0ac' },
    zmummy:    { wrap: '#f5ead8', dark: '#d8d0c0' },
    zballoon:  { balloon: '#ff9eb5', dark: '#e07a95', string: '#8a8a96' },
    zjack:     { box: '#ff5a4e', dark: '#d63a30', lid: '#ffd23e', spring: '#b8c4cc' },
    zbungee:   { cord: '#8a8a96', harness: '#ff8a5c' },
    zzomboni:  { body: '#7fe3d2', dark: '#3dbfa8', wheel: '#3a3a46', ice: '#bff4ea' },
    zflag:     { flag: '#ff5a4e', pole: '#8a5a2b' },
    zdigger:   { helmet: '#ffd23e', dark: '#e8a020', pick: '#8a5a2b', dirt: '#c9a06a' },
    zzomboss:  { mech: '#8fa0ac', dark: '#5a6a76', glow: '#ff5a4e', glass: '#7fe3d2' },
    blush: '#ff9eb5',
  };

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
  // 可爱脸：大眼+高光+腮红+嘴
  function face(c, x, y, s, o = {}) {
    const ex = o.ex || 11 * s, ey = o.ey || 0;
    const er = (o.er || 7) * s;
    for (const side of [-1, 1]) {
      const cx = x + side * ex, cy = y + ey;
      ell(c, cx, cy, er, er * 1.15, '#fff', 3 * s);
      const pr = er * 0.45;
      circ(c, cx + (o.look || 0) * s, cy + er * 0.15, pr, INK, 0);
      circ(c, cx + (o.look || 0) * s - pr * 0.3, cy + er * 0.15 - pr * 0.35, pr * 0.32, '#fff', 0);
    }
    if (o.blush !== false) {
      c.globalAlpha *= 0.75;
      ell(c, x - ex - 8 * s, y + 9 * s, 5.5 * s, 3.5 * s, P.blush, 0);
      ell(c, x + ex + 8 * s, y + 9 * s, 5.5 * s, 3.5 * s, P.blush, 0);
      c.globalAlpha /= 0.75;
    }
    c.lineWidth = 3 * s; c.strokeStyle = INK; c.lineCap = 'round';
    c.beginPath();
    if (o.mouth === 'open') { c.ellipse(x, y + 12 * s, 6 * s, 7 * s, 0, 0, Math.PI * 2); c.fillStyle = '#7a3b3b'; c.fill(); c.stroke(); }
    else if (o.mouth === 'sad') { c.arc(x, y + 16 * s, 6 * s, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
    else if (o.mouth === 'angry') { c.moveTo(x - 6 * s, y + 13 * s); c.lineTo(x + 6 * s, y + 11 * s); c.stroke(); }
    else if (o.mouth === 'o') { circ(c, x, y + 13 * s, 4 * s, '#7a3b3b', 3 * s); }
    else { c.arc(x, y + 9 * s, 7 * s, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); }
    if (o.brow) {
      line(c, [[x - ex - 5 * s, y - 12 * s], [x - ex + 5 * s, y - 8 * s]], 3 * s);
      line(c, [[x + ex + 5 * s, y - 12 * s], [x + ex - 5 * s, y - 8 * s]], 3 * s);
    }
  }
  function leaf(c, x, y, r, rot, col) {
    c.save(); c.translate(x, y); c.rotate(rot || 0);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r, -r * 0.9, r * 2, 0); c.quadraticCurveTo(r, r * 0.5, 0, 0);
    c.fillStyle = col || P.sunflower.stem; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
    c.restore();
  }
  function stem(c, h) {
    line(c, [[0, 0], [0, -h * 0.42]], 7, P.sunflower.stem);
    leaf(c, -2, -h * 0.16, 12, Math.PI * 0.85);
    leaf(c, 2, -h * 0.12, 12, Math.PI * 0.15);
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

  /* ---------- 植物 ---------- */
  function plant(c, type, t, o = {}) {
    const bob = Math.sin(t * 2.4 + (o.seed || 0)) * 3;
    const act = o.act || 0; // 0..1 动作强度
    c.save();
    c.lineJoin = 'round'; c.lineCap = 'round';
    if (o.hp !== undefined && o.hp < 0.4 && type !== 'chili') c.globalAlpha *= 0.92;
    switch (type) {
      case 'sunflower': {
        stem(c, 78);
        c.save(); c.translate(0, -62 + bob); c.rotate(Math.sin(t * 1.6) * 0.06);
        for (let i = 0; i < 12; i++) {
          c.save(); c.rotate(Math.PI / 6 * i + t * 0.15);
          ell(c, 0, -30, 9, 15, P.sunflower.petal, 3.5);
          c.restore();
        }
        circ(c, 0, 0, 24, P.sunflower.center, 4);
        face(c, 0, -2, 0.82, { ex: 9, er: 5.5 });
        c.restore();
        break;
      }
      case 'berry': {
        stem(c, 70);
        c.save(); c.translate(0, -52 + bob);
        const rec = act * 6;
        circ(c, -rec * 0.4, 0, 27, P.berry.body, 4);
        c.save(); c.globalAlpha *= 0.35; circ(c, -8 - rec * 0.4, -8, 9, '#fff', 0); c.restore();
        leaf(c, -4, -26, 13, -Math.PI * 0.55);
        // 炮口
        c.save(); c.translate(20 - rec, -2);
        rr(c, 0, -9, 20 + act * 5, 18, 8); c.fillStyle = P.berry.dark; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        ell(c, 20 + act * 5, 0, 5, 8, '#2e5f96', 3.5);
        c.restore();
        face(c, -4 - rec * 0.4, -4, 0.8, { ex: 8, er: 5, look: 2, brow: act > 0.3 });
        c.restore();
        break;
      }
      case 'coconut': {
        c.save(); c.translate(0, bob * 0.5);
        rr(c, -30, -74, 60, 74, 26); c.fillStyle = P.coconut.body; c.fill(); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
        c.save(); c.globalAlpha *= 0.3; ell(c, -12, -56, 10, 14, P.coconut.light, 0); c.restore();
        circ(c, -8, -66, 3.4, P.coconut.dark, 0); circ(c, 6, -68, 3.4, P.coconut.dark, 0); circ(c, -1, -60, 3.4, P.coconut.dark, 0);
        face(c, 0, -34, 0.95, { ex: 11, er: 6, mouth: o.hp < 0.4 ? 'sad' : 'smile' });
        if (o.hp < 0.66) line(c, [[-24, -50], [-14, -42], [-20, -32]], 3, P.coconut.dark);
        if (o.hp < 0.33) line(c, [[22, -58], [12, -46], [20, -36], [12, -24]], 3, P.coconut.dark);
        c.restore();
        break;
      }
      case 'banana': {
        c.save(); c.translate(0, bob * 0.6);
        // 香蕉身体（弯月）
        c.beginPath();
        c.moveTo(-16, -6);
        c.quadraticCurveTo(-34, -46, -12, -76);
        c.quadraticCurveTo(-2, -84, 4, -74);
        c.quadraticCurveTo(-12, -44, 6, -10);
        c.quadraticCurveTo(0, -2, -16, -6);
        c.closePath();
        c.fillStyle = P.banana.body; c.fill(); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
        rr(c, -14, -84, 12, 10, 4); c.fillStyle = P.banana.dark; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
        // 头带
        line(c, [[-24, -62], [-2, -66]], 7, P.banana.band);
        line(c, [[-24, -62], [-34, -54]], 5, P.banana.band);
        face(c, -12, -48, 0.72, { ex: 7, er: 4.5, look: 2, brow: true, mouth: 'angry' });
        // 拳套
        const punch = act * 26;
        circ(c, 16 + punch, -34, 13, P.banana.glove, 4);
        circ(c, 8 + punch * 0.4, -18, 11, P.banana.glove, 4);
        c.restore();
        break;
      }
      case 'ice': {
        stem(c, 66);
        c.save(); c.translate(0, -50 + bob);
        ell(c, 0, 0, 28, 24, P.ice.body, 4);
        c.save(); c.beginPath(); c.ellipse(0, 0, 26, 22, 0, 0, Math.PI * 2); c.clip();
        for (let i = -2; i <= 2; i++) line(c, [[i * 12 - 6, -24], [i * 12 + 4, 24]], 5, P.ice.stripe);
        c.restore();
        // 冰晶
        c.save(); c.translate(0, -26); c.rotate(t * 0.8);
        for (let i = 0; i < 3; i++) { c.rotate(Math.PI / 3); line(c, [[0, -10], [0, 10]], 3, '#bff4ea'); }
        c.restore();
        face(c, 0, -2, 0.8, { ex: 9, er: 5, look: 2 });
        c.restore();
        break;
      }
      case 'chili': {
        const ch = o.fuse || 0;
        const grow = 1 + 0.45 * Math.min(1, ch / 0.18);
        const shake = ch > 0.15 ? (ch - 0.15) / 0.85 : 0;
        const jx = Math.sin(t * 55) * 4 * shake, jy = Math.cos(t * 47) * 3 * shake;
        c.save(); c.scale(grow, grow); c.translate(jx, bob * 0.4 + jy);
        c.beginPath();
        c.moveTo(0, -70);
        c.quadraticCurveTo(30, -62, 26, -30);
        c.quadraticCurveTo(22, -6, 0, -4);
        c.quadraticCurveTo(-22, -6, -26, -30);
        c.quadraticCurveTo(-30, -62, 0, -70);
        c.closePath();
        c.fillStyle = P.chili.body; c.fill(); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
        rr(c, -6, -82, 12, 14, 5); c.fillStyle = P.chili.stem; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
        face(c, 0, -38, 0.85, { ex: 10, er: 5.5, brow: true, mouth: 'angry' });
        if (ch) { c.globalAlpha *= 0.25 + ch * 0.3; circ(c, 0, -40, 40 + ch * 26, '#ff8a5c', 0); c.globalAlpha /= 0.25 + ch * 0.3; star(c, 0, -88, 8 + ch * 9 + Math.sin(t * 30) * 3, '#ffd23e', t * 6); }
        c.restore();
        break;
      }
      case 'shroom': {
        c.save(); c.scale(0.92, 0.92); c.translate(0, bob * 0.5);
        rr(c, -12, -34, 24, 34, 10); c.fillStyle = P.shroom.stem; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        c.save(); c.translate(0, -34 - act * 3);
        c.beginPath(); c.moveTo(-34, 4); c.quadraticCurveTo(-36, -34, 0, -38); c.quadraticCurveTo(36, -34, 34, 4); c.quadraticCurveTo(0, 12, -34, 4); c.closePath();
        c.fillStyle = P.shroom.cap; c.fill(); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
        circ(c, -14, -16, 6, P.shroom.spot, 0); circ(c, 10, -22, 5, P.shroom.spot, 0); circ(c, 21, -6, 4, P.shroom.spot, 0);
        c.restore();
        face(c, 0, -16, 0.6, { ex: 7, er: 4.5, look: 1, mouth: act > 0.3 ? 'o' : 'smile' });
        if (act > 0.35) { c.globalAlpha *= act * 0.55; circ(c, 26, -26, 8 * act, '#d8b8f0', 0); circ(c, 34, -20, 5 * act, '#d8b8f0', 0); c.globalAlpha /= act * 0.55; }
        c.restore();
        break;
      }
      case 'chomper': {
        stem(c, 52);
        const lunge = o.lunge || 0;
        const ldx = (o.lungeDx || 0) * lunge;
        if (ldx > 2) {
          const hy = -46 + bob - ldx * 0.05;
          c.save(); c.lineCap = 'round';
          c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(ldx * 0.5, -32, ldx, hy);
          c.lineWidth = 13; c.strokeStyle = INK; c.stroke();
          c.lineWidth = 8; c.strokeStyle = P.chomper.body; c.stroke();
          c.restore();
        }
        c.save(); c.translate(act * 12 + ldx, -46 + bob - ldx * 0.05);
        const chew = o.chew || 0;
        const open = chew > 0 ? 0.1 + Math.abs(Math.sin(t * 9)) * 0.05 : 0.34 + Math.sin(t * 2.2) * 0.1 + act * 0.45;
        circ(c, 0, 0, 30, P.chomper.body, 4.5);
        leaf(c, -6, -28, 14, -Math.PI * 0.5);
        // 大嘴
        c.beginPath(); c.moveTo(4, 0); c.arc(4, 0, 30, -open, open); c.closePath();
        c.fillStyle = P.chomper.mouth; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        c.fillStyle = '#fff';
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
          const a = s * open * (0.3 + i * 0.3);
          const tx = 4 + Math.cos(a) * 27, ty = Math.sin(a) * 27;
          c.beginPath(); c.moveTo(tx, ty);
          c.lineTo(tx - Math.cos(a) * 8 - Math.sin(a) * 4 * s, ty - Math.sin(a) * 8 + Math.cos(a) * 4 * s);
          c.lineTo(tx - Math.cos(a) * 8 + Math.sin(a) * 4 * s, ty - Math.sin(a) * 8 - Math.cos(a) * 4 * s);
          c.closePath(); c.fill();
        }
        // 嘴唇
        c.lineWidth = 5; c.strokeStyle = P.chomper.lip;
        c.beginPath(); c.arc(4, 0, 31, -open - 0.12, -open + 0.05); c.stroke();
        c.beginPath(); c.arc(4, 0, 31, open - 0.05, open + 0.12); c.stroke();
        face(c, -10, -8, 0.62, { ex: 6.5, er: 4.5, look: 2, mouth: chew > 0 ? 'smile' : 'angry', brow: chew <= 0 });
        if (chew > 0) { c.globalAlpha *= 0.85; ell(c, -4, 12, 15 + Math.sin(t * 9) * 2, 11, P.chomper.dark, 0); c.globalAlpha /= 0.85; }
        c.restore();
        break;
      }
      case 'lightning': {
        stem(c, 58);
        c.save(); c.translate(0, -56 + bob);
        leaf(c, -4, -4, 16, -Math.PI * 0.78, P.lightning.stem);
        leaf(c, 4, 0, 16, -Math.PI * 0.22, P.lightning.stem);
        const glow = 0.5 + 0.5 * Math.sin(t * 5);
        c.globalAlpha *= 0.2 + glow * 0.18 + act * 0.2; circ(c, 0, -14, 22 + act * 7, P.lightning.bulb, 0); c.globalAlpha /= 0.2 + glow * 0.18 + act * 0.2;
        circ(c, 0, -14, 15, P.lightning.bulb, 4);
        line(c, [[-5, -19], [0, -12], [5, -19]], 2.5, '#e8a020');
        if (act > 0.3 || glow > 0.82) { star(c, 16, -27, 5 + act * 4, P.lightning.glow, t * 7); star(c, -15, -25, 4 + act * 3, P.lightning.spark, -t * 6); }
        face(c, 0, -12, 0.5, { ex: 6, er: 4, look: 1, mouth: act > 0.3 ? 'o' : 'smile', blush: false });
        c.restore();
        break;
      }
      case 'melon': {
        stem(c, 38);
        c.save(); c.translate(0, -32 + bob * 0.5);
        c.save(); c.rotate(-0.55 + act * 1.0);
        line(c, [[0, 0], [34, -16]], 7, P.melon.arm);
        c.save(); c.translate(34, -16); c.rotate(act * 2);
        circ(c, 0, 0, 16, P.melon.body, 4);
        c.save(); c.beginPath(); c.arc(0, 0, 14, 0, Math.PI * 2); c.clip();
        for (let i = -1; i <= 1; i++) line(c, [[i * 9 - 3, -16], [i * 9 + 3, 16]], 4, P.melon.stripe);
        c.restore();
        c.restore();
        c.restore();
        rr(c, -21, -6, 42, 18, 8); c.fillStyle = P.melon.basket; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        line(c, [[-21, 2], [21, 2]], 3, '#a9744f');
        face(c, 0, 2, 0.55, { ex: 7, er: 4.5, look: 2, mouth: act > 0.3 ? 'o' : 'smile' });
        c.restore();
        break;
      }
      case 'torch': {
        rr(c, -20, -46, 40, 46, 8); c.fillStyle = P.torch.body; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        line(c, [[-20, -30], [20, -30]], 3, P.torch.dark);
        line(c, [[-20, -16], [20, -16]], 3, P.torch.dark);
        ell(c, 0, -46, 20, 7, P.torch.ring, 3.5);
        face(c, 0, -24, 0.6, { ex: 8, er: 4.5, mouth: act > 0.3 ? 'o' : 'smile' });
        c.save(); c.translate(0, -50);
        const fl = 1 + Math.sin(t * 9) * 0.12 + act * 0.5;
        c.scale(fl, fl);
        c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-16, -18, -4, -26); c.quadraticCurveTo(-2, -14, 4, -20); c.quadraticCurveTo(14, -12, 12, 0); c.closePath();
        c.fillStyle = P.torch.flame; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
        c.beginPath(); c.moveTo(-7, 0); c.quadraticCurveTo(-6, -12, 0, -16); c.quadraticCurveTo(6, -10, 6, 0); c.closePath();
        c.fillStyle = P.torch.flame2; c.fill();
        c.restore();
        break;
      }
      case 'magnet': {
        stem(c, 30);
        c.save(); c.translate(0, -34 + bob * 0.6);
        ell(c, 0, 6, 18, 11, P.magnet.stem, 3.5);
        c.beginPath(); c.arc(0, 0, 22, Math.PI, 0); c.closePath();
        c.fillStyle = P.magnet.cap; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        circ(c, -9, -10, 4, P.magnet.spot, 0); circ(c, 7, -14, 3, P.magnet.spot, 0);
        face(c, 0, 5, 0.55, { ex: 7, er: 4, mouth: act > 0.3 ? 'o' : 'smile' });
        c.save(); c.translate(0, -26); c.rotate(Math.sin(t * 2) * 0.1 + act * 0.4);
        c.beginPath(); c.arc(0, 0, 12, Math.PI, 0); c.lineWidth = 9; c.strokeStyle = P.magnet.metal; c.stroke();
        c.lineWidth = 3; c.strokeStyle = INK;
        c.beginPath(); c.arc(0, 0, 16.5, Math.PI, 0); c.stroke();
        c.beginPath(); c.arc(0, 0, 7.5, Math.PI, 0); c.stroke();
        rr(c, -16.5, -2, 9, 8, 2); c.fillStyle = '#ff5a4e'; c.fill(); c.stroke();
        rr(c, 7.5, -2, 9, 8, 2); c.fillStyle = '#4dd9c0'; c.fill(); c.stroke();
        c.restore();
        if (o.hold) {
          c.save(); c.translate(0, -56); c.rotate(t * 3); c.scale(0.5, 0.5);
          c.lineWidth = 4; c.strokeStyle = INK;
          if (o.hold === 'shield') { rr(c, -13, -20, 26, 40, 9); c.fillStyle = '#4dd9c0'; c.fill(); c.stroke(); }
          else if (o.hold === 'pot') { rr(c, -18, -12, 36, 20, 5); c.fillStyle = '#b8c4cc'; c.fill(); c.stroke(); }
          else if (o.hold === 'bucket') { c.beginPath(); c.moveTo(-16, 12); c.lineTo(-13, -14); c.lineTo(13, -14); c.lineTo(16, 12); c.closePath(); c.fillStyle = '#b8c4cc'; c.fill(); c.stroke(); line(c, [[-14, 0], [14, 0]], 2.5, '#8fa0ac'); }
          else if (o.hold === 'helm') { c.beginPath(); c.arc(0, 0, 16, Math.PI, 0); c.closePath(); c.fillStyle = '#ff5a4e'; c.fill(); c.stroke(); line(c, [[-16, 0], [16, 0]], 3, '#d63a30'); }
          else if (o.hold === 'screen') { rr(c, -12, -18, 24, 36, 3); c.fillStyle = '#b8c4cc'; c.fill(); c.stroke(); for (let i = -1; i <= 2; i++) line(c, [[-12, -12 + i * 8], [12, -12 + i * 8]], 1.5, '#8fa0ac'); }
          else { line(c, [[0, -16], [0, 16]], 5, '#b8c4cc'); ell(c, 0, 18, 7, 3.5, '#ff5a4e', 3); }
          c.restore();
        }
        c.restore();
        break;
      }
      case 'three': {
        stem(c, 46);
        leaf(c, -10, -14, 10, -0.5, P.three.leaf); leaf(c, 10, -10, 9, 0.6, P.three.leaf);
        for (let i = 0; i < 3; i++) {
          const hy = -40 - i * 24 + bob * (0.6 + i * 0.2);
          c.save(); c.translate(act * (i === 1 ? 2.4 : 1.6), hy);
          circ(c, 0, 0, 15, P.three.body, 4);
          ell(c, 12, 0, 8, 6, P.three.dark, 3);
          face(c, -2, -1, 0.42, { ex: 5, er: 3, look: 2, mouth: act > 0.3 ? 'o' : 'smile' });
          leaf(c, -4, -14, 6, -Math.PI * 0.6);
          c.restore();
        }
        break;
      }
      case 'twin': {
        stem(c, 70);
        for (const sx of [-16, 16]) {
          c.save(); c.translate(sx, -56 + bob * (sx < 0 ? 1 : 0.7)); c.rotate(Math.sin(t * 1.6 + sx) * 0.06);
          for (let i = 0; i < 10; i++) { c.save(); c.rotate(Math.PI / 5 * i + t * 0.15); ell(c, 0, -22, 7, 11, P.twin.petal, 3); c.restore(); }
          circ(c, 0, 0, 17, P.twin.center, 3.5);
          face(c, 0, -1, 0.6, { ex: 6.5, er: 4 });
          c.restore();
        }
        break;
      }
      case 'sunshroom': {
        const g = 0.62 + (o.grow || 0) * 0.5;
        c.save(); c.scale(g, g); c.translate(0, bob * 0.5);
        rr(c, -10, -28, 20, 28, 8); c.fillStyle = P.sunshroom.stem; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
        c.save(); c.translate(0, -28 - act * 3);
        c.beginPath(); c.moveTo(-28, 3); c.quadraticCurveTo(-30, -28, 0, -32); c.quadraticCurveTo(30, -28, 28, 3); c.quadraticCurveTo(0, 10, -28, 3); c.closePath();
        c.fillStyle = P.sunshroom.cap; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        circ(c, -11, -13, 5, P.sunshroom.spot, 0); circ(c, 9, -18, 4, P.sunshroom.spot, 0);
        c.restore();
        face(c, 0, -13, 0.55, { ex: 6.5, er: 4, mouth: act > 0.3 ? 'o' : 'smile' });
        c.restore();
        break;
      }
      case 'iceshroom': {
        const pulse = 1 + (o.fuse || 0) * 0.16 * Math.sin(t * 20);
        c.save(); c.scale(pulse, pulse); c.translate(0, bob * 0.4);
        rr(c, -11, -30, 22, 30, 9); c.fillStyle = P.iceshroom.stem; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
        c.save(); c.translate(0, -30);
        c.beginPath(); c.moveTo(-30, 3); c.quadraticCurveTo(-32, -30, 0, -34); c.quadraticCurveTo(32, -30, 30, 3); c.quadraticCurveTo(0, 10, -30, 3); c.closePath();
        c.fillStyle = P.iceshroom.cap; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        circ(c, -12, -14, 5, P.iceshroom.spot, 0); circ(c, 10, -19, 4, P.iceshroom.spot, 0);
        c.restore();
        face(c, 0, -14, 0.58, { ex: 7, er: 4.5, mouth: 'o' });
        if (o.fuse) { c.save(); c.translate(0, -42); c.rotate(t * 2); for (let i = 0; i < 3; i++) { c.rotate(Math.PI / 3); line(c, [[0, -9], [0, 9]], 2.5, '#bff4ea'); } c.restore(); }
        c.restore();
        break;
      }
      case 'doom': {
        const pulse = 1 + (o.fuse || 0) * 0.2 * Math.sin(t * 24);
        c.save(); c.scale(pulse, pulse); c.translate(0, bob * 0.3);
        rr(c, -14, -36, 28, 36, 10); c.fillStyle = P.doom.stem; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        c.save(); c.translate(0, -36);
        c.beginPath(); c.moveTo(-38, 4); c.quadraticCurveTo(-40, -40, 0, -44); c.quadraticCurveTo(40, -40, 38, 4); c.quadraticCurveTo(0, 14, -38, 4); c.closePath();
        c.fillStyle = P.doom.cap; c.fill(); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
        circ(c, -16, -18, 7, P.doom.spot, 0); circ(c, 13, -24, 6, P.doom.spot, 0); circ(c, 24, -6, 5, P.doom.spot, 0);
        c.restore();
        face(c, 0, -18, 0.62, { ex: 8, er: 5, brow: true, mouth: 'angry' });
        if (o.fuse) star(c, 0, -58, 9 + Math.sin(t * 30) * 3, '#ff5a4e', t * 6);
        c.restore();
        break;
      }
      case 'kernel': {
        stem(c, 36);
        c.save(); c.translate(0, -30 + bob * 0.5);
        c.save(); c.rotate(-0.5 + act * 1.0);
        line(c, [[0, 0], [32, -16]], 7, P.kernel.husk);
        c.save(); c.translate(32, -16); c.rotate(act * 2);
        ell(c, 0, 0, 13, 16, P.kernel.body, 4);
        for (let i = -1; i <= 1; i++) line(c, [[i * 6, -12], [i * 6, 12]], 2.5, P.kernel.dark);
        c.restore(); c.restore();
        rr(c, -20, -6, 40, 18, 8); c.fillStyle = P.kernel.husk; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        face(c, 0, 2, 0.55, { ex: 7, er: 4.5, look: 2, mouth: act > 0.3 ? 'o' : 'smile' });
        c.restore();
        break;
      }
      case 'winter': {
        stem(c, 38);
        c.save(); c.translate(0, -32 + bob * 0.5);
        c.save(); c.rotate(-0.55 + act * 1.0);
        line(c, [[0, 0], [34, -16]], 7, P.winter.arm);
        c.save(); c.translate(34, -16); c.rotate(act * 2);
        circ(c, 0, 0, 16, P.winter.body, 4);
        c.save(); c.beginPath(); c.arc(0, 0, 14, 0, Math.PI * 2); c.clip();
        for (let i = -1; i <= 1; i++) line(c, [[i * 9 - 3, -16], [i * 9 + 3, 16]], 4, P.winter.stripe);
        c.restore();
        star(c, 10, -12, 5, '#eafffb', t);
        c.restore(); c.restore();
        rr(c, -21, -6, 42, 18, 8); c.fillStyle = P.winter.basket; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        face(c, 0, 2, 0.55, { ex: 7, er: 4.5, look: 2, mouth: act > 0.3 ? 'o' : 'smile' });
        c.restore();
        break;
      }
      case 'scaredy': {
        const hide = o.hide ? 1 : 0;
        c.save(); c.scale(0.9, 0.9); c.translate(0, bob * 0.5 + hide * 16);
        rr(c, -11, -30, 22, 30, 9); c.fillStyle = P.scaredy.stem; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
        c.save(); c.translate(0, -30 + hide * 8);
        c.beginPath(); c.moveTo(-30, 3); c.quadraticCurveTo(-32, -30, 0, -34); c.quadraticCurveTo(32, -30, 30, 3); c.quadraticCurveTo(0, 10, -30, 3); c.closePath();
        c.fillStyle = P.scaredy.cap; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        circ(c, -12, -14, 5, P.scaredy.spot, 0); circ(c, 10, -19, 4, P.scaredy.spot, 0);
        c.restore();
        face(c, 0, -14, 0.55, { ex: 7, er: 4.5, mouth: hide ? 'sad' : act > 0.3 ? 'o' : 'smile', brow: hide });
        if (hide) { c.globalAlpha *= 0.45; ell(c, 0, -4, 26, 10, P.scaredy.dark, 0); c.globalAlpha /= 0.45; }
        c.restore();
        break;
      }
      case 'fume': {
        c.save(); c.translate(0, bob * 0.4);
        rr(c, -14, -34, 28, 34, 10); c.fillStyle = P.fume.stem; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        c.save(); c.translate(0, -34 - act * 3);
        c.beginPath(); c.moveTo(-34, 4); c.quadraticCurveTo(-36, -36, 0, -40); c.quadraticCurveTo(36, -36, 34, 4); c.quadraticCurveTo(0, 12, -34, 4); c.closePath();
        c.fillStyle = P.fume.cap; c.fill(); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
        circ(c, -14, -18, 6, P.fume.spot, 0); circ(c, 12, -22, 5, P.fume.spot, 0);
        c.restore();
        ell(c, 22, -20, 9, 7, P.fume.dark, 3.5);
        face(c, -2, -18, 0.58, { ex: 7, er: 4.5, look: 2, mouth: act > 0.3 ? 'o' : 'smile' });
        if (act > 0.3) { c.globalAlpha *= act * 0.5; circ(c, 34, -20, 9 * act, '#d8b8f0', 0); circ(c, 44, -18, 6 * act, '#d8b8f0', 0); c.globalAlpha /= act * 0.5; }
        c.restore();
        break;
      }
      case 'cactus': {
        c.save(); c.translate(0, bob * 0.4);
        rr(c, -30, -52, 16, 26, 8); c.fillStyle = P.cactus.body; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        rr(c, 14, -46, 16, 22, 8); c.fillStyle = P.cactus.body; c.fill(); c.stroke();
        rr(c, -16, -70, 32, 70, 14); c.fillStyle = P.cactus.body; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        line(c, [[-6, -64], [-6, -8]], 3, P.cactus.dark); line(c, [[6, -64], [6, -8]], 3, P.cactus.dark);
        for (const [sx, sy] of [[-16, -58], [16, -50], [-16, -34], [16, -26], [0, -66]]) line(c, [[sx, sy], [sx + (sx < 0 ? -6 : sx > 0 ? 6 : 0), sy - 4]], 2.5, P.cactus.spike);
        circ(c, 0, -74, 7, P.cactus.flower, 3); circ(c, 0, -74, 3, '#ffd23e', 0);
        face(c, 0, -40, 0.62, { ex: 7, er: 4.5, look: 2, mouth: act > 0.3 ? 'o' : 'smile' });
        c.restore();
        break;
      }
      case 'blover': {
        const spin = (o.fuse || 0) * t * 12;
        stem(c, 40);
        c.save(); c.translate(0, -46 + bob); c.rotate(spin);
        for (let i = 0; i < 3; i++) {
          c.save(); c.rotate(Math.PI * 2 / 3 * i);
          c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-14, -20, 0, -30); c.quadraticCurveTo(14, -20, 0, 0); c.closePath();
          c.fillStyle = P.blover.leaf; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
          c.restore();
        }
        circ(c, 0, 0, 6, P.blover.dark, 3);
        c.restore();
        break;
      }
      case 'garlic': {
        c.save(); c.translate(0, bob * 0.4);
        c.beginPath(); c.moveTo(0, -72);
        c.quadraticCurveTo(30, -60, 28, -28); c.quadraticCurveTo(26, -4, 0, -4);
        c.quadraticCurveTo(-26, -4, -28, -28); c.quadraticCurveTo(-30, -60, 0, -72); c.closePath();
        c.fillStyle = P.garlic.body; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        line(c, [[-12, -64], [-14, -10]], 2.5, P.garlic.dark); line(c, [[12, -64], [14, -10]], 2.5, P.garlic.dark);
        rr(c, -5, -82, 10, 14, 4); c.fillStyle = P.garlic.tip; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
        face(c, 0, -34, 0.8, { ex: 9, er: 5, mouth: o.hp < 0.4 ? 'sad' : 'smile' });
        c.restore();
        break;
      }
      case 'pumpkin': {
        c.save(); c.translate(0, bob * 0.3);
        ell(c, 0, -34, 34, 32, P.pumpkin.body, 4.5);
        c.save(); c.beginPath(); c.ellipse(0, -34, 32, 30, 0, 0, Math.PI * 2); c.clip();
        for (const rx of [-18, 0, 18]) { c.beginPath(); c.ellipse(rx, -34, 10, 30, 0, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = P.pumpkin.rib; c.stroke(); }
        c.restore();
        rr(c, -5, -70, 10, 12, 4); c.fillStyle = P.pumpkin.dark; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
        face(c, 0, -30, 0.7, { ex: 9, er: 5, mouth: 'smile' });
        c.restore();
        break;
      }
      case 'umbrella': {
        stem(c, 50);
        c.save(); c.translate(0, -56 + bob);
        c.beginPath(); c.moveTo(-34, 6); c.quadraticCurveTo(-36, -26, 0, -30); c.quadraticCurveTo(36, -26, 34, 6); c.quadraticCurveTo(0, -2, -34, 6); c.closePath();
        c.fillStyle = P.umbrella.leaf; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        for (const rx of [-22, -11, 0, 11, 22]) line(c, [[rx, 4], [rx * 0.5, -26]], 2.5, P.umbrella.dark);
        circ(c, 0, -30, 4, P.umbrella.spot, 2.5);
        face(c, 0, -10, 0.5, { ex: 7, er: 4, mouth: 'smile' });
        c.restore();
        break;
      }
      case 'spikeweed': {
        c.save(); c.translate(0, bob * 0.2);
        ell(c, 0, -6, 34, 10, P.spikeweed.dark, 3.5);
        for (let i = -3; i <= 3; i++) {
          const sx = i * 9;
          c.beginPath(); c.moveTo(sx - 5, -6); c.lineTo(sx, -24); c.lineTo(sx + 5, -6); c.closePath();
          c.fillStyle = P.spikeweed.body; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
        }
        c.restore();
        break;
      }
      case 'spikerock': {
        c.save(); c.translate(0, bob * 0.2);
        ell(c, 0, -6, 36, 12, P.spikerock.dark, 4);
        for (let i = -3; i <= 3; i++) {
          const sx = i * 10;
          c.beginPath(); c.moveTo(sx - 6, -6); c.lineTo(sx, -32); c.lineTo(sx + 6, -6); c.closePath();
          c.fillStyle = P.spikerock.body; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
        }
        c.restore();
        break;
      }
      case 'star': {
        stem(c, 40);
        c.save(); c.translate(0, -46 + bob); c.rotate(Math.sin(t * 1.5) * 0.1);
        star(c, 0, 0, 30, P.star.body, 0);
        if (act > 0.3) { c.globalAlpha *= act * 0.5; star(c, 0, 0, 36, P.star.face, t * 4); c.globalAlpha /= act * 0.5; }
        face(c, 0, 0, 0.6, { ex: 7, er: 4.5, mouth: act > 0.3 ? 'o' : 'smile' });
        c.restore();
        break;
      }
      case 'gatling': {
        stem(c, 60);
        c.save(); c.translate(0, -50 + bob);
        const rec = act * 5;
        circ(c, -rec * 0.4, 0, 26, P.gatling.body, 4);
        c.beginPath(); c.arc(0, -6, 26, Math.PI, Math.PI * 2); c.closePath(); c.fillStyle = P.gatling.helmet; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
        line(c, [[-26, -6], [26, -6]], 3.5, P.gatling.dark);
        c.save(); c.translate(18 - rec, 0);
        for (let i = 0; i < 4; i++) { rr(c, 0, -12 + i * 6, 22 + act * 4, 5, 2); c.fillStyle = P.gatling.barrel; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); }
        c.restore();
        face(c, -4 - rec * 0.4, 2, 0.7, { ex: 7, er: 4.5, look: 2, brow: true });
        c.restore();
        break;
      }
      case 'goldmagnet': {
        stem(c, 30);
        c.save(); c.translate(0, -34 + bob * 0.6);
        ell(c, 0, 6, 18, 11, P.goldmagnet.stem, 3.5);
        c.beginPath(); c.arc(0, 0, 22, Math.PI, 0); c.closePath();
        c.fillStyle = P.goldmagnet.cap; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        circ(c, -9, -10, 4, P.goldmagnet.spot, 0); circ(c, 7, -14, 3, P.goldmagnet.spot, 0);
        face(c, 0, 5, 0.55, { ex: 7, er: 4, mouth: act > 0.3 ? 'o' : 'smile' });
        c.save(); c.translate(0, -26); c.rotate(Math.sin(t * 2) * 0.1 + act * 0.4);
        c.beginPath(); c.arc(0, 0, 12, Math.PI, 0); c.lineWidth = 9; c.strokeStyle = P.goldmagnet.metal; c.stroke();
        c.lineWidth = 3; c.strokeStyle = INK;
        c.beginPath(); c.arc(0, 0, 16.5, Math.PI, 0); c.stroke();
        c.beginPath(); c.arc(0, 0, 7.5, Math.PI, 0); c.stroke();
        c.restore();
        if (act > 0.2) { c.save(); c.translate(0, -52); circ(c, 0, 0, 9, '#ffd23e', 3); c.font = 'bold 11px sans-serif'; c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 0, 1); c.restore(); }
        c.restore();
        break;
      }
      case 'cob': {
        c.save(); c.translate(0, bob * 0.3);
        rr(c, -34, -20, 68, 20, 8); c.fillStyle = P.cob.husk; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        c.save(); c.translate(0, -34); c.rotate(-0.12 + act * 0.2);
        ell(c, 0, 0, 40, 18, P.cob.body, 4.5);
        for (let i = -3; i <= 3; i++) line(c, [[i * 10, -14], [i * 10, 14]], 2.5, P.cob.dark);
        ell(c, 40, 0, 8, 12, P.cob.dark, 3.5);
        leaf(c, -34, -6, 16, Math.PI * 0.8, P.cob.husk); leaf(c, -34, 6, 16, Math.PI * 0.2, P.cob.husk);
        c.restore();
        face(c, -6, -34, 0.5, { ex: 6, er: 4, look: 2, mouth: act > 0.3 ? 'o' : 'smile' });
        if (act > 0.3) star(c, 46, -40, 8 * act, '#ffd23e', t * 6);
        c.restore();
        break;
      }
      case 'tallnut': {
        c.save(); c.translate(0, bob * 0.4);
        rr(c, -28, -104, 56, 104, 24); c.fillStyle = P.tallnut.body; c.fill(); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
        c.save(); c.globalAlpha *= 0.3; ell(c, -10, -80, 9, 16, P.tallnut.light, 0); c.restore();
        face(c, 0, -56, 0.95, { ex: 11, er: 6, mouth: o.hp < 0.4 ? 'sad' : 'smile' });
        if (o.hp < 0.66) line(c, [[-22, -76], [-12, -66], [-20, -54]], 3, P.tallnut.dark);
        if (o.hp < 0.33) line(c, [[20, -88], [10, -74], [18, -60], [10, -46]], 3, P.tallnut.dark);
        c.restore();
        break;
      }
    }
    if (o.shell > 0) {
      c.save();
      c.globalAlpha *= 0.55 + o.shell * 0.45;
      c.beginPath(); c.ellipse(0, -24, 40, 32, 0, 0, Math.PI * 2);
      c.lineWidth = 8; c.strokeStyle = P.pumpkin.body; c.stroke();
      c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
      for (const rx of [-22, 0, 22]) { c.beginPath(); c.ellipse(rx, -24, 8, 30, 0, 0, Math.PI * 2); c.lineWidth = 2.5; c.strokeStyle = P.pumpkin.rib; c.stroke(); }
      c.restore();
    }
    c.restore();
  }

  /* ---------- 僵尸 ---------- */
  function drawBalloon(c, t, o) {
    const sway = Math.sin(t * 1.8) * 5;
    const headCol = P.zbasic.head;
    c.save(); c.translate(sway * 0.4, -150);
    if (o.pop) {
      c.globalAlpha *= 0.6;
      c.beginPath(); c.moveTo(-16, 0); c.quadraticCurveTo(-20, -18, 0, -14); c.quadraticCurveTo(18, -18, 14, 2); c.quadraticCurveTo(0, 8, -16, 0); c.closePath();
      c.fillStyle = P.zballoon.balloon; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
      c.globalAlpha /= 0.6;
    } else {
      ell(c, 0, 0, 30, 36, P.zballoon.balloon, 4);
      c.globalAlpha *= 0.4; ell(c, -10, -12, 7, 11, '#fff', 0); c.globalAlpha /= 0.4;
      c.beginPath(); c.moveTo(-5, 35); c.lineTo(5, 35); c.lineTo(0, 42); c.closePath(); c.fillStyle = P.zballoon.dark; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    }
    c.restore();
    line(c, [[sway * 0.4, -108], [sway * 0.2, -96], [0, -88]], 2.5, P.zballoon.string);
    line(c, [[-12, -52], [-6, -84]], 7, P.zbasic.body);
    line(c, [[12, -52], [6, -84]], 7, P.zbasic.body);
    circ(c, -6, -86, 5.5, headCol, 3); circ(c, 6, -86, 5.5, headCol, 3);
    const kick = Math.sin(t * 3) * 5;
    line(c, [[-8, -22], [-10 + kick, -2]], 7, P.zbasic.dark);
    line(c, [[8, -22], [10 - kick, -2]], 7, P.zbasic.dark);
    ell(c, -10 + kick, -2, 7, 4, '#3a3a46', 3); ell(c, 10 - kick, -2, 7, 4, '#3a3a46', 3);
    rr(c, -18, -58, 36, 38, 11); c.fillStyle = P.zbasic.body; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    line(c, [[-9, -58], [-9, -42]], 3, P.zbasic.dark); line(c, [[9, -58], [9, -42]], 3, P.zbasic.dark);
    c.save(); c.translate(0, -74);
    circ(c, 0, 0, 22, headCol, 4);
    ell(c, -7, -2, 8, 9, '#fff', 3); circ(c, -8, -1, 3.2, INK, 0);
    ell(c, 9, -2, 6, 7, '#fff', 3); circ(c, 8, -1, 2.4, INK, 0);
    c.globalAlpha *= 0.7; ell(c, -16, 7, 4.5, 3, P.blush, 0); ell(c, 16, 7, 4.5, 3, P.blush, 0); c.globalAlpha /= 0.7;
    c.lineWidth = 3; c.strokeStyle = INK; c.beginPath(); c.arc(1, 9, 5, Math.PI * 0.1, Math.PI * 0.9); c.stroke();
    line(c, [[-2, -22], [4, -26]], 2.5);
    c.restore();
  }
  function drawBungee(c, t, o) {
    const headCol = P.zbasic.head;
    line(c, [[0, -420], [0, -92]], 4, P.zbungee.cord);
    const sway = Math.sin(t * 4) * 3;
    c.save(); c.translate(sway * 0.3, 0);
    line(c, [[-8, -22], [-9, -2]], 7, P.zbasic.dark);
    line(c, [[8, -22], [9, -2]], 7, P.zbasic.dark);
    ell(c, -9, -2, 7, 4, '#3a3a46', 3); ell(c, 9, -2, 7, 4, '#3a3a46', 3);
    rr(c, -18, -58, 36, 38, 11); c.fillStyle = P.zbasic.body; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    line(c, [[-12, -58], [0, -40], [12, -58]], 4, P.zbungee.harness);
    line(c, [[-14, -40], [14, -40]], 4, P.zbungee.harness);
    line(c, [[-14, -50], [-30, -40]], 7, P.zbasic.body); circ(c, -32, -40, 6, headCol, 3);
    line(c, [[14, -50], [30, -40]], 7, P.zbasic.body); circ(c, 32, -40, 6, headCol, 3);
    c.save(); c.translate(0, -76);
    circ(c, 0, 0, 22, headCol, 4);
    c.beginPath(); c.arc(0, -2, 23, Math.PI, Math.PI * 2); c.closePath(); c.fillStyle = P.zbungee.harness; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    ell(c, -7, 0, 8, 9, '#fff', 3); circ(c, -8, 1, 3.2, INK, 0);
    ell(c, 9, 0, 6, 7, '#fff', 3); circ(c, 8, 1, 2.4, INK, 0);
    c.lineWidth = 3; c.strokeStyle = INK; c.beginPath(); c.ellipse(1, 11, 5, 6, 0, 0, Math.PI * 2); c.fillStyle = '#7a3b3b'; c.fill(); c.stroke();
    c.restore();
    c.restore();
  }
  function drawDigger(c, t, o) {
    if (o.dig) {
      const wob = Math.sin(t * 10) * 2;
      ell(c, 0, -4, 34, 12, P.zdigger.dirt, 4);
      for (let i = -2; i <= 2; i++) circ(c, i * 12, -10 + (i % 2) * 3, 5, P.zdigger.dirt, 2.5);
      c.save(); c.translate(0, -16 + wob);
      c.beginPath(); c.arc(0, 0, 16, Math.PI, Math.PI * 2); c.closePath(); c.fillStyle = P.zdigger.helmet; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
      line(c, [[-18, 0], [18, 0]], 3.5, P.zdigger.dark);
      circ(c, 0, -14, 3.5, P.zdigger.dark, 2);
      ell(c, -6, 4, 4, 4.5, '#fff', 2); circ(c, -6, 5, 1.8, INK, 0);
      ell(c, 6, 4, 4, 4.5, '#fff', 2); circ(c, 6, 5, 1.8, INK, 0);
      c.restore();
      c.globalAlpha *= 0.6;
      for (let i = 0; i < 3; i++) circ(c, -20 + i * 20, -26 - Math.abs(Math.sin(t * 6 + i)) * 8, 3, P.zdigger.dirt, 0);
      c.globalAlpha /= 0.6;
      return;
    }
    c.save(); c.scale(-1, 1);
    const walk = Math.sin(t * 8 + (o.seed || 0));
    const leg = walk * 8;
    const headCol = P.zbasic.head;
    line(c, [[-8, -22], [-8 + leg, 0]], 8, P.zbasic.dark);
    line(c, [[8, -22], [8 - leg, 0]], 8, P.zbasic.dark);
    ell(c, -8 + leg, 0, 8, 4.5, '#3a3a46', 3); ell(c, 8 - leg, 0, 8, 4.5, '#3a3a46', 3);
    rr(c, -20, -58, 40, 40, 12); c.fillStyle = P.zbasic.body; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    line(c, [[-10, -58], [-10, -40]], 3.5, P.zbasic.dark); line(c, [[10, -58], [10, -40]], 3.5, P.zbasic.dark);
    const arm = o.eat ? Math.sin(t * 14) * 6 : walk * 3;
    line(c, [[-14, -50], [-30 - arm, -44]], 8, P.zbasic.body); circ(c, -32 - arm, -44, 6.5, headCol, 3.5);
    c.save(); c.translate(-30 - arm, -44); c.rotate(-0.5 + (o.eat ? Math.sin(t * 14) * 0.4 : 0));
    line(c, [[0, 0], [0, -40]], 5, P.zdigger.pick);
    c.beginPath(); c.moveTo(-16, -38); c.quadraticCurveTo(0, -48, 16, -38); c.lineWidth = 6; c.strokeStyle = '#8fa0ac'; c.stroke();
    c.restore();
    line(c, [[14, -50], [-24 + arm, -38]], 8, P.zbasic.body); circ(c, -26 + arm, -38, 6.5, headCol, 3.5);
    c.save(); c.translate(-2, -78 + (o.eat ? Math.sin(t * 14) * 2 : 0));
    circ(c, 0, 0, 24, headCol, 4);
    c.beginPath(); c.arc(0, -4, 25, Math.PI, Math.PI * 2); c.closePath(); c.fillStyle = P.zdigger.helmet; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
    line(c, [[-27, -4], [27, -4]], 4, P.zdigger.dark);
    circ(c, 0, -26, 4, P.zdigger.dark, 2.5);
    ell(c, -8, 0, 9, 10, '#fff', 3); circ(c, -9, 1, 3.6, INK, 0);
    ell(c, 10, 0, 6.5, 7.5, '#fff', 3); circ(c, 9, 1, 2.7, INK, 0);
    line(c, [[-14, -8], [-4, -5]], 3); line(c, [[15, -8], [6, -5]], 3);
    c.lineWidth = 3; c.strokeStyle = INK; c.beginPath();
    if (o.eat) { c.ellipse(2, 12, 6, 6, 0, 0, Math.PI * 2); c.fillStyle = '#7a3b3b'; c.fill(); c.stroke(); }
    else { c.moveTo(-4, 13); c.lineTo(8, 11); c.stroke(); }
    c.restore();
    c.restore();
  }
  function drawZomboni(c, t, o) {
    const roll = t * 6;
    c.globalAlpha *= 0.35;
    for (let i = 0; i < 4; i++) circ(c, 30 + i * 14, -8 - Math.abs(Math.sin(t * 3 + i)) * 6, 10 + i * 3, P.zzomboni.ice, 0);
    c.globalAlpha /= 0.35;
    for (const [wx, wr] of [[-26, 16], [24, 16]]) {
      circ(c, wx, -wr, wr, P.zzomboni.wheel, 4);
      c.save(); c.translate(wx, -wr); c.rotate(roll);
      line(c, [[-wr * 0.6, 0], [wr * 0.6, 0]], 3.5, '#8a8a96');
      line(c, [[0, -wr * 0.6], [0, wr * 0.6]], 3.5, '#8a8a96');
      c.restore();
      circ(c, wx, -wr, wr * 0.32, '#b8c4cc', 2.5);
    }
    rr(c, -44, -56, 88, 34, 8); c.fillStyle = P.zzomboni.body; c.fill(); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
    line(c, [[-44, -40], [44, -40]], 3, P.zzomboni.dark);
    rr(c, -6, -92, 44, 40, 8); c.fillStyle = P.zzomboni.dark; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    rr(c, 0, -86, 32, 26, 5); c.fillStyle = '#bff0ff'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    c.save(); c.translate(16, -72);
    circ(c, 0, 0, 13, P.zbasic.head, 3.5);
    ell(c, -4, -1, 4.5, 5, '#fff', 2); circ(c, -5, 0, 1.8, INK, 0);
    ell(c, 5, -1, 3.5, 4, '#fff', 2); circ(c, 4, 0, 1.4, INK, 0);
    c.beginPath(); c.arc(0, -3, 13, Math.PI, Math.PI * 2); c.closePath(); c.fillStyle = '#8a5a2b'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    c.lineWidth = 2.5; c.strokeStyle = INK; c.beginPath(); c.arc(0, 5, 4, 0, Math.PI); c.stroke();
    c.restore();
    c.save(); c.translate(-44, -22);
    c.beginPath(); c.moveTo(0, -10); c.lineTo(-26, 4); c.lineTo(-26, 14); c.lineTo(0, 6); c.closePath();
    c.fillStyle = '#b8c4cc'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    line(c, [[-26, 14], [0, 6]], 3, '#8fa0ac');
    c.restore();
    star(c, -20, -46, 8, P.zzomboni.ice, t);
    c.globalAlpha *= 0.4; circ(c, 40, -64, 7 + Math.sin(t * 4) * 2, '#d8f4ee', 0); c.globalAlpha /= 0.4;
  }
  function drawZomboss(c, t, o) {
    const act = o.boss || 0;
    for (const sx of [-1, 1]) {
      c.save(); c.translate(sx * 30, -40);
      line(c, [[0, 0], [sx * 6, 26], [sx * 2, 40]], 14, P.zzomboss.dark);
      rr(c, sx * 2 - 16, 38, 32, 12, 5); c.fillStyle = P.zzomboss.mech; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      c.restore();
    }
    rr(c, -52, -104, 104, 70, 16); c.fillStyle = P.zzomboss.mech; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
    line(c, [[-52, -78], [52, -78]], 3.5, P.zzomboss.dark);
    line(c, [[-30, -104], [-30, -34]], 3, P.zzomboss.dark);
    line(c, [[30, -104], [30, -34]], 3, P.zzomboss.dark);
    const pulse = 0.6 + 0.4 * Math.abs(Math.sin(t * 4));
    c.save(); c.globalAlpha *= 0.35 * pulse; circ(c, 0, -68, 30, P.zzomboss.glow, 0); c.restore();
    circ(c, 0, -68, 18, P.zzomboss.glow, 4);
    circ(c, 0, -68, 10, '#ffd23e', 0);
    star(c, 0, -68, 13, '#fff3c9', t * 2);
    for (const sx of [-1, 1]) {
      c.save(); c.translate(sx * 52, -92);
      const sw = sx < 0 ? act * 0.6 : Math.sin(t * 2) * 0.15;
      c.rotate(sx * (0.3 + sw));
      line(c, [[0, 0], [sx * 26, 18]], 13, P.zzomboss.dark);
      c.save(); c.translate(sx * 26, 18);
      for (const f of [-1, 0, 1]) line(c, [[0, 0], [sx * 10 + f * 6, 16]], 6, P.zzomboss.mech);
      circ(c, 0, 0, 9, P.zzomboss.mech, 4);
      c.restore();
      c.restore();
    }
    c.save(); c.translate(0, -118);
    c.beginPath(); c.arc(0, 0, 30, Math.PI, Math.PI * 2); c.closePath();
    c.globalAlpha *= 0.55; c.fillStyle = P.zzomboss.glass; c.fill(); c.globalAlpha /= 0.55;
    c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
    circ(c, 0, -2, 18, '#9fb8a4', 3.5);
    ell(c, 0, -10, 14, 10, '#b8c8bc', 0);
    ell(c, -6, -2, 6, 7, '#fff', 2.5); circ(c, -7, -1, 2.6, INK, 0);
    ell(c, 7, -2, 5, 6, '#fff', 2.5); circ(c, 6, -1, 2.2, INK, 0);
    line(c, [[-12, -9], [-3, -6]], 2.5); line(c, [[12, -9], [3, -6]], 2.5);
    c.lineWidth = 2.5; c.strokeStyle = INK; c.beginPath(); c.arc(0, 6, 5, Math.PI * 0.1, Math.PI * 0.9); c.stroke();
    line(c, [[0, -30], [0, -42]], 3, P.zzomboss.dark);
    circ(c, 0, -44, 4, P.zzomboss.glow, 2.5);
    c.restore();
    for (const [rx, ry] of [[-44, -96], [44, -96], [-44, -42], [44, -42]]) circ(c, rx, ry, 3, '#ffd23e', 2);
    if (act > 0.4) { c.globalAlpha *= 0.5; star(c, -60, -50, 10 * act, '#ff5a4e', t * 6); star(c, 60, -50, 10 * act, '#ff5a4e', t * 5); c.globalAlpha /= 0.5; }
  }
  function zombie(c, type, t, o = {}) {
    const walk = o.eat ? 0 : Math.sin(t * (type === 'imp' ? 13 : type === 'garg' ? 4 : type === 'pogo' ? 9 : type === 'dancer' ? 6 : type === 'catapult' ? 3 : type === 'yeti' ? 5 : 7) + (o.seed || 0));
    const bob = Math.abs(walk) * (type === 'garg' ? 4 : 3);
    const sc = type === 'zomboss' ? 2.2 : type === 'zomboni' ? 1.3 : type === 'king' ? 1.55 : type === 'garg' ? 1.95 : type === 'imp' ? 0.62 : type === 'yeti' ? 1.25 : type === 'catapult' ? 1.1 : type === 'dancer' ? 1.05 : type === 'football' ? 1.05 : 1;
    const jump = o.jump || 0;
    c.save();
    if (o.burnt) c.filter = 'grayscale(1) brightness(0.4)';
    c.scale(sc, sc);
    if (o.flee) c.scale(-1, 1);
    c.lineJoin = 'round'; c.lineCap = 'round';
    if (o.dying) {
      if (o.burnt) {
        const d = o.dying;
        const cr = Math.max(0, Math.min(1, (d - 0.3) / 0.4));
        const fade = Math.max(0, Math.min(1, (d - 0.7) / 0.3));
        c.globalAlpha *= 1 - fade;
        c.rotate(Math.sin(t * 40) * 0.04 * (1 - cr));
        c.translate(0, cr * 26);
        c.scale(1 + cr * 0.25, 1 - cr * 0.8);
      } else { c.rotate(o.dying * 1.4); c.globalAlpha *= 1 - o.dying; }
    }
    c.translate(0, -bob - jump);
    if (type === 'balloon' || type === 'bungee' || type === 'digger' || type === 'zomboni' || type === 'zomboss') {
      if (type === 'balloon') drawBalloon(c, t, o);
      else if (type === 'bungee') drawBungee(c, t, o);
      else if (type === 'digger') drawDigger(c, t, o);
      else if (type === 'zomboni') drawZomboni(c, t, o);
      else drawZomboss(c, t, o);
      if (o.slow && type !== 'zomboni' && type !== 'zomboss') {
        c.globalAlpha *= 0.4; circ(c, 0, -50, 34, '#7fe3d2', 0); c.globalAlpha /= 0.4;
        star(c, 18, -84, 7, '#bff4ea', t);
      }
      c.restore();
      return;
    }
    const lean = o.eat ? 0.14 + Math.sin(t * (type === 'king' ? 28 : 14)) * 0.05 : (type === 'vault' && o.vault !== 'done' ? 0.16 : 0.05);
    c.rotate(-lean * 0.4);
    if (type === 'garg') { const gsw = o.smash || 0, gwd = o.wind || 0; c.rotate(-gsw * 0.25 + gwd * 0.08); c.translate(0, gsw * 8); }
    const bodyCol = type === 'king' ? P.zking.robe : type === 'garg' ? P.zgarg.body : type === 'imp' ? P.zimp.body : type === 'dancer' ? P.zdancer.suit : type === 'yeti' ? P.zyeti.fur : type === 'football' ? P.zfootball.jersey : type === 'mummy' ? P.zmummy.wrap : P.zbasic.body;
    const darkCol = type === 'king' ? P.zking.dark : type === 'garg' ? P.zgarg.dark : type === 'imp' ? P.zimp.dark : type === 'dancer' ? P.zdancer.dark : type === 'yeti' ? P.zyeti.dark : type === 'football' ? P.zfootball.dark : type === 'mummy' ? P.zmummy.dark : P.zbasic.dark;
    const headCol = type === 'garg' ? P.zgarg.head : type === 'yeti' ? P.zyeti.face : type === 'mummy' ? P.zmummy.wrap : P.zbasic.head;
    // 腿
    const leg = walk * (type === 'garg' ? 10 : 8);
    if (jump > 0) {
      line(c, [[-8, -22], [-15, -13], [-6, -7]], 8, darkCol);
      line(c, [[8, -22], [15, -13], [6, -7]], 8, darkCol);
    } else {
      line(c, [[-8, -22], [-8 + leg, 0]], 8, darkCol);
      line(c, [[8, -22], [8 - leg, 0]], 8, darkCol);
      ell(c, -8 + leg, 0, 8, 4.5, '#3a3a46', 3);
      ell(c, 8 - leg, 0, 8, 4.5, '#3a3a46', 3);
    }
    // 身体
    rr(c, -20, -58, 40, 40, 12);
    c.fillStyle = bodyCol; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    if (type === 'dancer') {
      c.beginPath(); c.moveTo(-12, -54); c.quadraticCurveTo(0, -40, 12, -54); c.lineWidth = 3.5; c.strokeStyle = P.zdancer.chain; c.stroke();
      circ(c, 0, -42, 4.5, P.zdancer.chain, 2.5);
      line(c, [[-20, -46], [-14, -46]], 3, P.zdancer.dark); line(c, [[14, -46], [20, -46]], 3, P.zdancer.dark);
    } else if (type === 'yeti') {
      for (let i = 0; i < 5; i++) circ(c, -16 + i * 8, -20 + (i % 2) * 4, 6, P.zyeti.fur, 2.5);
    } else if (type === 'king') {
      c.beginPath(); c.moveTo(-20, -52); c.quadraticCurveTo(-38, -30, -30, -4); c.lineTo(-18, -18); c.closePath();
      c.fillStyle = P.zking.dark; c.fill(); c.stroke();
    } else if (type === 'garg') {
      line(c, [[-12, -58], [-12, -30]], 5, darkCol);
      line(c, [[12, -58], [12, -30]], 5, darkCol);
      circ(c, -12, -30, 3.5, '#ffd23e', 2); circ(c, 12, -30, 3.5, '#ffd23e', 2);
      rr(c, -16, -34, 32, 16, 6); c.fillStyle = darkCol; c.fill(); c.stroke();
    } else if (type === 'mummy') {
      for (let i = 0; i < 4; i++) line(c, [[-18, -54 + i * 9], [18, -50 + i * 9]], 3, P.zmummy.dark);
      line(c, [[-6, -58], [-2, -20]], 2.5, P.zmummy.dark);
      line(c, [[10, -56], [6, -22]], 2.5, P.zmummy.dark);
    } else if (type === 'football') {
      line(c, [[-20, -50], [20, -50]], 4, P.zfootball.stripe);
      rr(c, -25, -61, 17, 13, 5); c.fillStyle = P.zfootball.dark; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
      rr(c, 8, -61, 17, 13, 5); c.fillStyle = P.zfootball.dark; c.fill(); c.stroke();
      c.font = 'bold 15px sans-serif'; c.fillStyle = P.zfootball.stripe; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('0', 0, -33);
    } else if (type !== 'imp') {
      line(c, [[-10, -58], [-10, -40]], 3.5, darkCol);
      line(c, [[10, -58], [10, -40]], 3.5, darkCol);
      circ(c, -10, -40, 3, '#ffd23e', 2); circ(c, 10, -40, 3, '#ffd23e', 2);
    }
    // 手臂
    const arm = o.eat ? Math.sin(t * 14) * 6 : walk * 3;
    if (type === 'garg') {
      const sw = o.smash || 0, wd = o.wind || 0;
      c.save(); c.translate(-14, -50); c.rotate(-0.5 + wd * 1.4 - sw * 1.5);
      line(c, [[0, 0], [-22, -14]], 9, bodyCol);
      c.save(); c.translate(-22, -14); c.rotate(-0.4 + wd * 0.3 - sw * 0.3);
      line(c, [[0, 0], [0, -26]], 6, P.zgarg.hammer);
      rr(c, -13, -44, 26, 20, 5); c.fillStyle = '#8fa0ac'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      line(c, [[-13, -34], [13, -34]], 3, '#6a7a86');
      c.restore();
      circ(c, -22, -14, 7, headCol, 3.5);
      c.restore();
      line(c, [[14, -50], [-20 + arm, -40]], 9, bodyCol);
      circ(c, -22 + arm, -40, 7, headCol, 3.5);
      if (!o.threw) {
        c.save(); c.translate(20, -62); c.scale(0.42, 0.42);
        circ(c, 0, 0, 20, P.zimp.body, 4);
        circ(c, -6, -3, 3, INK, 0); circ(c, 6, -3, 3, INK, 0);
        c.beginPath(); c.arc(0, 4, 5, 0, Math.PI); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
        c.restore();
      }
    } else if (type === 'dancer' && (o.summon || 0) > 0.2) {
      const wv = Math.sin(t * 10) * 4;
      line(c, [[-14, -50], [-26, -74 + wv]], 8, bodyCol);
      circ(c, -27, -76 + wv, 6.5, headCol, 3.5);
      line(c, [[14, -50], [26, -74 - wv]], 8, bodyCol);
      circ(c, 27, -76 - wv, 6.5, headCol, 3.5);
      star(c, -34, -88, 6, P.zdancer.chain, t * 4); star(c, 34, -90, 5, '#fff3c9', t * 3);
    } else {
      line(c, [[-14, -50], [-30 - arm, -44]], 8, bodyCol);
      circ(c, -32 - arm, -44, 6.5, headCol, 3.5);
      line(c, [[14, -50], [-24 + arm, -38]], 8, bodyCol);
      circ(c, -26 + arm, -38, 6.5, headCol, 3.5);
    }
    // 手持道具
    if (type === 'pogo' && !o.pogoOff) {
      line(c, [[-2, -20], [-2, 14]], 6, P.zpogo.stick);
      for (let i = 0; i < 3; i++) line(c, [[-8, 2 + i * 4], [4, 4 + i * 4]], 3, P.zpogo.spring);
      line(c, [[-12, -18], [8, -18]], 5, P.zpogo.stick);
      ell(c, -2, 16, 9, 4, P.zpogo.helmet, 3);
    } else if (type === 'catapult') {
      c.save(); c.translate(-30, -6);
      circ(c, -12, 6, 10, '#3a3a46', 3.5); circ(c, 16, 6, 10, '#3a3a46', 3.5);
      circ(c, -12, 6, 3.5, '#b8c4cc', 2); circ(c, 16, 6, 3.5, '#b8c4cc', 2);
      rr(c, -26, -18, 56, 20, 5); c.fillStyle = P.zcatapult.wood; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      line(c, [[-26, -8], [30, -8]], 3, P.zcatapult.dark);
      c.save(); c.translate(20, -18); c.rotate(-0.5 - (o.lob || 0) * 1.2);
      line(c, [[0, 0], [0, -26]], 6, P.zcatapult.dark);
      c.beginPath(); c.arc(0, -30, 9, Math.PI * 0.9, Math.PI * 2.1); c.lineWidth = 4; c.strokeStyle = P.zcatapult.wood; c.stroke();
      if ((o.lob || 0) < 0.4) { circ(c, 0, -32, 8, P.zcatapult.ball, 3); line(c, [[-8, -32], [8, -32]], 2, P.zcatapult.line); }
      c.restore();
      circ(c, -18, -24, 7, P.zcatapult.ball, 3); line(c, [[-25, -24], [-11, -24]], 2, P.zcatapult.line);
      c.restore();
    } else if (type === 'vault' && o.vault !== 'done') {
      line(c, [[-30 - arm, -44], [-34, 8]], 5, P.zvault.pole);
      line(c, [[-34, -6], [-34, 2]], 7, P.zvault.band);
      ell(c, -34, 10, 7, 3.5, P.zvault.band, 3);
    } else if (type === 'news') {
      c.save(); c.translate(-30 - arm * 0.4, -46);
      if (!o.rage) {
        rr(c, -16, -14, 32, 28, 3); c.fillStyle = P.znews.paper; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
        line(c, [[0, -14], [0, 14]], 2.5, '#d8d0c0');
        for (let i = 0; i < 3; i++) { line(c, [[-12, -8 + i * 7], [-3, -8 + i * 7]], 2, P.znews.print); line(c, [[3, -8 + i * 7], [12, -8 + i * 7]], 2, P.znews.print); }
      } else {
        c.save(); c.rotate(-0.35); rr(c, -18, -10, 14, 20, 2); c.fillStyle = P.znews.paper; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.restore();
        c.save(); c.rotate(0.45); rr(c, 4, -12, 14, 20, 2); c.fillStyle = P.znews.paper; c.fill(); c.stroke(); c.restore();
      }
      c.restore();
    } else if (type === 'shield' && !o.disarmed) {
      c.save(); c.translate(-34, -40);
      rr(c, -13, -32, 26, 66, 11); c.fillStyle = P.zshield.shield; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      rr(c, -9, -28, 18, 58, 8); c.fillStyle = P.zshield.dark; c.fill();
      circ(c, 0, -6, 7, P.zshield.rim, 3);
      if (o.hp < 0.5) line(c, [[-8, -20], [2, -8], [-6, 4], [4, 16]], 2.5, '#1f8a78');
      c.restore();
    } else if (type === 'screen' && !o.screenOff) {
      c.save(); c.translate(-34, -40);
      rr(c, -15, -34, 30, 70, 4); c.fillStyle = '#c9a06b'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      rr(c, -11, -30, 22, 62, 2); c.fillStyle = P.zscreen.screen; c.fill();
      c.save(); c.beginPath(); c.rect(-11, -30, 22, 62); c.clip();
      for (let i = -3; i <= 8; i++) { line(c, [[-11, -30 + i * 8], [11, -30 + i * 8]], 1.5, P.zscreen.mesh); line(c, [[-11 + i * 8, -30], [-11 + i * 8, 32]], 1.5, P.zscreen.mesh); }
      c.restore();
      if (o.hp < 0.5) line(c, [[-6, -20], [4, -6], [-4, 8]], 2.5, '#6a7a86');
      c.restore();
    } else if (type === 'flag') {
      c.save(); c.translate(-30 - arm * 0.3, -46);
      line(c, [[0, 12], [0, -46]], 4, P.zflag.pole);
      const wv = Math.sin(t * 8) * 4;
      c.beginPath(); c.moveTo(0, -46); c.quadraticCurveTo(18, -42 + wv, 34, -46); c.lineTo(34, -24); c.quadraticCurveTo(18, -20 + wv, 0, -24); c.closePath();
      c.fillStyle = P.zflag.flag; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
      c.restore();
    } else if (type === 'jack') {
      c.save(); c.translate(-28, -30);
      rr(c, -16, -14, 32, 30, 4); c.fillStyle = P.zjack.box; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      line(c, [[-16, -2], [16, -2]], 3, P.zjack.dark);
      line(c, [[16, 4], [24, 4], [24, -4]], 3, P.zjack.dark);
      if (o.open) {
        c.save(); c.translate(0, -14); c.rotate(-0.9); rr(c, -16, -4, 32, 6, 2); c.fillStyle = P.zjack.lid; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.restore();
        const sp = Math.sin(t * 20) * 2;
        for (let i = 0; i < 4; i++) line(c, [[-6, -16 - i * 6 + sp], [6, -20 - i * 6 + sp]], 3, P.zjack.spring);
        c.save(); c.translate(0, -46 + sp);
        circ(c, 0, 0, 13, '#ffd94a', 3.5);
        circ(c, -5, -2, 2.5, INK, 0); circ(c, 5, -2, 2.5, INK, 0);
        c.beginPath(); c.arc(0, 3, 5, 0, Math.PI); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
        c.beginPath(); c.moveTo(-12, -8); c.lineTo(-16, -20); c.lineTo(-4, -12); c.closePath(); c.fillStyle = P.zjack.box; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
        c.beginPath(); c.moveTo(12, -8); c.lineTo(16, -20); c.lineTo(4, -12); c.closePath(); c.fillStyle = P.zjack.lid; c.fill(); c.stroke();
        c.restore();
      } else {
        rr(c, -17, -18, 34, 6, 2); c.fillStyle = P.zjack.lid; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
      }
      c.restore();
    }
    // 头
    c.save(); c.translate(-2, -78 + (o.eat ? Math.sin(t * 14) * 2 : 0));
    if (type === 'dancer') {
      circ(c, 0, -8, 30, P.zdancer.afro, 4);
      circ(c, -20, -18, 9, P.zdancer.afro, 3); circ(c, 20, -18, 9, P.zdancer.afro, 3);
      star(c, 14, -32, 5, P.zdancer.chain, t * 2);
    }
    circ(c, 0, 0, 24, headCol, 4);
    if (type === 'rabbit') {
      c.save();
      ell(c, -10, -30, 7, 18, P.zrabbit.hood, 3.5);
      ell(c, 8, -32, 7, 20, P.zrabbit.hood, 3.5);
      ell(c, -10, -28, 3, 11, P.zrabbit.inner, 0);
      ell(c, 8, -30, 3, 12, P.zrabbit.inner, 0);
      c.beginPath(); c.arc(0, -4, 25, Math.PI * 0.95, Math.PI * 2.05); c.lineWidth = 10; c.strokeStyle = P.zrabbit.hood; c.stroke();
      c.lineWidth = 3.5; c.strokeStyle = INK; c.beginPath(); c.arc(0, -4, 29, Math.PI * 0.98, Math.PI * 2.02); c.stroke();
      c.restore();
    } else if (type === 'sheep') {
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (0.9 + i * 0.18);
        circ(c, Math.cos(a) * 24, Math.sin(a) * 22 - 4, 9, P.zsheep.wool, 3);
      }
      c.save(); c.rotate(-0.3); ell(c, -26, -6, 8, 5, P.zsheep.horn, 3); c.restore();
      c.save(); c.rotate(0.3); ell(c, 26, -6, 8, 5, P.zsheep.horn, 3); c.restore();
    } else if (type === 'pot' && !o.potOff) {
      c.save(); c.translate(0, -18);
      rr(c, -24, -18, 48, 26, 6); c.fillStyle = P.zpot.pot; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      rr(c, -28, 6, 56, 7, 3); c.fillStyle = P.zpot.dark; c.fill(); c.stroke();
      line(c, [[24, -8], [34, -8], [34, 2]], 4, P.zpot.dark);
      if (o.hp < 0.5) line(c, [[-14, -12], [-6, -4], [-14, 2]], 3, P.zpot.dark);
      c.restore();
    } else if (type === 'king') {
      c.save(); c.translate(0, -26);
      c.beginPath(); c.moveTo(-18, 8); c.lineTo(-18, -8); c.lineTo(-9, 0); c.lineTo(0, -12); c.lineTo(9, 0); c.lineTo(18, -8); c.lineTo(18, 8); c.closePath();
      c.fillStyle = P.zking.crown; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
      circ(c, 0, -12, 3.5, '#ff5a4e', 2.5);
      c.restore();
    } else if (type === 'cone' && !o.coneOff) {
      c.save(); c.translate(2, -20); c.rotate(0.12);
      c.beginPath(); c.moveTo(-16, 6); c.lineTo(-4, -30); c.lineTo(4, -30); c.lineTo(16, 6); c.closePath();
      c.fillStyle = P.zcone.cone; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
      line(c, [[-10, -8], [10, -8]], 5, P.zcone.stripe);
      rr(c, -19, 4, 38, 7, 3); c.fillStyle = P.zcone.dark; c.fill(); c.stroke();
      c.restore();
    } else if (type === 'garg') {
      line(c, [[-16, -13], [-4, -8]], 4);
      line(c, [[16, -13], [4, -8]], 4);
      line(c, [[10, -20], [16, -10]], 2.5, '#5a6a5e');
    } else if (type === 'imp') {
      line(c, [[-2, -24], [6, -31]], 2.5);
      line(c, [[2, -24], [-4, -32]], 2.5);
    } else if (type === 'pogo') {
      c.beginPath(); c.arc(0, -6, 25, Math.PI, Math.PI * 2); c.closePath();
      c.fillStyle = P.zpogo.helmet; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
      line(c, [[-25, -6], [25, -6]], 4, P.zpogo.dark);
      circ(c, 0, -28, 4, P.zpogo.dark, 2.5);
    } else if (type === 'yeti') {
      for (let i = 0; i < 5; i++) circ(c, -20 + i * 10, -20 + (i % 2) * 3, 7, P.zyeti.fur, 2.5);
      star(c, -18, -30, 6, P.zyeti.ice, t); star(c, 16, -32, 5, P.zyeti.ice, t * 1.3);
    } else if (type === 'catapult') {
      c.beginPath(); c.arc(0, -8, 22, Math.PI, Math.PI * 2); c.closePath();
      c.fillStyle = '#8a5a2b'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
      line(c, [[-26, -8], [2, -8]], 3.5);
    } else if (type === 'bucket' && !o.bucketOff) {
      c.save(); c.translate(0, -16);
      c.beginPath(); c.moveTo(-22, 8); c.lineTo(-18, -22); c.lineTo(18, -22); c.lineTo(22, 8); c.closePath();
      c.fillStyle = P.zbucket.bucket; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      rr(c, -24, 6, 48, 7, 3); c.fillStyle = P.zbucket.dark; c.fill(); c.stroke();
      line(c, [[-18, -8], [18, -8]], 3, P.zbucket.dark);
      c.beginPath(); c.arc(0, -22, 16, Math.PI, 0); c.lineWidth = 3; c.strokeStyle = P.zbucket.dark; c.stroke();
      if (o.hp < 0.5) line(c, [[-10, -16], [-2, -6], [-10, 2]], 3, '#6a7a86');
      c.restore();
    } else if (type === 'football' && !o.helmOff) {
      c.save(); c.translate(0, -6);
      c.beginPath(); c.arc(0, 0, 26, Math.PI * 0.95, Math.PI * 2.05); c.closePath();
      c.fillStyle = P.zfootball.helm; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      line(c, [[-26, 0], [26, 0]], 3, P.zfootball.dark);
      c.beginPath(); c.arc(0, 0, 26, Math.PI * 1.35, Math.PI * 1.65); c.lineWidth = 5; c.strokeStyle = P.zfootball.stripe; c.stroke();
      c.lineWidth = 3; c.strokeStyle = '#b8c4cc';
      c.beginPath(); c.moveTo(-20, 4); c.quadraticCurveTo(-27, 16, -14, 21); c.stroke();
      c.beginPath(); c.moveTo(-23, 11); c.lineTo(-13, 13); c.stroke();
      c.restore();
    } else if (type === 'mummy') {
      c.save();
      c.beginPath(); c.arc(0, 0, 24, 0, Math.PI * 2); c.clip();
      for (let i = -3; i <= 3; i++) line(c, [[-26, i * 7 - 4], [26, i * 7 + 2]], 3, P.zmummy.dark);
      c.restore();
      line(c, [[18, -14], [30, -20], [26, -8]], 3, P.zmummy.wrap);
    }
    // 脸
    const er = type === 'king' || type === 'garg' ? 8 : 9;
    const angry = type === 'garg' || type === 'imp' || type === 'yeti' || type === 'football' || (type === 'news' && o.rage) || (type === 'jack' && o.open);
    ell(c, -8, -2, er, er * 1.1, '#fff', 3);
    circ(c, -9, -1, er * 0.4, INK, 0);
    ell(c, 10, -2, er * 0.72, er * 0.85, '#fff', 3);
    circ(c, 9, -1, er * 0.3, INK, 0);
    if (angry) { line(c, [[-14, -11], [-4, -7]], 3); line(c, [[15, -11], [6, -7]], 3); }
    if (type === 'news' && !o.rage) {
      ell(c, -8, -2, 11, 12, null, 2.5); ell(c, 10, -2, 9, 10, null, 2.5); line(c, [[-1, -3], [3, -3]], 2.5);
    }
    c.globalAlpha *= 0.7; ell(c, -18, 8, 5, 3.2, P.blush, 0); ell(c, 18, 8, 5, 3.2, P.blush, 0); c.globalAlpha /= 0.7;
    if (o.disarmed || o.potOff || o.pogoOff || o.coneOff || o.bucketOff || o.helmOff || o.screenOff) ell(c, 24, -16, 4, 6, '#7fe3d2', 2);
    c.lineWidth = 3; c.strokeStyle = INK;
    c.beginPath();
    if (o.eat || (type === 'garg' && (o.smash || 0) > 0.3)) { c.ellipse(2, 12, 6, 5 + Math.abs(Math.sin(t * 14)) * 4, 0, 0, Math.PI * 2); c.fillStyle = '#7a3b3b'; c.fill(); c.stroke(); }
    else if (angry) { c.moveTo(-4, 13); c.lineTo(8, 11); c.stroke(); }
    else { c.arc(2, 10, 6, Math.PI * 0.1, Math.PI * 0.9); c.stroke(); }
    if (type !== 'garg' && type !== 'imp') line(c, [[-2, -24], [4, -28]], 2.5);
    c.restore();
    // 减速冰霜
    if (o.slow) {
      c.globalAlpha *= 0.4; circ(c, 0, -50, 34, '#7fe3d2', 0); c.globalAlpha /= 0.4;
      star(c, 18, -84, 7, '#bff4ea', t);
    }
    c.restore();
  }

  /* ---------- 阳光 / 拖车 / 子弹 ---------- */
  function sun(c, t, r) {
    c.save();
    c.rotate(t * 0.6);
    c.globalAlpha *= 0.9;
    for (let i = 0; i < 8; i++) {
      c.save(); c.rotate(Math.PI / 4 * i);
      c.beginPath(); c.moveTo(-r * 0.28, -r * 0.8); c.lineTo(0, -r * 1.35); c.lineTo(r * 0.28, -r * 0.8); c.closePath();
      c.fillStyle = '#ffd23e'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
      c.restore();
    }
    c.globalAlpha /= 0.9;
    circ(c, 0, 0, r, '#ffe27a', 3.5);
    circ(c, 0, 0, r * 0.72, '#ffd23e', 0);
    c.rotate(-t * 0.6);
    face(c, 0, -r * 0.1, r / 34, { ex: r * 0.3, er: r * 0.16, blush: false });
    c.restore();
  }
  function mower(c, t, active) {
    c.save();
    c.lineJoin = 'round';
    const spin = active ? t * 20 : 0;
    // 车轮
    for (const [wx, wr] of [[-18, 12], [16, 9]]) {
      circ(c, wx, -wr, wr, '#3a3a46', 3.5);
      c.save(); c.translate(wx, -wr); c.rotate(spin);
      line(c, [[-wr * 0.6, 0], [wr * 0.6, 0]], 3, '#8a8a96');
      line(c, [[0, -wr * 0.6], [0, wr * 0.6]], 3, '#8a8a96');
      c.restore();
      circ(c, wx, -wr, wr * 0.3, '#b8c4cc', 2.5);
    }
    // 车身
    rr(c, -30, -34, 58, 20, 7); c.fillStyle = '#ff5a4e'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    rr(c, -26, -44, 22, 12, 4); c.fillStyle = '#d63a30'; c.fill(); c.stroke();
    circ(c, 24, -26, 4, '#ffd23e', 2.5);
    // 司机（戴帽小人）
    circ(c, -12, -52, 11, '#ffd9b8', 3.5);
    c.beginPath(); c.arc(-12, -55, 11, Math.PI, Math.PI * 2); c.fillStyle = '#8a5a2b'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    line(c, [[-23, -55], [-1, -55]], 3.5);
    circ(c, -15, -51, 2.2, INK, 0); circ(c, -8, -51, 2.2, INK, 0);
    c.beginPath(); c.arc(-11, -47, 3.5, 0, Math.PI); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    ell(c, -12, -42, 8, 6, '#e8843a', 3); // 胡子
    line(c, [[-4, -44], [6, -38]], 5, '#ffd9b8');
    c.restore();
  }
  function shot(c, kind, t) {
    c.save();
    if (kind === 'ice') {
      c.rotate(t * 8);
      ell(c, 0, 0, 11, 9, '#7fe3d2', 3);
      line(c, [[-6, -4], [6, 4]], 3, '#2bb39c');
      star(c, 8, -8, 5, '#bff4ea', t * 3);
    } else if (kind === 'spore') {
      c.globalAlpha *= 0.85;
      circ(c, 0, 0, 8, '#b98ae8', 3);
      c.globalAlpha *= 0.5; circ(c, -6, 3, 5, '#d8b8f0', 0); circ(c, 6, -3, 4, '#d8b8f0', 0); c.globalAlpha /= 0.5;
      c.globalAlpha /= 0.85;
    } else if (kind === 'melon') {
      c.rotate(t * 9);
      circ(c, 0, 0, 15, '#4a9a30', 3.5);
      c.save(); c.beginPath(); c.arc(0, 0, 13, 0, Math.PI * 2); c.clip();
      for (let i = -1; i <= 1; i++) line(c, [[i * 9 - 3, -16], [i * 9 + 3, 16]], 4, '#2e7a1e');
      c.restore();
      c.globalAlpha *= 0.35; circ(c, -4, -5, 4, '#fff', 0); c.globalAlpha /= 0.35;
    } else if (kind === 'fire') {
      c.globalAlpha *= 0.55;
      c.beginPath(); c.moveTo(-8, -4); c.quadraticCurveTo(-22, -2, -26, 4); c.quadraticCurveTo(-18, 6, -8, 6); c.closePath();
      c.fillStyle = '#ff8a5c'; c.fill();
      c.globalAlpha /= 0.55;
      circ(c, 0, 0, 10, '#ff8a5c', 3);
      circ(c, 0, 0, 6, '#ffd23e', 0);
      c.globalAlpha *= 0.5; circ(c, -3, -3, 3, '#fff', 0); c.globalAlpha /= 0.5;
      star(c, 6, -9, 4, '#ffd23e', t * 6);
    } else if (kind === 'ball') {
      c.rotate(t * 7);
      circ(c, 0, 0, 12, '#e8843a', 3.5);
      line(c, [[-12, 0], [12, 0]], 2.5, '#8a4a1e');
      c.beginPath(); c.arc(-9, 0, 9, -Math.PI * 0.5, Math.PI * 0.5); c.lineWidth = 2.5; c.strokeStyle = '#8a4a1e'; c.stroke();
      c.beginPath(); c.arc(9, 0, 9, Math.PI * 0.5, Math.PI * 1.5); c.stroke();
    } else if (kind === 'wmelon') {
      c.rotate(t * 9);
      circ(c, 0, 0, 15, '#3dbfa8', 3.5);
      c.save(); c.beginPath(); c.arc(0, 0, 13, 0, Math.PI * 2); c.clip();
      for (let i = -1; i <= 1; i++) line(c, [[i * 9 - 3, -16], [i * 9 + 3, 16]], 4, '#2bb39c');
      c.restore();
      c.globalAlpha *= 0.5; circ(c, -4, -5, 4, '#eafffb', 0); c.globalAlpha /= 0.5;
      star(c, 11, -11, 5, '#bff4ea', t * 3);
    } else if (kind === 'kernel') {
      c.rotate(t * 10);
      ell(c, 0, 0, 7, 9, '#ffd94a', 3);
      line(c, [[0, -7], [0, 7]], 2, '#e8b020');
    } else if (kind === 'butter') {
      c.rotate(t * 6);
      rr(c, -8, -6, 16, 12, 3); c.fillStyle = '#ffe27a'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
      c.globalAlpha *= 0.5; rr(c, -5, -4, 6, 4, 2); c.fillStyle = '#fff'; c.fill(); c.globalAlpha /= 0.5;
    } else if (kind === 'spike') {
      c.rotate(t * 14);
      c.beginPath(); c.moveTo(0, -11); c.lineTo(6, 8); c.lineTo(-6, 8); c.closePath();
      c.fillStyle = '#8ed14a'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    } else if (kind === 'star') {
      star(c, 0, 0, 12, '#ffd23e', t * 8);
      c.globalAlpha *= 0.5; star(c, 0, 0, 6, '#fff3c9', -t * 6); c.globalAlpha /= 0.5;
    } else if (kind === 'cob') {
      c.rotate(t * 5);
      ell(c, 0, 0, 22, 12, '#ffd94a', 4);
      for (let i = -2; i <= 2; i++) line(c, [[i * 8, -9], [i * 8, 9]], 2.5, '#e8b020');
      leaf(c, -20, -4, 9, Math.PI * 0.8, '#6cbf4a'); leaf(c, -20, 4, 9, Math.PI * 0.2, '#6cbf4a');
      c.globalAlpha *= 0.4; ell(c, -6, -4, 5, 3, '#fff', 0); c.globalAlpha /= 0.4;
    } else {
      circ(c, 0, 0, 10, '#5aa7e8', 3);
      c.globalAlpha *= 0.4; circ(c, -3, -3, 3.5, '#fff', 0); c.globalAlpha /= 0.4;
      leaf(c, -2, -9, 6, -Math.PI * 0.6);
    }
    c.restore();
  }

  /* ---------- 背景 ---------- */
  function cloud(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath();
    c.moveTo(-46, 12);
    c.quadraticCurveTo(-60, 12, -58, -2);
    c.quadraticCurveTo(-56, -14, -42, -14);
    c.quadraticCurveTo(-38, -26, -22, -24);
    c.quadraticCurveTo(-12, -34, 4, -30);
    c.quadraticCurveTo(20, -34, 28, -22);
    c.quadraticCurveTo(44, -22, 46, -8);
    c.quadraticCurveTo(58, -6, 56, 6);
    c.quadraticCurveTo(54, 12, 44, 12);
    c.closePath();
    c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
    circ(c, -8, 0, 2.4, INK, 0); circ(c, 8, 0, 2.4, INK, 0);
    c.beginPath(); c.arc(0, 3, 5, 0.2, Math.PI - 0.2); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    c.restore();
  }
  function background(c, W, H, night, t, lawn) {
    const g = c.createLinearGradient(0, 0, 0, H * 0.5);
    if (night) { g.addColorStop(0, '#241f4e'); g.addColorStop(1, '#4a3f8c'); }
    else { g.addColorStop(0, '#8ed8f8'); g.addColorStop(1, '#c9f0ff'); }
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (night) {
      for (let i = 0; i < 40; i++) {
        const x = (i * 137.5) % W, y = (i * 61.3) % (lawn.top - 20);
        c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i));
        circ(c, x, y, i % 5 ? 1.6 : 2.6, '#fff3c9', 0);
      }
      c.globalAlpha = 1;
      circ(c, W - 130, 70, 34, '#fff3c9', 4);
      c.globalAlpha = 0.25; circ(c, W - 142, 62, 8, '#e8cf90', 0); circ(c, W - 120, 80, 5, '#e8cf90', 0); c.globalAlpha = 1;
    } else {
      c.save(); c.translate(360, 62); sun(c, t * 0.4, 30); c.restore();
      for (let i = 0; i < 3; i++) {
        const cx = ((t * 12 + i * 460) % (W + 260)) - 130, cy = 46 + i * 30;
        cloud(c, cx, cy, 1 - i * 0.15, t);
      }
    }
    // 远山 / 栅栏
    c.fillStyle = night ? '#3a3170' : '#a8e063';
    c.beginPath(); c.moveTo(0, lawn.top + 6);
    c.quadraticCurveTo(W * 0.25, lawn.top - 46, W * 0.5, lawn.top + 2);
    c.quadraticCurveTo(W * 0.75, lawn.top - 40, W, lawn.top + 4);
    c.lineTo(W, lawn.top + 30); c.lineTo(0, lawn.top + 30); c.closePath(); c.fill();
    c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
    // 栅栏
    const fc = night ? '#6a5aa8' : '#c9a06b';
    for (let x = 260; x < W; x += 34) {
      c.beginPath(); c.moveTo(x, lawn.top - 4); c.lineTo(x, lawn.top - 30); c.lineTo(x + 8, lawn.top - 40); c.lineTo(x + 16, lawn.top - 30); c.lineTo(x + 16, lawn.top - 4); c.closePath();
      c.fillStyle = fc; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    }
    line(c, [[250, lawn.top - 18], [W, lawn.top - 18]], 5, fc);
    // 草坪外围地面
    const gnd = night ? '#3f5a4a' : '#7db54a';
    c.fillStyle = gnd;
    c.fillRect(210, lawn.top - 2, W - 210, H - lawn.top + 2);
    c.fillRect(0, lawn.top + lawn.cell * 5 + 2, W, H);
    c.fillStyle = night ? '#4a6b58' : '#8fc452';
    for (let i = 0; i < 14; i++) {
      const x = 30 + i * 92, y = lawn.top + lawn.cell * 5 + 34 + (i % 3) * 18;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 3, y - 12, x + 6, y); c.quadraticCurveTo(x + 9, y - 10, x + 12, y); c.closePath(); c.fill();
    }
    for (let i = 0; i < 5; i++) {
      const x = 300 + i * 210, y = lawn.top + lawn.cell * 5 + 52;
      circ(c, x, y, 5, night ? '#b9a8ff' : '#ff9eb5', 2.5);
      circ(c, x, y, 2, '#ffd23e', 0);
    }
    // 草坪
    for (let r = 0; r < 5; r++) for (let col = 0; col < 9; col++) {
      const x = lawn.left + col * lawn.cell, y = lawn.top + r * lawn.cell;
      const even = (r + col) % 2 === 0;
      c.fillStyle = night ? (even ? '#6f8f7a' : '#64876f') : (even ? '#9ccf5f' : '#8fc452');
      rr(c, x + 1, y + 1, lawn.cell - 2, lawn.cell - 2, 7); c.fill();
      c.globalAlpha = 0.08; c.fillStyle = '#000'; c.fillRect(x + 4, y + lawn.cell - 10, lawn.cell - 8, 6); c.globalAlpha = 1;
    }
    c.lineWidth = 4; c.strokeStyle = INK; rr(c, lawn.left - 2, lawn.top - 2, lawn.cell * 9 + 4, lawn.cell * 5 + 4, 10); c.stroke();
    // 左侧小屋
    c.save();
    rr(c, -30, lawn.top - 10, 250, lawn.cell * 5 + 40, 14);
    c.fillStyle = night ? '#5a4a8c' : '#e8843a'; c.fill(); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(-40, lawn.top - 6); c.lineTo(95, lawn.top - 78); c.lineTo(230, lawn.top - 6); c.closePath();
    c.fillStyle = night ? '#3a3170' : '#c2543f'; c.fill(); c.stroke();
    rr(c, 60, lawn.top + 150, 90, 150, 10); c.fillStyle = night ? '#2e2a5e' : '#8a5a2b'; c.fill(); c.stroke();
    circ(c, 134, lawn.top + 226, 5, '#ffd23e', 2.5);
    rr(c, 60, lawn.top + 30, 80, 70, 10); c.fillStyle = night ? '#ffd23e' : '#bff0ff'; c.fill(); c.stroke();
    line(c, [[100, lawn.top + 30], [100, lawn.top + 100]], 3.5);
    line(c, [[60, lawn.top + 65], [140, lawn.top + 65]], 3.5);
    if (night) { c.globalAlpha = 0.35; circ(c, 100, lawn.top + 65, 46, '#ffd23e', 0); c.globalAlpha = 1; }
    c.restore();
    // 右侧大树（开局晃枝）
    const sway = Math.sin(t * 2.4) * (t < 10 ? 0.05 : 0.018);
    for (const [tx, ty, ts] of [[W - 78, lawn.top + 96, 1], [W - 20, lawn.top + 250, 0.82]]) {
      c.save(); c.translate(tx, ty); c.scale(ts, ts);
      const tc = night ? '#4a3f6e' : '#8a5a2b';
      rr(c, -10, 40, 20, 120, 8); c.fillStyle = tc; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      c.save(); c.translate(0, 40); c.rotate(sway);
      line(c, [[0, 0], [-34, -26]], 7, tc);
      line(c, [[0, -6], [30, -34]], 7, tc);
      const gc = night ? '#3f5a4a' : '#5da53f';
      circ(c, -38, -34, 30, gc, 4); circ(c, 34, -42, 28, gc, 4); circ(c, 0, -62, 40, gc, 4);
      c.globalAlpha = 0.5; circ(c, -12, -70, 5, night ? '#6f8f7a' : '#8bc34a', 0); circ(c, 20, -50, 4, night ? '#6f8f7a' : '#8bc34a', 0); c.globalAlpha = 1;
      c.restore(); c.restore();
    }
    // 右侧灌木
    for (let i = 0; i < 4; i++) {
      const y = lawn.top + 40 + i * 130;
      c.save(); c.translate(W - 40, y);
      ell(c, 0, 0, 52, 40, night ? '#3f5a4a' : '#5da53f', 4);
      ell(c, -30, 18, 30, 24, night ? '#3f5a4a' : '#5da53f', 4);
      c.globalAlpha = 0.5; circ(c, -10, -10, 4, night ? '#6f8f7a' : '#8bc34a', 0); circ(c, 14, 4, 4, night ? '#6f8f7a' : '#8bc34a', 0); c.globalAlpha = 1;
      c.restore();
    }
    if (night) {
      for (let i = 0; i < 8; i++) {
        const x = lawn.left + ((i * 173 + t * 26) % (lawn.cell * 9));
        const y = lawn.top + 60 + ((i * 97) % (lawn.cell * 4)) + Math.sin(t * 2 + i) * 12;
        c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 3 + i * 2);
        circ(c, x, y, 3, '#d8ff9e', 0);
        c.globalAlpha = 0.2; circ(c, x, y, 8, '#d8ff9e', 0);
      }
      c.globalAlpha = 1;
    }
  }

  /* ---------- UI 小图 ---------- */
  function portrait(cv, type) {
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    c.save(); c.translate(cv.width / 2, cv.height * 0.92); c.scale(cv.width / 110, cv.width / 110);
    plant(c, type, 0.8, {});
    c.restore();
  }
  function icon(cv, kind) {
    const c = cv.getContext('2d');
    const s = cv.width / 72;
    c.clearRect(0, 0, cv.width, cv.height);
    c.save(); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    if (kind === 'shop') {
      rr(c, 14, 30, 44, 30, 6); c.fillStyle = '#fff3c9'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.moveTo(10, 30); c.lineTo(16, 14); c.lineTo(56, 14); c.lineTo(62, 30); c.closePath();
      c.fillStyle = '#ff5a4e'; c.fill(); c.stroke();
      for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(16 + i * 10.6 + 5, 30, 5.3, 0, Math.PI); c.fillStyle = i % 2 ? '#fff' : '#ff5a4e'; c.fill(); c.lineWidth = 2.5; c.stroke(); }
      rr(c, 30, 42, 14, 18, 4); c.fillStyle = '#8a5a2b'; c.fill(); c.stroke();
      c.font = 'bold 11px sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('SHOP', 36, 25);
    } else if (kind === 'trophy') {
      c.beginPath(); c.moveTo(22, 14); c.lineTo(50, 14); c.lineTo(48, 34); c.quadraticCurveTo(36, 44, 24, 34); c.closePath();
      c.fillStyle = '#ffd23e'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.arc(18, 22, 8, Math.PI * 0.5, Math.PI * 1.5); c.lineWidth = 4; c.stroke();
      c.beginPath(); c.arc(54, 22, 8, -Math.PI * 0.5, Math.PI * 0.5); c.stroke();
      line(c, [[36, 42], [36, 50]], 5);
      rr(c, 24, 50, 24, 8, 3); c.fillStyle = '#e8b06b'; c.fill(); c.lineWidth = 3.5; c.stroke();
      star(c, 36, 26, 8, '#fff3c9', 0);
    } else {
      circ(c, 36, 36, 24, '#4dd9c0', 3.5);
      c.font = 'bold 34px sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 3; c.strokeStyle = INK; c.strokeText('?', 36, 38); c.fillText('?', 36, 38);
    }
    c.restore();
  }
  function mascot(cv, t) {
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    c.save(); c.translate(cv.width * 0.42, cv.height * 0.94); c.scale(cv.width / 200, cv.width / 200);
    plant(c, 'banana', t, { act: (Math.sin(t * 3) + 1) / 2 * 0.6 });
    c.restore();
    c.save(); c.translate(cv.width * 0.78, cv.height * 0.96); c.scale(cv.width / 260, cv.width / 260);
    plant(c, 'berry', t + 1, {});
    c.restore();
  }
  function cast(cv, t) {
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    const s = cv.width / 900;
    c.save(); c.scale(s, s);
    c.save(); c.translate(120, 282); c.scale(1.5, 1.5); plant(c, 'sunflower', t, {}); c.restore();
    c.save(); c.translate(275, 286); c.scale(1.5, 1.5); plant(c, 'chomper', t, { act: (Math.sin(t * 3) + 1) / 2 * 0.7 }); c.restore();
    c.save(); c.translate(425, 286); c.scale(1.5, 1.5); plant(c, 'melon', t + 2, { act: (Math.sin(t * 4) + 1) / 2 }); c.restore();
    c.save(); c.translate(600, 286); c.scale(1.6, 1.6); zombie(c, 'pogo', t, { jump: 18 }); c.restore();
    c.save(); c.translate(775, 292); c.scale(1.05, 1.05); zombie(c, 'dancer', t + 1, { summon: (Math.sin(t * 2) + 1) / 2 }); c.restore();
    c.restore();
  }
  function thumb(cv, lv) {
    const c = cv.getContext('2d');
    const W = cv.width, H = cv.height, s = W / 380;
    c.save(); c.scale(s, s);
    const h = H / s;
    const g = c.createLinearGradient(0, 0, 0, h * 0.5);
    if (lv.night) { g.addColorStop(0, '#241f4e'); g.addColorStop(1, '#4a3f8c'); }
    else { g.addColorStop(0, '#8ed8f8'); g.addColorStop(1, '#c9f0ff'); }
    c.fillStyle = g; c.fillRect(0, 0, 380, h);
    if (lv.night) { for (let i = 0; i < 14; i++) circ(c, (i * 53) % 380, (i * 29) % 50, 1.8, '#fff3c9', 0); }
    else { c.save(); c.translate(40, 30); sun(c, 0.8, 16); c.restore(); }
    c.fillStyle = lv.night ? '#3a3170' : '#a8e063';
    c.beginPath(); c.moveTo(0, 62); c.quadraticCurveTo(190, 30, 380, 60); c.lineTo(380, 80); c.lineTo(0, 80); c.closePath(); c.fill();
    for (let r = 0; r < 4; r++) for (let col = 0; col < 8; col++) {
      c.fillStyle = lv.night ? ((r + col) % 2 ? '#64876f' : '#6f8f7a') : ((r + col) % 2 ? '#8fc452' : '#9ccf5f');
      rr(c, 40 + col * 42, 66 + r * 34, 40, 32, 5); c.fill();
    }
    c.lineWidth = 3; c.strokeStyle = INK; rr(c, 38, 64, 8 * 42 + 4, 4 * 34 + 4, 8); c.stroke();
    c.save(); c.translate(120, 190); c.scale(0.85, 0.85); plant(c, lv.hero || (lv.night ? 'shroom' : 'berry'), 1, {}); c.restore();
    c.save(); c.translate(200, 196); c.scale(0.8, 0.8); plant(c, 'coconut', 1.4, {}); c.restore();
    const foe = lv.foe || (lv.boss ? 'king' : (lv.night ? 'sheep' : 'basic'));
    const fs = foe === 'zomboss' ? 0.45 : foe === 'garg' ? 0.55 : foe === 'king' ? 0.75 : foe === 'catapult' ? 0.7 : foe === 'yeti' ? 0.7 : foe === 'zomboni' ? 0.7 : foe === 'dancer' ? 0.85 : foe === 'football' ? 0.85 : foe === 'balloon' ? 0.8 : 0.9;
    c.save(); c.translate(305, 198); c.scale(fs, fs); zombie(c, foe, 1, foe === 'vault' ? { vault: 'ready' } : foe === 'pogo' ? { jump: 14 } : {}); c.restore();
    c.restore();
  }
  function zap(c, pts, k) {
    c.save();
    c.globalAlpha = k;
    c.lineJoin = 'round'; c.lineCap = 'round';
    for (const [w, col] of [[9, '#7fe3d2'], [4, '#fff3c9']]) {
      c.beginPath();
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        c.moveTo(a.x, a.y);
        for (let s = 1; s <= 4; s++) {
          const f = s / 4;
          const jx = s === 4 ? 0 : ((Math.sin((a.x + b.y + s * 37) * 12.9898) * 43758.5453) % 1) * 18 - 9;
          const jy = s === 4 ? 0 : ((Math.sin((a.y + b.x + s * 71) * 78.233) * 12543.21) % 1) * 18 - 9;
          c.lineTo(a.x + (b.x - a.x) * f + jx, a.y + (b.y - a.y) * f + jy);
        }
      }
      c.lineWidth = w; c.strokeStyle = col; c.stroke();
    }
    c.restore();
  }
  function deco(cv, t) {
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    const s = cv.width / 560;
    c.save(); c.scale(s, s); c.lineJoin = 'round';
    // 画架
    line(c, [[60, 170], [80, 90], [100, 170]], 6, '#b97f3e');
    line(c, [[80, 90], [80, 60]], 6, '#b97f3e');
    rr(c, 42, 62, 76, 66, 6); c.fillStyle = '#fffdf4'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    c.save(); c.translate(80, 118); c.scale(0.5, 0.5); plant(c, 'sunflower', t, {}); c.restore();
    // 礼物
    for (const [x, y, col, rib] of [[160, 150, '#ff9eb5', '#ffd23e'], [250, 158, '#b8a8e8', '#ff8a5c'], [330, 150, '#ff9eb5', '#ffd23e']]) {
      rr(c, x - 26, y - 24, 52, 40, 6); c.fillStyle = col; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      line(c, [[x, y - 24], [x, y + 16]], 6, rib);
      c.beginPath(); c.ellipse(x - 9, y - 30, 9, 6, -0.5, 0, Math.PI * 2); c.ellipse(x + 9, y - 30, 9, 6, 0.5, 0, Math.PI * 2);
      c.fillStyle = rib; c.fill(); c.lineWidth = 3; c.stroke();
    }
    // 玩偶
    c.save(); c.translate(210, 140); circ(c, 0, 0, 20, '#ffd94a', 4); circ(c, -7, -4, 3, INK, 0); circ(c, 7, -4, 3, INK, 0);
    c.beginPath(); c.moveTo(-6, 4); c.lineTo(6, 4); c.lineTo(0, 11); c.closePath(); c.fillStyle = '#ff8a5c'; c.fill(); c.lineWidth = 2.5; c.stroke(); c.restore();
    c.save(); c.translate(300, 138 + Math.sin(t * 2) * 3); zombie(c, 'rabbit', t, {}); c.restore();
    // 气球
    for (const [x, col, ch] of [[400, '#ff9eb5', '5'], [440, '#ffd23e', '1']]) {
      const y = 60 + Math.sin(t * 1.6 + x) * 6;
      line(c, [[x, y + 26], [x - 6, 150]], 2.5, '#8a8a96');
      c.beginPath(); c.moveTo(x, y + 26); c.quadraticCurveTo(x - 26, y + 8, x - 22, y - 12); c.quadraticCurveTo(x - 18, y - 32, x, y - 26);
      c.quadraticCurveTo(x + 18, y - 32, x + 22, y - 12); c.quadraticCurveTo(x + 26, y + 8, x, y + 26); c.closePath();
      c.fillStyle = col; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
      c.font = 'bold 22px sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(ch, x, y + 4);
    }
    star(c, 490, 140, 22, '#ffd23e', Math.sin(t) * 0.2);
    c.save(); c.translate(520, 150); circ(c, 0, 0, 16, '#fdf6ee', 3.5); circ(c, -5, -3, 2.4, INK, 0); circ(c, 5, -3, 2.4, INK, 0);
    ell(c, -8, -14, 5, 9, '#fdf6ee', 3); ell(c, 8, -14, 5, 9, '#fdf6ee', 3); c.restore();
    c.restore();
  }

  return { INK, P, rr, ell, circ, line, face, leaf, star, plant, zombie, sun, mower, shot, zap, background, portrait, icon, mascot, cast, thumb, deco };
})();