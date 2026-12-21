/* 三域六界演化樹：由左向右的簡化譜系圖，標出每位夥伴目前所在的位置與岔路口。
   階段欄：0 原始原核 → 1 代謝適應 → 2 構造發展 → 3 功能分化 → 4 成熟。 */
const EvoTree = (function () {
  'use strict';
  const W = 360, H = 458;
  const X = { s0: 18, s1: 50, s2: 104, s3: 184, s4: 262 };
  const Y = { B: 42, A: 80, AMO: 126, PAR: 156, ALG: 186, E: 206, FUN: 224, PLA: 260, ANI: 296 };
  const HY = [334, 360, 386, 412, 438];

  const N = {};
  const addNode = (id, x, y, label, sub) => { N[id] = { id, x, y, label, sub }; };
  addNode('R0', X.s0, Y.E, '最原始原核細胞', '共同祖先');
  addNode('S1', X.s1, Y.E, '代謝適應', '岔路口 1：選擇「域」');
  addNode('B2', X.s2, Y.B, '細菌', '真細菌界'); addNode('B3', X.s3, Y.B, '細菌', '真細菌界'); addNode('B4', X.s4, Y.B, '細菌', '真細菌界');
  addNode('A2', X.s2, Y.A, '古菌', '古細菌界'); addNode('A3', X.s3, Y.A, '古菌', '古細菌界'); addNode('A4', X.s4, Y.A, '古菌', '古細菌界');
  addNode('E2', X.s2, Y.E, '原始真核細胞', '岔路口 2：選擇「界」');
  [['AMO', '變形蟲', '原生生物界'], ['PAR', '草履蟲', '原生生物界'], ['ALG', '衣藻', '原生生物界'], ['FUN', '酵母菌', '真菌界'], ['PLA', '植物', '植物界'], ['ANI', '動物', '動物界']].forEach(([k, n, s]) => {
    addNode(k + '3', X.s3, Y[k], n, s); addNode(k + '4', X.s4, Y[k], n, s);
  });
  const HN = ['上皮組織', '結締組織', '肌肉組織', '神經組織', '錐狀神經元'];
  HN.forEach((n, i) => addNode('H' + i, X.s4, HY[i], i === 4 ? '人類・' + n : '人類・' + n, i === 4 ? '需通過特殊測驗' : '人類細胞支線'));

  const PARENT = { S1: 'R0', B2: 'S1', A2: 'S1', E2: 'S1', B3: 'B2', B4: 'B3', A3: 'A2', A4: 'A3', H0: 'ANI4', H1: 'H0', H2: 'H1', H3: 'H2', H4: 'H3' };
  ['AMO', 'PAR', 'ALG', 'FUN', 'PLA', 'ANI'].forEach(k => { PARENT[k + '3'] = 'E2'; PARENT[k + '4'] = k + '3'; });
  const EDGE = {
    'R0>S1': `M${X.s0},${Y.E} H${X.s1}`,
    'S1>B2': `M${X.s1},${Y.E} H64 V${Y.B} H${X.s2}`,
    'S1>A2': `M${X.s1},${Y.E} H82 V${Y.A} H${X.s2}`,
    'S1>E2': `M${X.s1},${Y.E} H${X.s2}`,
    'B2>B3': `M${X.s2},${Y.B} H${X.s3}`, 'B3>B4': `M${X.s3},${Y.B} H${X.s4}`,
    'A2>A3': `M${X.s2},${Y.A} H${X.s3}`, 'A3>A4': `M${X.s3},${Y.A} H${X.s4}`,
    'E2>AMO3': `M${X.s2},${Y.E} H124 V${Y.PAR} H146 V${Y.AMO} H${X.s3}`,
    'E2>PAR3': `M${X.s2},${Y.E} H124 V${Y.PAR} H${X.s3}`,
    'E2>ALG3': `M${X.s2},${Y.E} H124 V${Y.PAR} H146 V${Y.ALG} H${X.s3}`,
    'E2>FUN3': `M${X.s2},${Y.E} H124 V${Y.FUN} H${X.s3}`,
    'E2>PLA3': `M${X.s2},${Y.E} H124 V${Y.PLA} H${X.s3}`,
    'E2>ANI3': `M${X.s2},${Y.E} H124 V${Y.ANI} H${X.s3}`,
    'ANI4>H0': `M${X.s4},${Y.ANI} V${HY[0]}`, 'H0>H1': `M${X.s4},${HY[0]} V${HY[1]}`, 'H1>H2': `M${X.s4},${HY[1]} V${HY[2]}`, 'H2>H3': `M${X.s4},${HY[2]} V${HY[3]}`, 'H3>H4': `M${X.s4},${HY[3]} V${HY[4]}`
  };
  ['AMO', 'PAR', 'ALG', 'FUN', 'PLA', 'ANI'].forEach(k => { EDGE[k + '3>' + k + '4'] = `M${X.s3},${Y[k]} H${X.s4}`; });
  const BANDS = [
    { y: 24, h: 36, c: '#dcecf7', t: '細菌域・真細菌界', ty: 36 }, { y: 62, h: 36, c: '#d3f0e6', t: '古菌域・古細菌界', ty: 74 },
    { y: 106, h: 92, c: '#eef0c6', t: '真核域・原生生物界', ty: 118 }, { y: 202, h: 36, c: '#f2e4c4', t: '真核域・真菌界', ty: 214 },
    { y: 240, h: 36, c: '#dcf0c9', t: '真核域・植物界', ty: 252 }, { y: 278, h: 36, c: '#f8dddd', t: '真核域・動物界', ty: 290 },
    { y: 318, h: 132, c: '#f3cfe0', t: '人類細胞支線（特殊）', ty: 330 }
  ];
  const FORKS = ['S1', 'E2', 'ANI4'];

  /* 從根到某節點的節點序列 */
  function pathTo(id) { const out = []; let c = id; while (c) { out.unshift(c); c = PARENT[c]; } return out; }

  function render(opts) {
    const markers = opts.markers || [], waiting = new Set(opts.waiting || []), activePath = opts.activeNode ? pathTo(opts.activeNode) : [];
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="三域六界演化樹" class="evo-svg">`;
    BANDS.forEach(b => { s += `<rect x="110" y="${b.y}" width="244" height="${b.h}" rx="8" fill="${b.c}" opacity=".9"/><text x="152" y="${b.ty}" font-size="10" font-weight="700" fill="#5a4526">${b.t}</text>`; });
    /* 階段欄標題 */
    [['s0', '0 原始', 4, 'start'], ['s1', '1 代謝', 62, 'middle'], ['s2', '2 構造', X.s2, 'middle'], ['s3', '3 分化', X.s3, 'middle'], ['s4', '4 成熟', X.s4, 'middle']].forEach(([k, t, x, a]) => { s += `<text x="${x}" y="12" font-size="9.5" text-anchor="${a}" fill="#6f5638" font-weight="700">${t}</text>`; });
    s += `<text x="${X.s1 + 4}" y="${Y.E + 17}" font-size="10" fill="#6b4a1e" font-weight="700">真核域</text>`;
    /* 底線（所有路徑） */
    Object.keys(EDGE).forEach(k => { s += `<path d="${EDGE[k]}" fill="none" stroke="#a98a5a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`; });
    /* 目前選取夥伴走過的路徑 */
    for (let i = 1; i < activePath.length; i++) { const k = activePath[i - 1] + '>' + activePath[i]; if (EDGE[k]) s += `<path d="${EDGE[k]}" fill="none" stroke="#e2a712" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`; }
    /* 節點 */
    Object.values(N).forEach(n => {
      const fork = FORKS.includes(n.id), wait = waiting.has(n.id);
      if (fork) s += `<circle cx="${n.x}" cy="${n.y}" r="8" fill="#ffe27a" stroke="#c28f2c" stroke-width="2"/><text x="${n.x}" y="${n.y + 3.6}" font-size="10" text-anchor="middle" font-weight="800" fill="#6b4a1e">?</text>` + (wait ? `<circle class="tree-wait" cx="${n.x}" cy="${n.y}" r="10" fill="none" stroke="#e05a3a" stroke-width="2.5"/>` : '');
      else s += `<circle cx="${n.x}" cy="${n.y}" r="4.6" fill="#fffaf0" stroke="#8f6d22" stroke-width="2"/>`;
    });
    /* 成熟節點文字 */
    Object.values(N).forEach(n => {
      if (/^(B|A|AMO|PAR|ALG|FUN|PLA|ANI)4$/.test(n.id)) s += `<text x="${n.x + 11}" y="${n.y + 4}" font-size="11.5" font-weight="800" fill="#2e2415">${n.label}</text>`;
      if (/^H\d$/.test(n.id)) s += `<text x="${n.x + 11}" y="${n.y + 4}" font-size="10.5" font-weight="800" fill="#2e2415">${n.label}</text>`;
    });
    s += `<text x="120" y="${HY[4] + 4}" font-size="10" fill="#8c2f2f" font-weight="700">🔒 最後一級需通過特殊測驗</text>`;
    s += `<text x="${X.s1}" y="${Y.E + 30}" font-size="9" fill="#8c2f2f" text-anchor="middle">岔路口</text>`;
    /* 夥伴標記 */
    const by = {}; markers.forEach(m => { (by[m.node] = by[m.node] || []).push(m); });
    Object.keys(by).forEach(id => {
      const n = N[id]; if (!n) return; const arr = by[id];
      arr.forEach((m, i) => {
        const dx = (i - (arr.length - 1) / 2) * 17, x = n.x + dx, y = n.y - 15;
        s += `<g class="tmark" data-bid="${m.id}" style="cursor:pointer"><title>${m.name}</title>` + (m.active ? `<circle cx="${x}" cy="${y}" r="11.5" fill="none" stroke="#ffcf4a" stroke-width="3"/>` : '') + `<circle cx="${x}" cy="${y}" r="8.5" fill="${m.color}" stroke="#fff" stroke-width="1.6"/><text x="${x}" y="${y + 3.6}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">${m.num}</text><path d="M${x},${y + 8.5} L${n.x},${n.y - 5}" stroke="${m.color}" stroke-width="1.6"/></g>`;
      });
    });
    return s + '</svg>';
  }
  const nodeInfo = id => N[id];
  return { render, pathTo, nodeInfo, FORKS };
})();
