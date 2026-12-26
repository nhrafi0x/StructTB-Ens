/* ============================================================
   future.js — timeline, impact grid, scaling chart, capability stack
   ============================================================ */
import { DATA } from './data.js';
import { mountDisplay } from './viewer.js';

/* a real structure in the hero — pnp, the highest-scoring protein */
mountDisplay(document.getElementById('futureStruct'), 'pnp', { kind: 'cartoon', mode: 'confidence' });

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- nav ---------- */
const nav = $('#nav');
const onScroll = () => nav.classList.toggle('on', window.scrollY > 12);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ---------- reveal ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  $$('.tl-prog i, .bb i', e.target).forEach(b => { b.style.transform = `scaleX(${b.dataset.w})`; });
  io.unobserve(e.target);
}), { threshold: .12, rootMargin: '0px 0px -8% 0px' });
$$('.rv').forEach(el => io.observe(el));

/* ============================================================
   TIMELINE
   ============================================================ */
const PHASES = [
  {
    when: 'Where it started', st: 'Settled', p: 1,
    h: 'Essentiality from sequence alone',
    b: 'For twenty years, predicting which genes a bacterium cannot lose meant counting amino acids, codons and '
     + 'GC content. It worked, and it stopped improving. Reported accuracies climbed mostly because near-identical '
     + 'proteins were being split across training and test sets.',
    tags: ['Composition', 'Codon usage', 'Homology leakage']
  },
  {
    when: 'What changed', st: 'Settled', p: 1,
    h: 'Structure became free',
    b: 'AlphaFold put a predicted fold on essentially every protein in every sequenced organism. Overnight, the '
     + 'question stopped being whether you could get a structure and became whether the structure tells you anything '
     + 'the sequence did not already say.',
    tags: ['AlphaFold DB', 'Proteome scale', 'Predicted, not solved']
  },
  {
    when: 'Now', st: 'Open question', p: .45, live: true,
    h: 'Does geometry add signal, once nothing leaks?',
    b: 'Measured honestly, the answer so far is: a little. +0.0106 ROC-AUC in M. tuberculosis, not significant under '
     + 'a corrected test; +0.0145 in P. aeruginosa, significant. Structure supplements sequence and does not replace '
     + 'it. The field needs more organisms measured this way before the question is closed either way.',
    tags: ['Cluster-aware folds', 'Pre-registered contrasts', 'Published nulls']
  },
  {
    when: 'Next', st: 'In reach', p: .15,
    h: 'Read the fold instead of summarising it',
    b: 'Thirty-two global descriptors throw away almost everything a structure contains. Graph networks over residue '
     + 'contact maps and equivariant encoders read the geometry itself. If the structural signal is larger than a '
     + 'hundredth of an AUC, that is where it will show up.',
    tags: ['Contact graphs', 'Equivariant encoders', 'Pocket sub-graphs']
  },
  {
    when: 'Next', st: 'In reach', p: .08,
    h: 'Essential when, not just essential',
    b: 'A gene essential in a flask and a gene essential inside a human macrophage are different lists, and only the '
     + 'second matters clinically. Condition-specific screens — hypoxia, starvation, drug pressure, persistence — turn '
     + 'one label into many, and the interesting targets live in the difference.',
    tags: ['Macrophage', 'Hypoxia', 'Persisters', 'Under drug']
  },
  {
    when: 'The goal', st: 'Further out', p: 0,
    h: 'Rank a pathogen nobody has screened',
    b: 'Most dangerous bacteria have never had a transposon screen, because each one costs months. A structural prior '
     + 'trained across many organisms and tested on a held-out one would give a first ranked target list for any '
     + 'pathogen with a sequenced genome — which is all of them.',
    tags: ['Leave-one-organism-out', 'No screen required', 'Any pathogen']
  },
  {
    when: 'The test', st: 'Further out', p: 0,
    h: 'The bench decides',
    b: 'Every computational ranking is a hypothesis until something is knocked down and fails to grow. CRISPRi on the '
     + 'top unlabelled predictions, misses published alongside hits, and confirmed calls fed back into the label set. '
     + 'That loop is what turns a model into knowledge.',
    tags: ['CRISPRi', 'Negative results published', 'Label feedback']
  }
];

$('#tl').innerHTML = PHASES.map(ph => `
  <div class="tl-row${ph.live ? ' live' : ''}">
    <div class="when">${ph.when}<span class="st">${ph.st}</span></div>
    <h3>${ph.h}</h3>
    <p>${ph.b}</p>
    <div class="tags">${ph.tags.map(t => `<span class="pill${ph.live ? ' sol' : ''}">${t}</span>`).join('')}</div>
    <div class="tl-prog"><i data-w="${ph.p}"></i></div>
  </div>`).join('');

/* ============================================================
   IMPACT GRID — WHO Global Tuberculosis Report 2026 (data year 2025)
   ============================================================ */
$('#impactGrid').innerHTML = [
  ['10.6M', 'Fell ill with TB in 2025', 'Including 1.2 million children and young adolescents.'],
  ['1.13M', 'Died of TB in 2025', 'Of which 137,000 among people living with HIV.'],
  ['370K', 'Developed rifampicin-resistant TB', 'The resistant fraction is where new targets are needed most.'],
  ['70%', 'Treatment success, RR-TB', 'For people who started treatment in 2023.'],
  ['2.2M', 'Not diagnosed or not reported', 'Of the 10.6 million who fell ill in 2025.']
].map(([v, k, p]) => `<div><div class="v">${v}</div><div class="k">${k}</div><p>${p}</p></div>`).join('');

/* ============================================================
   SCALING CHART — previous model → StructTB-Ens
   ============================================================ */
(() => {
  const cv = $('#scaleCanvas'); if (!cv) return;
  const ctx = cv.getContext('2d');
  const rows = [
    ['Feature families', 2, 8],
    ['Features', 28, 727],
    ['Base learners', 3, 6],
    ['Organisms tested', 1, 2],
    ['Result tables', 0, 19]
  ];
  let W, H;
  const draw = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const padL = 112, padR = 54, bh = (H - 26) / rows.length;
    rows.forEach((r, i) => {
      const [name, a, b] = r, y = 13 + i * bh;
      ctx.font = '500 10px "JetBrains Mono",monospace'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#56565A'; ctx.fillText(name, padL - 12, y + bh / 2);
      const w = W - padL - padR;
      const la = Math.log10(a + 1) / Math.log10(728), lb = Math.log10(b + 1) / Math.log10(728);
      ctx.fillStyle = '#C9C9C3'; ctx.fillRect(padL, y + bh / 2 - 9, Math.max(2, w * la), 7);
      ctx.fillStyle = i === 1 ? '#D71921' : '#0D0D0D'; ctx.fillRect(padL, y + bh / 2 + 1, Math.max(2, w * lb), 7);
      ctx.textAlign = 'left'; ctx.fillStyle = '#0D0D0D';
      ctx.fillText(String(b), padL + Math.max(2, w * lb) + 7, y + bh / 2 + 5);
      ctx.fillStyle = '#95958F';
      ctx.fillText(a === 0 ? '—' : String(a), padL + Math.max(2, w * la) + 7, y + bh / 2 - 6);
    });
    ctx.font = '500 9px "JetBrains Mono",monospace'; ctx.textAlign = 'left'; ctx.fillStyle = '#95958F';
    ctx.fillText('LOG SCALE · GREY = PREVIOUS MODEL · DARK = StructTB-Ens', padL, H - 2);
  };
  new ResizeObserver(draw).observe(cv); draw();
})();

/* ============================================================
   CAPABILITY STACK — what this work stands on
   ============================================================ */
(() => {
  const cv = $('#stackCanvas'); if (!cv) return;
  const ctx = cv.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LAYERS = [
    { n: 'PREDICTED STRUCTURE', d: 'AlphaFold2 · 3,991 chains for one proteome', c: '#0D0D0D' },
    { n: 'LEARNED REPRESENTATION', d: 'ESM-2 · 640 → 128 dimensions · 35.8% SHAP mass', c: '#D71921' },
    { n: 'HAND-DESIGNED DESCRIPTORS', d: 'Composition, dipeptide, CTD, physicochemical, pockets', c: '#56565A' },
    { n: 'HOMOLOGY CONTROL', d: 'CD-HIT 40% · cluster-aware folds · cost 0.0034', c: '#0D0D0D' },
    { n: 'ENSEMBLE AND STATISTICS', d: 'Six learners · Holm correction · corrected resampled t', c: '#95958F' },
    { n: 'RANKED HYPOTHESES', d: '3,991 proteins · precision 0.80 at k = 50', c: '#0D0D0D' }
  ];
  let W, H, t0 = performance.now(), visible = true, raf = 0;
  const resize = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  new ResizeObserver(resize).observe(cv); resize();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) loop(performance.now()); },
    { threshold: 0 }).observe(cv);

  function loop(t) {
    raf = visible ? requestAnimationFrame(loop) : 0;
    const a = (t - t0) / 1000;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(149,149,143,.22)';
    for (let x = 14; x < W; x += 22) for (let y = 14; y < H; y += 22) ctx.fillRect(x, y, 1, 1);

    const padX = Math.min(70, W * .08), padY = 36;
    const bh = (H - padY * 2) / LAYERS.length;
    const skew = Math.min(46, W * .07);

    LAYERS.forEach((L, i) => {
      const pr = reduced ? 1 : Math.max(0, Math.min(1, a * 1.3 - i * 0.16));
      if (pr <= 0) return;
      const y = padY + (LAYERS.length - 1 - i) * bh;
      const inset = i * (skew / LAYERS.length);
      const x0 = padX + inset, x1 = W - padX - inset;
      const h = bh - 9;
      const e = pr < 1 ? 1 - Math.pow(1 - pr, 3) : 1;
      const yy = y + (1 - e) * 16;
      ctx.globalAlpha = e;
      // slab
      ctx.beginPath();
      ctx.moveTo(x0, yy + h); ctx.lineTo(x0 + skew * .34, yy); ctx.lineTo(x1, yy); ctx.lineTo(x1 - skew * .34, yy + h);
      ctx.closePath();
      ctx.fillStyle = L.c === '#D71921' ? 'rgba(215,25,33,.08)' : 'rgba(13,13,13,.035)';
      ctx.fill();
      ctx.strokeStyle = L.c; ctx.lineWidth = L.c === '#D71921' ? 1.5 : 1; ctx.stroke();
      // text
      ctx.font = '600 10px "JetBrains Mono",monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = L.c; ctx.fillText(L.n, x0 + skew * .34 + 14, yy + h / 2 - 7);
      ctx.font = '400 11px Inter,system-ui,sans-serif'; ctx.fillStyle = '#56565A';
      ctx.fillText(L.d, x0 + skew * .34 + 14, yy + h / 2 + 8);
      ctx.globalAlpha = 1;
    });

    ctx.font = '500 9px "JetBrains Mono",monospace'; ctx.textAlign = 'left'; ctx.fillStyle = '#95958F';
    ctx.fillText('THE STACK THIS WORK STANDS ON — READ FROM THE BOTTOM UP', padX, H - 14);
    ctx.textAlign = 'right';
    ctx.fillText('ONE CPU · NO GPU', W - padX, H - 14);
  }
  loop(performance.now());
})();
