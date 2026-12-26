/* ============================================================
   boot.js — mounts the structure views and lazily pulls in the
   heavy ranking scene only when it is scrolled to.
   ============================================================ */
import { mountDisplay, mountExplorer } from './viewer.js';

/* hero: a real structure, small enough to load fast */
mountDisplay(document.getElementById('heroStruct'), 'dprE1', { kind: 'cartoon', mode: 'confidence' });
mountDisplay(document.getElementById('teaseStruct'), 'inhA', { kind: 'trace', mode: 'mono' });

/* the explorer builds itself when it comes into view */
mountExplorer(document.getElementById('sv'));

/* 3,991-point ranking landscape — three.js is only fetched here */
const rc = document.getElementById('rankCanvas');
if (rc) {
  new IntersectionObserver((es, o) => {
    if (!es[0].isIntersecting) return;
    o.disconnect();
    import('./rank.js').then(m => m.initRank()).catch(e => console.warn('ranking:', e.message));
  }, { rootMargin: '400px' }).observe(rc);
}
