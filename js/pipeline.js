/* ============================================================
   pipeline.js — eleven-stage live simulation of the framework
   ============================================================ */
import { DATA } from './data.js';

const cv = document.getElementById('pipeCanvas');
if (cv) {
  const list = document.getElementById('pipeList');
  const ctx = cv.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const INK = '#0D0D0D', INK2 = '#56565A', INK3 = '#95958F', INK4 = '#C9C9C3',
        RED = '#D71921', LINE = '#DBDBD6', PAPER = '#FFFFFF';
  const MONO = '600 9.5px "JetBrains Mono",ui-monospace,monospace';
  const MONO2 = '500 11px "JetBrains Mono",ui-monospace,monospace';

  /* ---------- stage list ---------- */
  list.innerHTML = DATA.pipeline.map((s, i) => `
    <div class="pstep${i === 0 ? ' on' : ''}" data-i="${i}" role="tab" tabindex="0" aria-selected="${i === 0}">
      <span class="pn">${String(i + 1).padStart(2, '0')}</span>
      <span class="pt">${s.s}</span>
    </div>`).join('');

  let stage = 0;
  const info = {
    fn: document.getElementById('pFn'),
    tool: document.getElementById('pTool'),
    out: document.getElementById('pOut')
  };
  function select(i) {
    stage = i; t0 = performance.now();
    [...list.children].forEach((el, k) => {
      el.classList.toggle('on', k === i);
      el.setAttribute('aria-selected', String(k === i));
    });
    const s = DATA.pipeline[i];
    info.fn.textContent = s.f; info.tool.textContent = s.t; info.out.textContent = s.o;
  }
  [...list.children].forEach(el => {
    const go = () => select(+el.dataset.i);
    el.addEventListener('click', go);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });

  /* ---------- sizing ---------- */
  let W = 0, H = 0, dpr = 1;
  const resize = () => {
    dpr = Math.min(devicePixelRatio, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  new ResizeObserver(resize).observe(cv.parentElement); resize();

  /* ---------- helpers ---------- */
  const rnd = s => { let x = s >>> 0; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const dot = (x, y, r, c) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fillStyle = c; ctx.fill(); };
  const lab = (s, x, y, c = INK3, al = 'left', f = MONO) => {
    ctx.font = f; ctx.fillStyle = c; ctx.textAlign = al; ctx.textBaseline = 'middle';
    ctx.fillText(s, x, y);
  };
  const box = (x, y, w, h, c = LINE) => { ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.strokeRect(Math.round(x) + .5, Math.round(y) + .5, w, h); };
  const line = (x1, y1, x2, y2, c = LINE, w = 1) => {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
  };
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const clamp01 = v => Math.max(0, Math.min(1, v));

  /* ---------- stage renderers ---------- */
  const S = [];

  // 00 data mapping
  S[0] = (p, a) => {
    const cx = W / 2, cy = H / 2, r = rnd(11);
    const sp = Math.min(150, W * 0.29);
    lab(W < 480 ? 'Tn CALLS' : 'TRANSPOSON CALLS', cx - sp, 34, INK3, 'center');
    lab(W < 480 ? 'UNIPROT' : 'UNIPROT ACCESSIONS', cx + sp, 34, INK3, 'center');
    lab('JOINED COHORT', cx, H - 26, INK, 'center', MONO2);
    for (let i = 0; i < 58; i++) {
      const t = clamp01(p * 1.6 - (i / 58) * .5);
      const sx = i % 2 ? cx + sp : cx - sp;
      const sy = 54 + (i % 29) * ((H - 110) / 29);
      const spread = Math.min(120, H * .4);
      const ey = cy - spread / 2 + (i / 58) * spread;
      const ex = cx + ((i * 37) % 11 - 5) * 3.2;   // a cohort, not a hairline
      const x = sx + (ex - sx) * ease(t), y = sy + (ey - sy) * ease(t);
      const ess = r() < .194;
      dot(x, y, t > .96 && ess ? 2.6 : 1.9, t > .96 ? (ess ? RED : INK) : INK4);
    }
    lab(`3,162 labelled · 829 unlabelled`, cx, H - 44, INK2, 'center', MONO);
  };

  // 01 structure processing
  S[1] = (p) => {
    const cols = Math.max(6, Math.min(12, Math.floor(W / 86))), rows = 4;
    const gw = (W - 56) / cols, gh = (H - 86) / rows, r = rnd(5);
    lab('ALPHAFOLD2 STRUCTURES · pLDDT PER RESIDUE', 28, 28);
    for (let i = 0; i < cols * rows; i++) {
      const cx2 = 28 + (i % cols) * gw, cy2 = 52 + Math.floor(i / cols) * gh;
      const t = clamp01(p * 1.5 - (i / (cols * rows)) * .6);
      if (t <= 0) continue;
      box(cx2, cy2, gw - 12, gh - 14, LINE);
      const bars = 10, bw = (gw - 20) / bars;
      for (let b = 0; b < bars; b++) {
        const v = .25 + r() * .75, hh = (gh - 30) * v * t;
        ctx.fillStyle = v > .7 ? INK : v > .5 ? INK2 : INK4;
        ctx.fillRect(cx2 + 4 + b * bw, cy2 + gh - 18 - hh, Math.max(1.6, bw - 1.6), hh);
      }
    }
    lab('F1 geometry (8) · F5 surface and contact (12)', 28, H - 24, INK2, 'left', MONO2);
  };

  // 02 pocket detection
  S[2] = (p, a) => {
    const cx = W / 2, cy = H / 2 - 6, r = rnd(19);
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const th = (i / 90) * 6.2832;
      const rad = 70 + Math.sin(th * 3 + 1) * 16 + Math.cos(th * 5) * 9;
      const x = cx + Math.cos(th) * rad * 1.35, y = cy + Math.sin(th) * rad * .78;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath(); ctx.strokeStyle = INK4; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = 'rgba(13,13,13,.03)'; ctx.fill();
    lab('fpocket · CAVITY DETECTION AND SCORING', 28, 28);
    const pk = [[-.55, -.2, .999], [.3, .35, .832], [.62, -.3, .606], [-.15, .45, .345]];
    pk.forEach(([ox, oy, sc], i) => {
      const t = clamp01(p * 1.8 - i * .22);
      if (t <= 0) return;
      const x = cx + ox * 92, y = cy + oy * 58;
      const pr = (10 + sc * 16) * ease(Math.min(1, t));
      const pulse = 1 + Math.sin(a * 2.2 + i) * .06;
      ctx.beginPath(); ctx.arc(x, y, pr * pulse, 0, 6.2832);
      ctx.strokeStyle = sc > .8 ? RED : INK2; ctx.lineWidth = 1.3; ctx.stroke();
      dot(x, y, 2.1, sc > .8 ? RED : INK);
      if (t > .7) lab(sc.toFixed(3), x, y - pr * pulse - 10, sc > .8 ? RED : INK3, 'center');
    });
    lab('F6 pocket druggability (12 features)', 28, H - 24, INK2, 'left', MONO2);
  };

  // 03 sequence encoding
  S[3] = (p, a) => {
    const AA = 'ACDEFGHIKLMNPQRSTVWY';
    lab('COMPOSITION · DIPEPTIDE · CTD · PseAAC', 28, 28);
    const y0 = 62, r = rnd(3);
    ctx.font = '500 12px "JetBrains Mono",monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const off = reduced ? 0 : (a * 42) % 14;
    for (let i = 0; i < Math.ceil(W / 14) + 2; i++) {
      const ch = AA[Math.floor(r() * 20)];
      ctx.fillStyle = i % 7 === 0 ? RED : INK3;
      ctx.fillText(ch, 20 + i * 14 - off, y0);
    }
    const bars = 20, bw = (W - 56) / bars, base = H - 44;
    for (let b = 0; b < bars; b++) {
      const v = .18 + ((b * 37) % 83) / 110;
      const hh = (H - 160) * v * clamp01(p * 1.4 - b / bars * .5);
      ctx.fillStyle = INK;
      ctx.fillRect(28 + b * bw, base - hh, Math.max(2, bw - 5), hh);
      if (p > .8) lab(AA[b], 28 + b * bw + (bw - 5) / 2, base + 12, INK4, 'center');
    }
    lab('F2 composition (20) · F3 encodings (566) · F4 physicochemical (12)', 28, 40, INK2, 'left', MONO);
  };

  // 04 ESM-2 embedding
  S[4] = (p, a) => {
    lab('ESM-2 · MEAN-POOLED RESIDUE REPRESENTATIONS', 28, 28);
    const r = rnd(77), cx = W / 2;
    const leftX = Math.max(52, W * .17), rightX = W - Math.max(60, W * .2);
    lab('640 dimensions', leftX, H - 26, INK3, 'center');
    lab('128 dimensions', rightX, H - 26, INK3, 'center');
    for (let i = 0; i < 128; i++) {
      const sy = 56 + (i / 128) * (H - 110);
      const ey = 56 + (i / 128) * (H - 110);
      const t = clamp01(p * 1.5 - (i / 128) * .5);
      const x = leftX + (rightX - leftX) * ease(t);
      const w = 22 * (1 - .55 * ease(t));
      ctx.fillStyle = i % 9 === 0 ? RED : (t > .9 ? INK : INK4);
      ctx.fillRect(x - w / 2, sy, w, 2.2);
    }
    lab('F8 embeddings · 35.8% of total SHAP mass', 28, H - 44, INK2, 'left', MONO2);
  };

  // 05 clustering
  S[5] = (p, a) => {
    lab('CD-HIT · SEQUENCE IDENTITY CLUSTERS AT 40%', 28, 28);
    const r = rnd(101), K = 11, cents = [];
    for (let k = 0; k < K; k++) cents.push([60 + r() * (W - 140), 64 + r() * (H - 130)]);
    for (let i = 0; i < 230; i++) {
      const k = Math.floor(r() * K), [gx, gy] = cents[k];
      const sx = 40 + r() * (W - 80), sy = 56 + r() * (H - 110);
      const ang = r() * 6.2832, rad = r() * 24;
      const ex = gx + Math.cos(ang) * rad, ey = gy + Math.sin(ang) * rad;
      const t = ease(clamp01(p * 1.4 - (i / 230) * .35));
      dot(sx + (ex - sx) * t, sy + (ey - sy) * t, 1.8, t > .9 ? (k % 4 === 0 ? RED : INK2) : INK4);
    }
    if (p > .75) cents.forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x, y, 28, 0, 6.2832);
      ctx.strokeStyle = 'rgba(13,13,13,.16)'; ctx.setLineDash([2, 3]); ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
    });
    lab('3,476 clusters · F7 paralogue family (7 features)', 28, H - 24, INK2, 'left', MONO2);
  };

  // 06 partitioning
  S[6] = (p) => {
    lab('StratifiedGroupKFold · FIVE REPEATS OF FIVE FOLDS', 28, 28);
    const g = 5, cw = Math.min(46, (W - 120) / g), ch = Math.min(34, (H - 130) / g);
    const ox = (W - cw * g) / 2, oy = 58;
    for (let i = 0; i < g * g; i++) {
      const rr = Math.floor(i / g), cc = i % g;
      const t = clamp01(p * 1.5 - (i / (g * g)) * .7);
      if (t <= 0) continue;
      const x = ox + cc * cw, y = oy + rr * ch;
      const test = cc === rr;
      ctx.fillStyle = test ? (p > .3 ? RED : INK4) : 'rgba(13,13,13,.07)';
      ctx.globalAlpha = ease(t);
      ctx.fillRect(x + 2, y + 2, cw - 5, ch - 5);
      ctx.globalAlpha = 1;
      box(x + 2, y + 2, cw - 5, ch - 5, LINE);
    }
    for (let r2 = 0; r2 < g; r2++) lab(`R${r2 + 1}`, ox - 16, oy + r2 * ch + ch / 2, INK3, 'right');
    lab('TEST FOLD', ox + cw * g + 14, oy + ch / 2, RED, 'left');
    lab('No cluster appears in both training and test', 28, H - 24, INK2, 'left', MONO2);
  };

  // 07 base learning
  S[7] = (p, a) => {
    const names = ['XGBoost', 'LightGBM', 'CatBoost', 'Random forest', 'Extra trees', 'MLP'];
    lab('SIX LEARNERS TRAINED WITHIN EVERY FOLD', 28, 28);
    const cols = W > 620 ? 3 : 2, rows = Math.ceil(6 / cols);
    const bw = (W - 56) / cols, bh = (H - 110) / rows;
    names.forEach((nm, i) => {
      const x = 28 + (i % cols) * bw, y = 56 + Math.floor(i / cols) * bh;
      const t = clamp01(p * 1.6 - i * .1);
      box(x, y, bw - 12, bh - 14, LINE);
      lab(nm.toUpperCase(), x + 10, y + 16, i === 1 ? RED : INK, 'left', MONO);
      // loss curve
      ctx.beginPath();
      const w = bw - 36, h = bh - 50;
      for (let k = 0; k <= 40; k++) {
        const u = k / 40;
        if (u > t) break;
        const loss = .62 * Math.exp(-u * 3.1 * (1 + i * .07)) + .14 + Math.sin(u * 26 + i) * .012;
        const px = x + 14 + u * w, py = y + 28 + loss * h;
        k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.strokeStyle = i === 1 ? RED : INK2; ctx.lineWidth = 1.4; ctx.stroke();
    });
    lab('Out-of-fold predictions', 28, H - 24, INK2, 'left', MONO2);
  };

  // 08 ensembling
  S[8] = (p, a) => {
    lab('LOGISTIC STACKING AND WEIGHTED AVERAGE', 28, 28);
    const narrow = W < 540;
    const cx = W - (narrow ? 84 : 130), cy = H / 2;
    const lx = narrow ? 24 : 70;
    DATA.models.filter(m => !m.head).forEach((m, i, arr) => {
      const sy = 62 + i * ((H - 120) / (arr.length - 1));
      const t = ease(clamp01(p * 1.5 - i * .07));
      line(lx, sy, lx + (cx - lx) * t, sy + (cy - sy) * t, i === 0 ? RED : INK4, i === 0 ? 1.6 : 1);
      if (!narrow) lab(m.n.toUpperCase(), lx - 8, sy, INK2, 'right');
      dot(lx, sy, 2.4, INK);
    });
    if (p > .55) {
      const pulse = 1 + Math.sin(a * 2.4) * .05;
      ctx.beginPath(); ctx.arc(cx, cy, 24 * pulse, 0, 6.2832);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
      dot(cx, cy, 4, RED);
      lab('0.7802', cx, cy - 40, INK, 'center', MONO2);
      lab('ROC-AUC', cx, cy - 26, INK3, 'center');
    }
    lab('Stacking 0.7802 · WAEM 0.7800', 28, H - 24, INK2, 'left', MONO2);
  };

  // 09 label-noise audit
  S[9] = (p, a) => {
    lab('pLOF · LOSS, UNCERTAINTY AND NEIGHBOUR DISAGREEMENT', 28, 28);
    const px = 66, py = 56, pw = W - 130, ph = H - 112, r = rnd(909);
    box(px, py, pw, ph, LINE);
    lab('UNCERTAINTY', px - 10, py + ph / 2, INK3, 'right');
    lab('LOSS', px + pw / 2, py + ph + 16, INK3, 'center');
    let flagged = 0;
    for (let i = 0; i < 420; i++) {
      const u = r(), v = r();
      const x = px + u * pw, y = py + ph - v * ph;
      const isF = u > .72 && v > .62;
      const t = clamp01(p * 1.5 - (i / 420) * .4);
      if (t <= 0) continue;
      if (isF) { flagged++; dot(x, y, 2.6, RED); }
      else dot(x, y, 1.7, 'rgba(86,86,90,.42)');
    }
    if (p > .6) {
      line(px + pw * .72, py, px + pw * .72, py + ph, 'rgba(215,25,33,.4)');
      line(px, py + ph * .38, px + pw, py + ph * .38, 'rgba(215,25,33,.4)');
      lab('99 FLAGGED', px + pw - 8, py + 14, RED, 'right', MONO2);
    }
    lab('External validation: OR 1.71, p = 0.123 — not significant', 28, H - 24, RED, 'left', MONO2);
  };

  // 10 evaluation
  S[10] = (p) => {
    lab('ROC · CLUSTER-AWARE FOLDS', 28, 28);
    const sz = Math.min(W - 160, H - 110), px = (W - sz) / 2 + 20, py = 56;
    box(px, py, sz, sz, LINE);
    line(px, py + sz, px + sz, py, INK4);
    const draw = (auc, col, wd) => {
      ctx.beginPath();
      for (let k = 0; k <= 60; k++) {
        const u = k / 60; if (u > p * 1.2) break;
        const g = Math.pow(u, 1 / (1 + (auc - .5) * 5.4));
        const x = px + u * sz, y = py + sz - g * sz;
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.stroke();
    };
    draw(.7367, INK4, 1.4);
    draw(.7802, RED, 2);
    lab('StructTB-Ens 0.7802', px + sz - 8, py + sz - 24, RED, 'right', MONO2);
    lab('Previous model 0.7367', px + sz - 8, py + sz - 8, INK3, 'right', MONO);
    lab('FALSE POSITIVE RATE', px + sz / 2, py + sz + 16, INK3, 'center');
    lab('19 result tables · 14 primary figures', 28, H - 24, INK2, 'left', MONO2);
  };

  /* ---------- loop ---------- */
  let t0 = performance.now(), visible = true, raf = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) loop(performance.now()); },
    { threshold: 0 }).observe(cv);

  function loop(t) {
    raf = visible ? requestAnimationFrame(loop) : 0;
    const a = (t - t0) / 1000;
    const p = reduced ? 1 : Math.min(1, a / 2.1);
    ctx.clearRect(0, 0, W, H);
    // faint dot grid
    ctx.fillStyle = 'rgba(149,149,143,.26)';
    for (let x = 14; x < W; x += 22) for (let y = 14; y < H; y += 22) ctx.fillRect(x, y, 1, 1);
    (S[stage] || S[0])(p, a);
    // stage marker
    lab(`STAGE ${String(stage + 1).padStart(2, '0')} / 11`, W - 20, H - 24, INK4, 'right');
  }
  select(0);
  loop(performance.now());
}
