/* ============================================================
   viewer.js — real structures, rendered with 3Dmol.js
   Coordinates: AlphaFold DB v6, proteome UP000001584 (M. tuberculosis
   H37Rv) — the same release the framework consumed.
   Library: 3Dmol.js (Rego & Koes, Bioinformatics 2015), BSD-3, vendored.
   ============================================================ */
import { DATA } from './data.js';

let lib = null, libP = null;
const load3Dmol = () => (libP ||= import('./vendor/3Dmol.es6-min.js').then(m => (lib = m)));

const cache = new Map();
async function pdb(gene) {
  if (!cache.has(gene)) {
    cache.set(gene, fetch(`data/structures/${gene}.pdb`).then(r => {
      if (!r.ok) throw new Error(`${gene}: ${r.status}`);
      return r.text();
    }));
  }
  return cache.get(gene);
}

/* AlphaFold's own confidence bands, so the colours mean what they mean
   everywhere else: very high, confident, low, very low. */
const AF = b => (b > 90 ? 0x0053d6 : b > 70 ? 0x65cbf3 : b > 50 ? 0xffdb13 : 0xff7d45);
const MONO = b => (b > 90 ? 0x0d0d0d : b > 70 ? 0x56565a : b > 50 ? 0xb9b9b3 : 0xd71921);

const COLOR = {
  confidence: { label: 'Confidence', fn: a => AF(a.b) },
  mono:       { label: 'Mono',       fn: a => MONO(a.b) },
  chainbow:   { label: 'N → C',      spectrum: true },
  ss:         { label: 'Structure',  scheme: 'ssJmol' }
};

function styleFor(mode, kind) {
  const c = COLOR[mode] || COLOR.confidence;
  const paint = c.spectrum ? { color: 'spectrum' } : c.scheme ? { colorscheme: c.scheme } : { colorfunc: c.fn };
  if (kind === 'trace')  return { cartoon: { style: 'trace', thickness: 0.5, ...paint } };
  if (kind === 'line')   return { line: { linewidth: 1.5, ...paint } };
  return { cartoon: { ...paint, arrows: true } };
}

/* ---------- a plain spinning display (hero panels) ---------- */
export async function mountDisplay(el, gene, { spin = true, kind = 'cartoon', mode = 'confidence' } = {}) {
  if (!el) return;
  try {
    const [$3, text] = await Promise.all([load3Dmol(), pdb(gene)]);
    const v = $3.createViewer(el, { backgroundAlpha: 0, antialias: true });
    v.addModel(text, 'pdb');
    v.setStyle({}, styleFor(mode, kind));
    v.zoomTo(); v.zoom(1.15); v.render();
    if (spin && !matchMedia('(prefers-reduced-motion: reduce)').matches) v.spin('y', 0.4);
    new ResizeObserver(() => { v.resize(); }).observe(el);
    el.classList.add('ready');
    return v;
  } catch (e) {
    el.classList.add('failed');
    console.warn('structure display:', e.message);
  }
}

/* ---------- the interactive explorer ---------- */
export function mountExplorer(root) {
  if (!root) return;
  const S = DATA.structures;
  const $ = s => root.querySelector(s);
  let i = 2, kind = 'cartoon', mode = 'confidence', view = 'model',
      spinning = true, surf = null, viewer = null, token = 0;

  $('#svTabs').innerHTML = S.map((s, k) =>
    `<button class="svt${k === i ? ' on' : ''}" data-i="${k}" type="button">
       <i>${s.g}</i><em>rank ${s.rank.toLocaleString()}</em></button>`).join('');

  const set = (sel, v2) => { const e = $(sel); if (e) e.textContent = v2; };
  const cur = () => S[i];

  /* which file a view needs */
  const fileFor = () => (view === 'model' || !cur().cx ? cur().g : `${cur().g}.cx`);

  function paint() {
    if (!viewer) return;
    if (surf) { viewer.removeSurface(surf); surf = null; }
    const c = COLOR[mode];
    const paintSpec = c.spectrum ? { color: 'spectrum' }
      : c.scheme ? { colorscheme: c.scheme } : { colorfunc: c.fn };
    const cx = cur().cx;

    if (view === 'pocket' && cx) {
      /* the drug, and every residue with an atom within 5 Å of it */
      viewer.setStyle({}, { cartoon: { color: '#D2D2CE', opacity: 0.45 } });
      viewer.setStyle({ within: { distance: 5, sel: { resn: cx.lig } } },
        { stick: { radius: 0.14, colorscheme: 'whiteCarbon' } });
      viewer.setStyle({ resn: cx.lig },
        { stick: { radius: 0.26, colorscheme: 'redCarbon' }, sphere: { scale: 0.22, colorscheme: 'redCarbon' } });
      viewer.zoomTo({ resn: cx.lig }); viewer.zoom(0.55);
      /* count the lining residues from the real coordinates, here in the browser */
      const near = viewer.selectedAtoms({ within: { distance: 5, sel: { resn: cx.lig } } });
      const nres = new Set(near.map(a => a.chain + ':' + a.resi)).size;
      const nlig = viewer.selectedAtoms({ resn: cx.lig }).length;
      const el = root.querySelector('#svNote');
      if (el) el.innerHTML = `<strong>${nres}</strong> residues line this pocket, within 5&nbsp;Å of the
        ${nlig}-atom ${cx.ligName}. Counted from PDB ${cx.pdb} in your browser. ${cx.note}`;
    } else if (view === 'complex' && cx) {
      viewer.setStyle({}, styleFor(mode, kind === 'surface' ? 'cartoon' : kind));
      viewer.setStyle({ resn: cx.lig },
        { stick: { radius: 0.28, colorscheme: 'redCarbon' }, sphere: { scale: 0.26, colorscheme: 'redCarbon' } });
      if (kind === 'surface') {
        surf = viewer.addSurface(lib.SurfaceType.VDW, { opacity: 0.8, color: '#9A9A94' }, { resn: cx.lig, invert: 1 });
      }
      viewer.zoomTo(); viewer.zoom(1.05);
    } else {
      viewer.setStyle({}, styleFor(mode, kind === 'surface' ? 'cartoon' : kind));
      if (kind === 'surface') {
        surf = viewer.addSurface(lib.SurfaceType.VDW, {
          opacity: 0.88,
          ...(c.spectrum ? { color: '#8A8A84' } : c.scheme ? { colorscheme: c.scheme } : { colorfunc: c.fn })
        });
      }
      viewer.zoomTo(); viewer.zoom(1.1);
    }
    viewer.render();
  }

  /* views that need an experimental complex are disabled without one */
  function syncButtons() {
    const has = !!cur().cx;
    root.querySelectorAll('[data-view]').forEach(b => {
      const needsCx = b.dataset.view !== 'model';
      b.disabled = needsCx && !has;
      b.classList.toggle('off', needsCx && !has);
      b.classList.toggle('on', b.dataset.view === view);
    });
    root.querySelectorAll('[data-mode],[data-kind]').forEach(b => {
      const dim = view === 'pocket';
      b.disabled = dim; b.classList.toggle('off', dim);
    });
    const cx = cur().cx;
    $('#svCx').innerHTML = cx
      ? `Experimental complex &middot; PDB <strong>${cx.pdb}</strong> &middot; ${cx.ligName}`
      : 'No experimental drug complex vendored for this protein';
    $('#svCx').classList.toggle('muted', !cx);
  }

  async function render(k = i) {
    const my = ++token;
    i = k;
    const s = cur();
    [...$('#svTabs').children].forEach((b, n) => b.classList.toggle('on', n === i));
    set('#svGene', s.g); set('#svRv', `${s.rv} · ${s.acc}`);
    set('#svRank', s.rank.toLocaleString()); set('#svScore', s.score.toFixed(4));
    set('#svPocket', s.pocket.toFixed(3)); set('#svLabel', s.label);
    set('#svRes', s.res.toLocaleString()); set('#svPlddt', s.plddt.toFixed(1));
    set('#svDrug', s.drug);
    $('#svPocketBar').style.width = `${(s.pocket * 100).toFixed(1)}%`;
    if (!s.cx && view !== 'model') view = 'model';
    syncButtons();
    set('#svNote', view === 'model' ? s.note : (s.cx ? s.cx.note : s.note));
    root.classList.toggle('legend-on', view === 'model' && (mode === 'confidence' || mode === 'mono'));

    root.classList.add('loading'); root.classList.remove('failed');
    try {
      const [$3, text] = await Promise.all([load3Dmol(), pdb(fileFor())]);
      if (my !== token) return;
      const host = $('#svStage');
      if (!viewer) {
        viewer = $3.createViewer(host, { backgroundAlpha: 0, antialias: true });
        new ResizeObserver(() => viewer.resize()).observe(host);
      }
      viewer.removeAllModels(); viewer.removeAllSurfaces(); surf = null;
      viewer.addModel(text, 'pdb');
      paint();
      viewer.spin(spinning ? 'y' : false, 0.4);
      root.classList.remove('loading');
    } catch (e) {
      if (my !== token) return;
      root.classList.remove('loading'); root.classList.add('failed');
      console.warn('explorer:', e.message);
    }
  }

  root.addEventListener('click', e => {
    const t = e.target.closest('[data-i],[data-kind],[data-mode],[data-view],[data-act]');
    if (!t || t.disabled) return;
    if (t.dataset.i !== undefined) return render(+t.dataset.i);
    if (t.dataset.view) { view = t.dataset.view; return render(); }
    if (t.dataset.kind) {
      kind = t.dataset.kind;
      root.querySelectorAll('[data-kind]').forEach(b => b.classList.toggle('on', b === t));
      return paint();
    }
    if (t.dataset.mode) {
      mode = t.dataset.mode;
      root.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b === t));
      root.classList.toggle('legend-on', view === 'model' && (mode === 'confidence' || mode === 'mono'));
      return paint();
    }
    if (t.dataset.act === 'spin') {
      spinning = !spinning;
      t.classList.toggle('on', spinning);
      t.textContent = spinning ? 'Spinning' : 'Spin';
      viewer?.spin(spinning ? 'y' : false, 0.4);
    }
    if (t.dataset.act === 'reset') paint();
  });

  new IntersectionObserver((es, o) => {
    if (es[0].isIntersecting) { o.disconnect(); render(i); }
  }, { rootMargin: '300px' }).observe(root);
}
