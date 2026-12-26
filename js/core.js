/* ============================================================
   core.js — data binding, tables, reveal, feature simulator
   ============================================================ */
import { DATA } from './data.js';

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const n  = (v, d = 4) => Number(v).toFixed(d);
const fmt = v => Number(v).toLocaleString('en-US');
const sign = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(4);

/* ---------- nav shadow ---------- */
const nav = $('#nav');
const onScroll = () => nav.classList.toggle('on', window.scrollY > 12);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ---------- reveal ---------- */
const io = new IntersectionObserver(es => {
  es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('.bb i', e.target).forEach(b => { b.style.transform = `scaleX(${b.dataset.w})`; });
    $$('.tl-prog i', e.target).forEach(b => { b.style.transform = `scaleX(${b.dataset.w})`; });
    io.unobserve(e.target);
  });
}, { threshold: .12, rootMargin: '0px 0px -8% 0px' });
const watch = () => $$('.rv:not(.in)').forEach(el => io.observe(el));

/* ---------- small builders ---------- */
const table = (el, head, rows) => {
  if (!el) return;
  el.innerHTML =
    '<thead><tr>' + head.map(h => `<th>${h}</th>`).join('') + '</tr></thead>' +
    '<tbody>' + rows.join('') + '</tbody>';
};
const bar = (v, max, acc = false) =>
  `<td class="bar-cell${acc ? ' acc' : ''}"><div class="bb"><i data-w="${(v / max).toFixed(3)}"></i></div></td>`;
/* ranged bar: stretches a narrow band so near-identical values stay comparable */
const rbar = (v, lo, hi) =>
  `<td class="bar-cell"><div class="bb"><i data-w="${Math.max(.04, Math.min(1, (v - lo) / (hi - lo))).toFixed(3)}"></i></div></td>`;

/* ===================== HERO + COHORT ===================== */
const c = DATA.cohort;
$('#heroStats').innerHTML = [
  ['0.7802', 'ROC-AUC · stacking'],
  ['727', 'Features · 8 families'],
  ['3,991', 'Proteins ranked'],
  ['0.80', 'Precision at 50']
].map(([v, k]) => `<div><div class="v">${v}</div><div class="k">${k}</div></div>`).join('');

$('#cohortStats').innerHTML = [
  [fmt(c.labelled), 'Labelled cohort', `${fmt(c.essential)} essential · prevalence ${c.prevalence}`],
  [fmt(c.unlabelled), 'Prediction set', 'Scored but excluded from training and evaluation'],
  [fmt(c.clusters40), 'CD-HIT clusters', 'At 40 per cent sequence identity — the fold unit'],
  [c.folds, 'Cross-validation', 'StratifiedGroupKFold, five repeats of five folds']
].map(([v, k, d]) => `<div class="stat"><div class="v">${v}</div><div class="k">${k}</div><div class="d">${d}</div></div>`).join('');

/* ===================== HOMOLOGY ===================== */
table($('#homologyTbl'),
  ['Model', 'Random', 'Cluster-aware', 'Cost'],
  DATA.homology.rows.map(r =>
    `<tr><td>${r.n}</td><td class="n">${n(r.r)}</td><td class="n">${n(r.c)}</td><td class="n">+${n(r.d)}</td></tr>`
  ).concat([
    `<tr class="hl"><td><strong>Mean across models</strong></td><td class="n">${n(DATA.homology.mean.random)}</td><td class="n">${n(DATA.homology.mean.cluster)}</td><td class="n">+${n(DATA.homology.mean.cost)}</td></tr>`
  ])
);

/* ===================== ENVIRONMENT ===================== */
/* two columns, so it stays readable at any width */
table($('#envTbl'), ['Component', 'Specification'],
  DATA.env.map(([k, v]) => `<tr><td>${k}</td><td class="n">${v}</td></tr>`)
);

/* ===================== MODELS ===================== */
const rocs = DATA.models.map(m => m.roc);
const rLo = Math.min(...rocs) - 0.004, rHi = Math.max(...rocs) + 0.0012;
table($('#modelTbl'),
  ['Model', 'ROC-AUC', 'Range 0.766 – 0.780', 'PR-AUC', 'Accuracy', 'Sensitivity', 'Specificity', 'F1', 'MCC'],
  DATA.models.map(m =>
    `<tr${m.head ? ' class="hl"' : ''}><td>${m.head ? '<strong>' + m.n + '</strong>' : m.n}</td>` +
    `<td class="n">${n(m.roc)}</td>${rbar(m.roc, rLo, rHi)}` +
    `<td class="n">${n(m.pr)}</td><td class="n">${n(m.acc)}</td><td class="n">${n(m.sens)}</td>` +
    `<td class="n">${n(m.spec)}</td><td class="n">${n(m.f1)}</td><td class="n">${n(m.mcc)}</td></tr>`
  )
);

/* ===================== FEATURE FAMILIES ===================== */
table($('#famTbl'),
  ['Family', 'Source', 'Features', 'Alone', 'When removed', 'Change when removed', 'SHAP mass'],
  DATA.families.slice().sort((a, b) => b.delta - a.delta).map(f =>
    `<tr><td><span class="g">${f.id}</span> ${f.name}</td><td><span class="pill">${f.src}</span></td>` +
    `<td class="n">${f.dim}</td><td class="n">${n(f.alone)}</td><td class="n">${n(f.removed)}</td>` +
    `<td class="n" style="color:${f.delta < 0 ? 'var(--accent)' : 'var(--ink)'}">${sign(f.delta)}</td>` +
    `<td class="n">${f.shap.toFixed(1)}%</td></tr>`
  ).concat([
    `<tr class="hl"><td><strong>All families</strong></td><td>—</td><td class="n">727</td><td class="n">—</td><td class="n">${n(DATA.ablationBaseline)}</td><td class="n">0.0000</td><td class="n">100.0%</td></tr>`
  ])
);

/* ===================== CONTRASTS ===================== */
table($('#contrastTbl'),
  ['Contrast', 'Metric', 'Mean difference', '95% CI', 'Folds positive', 'Holm p (Wilcoxon)', 'Holm p (corrected t)', 'Verdict'],
  DATA.contrasts.map(k => {
    const pill = k.t === '–' ? '<span class="pill">Secondary metric</span>'
      : !k.sig ? '<span class="pill no">Not confirmed</span>'
      : k.d < 0 ? '<span class="pill nu">Confirmed · negative</span>'
      : '<span class="pill ok">Confirmed</span>';
    return `<tr${k.primary ? ' class="hl"' : ''}><td>${k.label ? '<strong>' + k.c + '</strong><br><span class="lab" style="letter-spacing:.08em">' + k.label + '</span>' : k.c}</td>` +
      `<td>${k.m}</td><td class="n" style="color:${k.d < 0 ? 'var(--accent)' : 'var(--ink)'}">${sign(k.d)}</td>` +
      `<td class="n">${k.ci}</td><td class="n">${k.folds}</td><td class="n">${k.wil}</td><td class="n">${k.t}</td><td>${pill}</td></tr>`;
  })
);

/* ===================== LABEL NOISE ===================== */
table($('#noiseTbl'),
  ['Reference dataset', 'Criterion', 'Flagged', 'Retained', 'Odds ratio', 'p'],
  DATA.labelNoise.tests.map(t =>
    `<tr><td>${t.ds}</td><td>${t.crit}</td><td class="n">${t.f}</td><td class="n">${t.r}</td>` +
    `<td class="n">${t.or.toFixed(2)}</td><td class="n">${t.p} <span class="pill no">n.s.</span></td></tr>`
  )
);
table($('#withheldTbl'),
  ['Setting', 'Proteins', 'ROC-AUC', 'PR-AUC'],
  DATA.labelNoise.withheld.map((w, i) =>
    `<tr${i ? ' class="hl"' : ''}><td>${w.s}</td><td class="n">${fmt(w.n)}</td><td class="n">${w.roc}</td><td class="n">${w.pr}</td></tr>`
  )
);

/* ===================== RANK TABLES ===================== */
table($('#topTbl'),
  ['Rank', 'Gene', 'Rv identifier', 'Score', 'Druggability'],
  DATA.topRanked.slice(0, 12).map(t =>
    `<tr><td class="n">${t.r}</td><td class="g">${t.g}</td><td class="n">${t.rv}</td>` +
    `<td class="n">${t.s.toFixed(4)}</td><td class="n">${t.d.toFixed(3)}</td></tr>`
  )
);
table($('#precTbl'),
  ['k', 'Over labelled cohort', '', 'Over full proteome'],
  DATA.precision.map(p =>
    `<tr${p.k === 50 ? ' class="hl"' : ''}><td class="n">${p.k}</td><td class="n">${p.lab.toFixed(2)}</td>` +
    bar(p.lab, 1, p.k === 50) + `<td class="n">${p.full.toFixed(2)}</td></tr>`
  )
);
table($('#drugTbl'),
  ['Gene', 'Drug', 'Rank of 3,991', 'Percentile', 'Label in training set', 'Mechanism'],
  DATA.drugTargets.map(d =>
    `<tr${d.rank <= 20 ? ' class="hl"' : ''}><td class="g">${d.g}</td><td>${d.d}</td>` +
    `<td class="n">${fmt(d.rank)}</td><td class="n">${d.pc}%</td>` +
    `<td><span class="pill ${d.lab === 'Essential' ? 'ok' : d.lab === 'Unlabelled' ? 'nu' : ''}">${d.lab}</span></td>` +
    `<td><span class="pill ${d.mech === 'prodrug' ? 'no' : ''}">${d.mech === 'prodrug' ? 'Prodrug activator' : 'Direct target'}</span></td></tr>`
  )
);

/* ===================== CROSS-SPECIES + BASELINE ===================== */
table($('#crossTbl'),
  ['Test', 'M. tuberculosis H37Rv', 'P. aeruginosa PA1'],
  DATA.crossSpecies.rows.map(r =>
    `<tr${/Holm/.test(r.k) ? ' class="hl"' : ''}><td>${r.k}</td><td class="n">${r.tb}</td><td class="n">${r.pa}</td></tr>`
  )
);
table($('#baseTbl'),
  ['Metric', 'Previous model (sequence only)', 'StructTB-Ens', 'Improvement'],
  DATA.baseline.map(b =>
    `<tr><td>${b.m}</td><td class="n">${b.prev}</td><td class="n"><strong>${b.now}</strong></td>` +
    `<td class="n" style="color:${b.imp.startsWith('+') ? 'var(--ok)' : 'var(--ink-3)'}">${b.imp}</td></tr>`
  )
);

/* ===================== CITATION ===================== */
const m = DATA.meta;
$('#citeBox').textContent =
  `${m.author}. (2026). ${m.title}: ${m.subtitle} [Bachelor's thesis]. ` +
  `${m.dept}, ${m.faculty}, ${m.university}. Supervised by ${m.supervisor}, ${m.supervisorRole}.`;

/* ============================================================
   FEATURE-SPACE SIMULATOR
   ============================================================ */
const fams = DATA.families;
const state = new Map(fams.map(f => [f.id, true]));

$('#famList').innerHTML = fams.map(f => `
  <div class="fam on" data-id="${f.id}" role="switch" aria-checked="true" tabindex="0" title="${f.desc}">
    <span class="sw" aria-hidden="true"></span>
    <span class="fam-id">${f.id}</span>
    <span class="fam-nm"><b>${f.name}</b><span>${f.src} · ${f.dimF} columns · ${f.shap.toFixed(1)}% SHAP</span></span>
    <span class="fam-d">${sign(f.delta)}</span>
  </div>`).join('');

const gVal = $('#gVal'), gBar = $('#gBar'), gCap = $('#gCap'),
      gDelta = $('#gDelta'), gFeat = $('#gFeat'), gShap = $('#gShap'), gBase = $('#gBase'), gRef = $('#gRef');
const LO = 0.50, HI = 0.80, BASE = DATA.ablationBaseline;
gBase.textContent = `${n(BASE)} — all families, ablation model`;
gRef.style.left = `${((BASE - LO) / (HI - LO)) * 100}%`;

function render() {
  const on = fams.filter(f => state.get(f.id));
  let est, cap;
  if (on.length === 0) { est = LO; cap = 'No families — random'; }
  else if (on.length === 1) { est = on[0].alone; cap = `${on[0].id} alone · ${on[0].dimF} columns`; }
  else if (on.length === fams.length) { est = BASE; cap = '8 families · 727 features'; }
  else {
    // additive combination of measured single-family removals
    est = BASE - fams.filter(f => !state.get(f.id)).reduce((s, f) => s + f.delta, 0);
    cap = `${on.length} families · estimated`;
  }
  est = Math.max(LO, Math.min(0.83, est));
  const feats = on.reduce((s, f) => s + f.dimF, 0);
  const shap  = on.reduce((s, f) => s + f.shap, 0);

  gVal.textContent = n(est);
  gVal.style.color = est >= BASE ? 'var(--ink)' : est < 0.65 ? 'var(--accent)' : 'var(--ink-2)';
  gCap.textContent = cap;
  gBar.style.width = `${Math.max(0, Math.min(100, ((est - LO) / (HI - LO)) * 100))}%`;
  gBar.style.background = est >= BASE ? 'var(--ink)' : 'var(--accent)';
  gDelta.textContent = sign(est - BASE);
  gDelta.style.color = est >= BASE ? 'var(--ok)' : 'var(--accent)';
  gFeat.textContent = fmt(feats);
  gShap.textContent = `${shap.toFixed(1)}%`;
  document.dispatchEvent(new CustomEvent('sim:change', { detail: { on: on.map(f => f.id), est } }));
}

const toggle = el => {
  const id = el.dataset.id, v = !state.get(id);
  state.set(id, v);
  el.classList.toggle('on', v); el.classList.toggle('off', !v);
  el.setAttribute('aria-checked', String(v));
  render();
};
$$('.fam').forEach(el => {
  el.addEventListener('click', () => toggle(el));
  el.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(el); } });
});

const PRESETS = {
  all:   () => fams.map(f => f.id),
  struct: () => fams.filter(f => f.src === 'Structure').map(f => f.id),
  seq:    () => fams.filter(f => f.src === 'Sequence').map(f => f.id),
  noesm:  () => fams.filter(f => f.id !== 'F8').map(f => f.id)
};
$$('[data-preset]').forEach(b => b.addEventListener('click', () => {
  $$('[data-preset]').forEach(x => x.classList.remove('p'));
  b.classList.add('p');
  const keep = new Set(PRESETS[b.dataset.preset]());
  $$('.fam').forEach(el => {
    const v = keep.has(el.dataset.id);
    state.set(el.dataset.id, v);
    el.classList.toggle('on', v); el.classList.toggle('off', !v);
    el.setAttribute('aria-checked', String(v));
  });
  render();
}));

/* mark the tables that actually overflow, so only those show a swipe hint */
function markOverflow() {
  $$('.scroll-x').forEach(el => el.classList.toggle('ovf', el.scrollWidth - el.clientWidth > 4));
}
addEventListener('resize', markOverflow, { passive: true });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(markOverflow);
requestAnimationFrame(() => requestAnimationFrame(markOverflow));
setTimeout(markOverflow, 400);

render();
markOverflow();
watch();
export { watch, $, $$, fmt, n };
