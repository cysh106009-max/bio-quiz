/* 細胞夥伴繪圖：Q 版、附標示，外觀隨「階段」與「類型」改變。
   所有夥伴都從最原始的原核細胞（階段 0）開始演化。
   用法：CellArt.render(kind, stage, branch) → SVG 字串；CellArt.mini(...) → 小圖（無標示）。 */
const CellArt = (function () {
  'use strict';
  const W = 360, H = 280, CX = 180, CY = 138;
  let seq = 0;
  const FONT = "'Noto Serif TC','Source Han Serif TC','Songti TC','PMingLiU',serif";
  const n1 = v => Math.round(v * 10) / 10;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const angd = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

  /* ---------- 曲線工具 ---------- */
  function closedPath(pts) {
    const n = pts.length; let d = `M${n1(pts[0][0])},${n1(pts[0][1])}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += `C${n1(p1[0] + (p2[0] - p0[0]) / 6)},${n1(p1[1] + (p2[1] - p0[1]) / 6)} ${n1(p2[0] - (p3[0] - p1[0]) / 6)},${n1(p2[1] - (p3[1] - p1[1]) / 6)} ${n1(p2[0])},${n1(p2[1])}`;
    }
    return d + 'Z';
  }
  function openPath(pts) {
    const n = pts.length; let d = `M${n1(pts[0][0])},${n1(pts[0][1])}`;
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
      d += `C${n1(p1[0] + (p2[0] - p0[0]) / 6)},${n1(p1[1] + (p2[1] - p0[1]) / 6)} ${n1(p2[0] - (p3[0] - p1[0]) / 6)},${n1(p2[1] - (p3[1] - p1[1]) / 6)} ${n1(p2[0])},${n1(p2[1])}`;
    }
    return d;
  }
  const outline = (P, n = 120) => { const pts = []; for (let i = 0; i < n; i++) pts.push(P(i / n * Math.PI * 2)); return closedPath(pts); };
  function wave(x0, y0, ang, len, amp, waves, n = 14, phase = 0) {
    const dx = Math.cos(ang), dy = Math.sin(ang), pts = [];
    for (let k = 0; k <= n; k++) {
      const a = k / n * len, off = amp * Math.sin(k / n * waves * Math.PI * 2 - phase) * Math.min(1, k / 3);
      pts.push([x0 + dx * a - dy * off, y0 + dy * a + dx * off]);
    }
    return pts;
  }
  /* 沿外形加上纖毛（animated=true 時會擺動）或絨毛 */
  function hairs(P, count, len, color, width, animated) {
    let s = '';
    for (let i = 0; i < count; i++) {
      const t = i / count * Math.PI * 2, p = P(t), q = P(t + 0.01), r = P(t - 0.01);
      let tx = q[0] - r[0], ty = q[1] - r[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      let nx = ty, ny = -tx; if (nx * (p[0] - CX) + ny * (p[1] - CY) < 0) { nx = -nx; ny = -ny; }
      const bend = Math.sin(i * 1.7) * 2.2;
      if (animated) {
        const deg = Math.atan2(ny, nx) * 180 / Math.PI + 90;
        s += `<g transform="translate(${n1(p[0])},${n1(p[1])}) rotate(${n1(deg)})"><path class="cil" style="animation-delay:${(-(i % 9) * 0.11).toFixed(2)}s" d="M0,0 q${n1(bend)},${n1(-len * .5)} ${n1(bend * 1.6)},${n1(-len)}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round"/></g>`;
      } else s += `<path d="M${n1(p[0])},${n1(p[1])} q${n1(nx * len * .5 + tx * bend)},${n1(ny * len * .5 + ty * bend)} ${n1(nx * len + tx * bend * 2)},${n1(ny * len + ty * bend * 2)}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round"/>`;
    }
    return s;
  }

  /* ---------- 小零件 ---------- */
  const halo = (x, y, rx, ry, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="rgba(255,214,90,.38)" stroke="#ffc83c" stroke-width="2.2" stroke-dasharray="5 3"/>`;
  function eyes(x, y, gap, s, smile, simple) {
    const e = dx => `<ellipse cx="${n1(x + dx)}" cy="${y}" rx="${n1(3.4 * s)}" ry="${n1(5.2 * s)}" fill="#1c2740"/><circle cx="${n1(x + dx - s)}" cy="${n1(y - 1.9 * s)}" r="${n1(1.25 * s)}" fill="#fff"/>`;
    return e(-gap / 2) + e(gap / 2) +
      (simple ? '' : `<ellipse cx="${n1(x - gap * .95)}" cy="${n1(y + 5.5 * s)}" rx="${n1(3.4 * s)}" ry="${n1(2 * s)}" fill="#ff8fa3" opacity=".38"/><ellipse cx="${n1(x + gap * .95)}" cy="${n1(y + 5.5 * s)}" rx="${n1(3.4 * s)}" ry="${n1(2 * s)}" fill="#ff8fa3" opacity=".38"/>`) +
      (smile ? `<path d="M${n1(x - 3.6 * s)},${n1(y + 8.5 * s)} q${n1(3.6 * s)},${n1(3.6 * s)} ${n1(7.2 * s)},0" fill="none" stroke="#1c2740" stroke-width="${n1(1.5 * s)}" stroke-linecap="round"/>` : '');
  }
  const dots = (list, r, color, ox = 0, oy = 0) => list.map(([x, y]) => `<circle cx="${n1(x + ox)}" cy="${n1(y + oy)}" r="${r}" fill="${color}"/>`).join('');
  function nucleoid(x, y, s, hl) {
    return (hl ? halo(x, y, 22 * s, 18 * s) : '') +
      `<g transform="translate(${x},${y}) scale(${s})"><path d="M-16,2 C-18,-12 2,-20 12,-10 C22,0 12,16 -2,15 C-14,14 -18,8 -16,2Z" fill="rgba(139,153,232,.34)" stroke="#5b6fc7" stroke-width="1.6"/><path d="M-10,0 C-6,-9 5,-7 4,0 C3,7 -5,9 -9,4 M-3,-3 C2,-3 3,3 -1,4 M6,6 C10,2 11,-3 8,-6" fill="none" stroke="#5b6fc7" stroke-width="1.4" stroke-linecap="round"/></g>`;
  }
  const plasmid = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#5b6fc7" stroke-width="1.8"/><circle cx="${x + r}" cy="${y}" r="1.2" fill="#5b6fc7"/>`;
  function nucleus(x, y, r, u, hl, withEyes = true, simple = false) {
    return (hl ? halo(x, y, r + 8, r + 8) : '') +
      `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="rgba(160,178,240,.35)" stroke="#8ea3e8" stroke-width="1.4"/>` +
      `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${u}n)" stroke="#5468c4" stroke-width="2.4"/>` +
      `<circle cx="${n1(x + r * .45)}" cy="${n1(y + r * .5)}" r="${n1(r * .22)}" fill="#6a7fd6" opacity=".75"/>` +
      `<path d="M${n1(x - r * .7)},${n1(y + r * .55)} q${n1(r * .25)},${n1(-r * .3)} ${n1(r * .5)},0" fill="none" stroke="#6a7fd6" stroke-width="1.4" stroke-linecap="round"/>` +
      (withEyes ? eyes(x, n1(y - r * .08), r * .78, r / 21, false, simple) : '');
  }
  function mito(x, y, rot, s, hl) {
    return (hl ? halo(x, y, 17 * s, 11 * s, rot) : '') +
      `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><rect x="-12" y="-6" width="24" height="12" rx="6" fill="#9be6b8" stroke="#3c9f6a" stroke-width="1.8"/><path d="M-8,0 L-5.5,-3.6 L-2.5,3.2 L.5,-3.6 L3.5,3.2 L6.2,-2.4" fill="none" stroke="#3c9f6a" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"/></g>`;
  }
  function er(x, y, s, rot) {
    const band = o => `<path d="M0,${o} c8,-7 16,7 24,0 s16,-7 24,0 s12,5 18,1" fill="none" stroke="#6f9ee6" stroke-width="3.2" stroke-linecap="round"/>`;
    return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">${band(0)}${band(7)}${band(14)}${dots([[6, -4], [20, -4], [34, -4], [48, -4], [10, 17], [28, 17], [44, 17]], 1.6, '#4f6fc0')}</g>`;
  }
  function golgi(x, y, s, rot) {
    const bar = (o, w) => `<path d="M${-w / 2},${o} q${w / 2},${-7} ${w},0" fill="none" stroke="#c98b80" stroke-width="6.4" stroke-linecap="round"/><path d="M${-w / 2},${o} q${w / 2},${-7} ${w},0" fill="none" stroke="#f7d0c7" stroke-width="3.6" stroke-linecap="round"/>`;
    return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">${bar(-7, 30)}${bar(0, 34)}${bar(7, 34)}${bar(14, 28)}<circle cx="22" cy="-6" r="3" fill="#f7d0c7" stroke="#c98b80" stroke-width="1.3"/><circle cx="-21" cy="17" r="2.6" fill="#f7d0c7" stroke="#c98b80" stroke-width="1.3"/></g>`;
  }
  const vacuole = (x, y, rx, ry, u, rot = 0) => `<g transform="rotate(${rot} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${u}v)" stroke="#7db4cb" stroke-width="1.8"/><ellipse cx="${n1(x - rx * .35)}" cy="${n1(y - ry * .4)}" rx="${n1(rx * .28)}" ry="${n1(ry * .2)}" fill="#fff" opacity=".9" transform="rotate(-25 ${n1(x - rx * .35)} ${n1(y - ry * .4)})"/></g>`;
  function contractile(x, y, r) {
    let canals = ''; for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; canals += `<path d="M${n1(x + Math.cos(a) * r)},${n1(y + Math.sin(a) * r)} L${n1(x + Math.cos(a) * (r + 9))},${n1(y + Math.sin(a) * (r + 9))}" stroke="#7db4cb" stroke-width="1.6" stroke-linecap="round"/>`; }
    return canals + `<circle cx="${x}" cy="${y}" r="${r}" fill="#f4fcff" stroke="#6aa6c0" stroke-width="1.8"/><circle cx="${n1(x - r * .3)}" cy="${n1(y - r * .3)}" r="${n1(r * .28)}" fill="#fff"/>`;
  }
  const foodVac = (x, y, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff6cf" stroke="#c9a94f" stroke-width="1.6"/>${dots([[x - 2, y - 1], [x + 2, y + 2], [x + 1, y - 3]], 1.6, '#8bbd5c')}`;
  function chloro(x, y, rot, s, hl) {
    return (hl ? halo(x, y, 17 * s, 11 * s, rot) : '') +
      `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><ellipse rx="15" ry="9" fill="#86dc77" stroke="#3f9b3a" stroke-width="1.9"/><g fill="#4fae48"><rect x="-9" y="-3.2" width="5" height="6.4" rx="1.4"/><rect x="-2.5" y="-3.2" width="5" height="6.4" rx="1.4"/><rect x="4" y="-3.2" width="5" height="6.4" rx="1.4"/></g></g>`;
  }
  const lysosome = (x, y) => `<circle cx="${x}" cy="${y}" r="4.6" fill="#ffd09a" stroke="#d68a3c" stroke-width="1.5"/>${dots([[x - 1, y - 1], [x + 1.5, y + 1.2]], 1, '#d68a3c')}`;
  /* 會擺動的鞭毛：用 6 個相位的波形做路徑變形動畫 */
  function flagA(x0, y0, ang, len, amp, waves, w = 3, dur = 1.3) {
    const fr = []; for (let f = 0; f < 6; f++) fr.push(openPath(wave(x0, y0, ang, len, amp, waves, 14, f / 6 * Math.PI * 2)));
    const vals = fr.concat(fr[0]).join(';');
    const an = `<animate attributeName="d" dur="${dur}s" repeatCount="indefinite" values="${vals}"/>`;
    return `<path d="${fr[0]}" fill="none" stroke="#8a6a3a" stroke-width="${w}" stroke-linecap="round">${an}</path><path d="${fr[0]}" fill="none" stroke="#d3b27a" stroke-width="${w - 1.4}" stroke-linecap="round">${an}</path>`;
  }
  const flag = (pts, w = 3) => `<path d="${openPath(pts)}" fill="none" stroke="#8a6a3a" stroke-width="${w}" stroke-linecap="round"/><path d="${openPath(pts)}" fill="none" stroke="#d3b27a" stroke-width="${w - 1.4}" stroke-linecap="round"/>`;

  /* ---------- 標示線 ---------- */
  function callouts(list, show) {
    if (!show) return '';
    const sides = { L: [], R: [] };
    list.forEach(c => sides[c.side || (c.tx < CX ? 'L' : 'R')].push(c));
    let out = '';
    ['L', 'R'].forEach(sd => {
      const arr = sides[sd].sort((a, b) => a.ty - b.ty);
      let prev = 24;
      arr.forEach(c => { c.y = Math.max(clamp(c.ly != null ? c.ly : c.ty, 50, 228), prev + 35); prev = c.y; });
      let over = (arr.length ? arr[arr.length - 1].y : 0) - 228;
      if (over > 0) arr.forEach(c => { c.y -= over; });
      arr.forEach(c => {
        const x = sd === 'L' ? 94 : 266, x1 = sd === 'L' ? 98 : 262, anchor = sd === 'L' ? 'end' : 'start';
        out += `<path d="M${x1},${n1(c.y - 4)} L${n1(c.tx)},${n1(c.ty)}" stroke="#3b3228" stroke-width="1" opacity=".7" fill="none"/><circle cx="${n1(c.tx)}" cy="${n1(c.ty)}" r="2.3" fill="#3b3228"/>` +
          `<text x="${x}" y="${n1(c.y)}" text-anchor="${anchor}" font-family="${FONT}" font-size="14" font-weight="800" fill="#2e2415">${c.name}</text>` +
          `<text x="${x}" y="${n1(c.y + 13)}" text-anchor="${anchor}" font-family="${FONT}" font-size="10.5" fill="#6b5434">(${c.desc})</text>`;
      });
    });
    return out;
  }

  /* ---------- 原核細胞（階段 0、1，所有類型共用起點） ---------- */
  function prokaryote(stage, u, hl, M) {
    const cx = CX, cy = CY + 2, rx = stage ? 54 : 44, ry = stage ? 46 : 44;
    let back = '', body = '', front = '', co = [];
    if (stage >= 1) back += flagA(cx + rx - 8, cy + 14, 0.5, 42, 5, 2, 3.2, 1.3) + `<circle cx="${cx + rx - 8}" cy="${cy + 14}" r="3" fill="#8a6a3a"/>`;
    back += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#c9a45f" stroke-width="9"/>`;
    body += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${u}b)" stroke="#4a98b4" stroke-width="2.6"/>`;
    if (!M) {
      if (stage >= 1) body += `<path d="M${cx - rx + 2},${cy - 20} q24,5 26,13 q-2,10 -26,13" fill="none" stroke="#4a98b4" stroke-width="2"/><path d="M${cx - rx + 2},${cy + 10} q22,4 24,11 q-2,9 -24,11" fill="none" stroke="#4a98b4" stroke-width="2"/>`;
      const rib = stage ? [[-20, -6], [18, -14], [-8, 30], [26, 18], [6, -30], [30, 2], [-30, 14]] : [[-22, -4], [20, -10], [-8, 26], [24, 14], [4, -26]];
      body += dots(rib, 2.3, '#5b6a9c', cx, cy);
    }
    body += nucleoid(cx + 2, cy + (stage ? 8 : 12), stage ? 1.15 : 1, hl === 'nucleoid' && !M);
    if (stage >= 1 && !M) { body += plasmid(cx + 28, cy + 26, 5.5); body += dots([[cx - 4, cy + 34], [cx + 12, cy + 38]], 3, '#ffd66b'); }
    front += eyes(cx + (stage ? 4 : 0), cy - (stage ? 16 : 14), 22, 1.3, true, M);
    if (!M) front += `<ellipse cx="${cx - rx * .42}" cy="${cy - ry * .5}" rx="10" ry="5" fill="#fff" opacity=".6" transform="rotate(-35 ${cx - rx * .42} ${cy - ry * .5})"/>`;
    const a = (ang, k = 1) => [cx + rx * k * Math.cos(ang), cy + ry * k * Math.sin(ang)];
    if (!stage) {
      const w = a(-0.7, 1.06), m = a(2.5);
      co = [{ name: '細胞壁', desc: '保護與支撐', tx: w[0], ty: w[1], side: 'R' }, { name: '細胞膜', desc: '控制進出', tx: m[0], ty: m[1], side: 'L' }, { name: '擬核', desc: '環狀 DNA', tx: cx - 2, ty: cy + 14, side: 'L' }, { name: '核糖體', desc: '合成蛋白質', tx: cx + 20, ty: cy - 10, side: 'R' }];
    } else {
      const w = a(-0.9, 1.06), f = [cx + rx + 14, cy + 22];
      co = [{ name: '細胞壁', desc: '保護與支撐', tx: w[0], ty: w[1], side: 'R' }, { name: '細胞膜內摺', desc: '擴大代謝面積', tx: cx - rx + 18, ty: cy - 12, side: 'L' }, { name: '擬核', desc: '環狀 DNA', tx: cx, ty: cy + 8, side: 'L' }, { name: '質體', desc: '額外基因', tx: cx + 31, ty: cy + 26, side: 'R' }, { name: '鞭毛', desc: '推動前進', tx: f[0] + 6, ty: f[1] + 3, side: 'R' }];
    }
    return { back, body, front, co };
  }

  /* ---------- 細菌（可運動型）階段 2~4 ---------- */
  function bacterium(stage, u, hl, M) {
    const cx = CX, cy = CY - 2, rx = [0, 0, 56, 60, 60][stage], ry = [0, 0, 36, 34, 34][stage];
    let back = '', body = '', front = '', co = [];
    if (stage >= 4) back += `<rect x="${cx - rx - 11}" y="${cy - ry - 11}" width="${(rx + 11) * 2}" height="${(ry + 11) * 2}" rx="${ry + 11}" fill="rgba(240,222,170,.45)" stroke="#e0c98e" stroke-width="2" stroke-dasharray="4 3"/>`;
    const fl = [{ x: cx + rx - 4, y: cy + 14, a: 0.9, l: 30 }];
    if (stage >= 3) fl.push({ x: cx - rx + 4, y: cy + 14, a: Math.PI - 0.9, l: 30 });
    if (stage >= 4) { fl.push({ x: cx + 16, y: cy + ry - 2, a: 1.9, l: 34 }); fl.push({ x: cx - 14, y: cy + ry - 2, a: 1.2, l: 34 }); }
    fl.forEach((f, i) => { back += flagA(f.x, f.y, f.a, f.l, 4.5, 2, 3, 1.1 + i * 0.17) + `<circle cx="${f.x}" cy="${f.y}" r="2.6" fill="#8a6a3a"/>`; });
    if (stage >= 3) for (let k = 0; k < (stage >= 4 ? 14 : 8); k++) { const x = cx - rx + 12 + k * ((rx * 2 - 24) / (stage >= 4 ? 13 : 7)), top = k % 2 ? -1 : 1; back += `<path d="M${n1(x)},${cy - top * ry} l${n1(Math.sin(k) * 2)},${-top * (stage >= 4 ? 14 : 9)}" stroke="#a78b57" stroke-width="1.4" stroke-linecap="round"/>`; }
    back += `<rect x="${cx - rx}" y="${cy - ry}" width="${rx * 2}" height="${ry * 2}" rx="${ry}" fill="none" stroke="#c9a45f" stroke-width="9"/>`;
    body += `<rect x="${cx - rx}" y="${cy - ry}" width="${rx * 2}" height="${ry * 2}" rx="${ry}" fill="url(#${u}b)" stroke="#4a98b4" stroke-width="2.6"/>`;
    if (!M) body += `<path d="M${cx - rx + 6},${cy + 6} q20,4 22,11 q-2,8 -22,11" fill="none" stroke="#4a98b4" stroke-width="2"/>` + dots([[-30, 6], [-16, 20], [22, -16], [30, 14], [8, 22], [40, -4]], 2.2, '#5b6a9c', cx, cy);
    body += nucleoid(cx + 6, cy + 4, 1.1, hl === 'nucleoid' && !M);
    if (!M) body += plasmid(cx - 34, cy + 22, 5) + dots([[cx + 34, cy + 20], [cx - 4, cy + 22]], 3, '#ffd66b');
    front += eyes(cx - 14, cy - 14, 22, 1.2, true, M);
    if (!M) front += `<ellipse cx="${cx + rx * .45}" cy="${cy - ry * .45}" rx="12" ry="4.5" fill="#fff" opacity=".6"/>`;
    co = [{ name: '細胞壁', desc: '保護與支撐', tx: cx + rx * .62, ty: cy - ry - 2, side: 'R' }, { name: '擬核', desc: '環狀 DNA', tx: cx + 6, ty: cy + 4, side: 'L' }, { name: '質體', desc: '額外基因', tx: cx - 34, ty: cy + 22, side: 'L' }, { name: '鞭毛', desc: '推動前進', tx: fl[0].x + 14, ty: fl[0].y + 14, side: 'R' }];
    if (stage >= 3) co.push({ name: '菌毛', desc: '附著表面', tx: cx - rx + 22, ty: cy - ry - 7, side: 'L' });
    if (stage >= 4) co.push({ name: '莢膜', desc: '抵抗乾燥與吞噬', tx: cx + rx + 8, ty: cy - 6, side: 'R' });
    return { back, body, front, co };
  }

  /* ---------- 變形蟲（偽足會慢慢伸縮） ---------- */
  function amoeba(stage, u, o) {
    const cx = CX, cy = CY, hl = o.hl, M = o.mini;
    const spec = { 2: { a: [-0.9, 2.4, 0.9], m: [11, 9, 7], s: 0.55 }, 3: { a: [-1.2, -2.3, 1.0, 2.2, 0.0], m: [22, 16, 18, 14, 8], s: 0.34 }, 4: { a: [-1.15, -2.3, 0.95, 2.25, -0.15], m: [34, 26, 28, 22, 16], s: 0.25 } }[stage];
    const base = stage === 2 ? 50 : stage === 3 ? 48 : 46;
    const fnT = (t, ph) => {
      let r = base + 2.2 * Math.sin(5 * t + 0.7 + ph * 0.6) + 1.4 * Math.sin(3 * t - ph * 0.4);
      spec.a.forEach((a, k) => {
        const amp = spec.m[k] * (0.62 + 0.38 * Math.sin(ph + k * 1.35));
        const d = angd(t, a + 0.1 * Math.sin(ph * 1 + k * 2));
        r += amp * Math.exp(-Math.pow(Math.abs(d) / (spec.s * 1.35), 2.8));
      });
      return r;
    };
    const F = 8, N = 80, frames = [], inner = [];
    for (let f = 0; f < F; f++) {
      const ph = f / F * Math.PI * 2, pts = [], pin = [];
      for (let i = 0; i < N; i++) { const t = i / N * Math.PI * 2, r = fnT(t, ph); pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); pin.push([cx + r * .8 * Math.cos(t), cy + r * .8 * Math.sin(t)]); }
      frames.push(closedPath(pts)); inner.push(closedPath(pin));
    }
    const morph = arr => `<animate attributeName="d" dur="9s" repeatCount="indefinite" values="${arr.concat(arr[0]).join(';')}"/>`;
    const fn0 = t => fnT(t, 0);
    let back = '', body = '', front = '', co = [];
    body += `<path d="${frames[0]}" fill="url(#${u}b)" stroke="#4a98b4" stroke-width="2.8" stroke-linejoin="round">${morph(frames)}</path>`;
    if (!M) {
      body += `<path d="${inner[0]}" fill="rgba(255,255,255,.34)" stroke="rgba(74,152,180,.28)" stroke-width="1.2" stroke-dasharray="3 3">${morph(inner)}</path>`;
      body += dots([[-26, -30], [30, 4], [-6, 34], [20, -34], [-40, 8], [40, -12], [0, 22]], 1.4, '#6fb0c6', cx, cy);
      if (stage >= 3) {
        body += er(cx - 50, cy - 24, 0.78, 8) + golgi(cx + 14, cy + 40, 0.95, -6) + vacuole(cx + 44, cy + 12, 9, 10, u);
        body += mito(cx + 36, cy - 28, 28, 1, hl === 'mito') + mito(cx - 30, cy + 32, -24, 1, hl === 'mito');
      }
      if (stage >= 4) body += mito(cx + 44, cy + 36, 8, 0.9, hl === 'mito') + foodVac(cx + 40, cy + 4, 8) + contractile(cx - 44, cy + 12, 8);
    }
    const nr = stage === 2 ? 17 : 20;
    body += nucleus(cx - 4, cy - 2, nr, u, hl === 'nucleus' && !M, true, M);
    const tip = (() => { const a = spec.a[0], r = fn0(a) * 0.9; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; })();
    const mr = fn0(Math.PI * 0.98), mem = [cx + mr * Math.cos(Math.PI * 0.98), cy + mr * Math.sin(Math.PI * 0.98)];
    co.push({ name: '偽足', desc: '伸出並流動前進', tx: tip[0], ty: tip[1], side: 'R' }, { name: '細胞核', desc: '含遺傳物質', tx: cx - 4 - nr * .6, ty: cy - 2 - nr * .5, side: 'L' }, { name: '細胞膜', desc: '柔軟可變形', tx: mem[0] + 3, ty: mem[1], side: 'L' });
    if (stage >= 3) co.push({ name: '粒線體', desc: '產生能量', tx: cx + 36, ty: cy - 28, side: 'R' }, { name: '內質網', desc: '物質運輸', tx: cx - 40, ty: cy - 22, side: 'L' }, { name: '高爾基體', desc: '分泌處理', tx: cx + 14, ty: cy + 40, side: 'R' });
    if (stage === 3) co.push({ name: '液泡', desc: '儲存物質', tx: cx + 44, ty: cy + 12, side: 'R' });
    if (stage >= 4) co.push({ name: '伸縮泡', desc: '排出多餘水分', tx: cx - 44, ty: cy + 12, side: 'L' }, { name: '食泡', desc: '消化食物', tx: cx + 40, ty: cy + 4, side: 'R' });
    return { back, body, front, co };
  }

  /* ---------- 草履蟲（纖毛會擺動） ---------- */
  function paramecium(stage, u, o) {
    const cx = CX, cy = CY, hl = o.hl, M = o.mini, a = [0, 0, 60, 68, 74][stage], b = [0, 0, 40, 38, 37][stage], phi = -0.16;
    const P = t => { const x = a * Math.cos(t), s = 1 - 0.3 * ((x / a) + 1) / 2, y = b * Math.sin(t) * s; return [cx + x * Math.cos(phi) - y * Math.sin(phi), cy + x * Math.sin(phi) + y * Math.cos(phi)]; };
    const loc = (dx, dy) => [cx + dx * Math.cos(phi) - dy * Math.sin(phi), cy + dx * Math.sin(phi) + dy * Math.cos(phi)];
    let back = '', body = '', front = '', co = [];
    back += hairs(P, stage === 2 ? 16 : stage === 3 ? 34 : 52, stage === 4 ? 8 : 6, '#7fb9cf', 1.5, true);
    body += `<path d="${outline(P)}" fill="url(#${u}b)" stroke="#4a98b4" stroke-width="2.8"/>`;
    const m = loc(-4, 0), mic = loc(18, -9);
    if (!M) {
      body += `<path d="${outline(t => { const p = P(t); return [cx + (p[0] - cx) * .86, cy + (p[1] - cy) * .78]; })}" fill="rgba(255,255,255,.3)" stroke="rgba(74,152,180,.25)" stroke-width="1.2" stroke-dasharray="3 3"/>`;
      body += dots([[-30, -12], [-8, 18], [26, 10], [40, -8], [12, -20], [-44, 10]].map(([x, y]) => loc(x, y)), 1.4, '#6fb0c6');
      if (stage >= 3) { const v1 = loc(-58, -6); body += contractile(v1[0], v1[1], 7); const f1 = loc(24, 14); body += foodVac(f1[0], f1[1], 8); const m2 = loc(30, -16); body += mito(m2[0], m2[1], -12, 0.85, hl === 'mito'); }
      if (stage >= 4) {
        const v2 = loc(60, 4); body += contractile(v2[0], v2[1], 7);
        const f2 = loc(-18, 20); body += foodVac(f2[0], f2[1], 6.5);
        const g1 = loc(-50, 26), g2 = loc(-14, 8), gm = loc(-36, 6);
        body += `<path d="M${n1(g1[0])},${n1(g1[1])} Q${n1(gm[0])},${n1(gm[1])} ${n1(g2[0])},${n1(g2[1])}" fill="none" stroke="#4a98b4" stroke-width="7" stroke-linecap="round"/><path d="M${n1(g1[0])},${n1(g1[1])} Q${n1(gm[0])},${n1(gm[1])} ${n1(g2[0])},${n1(g2[1])}" fill="none" stroke="#bfe3ee" stroke-width="3.4" stroke-linecap="round"/>`;
      }
    }
    const nx = stage === 2 ? 18 : 22, ny = stage === 2 ? 12 : 14;
    body += (hl === 'nucleus' && !M ? halo(m[0], m[1], nx + 8, ny + 8, -10) : '') +
      `<ellipse cx="${n1(m[0])}" cy="${n1(m[1])}" rx="${nx + 3}" ry="${ny + 3}" fill="rgba(160,178,240,.35)" stroke="#8ea3e8" stroke-width="1.3" transform="rotate(-10 ${n1(m[0])} ${n1(m[1])})"/><ellipse cx="${n1(m[0])}" cy="${n1(m[1])}" rx="${nx}" ry="${ny}" fill="url(#${u}n)" stroke="#5468c4" stroke-width="2.3" transform="rotate(-10 ${n1(m[0])} ${n1(m[1])})"/>` + eyes(m[0], m[1] - 1, 15, 0.85, false, M);
    if (stage >= 4 && !M) body += `<circle cx="${n1(mic[0])}" cy="${n1(mic[1])}" r="4.2" fill="url(#${u}n)" stroke="#5468c4" stroke-width="1.6"/>`;
    const cil = P(Math.PI * 0.12), mem = P(Math.PI * 1.02);
    co.push({ name: '纖毛', desc: '擺動前進', tx: cil[0] + 3, ty: cil[1] + 5, side: 'R' }, { name: '大核', desc: '含遺傳物質', tx: m[0] - 8, ty: m[1] - 8, side: 'L' }, { name: '細胞膜', desc: '控制進出', tx: mem[0] + 3, ty: mem[1], side: 'L' });
    if (stage >= 3) { const f = loc(24, 14), v = loc(-58, -6), mm = loc(30, -16); co.push({ name: '食泡', desc: '消化食物', tx: f[0], ty: f[1], side: 'R' }, { name: '伸縮泡', desc: '排出多餘水分', tx: v[0], ty: v[1], side: 'L' }, { name: '粒線體', desc: '產生能量', tx: mm[0], ty: mm[1], side: 'R' }); }
    if (stage >= 4) { const g = loc(-30, 14); co.push({ name: '口溝', desc: '攝食入口', tx: g[0], ty: g[1], side: 'L' }, { name: '小核', desc: '有性生殖用', tx: mic[0], ty: mic[1], side: 'R' }); }
    return { back, body, front, co, mvb: '86 70 188 140' };
  }

  /* ---------- 植物細胞 ---------- */
  function plant(stage, u, o) {
    const cx = CX, cy = CY + 2, hl = o.hl, M = o.mini, hw = 64, hh = 60;
    let back = '', body = '', front = '', co = [];
    body += `<rect x="${cx - hw}" y="${cy - hh}" width="${hw * 2}" height="${hh * 2}" rx="16" fill="none" stroke="#bda55a" stroke-width="11"/>`;
    body += `<rect x="${cx - hw}" y="${cy - hh}" width="${hw * 2}" height="${hh * 2}" rx="16" fill="url(#${u}p)" stroke="#8aa04a" stroke-width="2.4"/>`;
    const vr = [0, 0, 24, 36, 40][stage], vy = [0, 0, 20, 14, 12][stage];
    if (!M) {
      body += vacuole(cx + 6, cy + vy / 2, vr * 1.1, vr * 0.9, u);
      if (stage >= 3) {
        body += chloro(cx + 36, cy - 38, 15, 1, hl === 'chloro') + chloro(cx - 40, cy + 34, -20, 1, hl === 'chloro') + chloro(cx + 44, cy + 36, 25, 0.95, hl === 'chloro');
        body += mito(cx + 2, cy - 46, 0, 0.8, hl === 'mito') + er(cx - 53, cy - 6, 0.6, 90) + golgi(cx + 54, cy - 4, 0.65, 90);
      }
      if (stage >= 4) body += chloro(cx - 8, cy + 48, 0, 0.85, hl === 'chloro') + chloro(cx + 30, cy - 12, 70, 0.8, hl === 'chloro') + mito(cx - 20, cy - 12, 40, 0.75, hl === 'mito');
      if (stage === 2) body += chloro(cx + 42, cy - 36, 15, 0.9, hl === 'chloro');
    }
    body += nucleus(cx - 38, cy - 32, stage === 2 ? 14 : 16, u, hl === 'nucleus' && !M, true, M);
    co.push({ name: '細胞壁', desc: '保護支撐', tx: cx - hw - 2, ty: cy + 6, side: 'L' }, { name: '細胞核', desc: '含遺傳物質', tx: cx - 42, ty: cy - 36, side: 'L' }, { name: '中央液泡', desc: '儲水維持膨壓', tx: cx + 6, ty: cy + vy / 2, side: 'R' }, { name: '葉綠體', desc: '行光合作用', tx: cx + 38, ty: cy - 38, side: 'R' });
    if (stage >= 3) co.push({ name: '粒線體', desc: '產生能量', tx: cx + 2, ty: cy - 46, side: 'R' }, { name: '高爾基體', desc: '分泌處理', tx: cx + 54, ty: cy - 4, side: 'R' }, { name: '內質網', desc: '物質運輸', tx: cx - 53, ty: cy - 10, side: 'L' });
    return { back, body, front, co };
  }

  /* ---------- 動物細胞 ---------- */
  function animal(stage, u, o) {
    const cx = CX, cy = CY, hl = o.hl, M = o.mini, R = [0, 0, 48, 55, 58][stage];
    const fn = t => R + 3 * Math.sin(3 * t + 0.5) + 2 * Math.sin(5 * t + 1.2);
    const P = t => { const r = fn(t); return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; };
    let back = '', body = '', front = '', co = [];
    if (stage >= 4) back += hairs(t => { const r = fn(t) - 1; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; }, 30, 5, '#7fb9cf', 1.8, false);
    body += `<path d="${outline(P)}" fill="url(#${u}b)" stroke="#4a98b4" stroke-width="2.8"/>`;
    if (!M) {
      body += dots([[-30, -20], [30, 6], [-12, 34], [20, -34], [-40, 10], [40, -12]], 1.4, '#6fb0c6', cx, cy);
      if (stage >= 3) {
        body += er(cx - 46, cy - 22, 0.75, 8) + golgi(cx + 12, cy + 38, 0.95, -6) + lysosome(cx + 44, cy + 12) + lysosome(cx - 36, cy + 4);
        body += mito(cx + 34, cy - 26, 28, 1, hl === 'mito') + mito(cx - 28, cy + 30, -24, 1, hl === 'mito');
      }
      if (stage >= 4) body += mito(cx + 42, cy + 32, 8, 0.9, hl === 'mito') + `<g transform="translate(${cx + 24},${cy - 6})"><rect x="-5" y="-2" width="10" height="3.6" rx="1.8" fill="#b7a2e6" stroke="#7a62c4" stroke-width="1.1"/><rect x="-1.8" y="-8" width="3.6" height="10" rx="1.8" fill="#b7a2e6" stroke="#7a62c4" stroke-width="1.1"/></g>`;
    }
    body += nucleus(cx - 4, cy - 2, stage === 2 ? 17 : 20, u, hl === 'nucleus' && !M, true, M);
    const mem = P(Math.PI * 0.98);
    co.push({ name: '細胞膜', desc: '控制進出', tx: mem[0] + 3, ty: mem[1] - 6, side: 'L' }, { name: '細胞核', desc: '含遺傳物質', tx: cx - 14, ty: cy - 10, side: 'L' });
    if (stage >= 3) co.push({ name: '粒線體', desc: '產生能量', tx: cx + 34, ty: cy - 26, side: 'R' }, { name: '內質網', desc: '物質運輸', tx: cx - 42, ty: cy - 20, side: 'L' }, { name: '高爾基體', desc: '分泌處理', tx: cx + 12, ty: cy + 38, side: 'R' }, { name: '溶體', desc: '分解廢物', tx: cx + 44, ty: cy + 12, side: 'R' });
    if (stage >= 4) co.push({ name: '中心體', desc: '細胞分裂', tx: cx + 24, ty: cy - 6, side: 'R' });
    return { back, body, front, co };
  }

  /* ---------- 藻類細胞（衣藻型，鞭毛會擺動） ---------- */
  function alga(stage, u, o) {
    const cx = CX, cy = CY + 10, hl = o.hl, M = o.mini, rx = [0, 0, 44, 48, 50][stage], ry = [0, 0, 50, 54, 56][stage];
    let back = '', body = '', front = '', co = [];
    const fl = stage >= 3 ? 56 : 34;
    back += flagA(cx - 8, cy - ry + 4, -2.0, fl, 4, 2, 3, 1.2) + flagA(cx + 8, cy - ry + 4, -1.14, fl, 4, 2, 3, 1.45);
    back += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#c9b27a" stroke-width="8"/>`;
    body += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${u}b)" stroke="#4a98b4" stroke-width="2.6"/>`;
    const ar = (a, k) => [cx + (rx - k) * Math.cos(a), cy + (ry - k) * Math.sin(a)];
    const s0 = ar(2.75, 11), s1 = ar(0.4, 11), py = ar(1.57, 11), ey = ar(2.55, 12);
    if (!M) {
      body += `<path d="M${n1(s0[0])},${n1(s0[1])} A${rx - 11},${ry - 11} 0 0 0 ${n1(s1[0])},${n1(s1[1])}" fill="none" stroke="${hl === 'chloro' ? '#ffc83c' : '#3f9b3a'}" stroke-width="20" stroke-linecap="round"/><path d="M${n1(s0[0])},${n1(s0[1])} A${rx - 11},${ry - 11} 0 0 0 ${n1(s1[0])},${n1(s1[1])}" fill="none" stroke="#86dc77" stroke-width="15" stroke-linecap="round"/>`;
      body += `<circle cx="${n1(py[0])}" cy="${n1(py[1])}" r="6.5" fill="#f2fbe9" stroke="#3f9b3a" stroke-width="1.6"/><circle cx="${n1(py[0])}" cy="${n1(py[1])}" r="2.6" fill="#d7e8b0"/>`;
      body += `<ellipse cx="${n1(ey[0])}" cy="${n1(ey[1])}" rx="3.6" ry="2.4" fill="#ff6a3c" stroke="#b83a14" stroke-width="1"/>`;
      if (stage >= 3) body += mito(cx - 22, cy - 34, 30, 0.85, hl === 'mito') + mito(cx + 26, cy + 4, -20, 0.8, hl === 'mito') + golgi(cx + 26, cy - 30, 0.65, 10) + contractile(cx - 12, cy - ry + 14, 4.5) + contractile(cx + 12, cy - ry + 14, 4.5);
    }
    body += nucleus(cx + 2, cy - 8, stage === 2 ? 15 : 17, u, hl === 'nucleus' && !M, true, M);
    co.push({ name: '鞭毛', desc: '划水游動', tx: cx - 18, ty: cy - ry - 18, side: 'L' }, { name: '細胞壁', desc: '保護支撐', tx: cx + rx + 3, ty: cy - 20, side: 'R' }, { name: '葉綠體', desc: '行光合作用', tx: cx + 30, ty: cy + 34, side: 'R' }, { name: '細胞核', desc: '含遺傳物質', tx: cx - 8, ty: cy - 14, side: 'L' }, { name: '眼點', desc: '感應光線', tx: ey[0], ty: ey[1], side: 'L' });
    if (stage >= 3) co.push({ name: '蛋白核', desc: '儲存澱粉', tx: py[0], ty: py[1], side: 'L' }, { name: '粒線體', desc: '產生能量', tx: cx + 26, ty: cy + 4, side: 'R' });
    return { back, body, front, co };
  }

  /* ---------- 古菌（古細菌界）：S 層、醚鍵膜、DNA 纏繞組織蛋白，耐極端環境 ---------- */
  function archaeon(stage, u, o) {
    const cx = CX, cy = CY, hl = o.hl, M = o.mini, R = [0, 0, 46, 50, 52][stage];
    const fn = t => R + 5 * Math.sin(3 * t + 0.4) + 3 * Math.sin(5 * t + 1);
    const P = t => { const r = fn(t); return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; };
    const Ps = t => { const r = fn(t) + 8; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; };
    let back = '', body = '', front = '', co = [];
    const fl = [{ x: cx + R - 6, y: cy + 18, a: 0.7, l: 38 }];
    if (stage >= 3) fl.push({ x: cx - R + 6, y: cy + 20, a: Math.PI - 0.7, l: 38 });
    fl.forEach((f, i) => { back += flagA(f.x, f.y, f.a, f.l, 4, 2, 2.6, 1.5 + i * 0.2) + `<circle cx="${n1(f.x)}" cy="${n1(f.y)}" r="2.4" fill="#8a6a3a"/>`; });
    /* S 層：外圍一圈規則排列的蛋白質小點 */
    let sl = ''; for (let i = 0; i < 46; i++) { const p = Ps(i / 46 * Math.PI * 2); sl += `<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="2.5" fill="#d8b36a" stroke="#a9833a" stroke-width=".8"/>`; }
    back += sl;
    if (stage >= 4 && !M) for (let k = 0; k < 10; k++) { const t = k / 10 * Math.PI * 2 + 0.2, p = Ps(t); back += `<path d="M${n1(p[0])},${n1(p[1])} l${n1(Math.cos(t) * 11)},${n1(Math.sin(t) * 11)}" stroke="#a78b57" stroke-width="1.5" stroke-linecap="round"/>`; }
    body += `<path d="${outline(P, 100)}" fill="url(#${u}ar)" stroke="#2f8f83" stroke-width="3.4" stroke-linejoin="round"/>`;
    body += `<path d="${outline(t => { const r = fn(t) - 5; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; }, 100)}" fill="none" stroke="rgba(47,143,131,.35)" stroke-width="1.6"/>`;
    const nx = cx + 2, ny = cy + 12;
    body += nucleoid(nx, ny, 1.1, hl === 'nucleoid' && !M);
    if (!M) {
      for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; body += `<circle cx="${n1(nx + Math.cos(a) * 16)}" cy="${n1(ny + Math.sin(a) * 13)}" r="2.8" fill="#e6b34a" stroke="#a9833a" stroke-width=".8"/>`; }
      body += dots([[-22, -2], [20, -12], [-8, 30], [26, 20], [-30, 18]], 2.2, '#5b6a9c', cx, cy);
    }
    if (stage >= 3 && !M) for (let k = 0; k < 3; k++) { const x = cx - 22 + k * 22; body += `<path d="M${x},${cy - R - 20} q4,-6 0,-12 t0,-12" fill="none" stroke="#ff8e6a" stroke-width="2.2" stroke-linecap="round" opacity=".7"><animate attributeName="opacity" values=".15;.9;.15" dur="${(2 + k * 0.4).toFixed(1)}s" repeatCount="indefinite"/></path>`; }
    if (stage >= 4 && !M) for (let k = 0; k < 3; k++) { const x = cx + R + 4 + k * 5, y = cy - 10 - k * 14; back += `<circle cx="${x}" cy="${y}" r="${3 + k}" fill="rgba(255,255,255,.6)" stroke="#9fd6cd" stroke-width="1.2"><animate attributeName="cy" values="${y + 8};${y - 14};${y + 8}" dur="${(3 + k * 0.7).toFixed(1)}s" repeatCount="indefinite"/></circle>`; }
    front += eyes(cx - 2, cy - 12, 22, 1.25, true, M);
    if (!M) front += `<ellipse cx="${cx - R * .4}" cy="${cy - R * .55}" rx="10" ry="4.6" fill="#fff" opacity=".55" transform="rotate(-30 ${cx - R * .4} ${cy - R * .55})"/>`;
    const ps = Ps(-0.8), pm = P(2.7);
    co = [{ name: 'S 層', desc: '蛋白質外殼', tx: ps[0], ty: ps[1], side: 'R' }, { name: '細胞膜', desc: '醚鍵脂質', tx: pm[0], ty: pm[1], side: 'L' }, { name: '擬核', desc: 'DNA 纏組織蛋白', tx: nx - 8, ty: ny, side: 'L' }, { name: '古菌鞭毛', desc: '推動前進', tx: fl[0].x + 20, ty: fl[0].y + 14, side: 'R' }];
    if (stage >= 3) co.push({ name: '耐極端環境', desc: '高溫、高鹽、無氧', tx: cx, ty: cy - R - 26, side: 'L' });
    if (stage >= 4) co.push({ name: '菌毛', desc: '附著表面', tx: Ps(1.1)[0] + 6, ty: Ps(1.1)[1] + 8, side: 'R' });
    return { back, body, front, co };
  }

  /* ---------- 真菌細胞（酵母菌，會出芽） ---------- */
  function fungus(stage, u, o) {
    const cx = CX - 8, cy = CY + 6, hl = o.hl, M = o.mini, rx = 50, ry = 42, br = stage >= 4 ? 24 : 15;
    let back = '', body = '', front = '', co = [];
    const bx = cx + 40, by = cy - 34;
    back += `<g transform="translate(${bx},${by})"><g><animateTransform attributeName="transform" type="scale" values="${stage >= 4 ? '.82;1.06;.82' : '.9;1.05;.9'}" dur="4.5s" repeatCount="indefinite"/><circle r="${br + 4}" fill="none" stroke="#c9a45f" stroke-width="7"/><circle r="${br}" fill="url(#${u}yl)" stroke="#c28f2c" stroke-width="2.4"/>${M ? '' : `<circle cx="${br * .15}" cy="${br * .1}" r="${n1(br * .38)}" fill="url(#${u}n)" stroke="#5468c4" stroke-width="1.6"/>`}</g></g>`;
    back += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#c9a45f" stroke-width="10"/>`;
    body += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${u}yl)" stroke="#c28f2c" stroke-width="2.6"/>`;
    if (!M) {
      body += vacuole(cx + 26, cy + 14, 17, 14, u);
      body += mito(cx - 34, cy + 20, 24, 0.95, hl === 'mito') + mito(cx + 2, cy + 30, -10, 0.9, hl === 'mito');
      if (stage >= 4) body += golgi(cx - 30, cy - 22, 0.62, -10);
      body += `<circle cx="${cx - 48}" cy="${cy - 6}" r="4" fill="none" stroke="#a9833a" stroke-width="1.5"/>`;
    }
    body += nucleus(cx - 8, cy - 6, stage >= 4 ? 17 : 15, u, hl === 'nucleus' && !M, true, M);
    co = [{ name: '細胞壁', desc: '含幾丁質', tx: cx - rx - 4, ty: cy + 8, side: 'L' }, { name: '細胞核', desc: '含遺傳物質', tx: cx - 14, ty: cy - 12, side: 'L' }, { name: '芽體', desc: '出芽生殖', tx: bx + br * .5, ty: by - br * .5, side: 'R' }];
    if (!M) co.push({ name: '液泡', desc: '儲存與分解', tx: cx + 26, ty: cy + 14, side: 'R' }, { name: '粒線體', desc: '產生能量', tx: cx - 34, ty: cy + 20, side: 'L' });
    if (stage >= 4) co.push({ name: '高爾基體', desc: '分泌處理', tx: cx - 30, ty: cy - 22, side: 'L' }, { name: '芽痕', desc: '曾出芽的位置', tx: cx - 48, ty: cy - 6, side: 'L' });
    return { back, body, front, co };
  }

  /* ---------- 剛演化出細胞核的原始真核細胞（真核域、尚未選界） ---------- */
  function earlyEuk(u, o) {
    const cx = CX, cy = CY, M = o.mini, hl = o.hl;
    const fn = t => 48 + 3 * Math.sin(3 * t + 0.5) + 2 * Math.sin(5 * t + 1.2);
    const P = t => { const r = fn(t); return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; };
    let body = `<path d="${outline(P)}" fill="url(#${u}b)" stroke="#4a98b4" stroke-width="2.8"/>`;
    if (!M) body += dots([[-30, -20], [30, 6], [-12, 34], [20, -34], [-40, 10], [40, -12]], 1.4, '#6fb0c6', cx, cy) + er(cx - 46, cy - 20, 0.7, 10) + `<circle cx="${cx + 30}" cy="${cy + 22}" r="5" fill="#f4fcff" stroke="#7db4cb" stroke-width="1.6"/><circle cx="${cx + 38}" cy="${cy - 20}" r="4" fill="#f4fcff" stroke="#7db4cb" stroke-width="1.6"/>`;
    body += nucleus(cx - 4, cy - 2, 18, u, hl === 'nucleus' && !M, true, M);
    const mem = P(Math.PI * 0.98);
    return { back: '', body, front: '', co: [{ name: '細胞核', desc: 'DNA 被核膜包住', tx: cx - 14, ty: cy - 10, side: 'L' }, { name: '細胞膜', desc: '柔軟可變形', tx: mem[0] + 3, ty: mem[1] - 6, side: 'L' }, { name: '內膜系統', desc: '開始形成', tx: cx - 38, ty: cy - 16, side: 'L' }, { name: '小囊泡', desc: '運送與儲存', tx: cx + 30, ty: cy + 22, side: 'R' }] };
  }

  /* ---------- 人類細胞支線（動物細胞成熟後可進入） ---------- */
  const HUMAN = [
    { name: '上皮組織細胞', desc: '覆蓋身體表面與管腔，負責保護、吸收與分泌。', subs: [
      { id: 'squamous', name: '鱗狀上皮細胞', note: '細胞與細胞核都扁平，物質容易快速通過，如肺泡與血管內壁。' },
      { id: 'columnar', name: '柱狀上皮細胞', note: '細胞呈高柱狀，頂端有微絨毛擴大吸收面積，如小腸。' },
      { id: 'ciliated', name: '纖毛上皮細胞', note: '頂端有纖毛，擺動時推送黏液與異物，如氣管。' }] },
    { name: '結締組織細胞', desc: '連結、支持與保護身體各部位，細胞間有許多基質。', subs: [
      { id: 'fibroblast', name: '纖維母細胞', note: '分泌膠原蛋白等纖維，是結締組織最常見的細胞。' },
      { id: 'adipocyte', name: '脂肪細胞', note: '中央有大型脂肪滴儲存能量，細胞核被擠到邊緣。' },
      { id: 'osteocyte', name: '骨細胞', note: '位於骨基質的骨陷窩中，以細長突起經骨小管互相連絡，維持骨組織。' },
      { id: 'rbc', name: '紅血球', note: '血液是特殊的結締組織；紅血球呈雙凹圓盤、沒有細胞核，負責運送氧氣。' },
      { id: 'wbc', name: '白血球（嗜中性球）', note: '免疫防禦細胞；嗜中性球有多葉核，會伸出偽足吞噬細菌（其他白血球如淋巴球、單核球各有分工）。' }] },
    { name: '肌肉組織細胞', desc: '能收縮產生運動，細胞內有大量肌動蛋白與肌凝蛋白。', subs: [
      { id: 'skeletal', name: '骨骼肌細胞', note: '長圓柱形的多核肌纖維，有橫紋，受意志控制。' },
      { id: 'cardiac', name: '心肌細胞', note: '有橫紋且分支，以間盤相連，不受意志控制。' },
      { id: 'smooth', name: '平滑肌細胞', note: '梭形、單一細胞核、沒有橫紋，位於內臟與血管壁。' }] },
    { name: '神經組織細胞', desc: '接收刺激並傳導神經衝動，是身體的通訊網路；內含神經元與各種膠細胞。', subs: [
      { id: 'sensory', name: '感覺神經元', note: '把感受器接收的訊息傳向中樞。' },
      { id: 'motor', name: '運動神經元', note: '細胞本體有多條樹突，軸突有髓鞘，把指令傳給肌肉或腺體。' },
      { id: 'astrocyte', name: '星狀膠細胞', note: '中樞神經的膠細胞：支持與滋養神經元、參與血腦障壁，本身不傳導神經衝動。' },
      { id: 'oligodendrocyte', name: '寡突膠細胞', note: '中樞神經的膠細胞：形成髓鞘，一個細胞的突起可包覆多條軸突。' },
      { id: 'microglia', name: '微膠細胞', note: '中樞神經的免疫細胞：體積小、突起細長，負責監視環境並吞噬碎屑與病原體。' },
      { id: 'schwann', name: '許旺氏細胞', note: '周邊神經的膠細胞：形成髓鞘，一個細胞包覆一段軸突，髓鞘之間是蘭氏結。' }] },
    { name: '中樞神經細胞', desc: '位於大腦皮質的神經元，負責思考、記憶與發出運動指令（需通過特殊測驗）。', subs: [
      { id: 'pyramidal', name: '大腦皮質錐狀神經元', note: '胞體呈錐形，頂樹突向上延伸，是大腦皮質最主要的神經元，負責思考與運動指令。' }] }
  ];
  const HUMAN_COST = [5, 7, 9, 11, 14];

  function nucE(x, y, rx, ry, u, rot, M, eyesOn) {
    const s = clamp(Math.min(rx, ry) / 15, 0.55, 1.2);
    return `<g transform="rotate(${rot} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="${rx + 3}" ry="${ry + 3}" fill="rgba(160,178,240,.35)" stroke="#8ea3e8" stroke-width="1.3"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${u}n)" stroke="#5468c4" stroke-width="2.2"/></g>` + (eyesOn === false ? '' : eyes(x, y - 1, Math.min(rx * 1.1, 24), s, false, M));
  }
  const bm = (y, x0 = 92, x1 = 268) => `<path d="M${x0},${y} L${x1},${y}" stroke="#a9825a" stroke-width="5" stroke-linecap="round"/><path d="M${x0},${y} L${x1},${y}" stroke="#e9d3a8" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="6 4"/>`;
  const spindleP = (cx, cy, hx, hy, tilt, sharp) => t => { const c = Math.cos(t), x = hx * c, y = hy * Math.sin(t) * (1 - sharp * Math.pow(Math.abs(c), 1.3)); return [cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)]; };
  const pulse = (path, dur = 2.6, r = 4.2) => `<circle r="${r}" fill="#ffe27a" stroke="#e0a800" stroke-width="1.4"><animateMotion dur="${dur}s" repeatCount="indefinite" path="${path}"/></circle>`;
  const myelin = (x, y, rot, w = 20) => `<g transform="translate(${x},${y}) rotate(${rot})"><rect x="${-w / 2}" y="-6.5" width="${w}" height="13" rx="6.5" fill="#fff4cf" stroke="#d9b650" stroke-width="1.6"/><path d="M${-w / 2 + 4},-3 L${w / 2 - 4},-3 M${-w / 2 + 4},3 L${w / 2 - 4},3" stroke="#e8cf86" stroke-width="1"/></g>`;
  function tree(x, y, ang, len, depth, w, out) {
    out.push(`<path d="M${n1(x)},${n1(y)} L${n1(x + Math.cos(ang) * len)},${n1(y + Math.sin(ang) * len)}" stroke="#b79be0" stroke-width="${n1(w)}" stroke-linecap="round" fill="none"/>`);
    if (depth <= 0) return;
    const nx = x + Math.cos(ang) * len, ny = y + Math.sin(ang) * len, sp = 0.5 + 0.08 * depth;
    tree(nx, ny, ang - sp, len * 0.74, depth - 1, w * 0.72, out);
    tree(nx, ny, ang + sp * 0.9, len * 0.74, depth - 1, w * 0.72, out);
    if (depth > 2) tree(nx, ny, ang + 0.05, len * 0.6, depth - 2, w * 0.6, out);
  }

  function humanCell(sub, u, o) {
    const cx = CX, cy = CY + 2, M = o.mini;
    let back = '', body = '', front = '', co = [], scale = 1;
    const FILL = { pk: `url(#${u}pk)`, yl: `url(#${u}yl)`, rd: `url(#${u}rd)`, lc: `url(#${u}lc)`, b: `url(#${u}b)` };
    switch (sub) {
      case 'squamous': {
        const d = `M98,${cy + 6} C98,${cy - 8} 128,${cy - 10} 150,${cy - 12} C160,${cy - 32} 202,${cy - 32} 212,${cy - 12} C234,${cy - 10} 262,${cy - 8} 262,${cy + 6} C262,${cy + 20} 232,${cy + 24} 180,${cy + 24} C128,${cy + 24} 98,${cy + 20} 98,${cy + 6}Z`;
        body += bm(cy + 30) + `<path d="${d}" fill="${FILL.b}" stroke="#4a98b4" stroke-width="2.8" stroke-linejoin="round"/>`;
        body += `<path d="M98,${cy - 4} l0,20 M262,${cy - 4} l0,20" stroke="#2f7a93" stroke-width="3" stroke-linecap="round"/>`;
        body += nucE(180, cy - 6, 24, 11, u, 0, M);
        co = [{ name: '細胞膜', desc: '控制進出', tx: 102, ty: cy + 8, side: 'L' }, { name: '扁平細胞核', desc: '位於中央隆起處', tx: 166, ty: cy - 8, side: 'L' }, { name: '基底膜', desc: '固定在下方', tx: 130, ty: cy + 30, side: 'L' }, { name: '緊密連接', desc: '與鄰細胞相連', tx: 258, ty: cy + 6, side: 'R' }];
        scale = 0.98; break;
      }
      case 'columnar': case 'ciliated': {
        const cil = sub === 'ciliated', top = 72;
        if (cil) { for (let i = 0; i < 9; i++) { const x = 153 + i * 6.8; back += `<g transform="translate(${x},${top + 1})"><path class="cil" style="animation-delay:${(-i * 0.12).toFixed(2)}s" d="M0,0 q${i % 2 ? 2.5 : -2.5},-9 0,-20" stroke="#6fb2cb" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>`; } }
        else { for (let i = 0; i < 11; i++) { const x = 152 + i * 5.6; back += `<path d="M${x},${top + 1} l0,-10" stroke="#6fb2cb" stroke-width="2.2" stroke-linecap="round"/><circle cx="${x}" cy="${top - 10}" r="1.4" fill="#6fb2cb"/>`; } }
        body += bm(212) + `<rect x="148" y="${top}" width="64" height="138" rx="18" fill="${FILL.b}" stroke="#4a98b4" stroke-width="2.8"/>`;
        if (!M) body += mito(166, 124, 90, 0.9) + mito(196, 138, 90, 0.9) + golgi(180, 152, 0.55, 0);
        body += nucE(180, 180, 21, 14, u, 0, M);
        co = [{ name: cil ? '纖毛' : '微絨毛', desc: cil ? '擺動推送黏液' : '擴大吸收面積', tx: 180, ty: top - (cil ? 12 : 8), side: 'R' }, { name: '細胞核', desc: '靠近基部', tx: 168, ty: 176, side: 'L' }, { name: '粒線體', desc: cil ? '供應纖毛能量' : '產生能量', tx: 196, ty: 138, side: 'R' }, { name: '細胞膜', desc: '控制進出', tx: 148, ty: 110, side: 'L' }, { name: '基底膜', desc: '固定在下方', tx: 130, ty: 212, side: 'L' }];
        scale = 0.98; break;
      }
      case 'fibroblast': {
        const P = spindleP(cx, cy, 74, 26, -0.2, 0.82), loc = (x, y) => [cx + x * Math.cos(-0.2) - y * Math.sin(-0.2), cy + x * Math.sin(-0.2) + y * Math.cos(-0.2)];
        if (!M) { [-34, -12, 14, 38].forEach((y, i) => { back += `<path d="M96,${cy + y} q20,${i % 2 ? -10 : 10} 40,0 t40,0 t40,0 t44,0" fill="none" stroke="#d6b98a" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="${i % 2 ? '10 4' : '14 5'}" opacity=".85"/>`; }); }
        body += `<path d="${outline(P, 90)}" fill="${FILL.pk}" stroke="#c4636f" stroke-width="2.8" stroke-linejoin="round"/>`;
        const pe = loc(66, -2), pw = loc(-66, 2);
        body += `<path d="M${n1(pe[0])},${n1(pe[1])} q10,-3 18,-10 M${n1(pw[0])},${n1(pw[1])} q-10,3 -18,10" stroke="#c4636f" stroke-width="3" stroke-linecap="round" fill="none"/>`;
        const nn = loc(0, 0);
        if (!M) { const e1 = loc(-36, 5); body += er(e1[0] - 14, e1[1] - 8, 0.45, -11); }
        body += nucE(nn[0], nn[1], 21, 11, u, -11, M);
        co = [{ name: '細胞核', desc: '含遺傳物質', tx: nn[0] - 8, ty: nn[1] - 2, side: 'L' }, { name: '膠原纖維', desc: '由細胞分泌', tx: 118, ty: cy - 12 + 10, side: 'L' }, { name: '細胞突起', desc: '向兩端延伸', tx: pe[0] + 12, ty: pe[1] - 8, side: 'R' }, { name: '內質網', desc: '合成纖維蛋白', tx: loc(-36, 5)[0] - 4, ty: loc(-36, 5)[1], side: 'L' }, { name: '細胞膜', desc: '控制進出', tx: loc(30, 15)[0], ty: loc(30, 15)[1], side: 'R' }];
        break;
      }
      case 'adipocyte': {
        body += `<circle cx="${cx}" cy="${cy}" r="58" fill="${FILL.yl}" stroke="#d9a93a" stroke-width="2.8"/>`;
        body += `<circle cx="${cx - 4}" cy="${cy}" r="46" fill="radial-gradient(#fff)" stroke="none"/>`.replace('radial-gradient(#fff)', '#fffbe9');
        body += `<circle cx="${cx - 4}" cy="${cy}" r="46" fill="rgba(255,236,150,.55)" stroke="#e3b84c" stroke-width="2"/><ellipse cx="${cx - 24}" cy="${cy - 22}" rx="14" ry="8" fill="#fff" opacity=".8" transform="rotate(-35 ${cx - 24} ${cy - 22})"/>`;
        body += `<g transform="rotate(8 ${cx + 51} ${cy})"><ellipse cx="${cx + 51}" cy="${cy}" rx="8" ry="21" fill="url(#${u}n)" stroke="#5468c4" stroke-width="2.2"/></g>` + eyes(cx + 51, cy - 3, 8, 0.6, false, true);
        front += eyes(cx - 8, cy + 2, 22, 1.25, true, M);
        co = [{ name: '脂肪滴', desc: '儲存能量', tx: cx - 22, ty: cy + 22, side: 'L' }, { name: '細胞核', desc: '被擠到邊緣', tx: cx + 53, ty: cy - 12, side: 'R' }, { name: '細胞質', desc: '只剩薄薄一層', tx: cx + 47, ty: cy + 28, side: 'R' }, { name: '細胞膜', desc: '控制進出', tx: cx - 54, ty: cy - 10, side: 'L' }];
        scale = 1.15; break;
      }
      case 'rbc': {
        body += `<circle cx="${cx}" cy="${cy}" r="56" fill="${FILL.rd}" stroke="#c4463d" stroke-width="2.8"/>`;
        body += `<ellipse cx="${cx}" cy="${cy + 2}" rx="27" ry="22" fill="rgba(255,255,255,.2)" stroke="rgba(196,70,61,.45)" stroke-width="2" stroke-dasharray="4 3"/>`;
        front += eyes(cx, cy - 6, 24, 1.3, true, M);
        if (!M) { body += dots([[-40, -20], [38, -26], [-30, 34], [40, 30]], 2.2, '#d9574d', cx, cy); front += `<ellipse cx="${cx - 24}" cy="${cy - 38}" rx="12" ry="5" fill="#fff" opacity=".6" transform="rotate(-30 ${cx - 24} ${cy - 38})"/>`; }
        co = [{ name: '細胞膜', desc: '可變形過微血管', tx: cx - 52, ty: cy + 14, side: 'L' }, { name: '血紅素', desc: '結合並運送氧氣', tx: cx + 40, ty: cy - 26, side: 'R' }, { name: '雙凹圓盤', desc: '增加表面積', tx: cx + 22, ty: cy + 16, side: 'R' }, { name: '無細胞核', desc: '空間留給血紅素', tx: cx - 18, ty: cy + 22, side: 'L' }];
        scale = 1.15; break;
      }
      case 'skeletal': {
        body += `<rect x="102" y="${cy - 34}" width="156" height="68" rx="14" fill="${FILL.pk}" stroke="#c4636f" stroke-width="2.8"/>`;
        let st = ''; for (let i = 0; i < 14; i++) st += `<rect x="${112 + i * 10.4}" y="${cy - 28}" width="4.6" height="56" fill="rgba(196,99,111,.34)"/>`;
        body += `<g class="contract">${st}<path d="M108,${cy - 8} L252,${cy - 8} M108,${cy + 6} L252,${cy + 6} M108,${cy + 18} L252,${cy + 18}" stroke="rgba(196,99,111,.3)" stroke-width="1.4"/></g>`;
        body += nucE(136, cy - 22, 11, 6, u, 0, M, false) + nucE(180, cy - 22, 11, 6, u, 0, M, true) + nucE(224, cy - 22, 11, 6, u, 0, M, false);
        if (!M) body += mito(158, cy + 22, 0, 0.7) + mito(204, cy + 22, 0, 0.7);
        co = [{ name: '橫紋', desc: '肌節規律排列', tx: 140, ty: cy + 8, side: 'L' }, { name: '多個細胞核', desc: '位於邊緣', tx: 136, ty: cy - 22, side: 'L' }, { name: '肌原纖維', desc: '含肌絲束', tx: 236, ty: cy + 6, side: 'R' }, { name: '細胞膜', desc: '肌纖維膜', tx: 250, ty: cy - 30, side: 'R' }, { name: '粒線體', desc: '供應收縮能量', tx: 204, ty: cy + 22, side: 'R' }];
        scale = 1.0; break;
      }
      case 'cardiac': {
        const segs = ['M122,140 L236,140', 'M214,140 L252,104', 'M214,140 L254,178', 'M146,140 L112,108'];
        let o1 = '', o2 = ''; segs.forEach(d => { o1 += `<path d="${d}" stroke="#c4636f" stroke-width="48" stroke-linecap="round" fill="none"/>`; o2 += `<path d="${d}" stroke="url(#${u}pk)" stroke-width="43" stroke-linecap="round" fill="none"/>`; });
        body += `<g class="beat">${o1}${o2}`;
        let st = ''; for (let i = 0; i < 9; i++) st += `<path d="M${136 + i * 11},124 L${136 + i * 11},156" stroke="rgba(196,99,111,.33)" stroke-width="4.2"/>`;
        body += st + `<path d="M246,${96} l-14,16 M248,186 l-14,-16 M104,112 l14,14" stroke="#8a3a4a" stroke-width="4" stroke-linecap="round"/>` + nucE(178, 140, 17, 11, u, 0, M) + (M ? '' : mito(150, 150, 0, 0.7) + mito(208, 128, 0, 0.7)) + '</g>';
        co = [{ name: '間盤', desc: '連接鄰近細胞', tx: 247, ty: 101, side: 'R' }, { name: '橫紋', desc: '與骨骼肌相似', tx: 142, ty: 156, side: 'L' }, { name: '細胞核', desc: '居中，1～2 個', tx: 170, ty: 134, side: 'L' }, { name: '分支', desc: '與鄰細胞相連', tx: 253, ty: 178, side: 'R' }, { name: '粒線體', desc: '數量特別多', tx: 208, ty: 128, side: 'R' }];
        scale = 1.0; break;
      }
      case 'smooth': {
        const P = spindleP(cx, cy, 80, 30, -0.1, 0.8);
        body += `<path d="${outline(P, 90)}" fill="${FILL.pk}" stroke="#c4636f" stroke-width="2.8" stroke-linejoin="round"/>`;
        if (!M) body += `<path d="M112,${cy - 12} Q180,${cy - 20} 248,${cy - 12} M108,${cy + 14} Q180,${cy + 22} 252,${cy + 12}" stroke="rgba(196,99,111,.35)" stroke-width="1.6" fill="none" stroke-dasharray="6 4"/>`;
        body += nucE(cx, cy, 26, 11, u, -6, M);
        co = [{ name: '梭形細胞', desc: '兩端尖、中間粗', tx: 246, ty: cy - 4, side: 'R' }, { name: '單一細胞核', desc: '位於中央', tx: cx - 14, ty: cy - 4, side: 'L' }, { name: '無橫紋', desc: '肌絲不規則排列', tx: 130, ty: cy - 12, side: 'L' }, { name: '細胞膜', desc: '控制進出', tx: 150, ty: cy + 22, side: 'L' }];
        break;
      }
      case 'sensory': {
        const path = 'M108,84 C120,92 140,100 150,108 C190,100 230,110 256,132';
        body += `<path d="M150,128 L150,108" stroke="#b79be0" stroke-width="5" stroke-linecap="round"/><path d="M150,108 C140,100 120,92 108,84" stroke="#b79be0" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M150,108 C190,100 230,110 256,132" stroke="#b79be0" stroke-width="4.4" fill="none" stroke-linecap="round"/>`;
        if (!M) body += myelin(166, 106, -10, 20) + myelin(196, 106, 0, 22) + myelin(226, 114, 18, 22) + myelin(126, 92, 25, 18);
        body += `<path d="M108,84 l-9,-6 M108,84 l-10,2 M108,84 l-6,9" stroke="#8d6fc7" stroke-width="2.6" stroke-linecap="round"/>` + `<circle cx="99" cy="78" r="2.6" fill="#8d6fc7"/><circle cx="98" cy="86" r="2.6" fill="#8d6fc7"/><circle cx="102" cy="93" r="2.6" fill="#8d6fc7"/>`;
        body += `<circle cx="256" cy="134" r="5" fill="#8d6fc7"/><circle cx="262" cy="128" r="3.4" fill="#8d6fc7"/>`;
        body += `<circle cx="150" cy="150" r="23" fill="${FILL.lc}" stroke="#8d6fc7" stroke-width="2.8"/>` + nucleus(150, 151, 12, u, false, true, M);
        if (!M) body += pulse(path, 2.8);
        co = [{ name: '感覺末梢', desc: '接收刺激', tx: 100, ty: 82, side: 'L' }, { name: '細胞本體', desc: '含細胞核', tx: 134, ty: 156, side: 'L' }, { name: '軸突', desc: '傳向中樞', tx: 232, ty: 118, side: 'R' }, { name: '髓鞘', desc: '加速傳導', tx: 196, ty: 106, side: 'R' }, { name: '軸突末梢', desc: '連到中樞', tx: 258, ty: 132, side: 'R' }];
        break;
      }
      case 'motor': {
        const path = 'M156,140 L250,140';
        const dend = [[-1, -0.9], [-1.15, -0.2], [-1, 0.6], [-0.2, -1.2], [-0.3, 1.2]];
        dend.forEach(([dx, dy], i) => { const x0 = 128 + dx * 14, y0 = 140 + dy * 14, x1 = 128 + dx * 40, y1 = 140 + dy * 40; body += `<path d="M${n1(x0)},${n1(y0)} L${n1(x1)},${n1(y1)}" stroke="#b79be0" stroke-width="4" stroke-linecap="round"/><path d="M${n1(x1)},${n1(y1)} l${n1(dx * 9 - dy * 6)},${n1(dy * 9 + dx * 6)} M${n1(x1)},${n1(y1)} l${n1(dx * 9 + dy * 6)},${n1(dy * 9 - dx * 6)}" stroke="#b79be0" stroke-width="2.6" stroke-linecap="round"/>`; });
        body += `<path d="M150,140 L254,140" stroke="#b79be0" stroke-width="4.4" stroke-linecap="round"/>`;
        if (!M) [172, 196, 220].forEach(x => { body += myelin(x, 140, 0, 20); });
        body += `<path d="M254,140 l8,-9 M254,140 l10,0 M254,140 l8,9" stroke="#8d6fc7" stroke-width="2.6" stroke-linecap="round"/><circle cx="263" cy="130" r="3" fill="#8d6fc7"/><circle cx="266" cy="140" r="3" fill="#8d6fc7"/><circle cx="263" cy="150" r="3" fill="#8d6fc7"/>`;
        body += `<circle cx="128" cy="140" r="24" fill="${FILL.lc}" stroke="#8d6fc7" stroke-width="2.8"/>` + nucleus(128, 141, 13, u, false, true, M);
        if (!M) body += pulse(path, 2.2);
        co = [{ name: '樹突', desc: '接收訊息', tx: 100, ty: 100, side: 'L' }, { name: '細胞本體', desc: '含細胞核', tx: 116, ty: 154, side: 'L' }, { name: '軸突', desc: '傳出指令', tx: 160, ty: 140, side: 'L' }, { name: '髓鞘', desc: '加速傳導', tx: 196, ty: 134, side: 'R' }, { name: '蘭氏結', desc: '髓鞘之間的空隙', tx: 208, ty: 140, side: 'R' }, { name: '軸突末梢', desc: '連到肌肉', tx: 262, ty: 140, side: 'R' }];
        break;
      }
      case 'glia': case 'astrocyte': {
        const fn = t => 22 + 32 * Math.pow(Math.abs(Math.cos(4 * (t + 0.2))), 3.2);
        const P = t => { const r = fn(t); return [cx + r * Math.cos(t), cy - 8 + r * Math.sin(t)]; };
        if (!M) body += `<path d="M96,206 C130,194 220,222 264,200" stroke="#d9695f" stroke-width="15" fill="none" stroke-linecap="round" opacity=".92"/><path d="M96,206 C130,194 220,222 264,200" stroke="#ffb0a6" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="3 9"/>`;
        body += `<path d="${outline(P, 96)}" fill="${FILL.lc}" stroke="#8d6fc7" stroke-width="2.8" stroke-linejoin="round"/>`;
        body += nucleus(cx, cy - 8, 17, u, false, true, M);
        co = [{ name: '星狀突起', desc: '支持神經元', tx: cx + 40, ty: cy - 36, side: 'R' }, { name: '細胞核', desc: '含遺傳物質', tx: cx - 10, ty: cy - 16, side: 'L' }, { name: '終足', desc: '包住微血管', tx: cx + 4, ty: cy + 52, side: 'R' }, { name: '微血管', desc: '運來養分與氧', tx: 120, ty: 206, side: 'L' }];
        scale = 0.95; break;
      }
      case 'pyramidal': {
        const apical = `M180,110 L180,64`, ax = `M180,176 L180,236`;
        body += `<path d="${apical}" stroke="#b79be0" stroke-width="6" stroke-linecap="round"/>`;
        [[180, 84, 156, 62], [180, 84, 204, 62], [180, 70, 180, 52], [180, 70, 164, 52], [180, 70, 196, 52]].forEach(([x0, y0, x1, y1]) => { body += `<path d="M${x0},${y0} L${x1},${y1}" stroke="#b79be0" stroke-width="3.4" stroke-linecap="round"/>`; });
        [[148, 168, 116, 186], [116, 186, 100, 176], [116, 186, 104, 200], [212, 168, 244, 186], [244, 186, 260, 176], [244, 186, 256, 200], [166, 172, 150, 200], [194, 172, 210, 200]].forEach(([x0, y0, x1, y1]) => { body += `<path d="M${x0},${y0} L${x1},${y1}" stroke="#b79be0" stroke-width="3.6" stroke-linecap="round"/>`; });
        if (!M) { body += dots([[174, 96], [186, 90], [173, 78], [187, 104], [120, 184], [242, 184]], 2, '#8d6fc7'); body += myelin(180, 198, 90, 20) + myelin(180, 222, 90, 18); }
        body += `<path d="${ax}" stroke="#b79be0" stroke-width="4.2" stroke-linecap="round"/><circle cx="180" cy="238" r="4.4" fill="#8d6fc7"/>`;
        body += `<path d="M180,106 Q202,138 216,172 Q180,182 144,172 Q158,138 180,106Z" fill="${FILL.lc}" stroke="#8d6fc7" stroke-width="2.8" stroke-linejoin="round"/>` + nucleus(180, 146, 13, u, false, true, M);
        if (!M) body += pulse('M180,176 L180,236', 2, 3.8);
        co = [{ name: '頂樹突', desc: '向上延伸接收', tx: 180, ty: 78, side: 'R' }, { name: '樹突棘', desc: '接收突觸訊號', tx: 187, ty: 90, side: 'L' }, { name: '細胞本體', desc: '呈錐形', tx: 160, ty: 160, side: 'L' }, { name: '基部樹突', desc: '向兩側分支', tx: 118, ty: 186, side: 'L' }, { name: '軸突', desc: '向下傳出', tx: 180, ty: 214, side: 'R' }];
        scale = 0.96; break;
      }
      case 'purkinje': {
        const out = []; tree(180, 168, -Math.PI / 2 - 0.02, 32, 5, 6, out); tree(180, 168, -Math.PI / 2 + 0.6, 18, 3, 3.6, out); tree(180, 168, -Math.PI / 2 - 0.65, 18, 3, 3.6, out);
        body += out.join('');
        body += `<path d="M180,212 L180,244" stroke="#b79be0" stroke-width="4.2" stroke-linecap="round"/>`;
        body += `<circle cx="180" cy="194" r="19" fill="${FILL.lc}" stroke="#8d6fc7" stroke-width="2.8"/>` + nucleus(180, 195, 10, u, false, true, M);
        if (!M) body += pulse('M180,176 L180,244', 2.2, 3.6);
        co = [{ name: '樹突', desc: '扇形大量分支', tx: 142, ty: 92, side: 'L' }, { name: '細胞本體', desc: '位於顆粒層旁', tx: 164, ty: 196, side: 'L' }, { name: '軸突', desc: '傳往小腦核', tx: 180, ty: 232, side: 'R' }, { name: '突觸', desc: '接收平行纖維', tx: 214, ty: 86, side: 'R' }];
        scale = 0.82; break;
      }
      case 'osteocyte': {
        body += `<rect x="108" y="76" width="144" height="132" rx="16" fill="#ead6aa" stroke="#b9954f" stroke-width="2.6"/>`;
        if (!M) { body += `<path d="M118,98 Q180,76 242,98 M114,118 Q180,92 246,118 M114,168 Q180,196 246,168 M118,188 Q180,208 242,188" fill="none" stroke="#d5b878" stroke-width="2"/>`; }
        const ang = [0, 0.8, 1.57, 2.35, 3.14, 3.93, 4.71, 5.5];
        ang.forEach((a, i) => { const x1 = cx + Math.cos(a) * 34, y1 = cy - 4 + Math.sin(a) * 25, x2 = cx + Math.cos(a) * 66, y2 = cy - 4 + Math.sin(a) * (a === 1.57 || a === 4.71 ? 56 : 44); body += `<path d="M${n1(x1)},${n1(y1)} L${n1(x2)},${n1(y2)}" stroke="#7a5a2a" stroke-width="3.4" stroke-linecap="round"/><path d="M${n1(x1)},${n1(y1)} L${n1(x2)},${n1(y2)}" stroke="#d9c4f3" stroke-width="1.6" stroke-linecap="round"/>`; });
        body += `<ellipse cx="${cx}" cy="${cy - 4}" rx="36" ry="27" fill="#fff9ec" stroke="#8a6a3a" stroke-width="2"/><ellipse cx="${cx}" cy="${cy - 4}" rx="30" ry="22" fill="${FILL.lc}" stroke="#8d6fc7" stroke-width="2.4"/>`;
        body += nucE(cx, cy - 4, 16, 11, u, 0, M);
        co = [{ name: '骨基質', desc: '含鈣磷礦物質', tx: 118, ty: 182, side: 'L' }, { name: '骨陷窩', desc: '細胞住的小室', tx: cx - 33, ty: cy - 12, side: 'L' }, { name: '細胞突起', desc: '經骨小管相連', tx: cx + 52, ty: cy - 14, side: 'R' }, { name: '細胞核', desc: '含遺傳物質', tx: cx + 8, ty: cy - 6, side: 'R' }];
        scale = 1.0; break;
      }
      case 'wbc': {
        /* 遷移中的嗜中性球：極化外形（前緣片狀偽足、後端尾足）、邊緣皺褶、多葉核、顆粒，並正在吞噬細菌 */
        const wx = cx - 6, wy = cy + 2, N = 72, F = 6;
        const fnT = (t, ph) => {
          let r = 44 + 1.7 * Math.sin(9 * t + ph) + 1.2 * Math.sin(15 * t - ph * 1.3);
          r += 20 * Math.exp(-Math.pow(Math.abs(angd(t, 0.1)) / 0.6, 2.4)) * (0.82 + 0.18 * Math.sin(ph));
          r += 13 * Math.exp(-Math.pow(Math.abs(angd(t, Math.PI)) / 0.34, 2.2)) * (0.86 + 0.14 * Math.sin(ph + 1));
          r += 14 * Math.exp(-Math.pow(Math.abs(angd(t, -0.85)) / 0.28, 2.4)) * (0.74 + 0.26 * Math.sin(ph + 2));
          r -= 7 * Math.exp(-Math.pow(Math.abs(angd(t, -0.5)) / 0.2, 2));
          return r;
        };
        const fr = []; for (let f = 0; f < F; f++) { const ph = f / F * Math.PI * 2, pts = []; for (let i = 0; i < N; i++) { const t = i / N * Math.PI * 2, r = fnT(t, ph); pts.push([wx + r * Math.cos(t), wy + r * Math.sin(t)]); } fr.push(closedPath(pts)); }
        const mo = `<animate attributeName="d" dur="7s" repeatCount="indefinite" values="${fr.concat(fr[0]).join(';')}"/>`;
        /* 細胞外的細菌（正被杯狀偽足包圍） */
        if (!M) back += `<g transform="translate(${wx + 52},${wy - 34}) rotate(35)"><rect x="-11" y="-5" width="22" height="10" rx="5" fill="#8fd47a" stroke="#4a9a3a" stroke-width="1.6"/><path d="M-6,-1 h12" stroke="#d4f2c8" stroke-width="1.4"/></g><g transform="translate(${wx + 68},${wy - 14}) rotate(-15)"><rect x="-9" y="-4" width="18" height="8" rx="4" fill="#8fd47a" stroke="#4a9a3a" stroke-width="1.5"/></g>`;
        body += `<path d="${fr[0]}" fill="url(#${u}wb)" stroke="#6a8fb0" stroke-width="2.8" stroke-linejoin="round">${mo}</path>`;
        if (!M) {
          /* 顆粒：細胞質中大量細小顆粒 */
          let g = ''; for (let i = 0; i < 42; i++) { const a = i * 2.39996, r = 10 + 40 * Math.sqrt((i % 14) / 14 + 0.05) * (0.55 + 0.45 * Math.abs(Math.sin(i * 1.7))); const x = wx + Math.cos(a) * r * 1.08, y = wy + Math.sin(a) * r * 0.92; if (Math.hypot(x - (wx - 6), y - (wy + 4)) < 30) continue; g += `<circle cx="${n1(x)}" cy="${n1(y)}" r="${i % 3 ? 1.3 : 1.9}" fill="${i % 4 ? '#e8a0c0' : '#c9a6e6'}" opacity=".85"/>`; }
          body += g;
          /* 已被吞入的細菌（吞噬小體） */
          body += `<circle cx="${wx + 30}" cy="${wy - 16}" r="9.5" fill="rgba(255,255,255,.7)" stroke="#8fb6c9" stroke-width="1.8" stroke-dasharray="3 2"/><g transform="translate(${wx + 30},${wy - 16}) rotate(25)"><rect x="-6" y="-2.8" width="12" height="5.6" rx="2.8" fill="#8fd47a" stroke="#4a9a3a" stroke-width="1.2"/></g>`;
        }
        /* 多葉核：4 葉以細染色質絲相連 */
        const lobes = [[wx - 28, wy + 10, 11, 9, -20], [wx - 12, wy - 6, 12, 9.5, 10], [wx + 6, wy - 4, 11.5, 9, -15], [wx + 20, wy + 10, 11, 9.5, 25]];
        body += `<path d="M${lobes[0][0]},${lobes[0][1]} L${lobes[1][0]},${lobes[1][1]} L${lobes[2][0]},${lobes[2][1]} L${lobes[3][0]},${lobes[3][1]}" stroke="#6a7fd6" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
        lobes.forEach(([x, y, rx, ry, rot]) => { body += `<g transform="rotate(${rot} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${u}n)" stroke="#5468c4" stroke-width="2.2"/>${M ? '' : `<circle cx="${x - 3}" cy="${y - 2}" r="1.5" fill="#7c8fe0"/><circle cx="${x + 4}" cy="${y + 2}" r="1.3" fill="#7c8fe0"/><circle cx="${x + 1}" cy="${y - 4}" r="1.1" fill="#4f60b8"/>`}</g>`; });
        front += eyes(wx - 14, wy - 28, 26, 1.15, true, M);
        co = [{ name: '多葉核', desc: '3～5 葉相連', tx: lobes[1][0], ty: lobes[1][1], side: 'L' }, { name: '顆粒', desc: '含分解酵素', tx: wx - 26, ty: wy - 22, side: 'L' }, { name: '細胞膜', desc: '邊緣皺褶、可變形', tx: wx - 48, ty: wy + 6, side: 'L' }, { name: '片狀偽足', desc: '前緣向前移動', tx: wx + 60, ty: wy + 14, side: 'R' }, { name: '吞噬小體', desc: '分解被吞的細菌', tx: wx + 30, ty: wy - 16, side: 'R' }, { name: '細菌', desc: '被吞噬的病原體', tx: wx + 68, ty: wy - 14, side: 'R' }];
        scale = 1.15; break;
      }
      case 'oligodendrocyte': {
        const axY = [96, 140, 184];
        axY.forEach((y, i) => { body += `<path d="M196,${y} L268,${y}" stroke="#a88fd6" stroke-width="3.6" stroke-linecap="round"/>`; });
        axY.forEach((y, i) => { const x = 206 + (i % 2) * 8; body += `<g><rect x="${x}" y="${y - 9}" width="${34}" height="18" rx="9" fill="#fff4cf" stroke="#d9b650" stroke-width="1.8"/><path d="M${x + 6},${y - 4} L${x + 28},${y - 4} M${x + 6},${y + 4} L${x + 28},${y + 4}" stroke="#e8cf86" stroke-width="1.1"/></g>`; });
        axY.forEach((y, i) => { const x = 206 + (i % 2) * 8; body += `<path d="M146,${140 + (i - 1) * 8} C168,${140 + (i - 1) * 22} 184,${y} ${x + 4},${y}" fill="none" stroke="#b79be0" stroke-width="3.6" stroke-linecap="round"/>`; });
        body += `<path d="M118,128 l-14,-14 M116,150 l-16,10 M126,118 l-4,-16" stroke="#b79be0" stroke-width="3" stroke-linecap="round"/>`;
        body += `<circle cx="128" cy="140" r="21" fill="${FILL.lc}" stroke="#8d6fc7" stroke-width="2.8"/>` + nucleus(128, 141, 12, u, false, true, M);
        if (!M) body += pulse('M196,96 L268,96', 2.4, 3.4);
        co = [{ name: '細胞本體', desc: '含細胞核', tx: 116, ty: 148, side: 'L' }, { name: '突起', desc: '伸向多條軸突', tx: 170, ty: 128, side: 'L' }, { name: '髓鞘', desc: '包覆軸突', tx: 224, ty: 140, side: 'R' }, { name: '軸突', desc: '傳導神經衝動', tx: 262, ty: 96, side: 'R' }, { name: '所在位置', desc: '腦與脊髓', tx: 258, ty: 184, side: 'R' }];
        scale = 1.0; break;
      }
      case 'microglia': {
        const arms = [[0.1, 54], [0.9, 48], [1.7, 52], [2.5, 46], [3.3, 54], [4.1, 48], [4.9, 52]];
        arms.forEach(([a, l], i) => { const x1 = cx + Math.cos(a) * 12, y1 = cy + Math.sin(a) * 12, x2 = cx + Math.cos(a) * l, y2 = cy + Math.sin(a) * l; body += `<path d="M${n1(x1)},${n1(y1)} L${n1(x2)},${n1(y2)}" stroke="#58b5a4" stroke-width="3.6" stroke-linecap="round"/>` + `<path d="M${n1(x2)},${n1(y2)} l${n1(Math.cos(a + 0.6) * 12)},${n1(Math.sin(a + 0.6) * 12)} M${n1(x2)},${n1(y2)} l${n1(Math.cos(a - 0.6) * 12)},${n1(Math.sin(a - 0.6) * 12)}" stroke="#58b5a4" stroke-width="2.4" stroke-linecap="round"/>`; });
        if (!M) body += dots([[62, 18], [66, 8], [-64, -30], [-58, -40]], 3.4, '#b88a58', cx, cy) + `<circle cx="${cx + 68}" cy="${cy - 6}" r="7" fill="#d9c0a0" stroke="#b88a58" stroke-width="1.6" stroke-dasharray="3 2"/>`;
        body += `<circle cx="${cx}" cy="${cy}" r="17" fill="url(#${u}ar)" stroke="#2f8f83" stroke-width="2.8"/>` + nucleus(cx, cy + 1, 10, u, false, true, M);
        co = [{ name: '細胞本體', desc: '體積小', tx: cx - 12, ty: cy + 8, side: 'L' }, { name: '細長突起', desc: '不斷監視環境', tx: cx - 46, ty: cy - 20, side: 'L' }, { name: '吞噬碎屑', desc: '清除廢物與病原體', tx: cx + 68, ty: cy - 6, side: 'R' }, { name: '所在位置', desc: '腦與脊髓', tx: cx + 40, ty: cy + 36, side: 'R' }];
        scale = 1.0; break;
      }
      case 'schwann': {
        body += `<path d="M96,140 L264,140" stroke="#a88fd6" stroke-width="5" stroke-linecap="round"/>`;
        body += `<g><rect x="128" y="112" width="104" height="56" rx="28" fill="#fff4cf" stroke="#d9b650" stroke-width="2.4"/>`;
        if (!M) body += `<path d="M142,122 L218,122 M142,158 L218,158 M140,128 L220,128 M140,152 L220,152" stroke="#e8cf86" stroke-width="1.4"/>`;
        body += `</g><path d="M108,140 L128,140 M232,140 L252,140" stroke="#a88fd6" stroke-width="5" stroke-linecap="round"/><path d="M96,140 L264,140" stroke="#a88fd6" stroke-width="5" stroke-linecap="round" opacity=".0"/>`;
        body += `<path d="M150,112 C150,92 210,92 210,112 C210,120 190,122 180,122 C170,122 150,120 150,112Z" fill="${FILL.lc}" stroke="#8d6fc7" stroke-width="2.6"/>` + nucE(180, 104, 20, 9, u, 0, M);
        if (!M) body += `<path d="M96,140 L266,140" stroke="#a88fd6" stroke-width="2" stroke-dasharray="0.1 9" stroke-linecap="round" opacity="0"/>` + pulse('M96,140 L266,140', 2.6, 3.6);
        co = [{ name: '許旺氏細胞', desc: '包覆周邊軸突', tx: 156, ty: 108, side: 'L' }, { name: '髓鞘', desc: '多層膜加速傳導', tx: 140, ty: 150, side: 'L' }, { name: '軸突', desc: '傳導神經衝動', tx: 252, ty: 140, side: 'R' }, { name: '蘭氏結', desc: '髓鞘之間的空隙', tx: 234, ty: 140, side: 'R' }, { name: '細胞核', desc: '位於髓鞘外側', tx: 190, ty: 102, side: 'R' }];
        scale = 1.0; break;
      }
      default: break;
    }
    return { back, body, front, co, scale, mvb: sub === 'skeletal' || sub === 'cardiac' || sub === 'smooth' || sub === 'squamous' || sub === 'schwann' ? '92 84 176 112' : (sub === 'pyramidal' || sub === 'purkinje' || sub === 'columnar' || sub === 'ciliated' ? '100 40 160 220' : (sub === 'oligodendrocyte' ? '92 72 184 140' : null)) };
  }

  /* ---------- 組裝 ---------- */
  const KIND_FN = { '變形蟲': amoeba, '草履蟲': paramecium, '植物細胞': plant, '動物細胞': animal, '藻類細胞': alga, '古菌': archaeon, '真菌細胞': fungus, '真核細胞（未分化）': (st, u, o) => earlyEuk(u, o) };
  function highlightOf(branch, stage, kind) {
    if (branch === '原核細胞路線') return stage <= 1 || kind === '細菌（可運動型）' ? 'nucleoid' : null;
    if (branch === '真核細胞路線') return stage >= 2 ? 'nucleus' : null;
    if (branch === '粒線體共生主題') return stage >= 3 ? 'mito' : null;
    if (branch === '葉綠體共生主題' || branch === '藻類／植物細胞') return stage >= 2 ? 'chloro' : null;
    return null;
  }
  function scaleFor(kind, stage) {
    if (stage === 0) return 1.4;
    if (stage === 1) return 1.28;
    if (kind === '變形蟲') return [0, 0, 1.3, 1.2, 1.1][stage];
    if (kind === '草履蟲') return [0, 0, 1.25, 1.15, 1.06][stage];
    if (kind === '細菌（可運動型）') return [0, 0, 1.2, 1.1, 1.05][stage];
    if (kind === '植物細胞') return 1.12;
    if (kind === '動物細胞') return [0, 0, 1.3, 1.22, 1.18][stage];
    if (kind === '藻類細胞') return 1.12;
    if (kind === '古菌') return [0, 0, 1.28, 1.18, 1.1][stage];
    if (kind === '真菌細胞') return [0, 0, 1.2, 1.2, 1.1][stage];
    if (kind === '真核細胞（未分化）') return 1.3;
    return 1.15;
  }
  function render(kind, stage, branch, opts) {
    const o = Object.assign({ labels: true, mini: false }, opts || {});
    stage = clamp(Number(stage) || 0, 0, 4);
    const u = 'ca' + (++seq) + '_';
    const hl = highlightOf(branch, stage, kind);
    let art;
    if (o.human) art = humanCell(o.human.sub, u, o);
    else if (stage <= 1) art = prokaryote(stage, u, hl, o.mini);
    else if (kind === '細菌（可運動型）') art = bacterium(stage, u, hl, o.mini);
    else art = (KIND_FN[kind] || amoeba)(stage, u, { hl, mini: o.mini });
    /* 葉綠體共生主題：讓任何真核類型都帶有葉綠體 */
    if (!o.human && stage >= 3 && !/植物|藻類/.test(kind) && kind !== '細菌（可運動型）' && (branch === '葉綠體共生主題' || branch === '藻類／植物細胞')) {
      art.body += chloro(CX - 12, CY - 40, 12, 0.9, true) + chloro(CX + 8, CY + 24, -20, 0.8, true);
      art.co.push({ name: '葉綠體', desc: '共生來源・光合', tx: CX - 12, ty: CY - 40, side: 'L' });
    }
    const defs = `<defs>
<radialGradient id="${u}b" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#f0fdff"/><stop offset=".55" stop-color="#b9e8f1"/><stop offset="1" stop-color="#86cce0"/></radialGradient>
<radialGradient id="${u}n" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#d4defc"/><stop offset="1" stop-color="#8b9fe6"/></radialGradient>
<radialGradient id="${u}v" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cdeaf3"/></radialGradient>
<radialGradient id="${u}p" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#f4fbdc"/><stop offset="1" stop-color="#cfe6a0"/></radialGradient>
<radialGradient id="${u}ar" cx=".38" cy=".3" r=".9"><stop offset="0" stop-color="#eafff8"/><stop offset=".55" stop-color="#a8e4d3"/><stop offset="1" stop-color="#6cc7b2"/></radialGradient>
<radialGradient id="${u}wb" cx=".38" cy=".3" r=".9"><stop offset="0" stop-color="#fdfcff"/><stop offset=".6" stop-color="#e9e6f7"/><stop offset="1" stop-color="#c9c8e8"/></radialGradient>
<radialGradient id="${u}pk" cx=".4" cy=".3" r=".95"><stop offset="0" stop-color="#fff2f1"/><stop offset=".55" stop-color="#f8bcc2"/><stop offset="1" stop-color="#ea93a0"/></radialGradient>
<radialGradient id="${u}yl" cx=".4" cy=".3" r=".95"><stop offset="0" stop-color="#fffbe3"/><stop offset=".6" stop-color="#ffe9a3"/><stop offset="1" stop-color="#f3c95e"/></radialGradient>
<radialGradient id="${u}rd" cx=".4" cy=".3" r=".95"><stop offset="0" stop-color="#ffe6e2"/><stop offset=".55" stop-color="#ff9f97"/><stop offset="1" stop-color="#e45a50"/></radialGradient>
<radialGradient id="${u}lc" cx=".4" cy=".3" r=".95"><stop offset="0" stop-color="#f7f1ff"/><stop offset=".6" stop-color="#dccbf6"/><stop offset="1" stop-color="#b89ce2"/></radialGradient>
</defs>`;
    const S = o.mini ? 1 : (o.human ? (art.scale || 1) : scaleFor(kind, stage));
    const T = c => Object.assign({}, c, { tx: CX + (c.tx - CX) * S, ty: CY + (c.ty - CY) * S });
    const vb = o.mini ? (art.mvb || '92 46 176 176') : `0 30 ${W} 220`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" role="img" aria-label="${o.human ? '人類細胞' : kind}・階段 ${stage + 1}">${defs}<g class="cell-bob"><g transform="translate(${CX},${CY}) scale(${S}) translate(${-CX},${-CY})">${art.back}${art.body}${art.front}</g></g>${callouts(art.co.map(T), o.labels && !o.mini)}</svg>`;
  }
  const mini = (kind, stage, branch, human) => render(kind, stage, branch, { labels: false, mini: true, human });
  const renderHuman = (tier, sub, labels) => render('動物細胞', 4, null, { labels: labels !== false, human: { tier, sub } });
  const humanNote = (tier, sub) => { const t = HUMAN[tier], s = t && t.subs.find(x => x.id === sub); return t ? t.name + '：' + t.desc + (s ? ' ' + s.name + '：' + s.note : '') : ''; };

  const STAGE_NOTE = [
    '最早的原核細胞：構造最簡單，沒有細胞核與膜狀胞器。環狀 DNA 集中在擬核，核糖體負責合成蛋白質，外面有細胞壁保護。',
    '代謝適應：細胞膜向內摺疊以擴大代謝反應的表面積，並出現質體攜帶額外基因，以及鞭毛幫助移動，仍是原核細胞。',
    '細胞構造發展：細胞變大、構造變複雜；真核路線的 DNA 被核膜包起來，形成細胞核，內膜系統開始出現，外形也逐漸特化。',
    '功能分化：胞器各司其職。粒線體（由內共生的細菌演變而來）供能，內質網運輸物質，高爾基體加工分泌，液泡儲存物質。',
    '成熟夥伴：構造完整、外形特化，能展現這類生物最典型的運動與攝食方式。'
  ];
  const PRO_NOTE = [null, null, '細胞構造發展：原核細胞仍沒有細胞核，但構造更精細，並開始朝細菌域或古菌域特化。', '功能分化：原核生物靠鞭毛、菌毛與細胞表面構造，適應不同環境、尋找養分。', '成熟夥伴：構造與運動方式都已特化完成。'];
  const KIND_NOTE = {
    '古菌': '古菌：沒有細胞核，但細胞膜脂質為醚鍵、DNA 與組織蛋白結合，常見於高溫、高鹽、無氧等極端環境；與真核生物的親緣比與細菌近。',
    '真菌細胞': '真菌（酵母菌）：細胞壁含幾丁質，是異營生物，以出芽生殖增殖。',
    '真核細胞（未分化）': '',
    '變形蟲': '變形蟲：靠偽足流動與捕食，用食泡消化、伸縮泡排出多餘水分。',
    '草履蟲': '草履蟲：全身覆蓋纖毛擺動前進，口溝攝食，大核管日常、小核負責有性生殖。',
    '細菌（可運動型）': '細菌：維持原核構造，以鞭毛運動、菌毛附著，莢膜提供額外保護。',
    '植物細胞': '植物細胞：有細胞壁、中央大液泡與葉綠體，能行光合作用。',
    '動物細胞': '動物細胞：沒有細胞壁與葉綠體，中心體參與細胞分裂，溶體負責分解。',
    '藻類細胞': '藻類細胞（衣藻型）：以鞭毛游動，杯狀葉綠體行光合作用，眼點感應光線。'
  };
  const note = (kind, stage) => {
    stage = clamp(stage, 0, 4);
    if (stage <= 1) return STAGE_NOTE[stage];
    if (kind === '古菌' || kind === '細菌（可運動型）') return PRO_NOTE[stage] + ' ' + KIND_NOTE[kind];
    if (kind === '真核細胞（未分化）') return STAGE_NOTE[2] + ' 下一個岔路口要選擇「界」。';
    return STAGE_NOTE[stage] + (stage >= 3 && KIND_NOTE[kind] ? ' ' + KIND_NOTE[kind] : '');
  };
  return { render, mini, note, STAGE_NOTE, KIND_NOTE, HUMAN, HUMAN_COST, renderHuman, humanNote };
})();
