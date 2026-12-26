/* ============================================================
   dock.js — binding-pocket simulation
   The rank, essentiality score, druggability and label are measured
   values from the thesis. The surface, cavity and ligand are a
   procedural illustration of what a druggability score describes.
   ============================================================ */
import * as THREE from 'three';
import { DATA } from './data.js';

const cv = document.getElementById('dockCanvas');
if (cv) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = DATA.pocketTargets;
  let cur = 1;                                   // start on rpoB

  /* ---------- panel ---------- */
  const el = id => document.getElementById(id);
  el('dkPick').innerHTML = T.map((t, i) => `
    <button class="dpk${i === cur ? ' on' : ''}" data-i="${i}" type="button">
      <span class="dg">${t.g}</span>
      <span class="dd">${t.drug}</span>
      <span class="dr">rank ${t.rank.toLocaleString()}</span>
    </button>`).join('');

  /* ---------- scene ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 500);
  cam.position.set(0, 4, 118);
  const root = new THREE.Group(); scene.add(root);

  scene.add(new THREE.AmbientLight(0xffffff, 1.45));
  const key = new THREE.DirectionalLight(0xffffff, 2.1); key.position.set(4, 7, 9); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, .8); rim.position.set(-6, -3, -5); scene.add(rim);

  /* ---------- the protein surface, as packed atoms ---------- */
  const R = 25;                                   // globule radius
  const POCKET_DIR = new THREE.Vector3(0.34, 0.26, 0.90).normalize();
  const N_ATOMS = 1700;
  const atomGeo = new THREE.SphereGeometry(1, 8, 6);
  const atomMat = new THREE.MeshStandardMaterial({ color: 0x1A1A1A, roughness: .95, metalness: 0 });
  const rimMat  = new THREE.MeshStandardMaterial({ color: 0xD71921, roughness: .7, metalness: 0 });
  const surface = new THREE.InstancedMesh(atomGeo, atomMat, N_ATOMS);
  const lining  = new THREE.InstancedMesh(atomGeo, rimMat, 420);
  root.add(surface, lining);

  // deterministic noise so the shape is stable
  const noise = (v) => Math.sin(v.x * .31) * Math.cos(v.y * .27) * Math.sin(v.z * .23) * 2.6
                     + Math.sin(v.x * .62 + 1.1) * Math.cos(v.z * .55) * 1.3;

  const base = [];
  for (let i = 0; i < N_ATOMS; i++) {
    const y = 1 - (i / (N_ATOMS - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const th = i * Math.PI * (3 - Math.sqrt(5));
    const d = new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r);
    const rad = R + noise(d.clone().multiplyScalar(10));
    base.push({ d, p: d.clone().multiplyScalar(rad) });
  }

  const dummy = new THREE.Object3D();
  let pocketCentre = new THREE.Vector3(), pocketR = 8, mouthPt = new THREE.Vector3();

  function buildPocket(drugg) {
    // a more druggable pocket is wider and deeper — illustrative scaling
    pocketR = 5.4 + drugg * 6.4;
    const depth = 4 + drugg * 9;
    pocketCentre = POCKET_DIR.clone().multiplyScalar(R - depth + 2);
    mouthPt = POCKET_DIR.clone().multiplyScalar(R + 2);

    const mouthR = pocketR * 0.82;
    let n = 0, m = 0;
    for (const a of base) {
      const dist = a.p.distanceTo(pocketCentre);
      if (dist < pocketR) continue;                       // carved away
      // open the mouth: drop atoms lying in the cone between cavity and surface
      const along = a.p.dot(POCKET_DIR);
      const lateral = a.p.clone().addScaledVector(POCKET_DIR, -along).length();
      if (along > pocketCentre.dot(POCKET_DIR) && lateral < mouthR) continue;
      const isLining = dist < pocketR + 2.3;
      dummy.position.copy(a.p);
      dummy.scale.setScalar(isLining ? 1.05 : 0.9);
      dummy.updateMatrix();
      if (isLining && m < lining.count) lining.setMatrixAt(m++, dummy.matrix);
      else if (n < surface.count) surface.setMatrixAt(n++, dummy.matrix);
    }
    for (let i = n; i < surface.count; i++) { dummy.scale.setScalar(0); dummy.updateMatrix(); surface.setMatrixAt(i, dummy.matrix); }
    for (let i = m; i < lining.count; i++) { dummy.scale.setScalar(0); dummy.updateMatrix(); lining.setMatrixAt(i, dummy.matrix); }
    surface.instanceMatrix.needsUpdate = true;
    lining.instanceMatrix.needsUpdate = true;
  }

  /* ---------- the ligand ---------- */
  const ligand = new THREE.Group(); root.add(ligand);
  (function buildLigand() {
    const C = new THREE.MeshStandardMaterial({ color: 0x2A2A28, roughness: .55, metalness: .05 });
    const A = new THREE.MeshStandardMaterial({ color: 0xD71921, roughness: .45, metalness: .05 });
    const B = new THREE.MeshStandardMaterial({ color: 0x8A8A84, roughness: .8 });
    const ring = [];
    for (let i = 0; i < 6; i++) {                      // an aromatic ring
      const a = (i / 6) * Math.PI * 2;
      ring.push(new THREE.Vector3(Math.cos(a) * 2.5, Math.sin(a) * 2.5, 0));
    }
    const extra = [
      new THREE.Vector3(4.6, 2.6, .7), new THREE.Vector3(6.4, 0.6, -.5),
      new THREE.Vector3(-4.4, -2.3, .9), new THREE.Vector3(-6.0, -4.4, -.6),
      new THREE.Vector3(0.4, 5.1, -1.2)
    ];
    const pts = [...ring, ...extra];
    pts.forEach((p, i) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(i >= 6 ? 1.0 : 1.25, 14, 11),
        i === 7 || i === 10 ? A : i >= 6 ? B : C);
      s.position.copy(p); ligand.add(s);
    });
    const bonds = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[1,6],[6,7],[4,8],[8,9],[0,10]];
    bonds.forEach(([a, b]) => {
      const p1 = pts[a], p2 = pts[b], mid = p1.clone().add(p2).multiplyScalar(.5);
      const len = p1.distanceTo(p2);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, len, 7), B);
      cyl.position.copy(mid);
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
      ligand.add(cyl);
    });
  })();

  /* ---------- state ---------- */
  let phase = 'approach', clock = 0, occ = 0, spin = 0, drag = false, lastX = 0, tiltY = 0;

  function setTarget(i) {
    cur = i;
    const t = T[i];
    [...el('dkPick').children].forEach((b, k) => b.classList.toggle('on', k === i));
    el('dkGene').textContent = t.g;
    el('dkRv').innerHTML = `${t.rv} &middot; ${t.drug.toLowerCase()}`;
    el('dkRank').textContent = t.rank.toLocaleString();
    el('dkScore').textContent = t.score.toFixed(4);
    el('dkDrug').textContent = t.pocket.toFixed(3);
    el('dkDrugBar').style.width = `${(t.pocket * 100).toFixed(1)}%`;
    el('dkLabel').textContent = t.label;
    buildPocket(t.pocket);
    phase = 'approach'; clock = 0; occ = 0;
  }
  [...el('dkPick').children].forEach(b => b.addEventListener('click', () => setTarget(+b.dataset.i)));

  /* ---------- interaction ---------- */
  cv.addEventListener('pointerdown', e => { drag = true; lastX = e.clientX; });
  addEventListener('pointerup', () => { drag = false; });
  cv.addEventListener('pointermove', e => { if (drag) { spin += (e.clientX - lastX) * .007; lastX = e.clientX; } });

  const resize = () => {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    // pull back on narrow or short viewports so the globule and the ligand both fit
    cam.position.z = 118 * Math.max(1, Math.min(1.5, 1.35 / Math.min(1, w / 560)) ) / (w / h < 1 ? 0.88 : 1);
    cam.position.z = Math.min(210, Math.max(112, cam.position.z));
    cam.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(cv.parentElement); resize();

  let visible = true, raf = 0, last = performance.now();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) loop(performance.now()); },
    { threshold: 0 }).observe(cv);

  const start = new THREE.Vector3(42, 24, 44);
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

  function loop(t) {
    raf = visible ? requestAnimationFrame(loop) : 0;
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    clock += dt;

    const tg = T[cur];
    // a less druggable pocket cannot seat the ligand as deeply — illustrative
    const seat = 0.38 + tg.pocket * 0.62;

    let p, target, label;
    if (phase === 'approach') {
      p = Math.min(1, clock / 2.6);
      target = start.clone().lerp(mouthPt.clone().multiplyScalar(1.5), ease(p));
      label = 'Approach';
      if (p >= 1) { phase = 'orient'; clock = 0; }
    } else if (phase === 'orient') {
      p = Math.min(1, clock / 1.3);
      target = mouthPt.clone().multiplyScalar(1.5).lerp(mouthPt.clone().multiplyScalar(1.12), ease(p));
      label = 'Orienting in the mouth';
      if (p >= 1) { phase = 'bind'; clock = 0; }
    } else if (phase === 'bind') {
      p = Math.min(1, clock / 1.8);
      const deep = mouthPt.clone().lerp(pocketCentre, seat);
      target = mouthPt.clone().multiplyScalar(1.12).lerp(deep, ease(p));
      occ = ease(p) * seat * 100;
      label = 'Entering the cavity';
      if (p >= 1) { phase = 'bound'; clock = 0; }
    } else if (phase === 'bound') {
      target = mouthPt.clone().lerp(pocketCentre, seat);
      occ = seat * 100;
      label = tg.pocket > .8 ? 'Seated — deep cavity' : tg.pocket > .45 ? 'Seated — shallow cavity' : 'Barely seated';
      if (clock > 3.6) { phase = 'release'; clock = 0; }
    } else {
      p = Math.min(1, clock / 1.9);
      const deep = mouthPt.clone().lerp(pocketCentre, seat);
      target = deep.clone().lerp(start, ease(p));
      occ = (1 - ease(p)) * seat * 100;
      label = 'Release';
      if (p >= 1) { phase = 'approach'; clock = 0; }
    }

    ligand.position.lerp(target, reduced ? 1 : 0.16);
    if (!reduced) { ligand.rotation.y += dt * (phase === 'bound' ? 0.25 : 1.1); ligand.rotation.x += dt * 0.35; }

    if (!reduced && !drag) spin += dt * 0.16;
    root.rotation.y = spin;
    tiltY += ((phase === 'bound' ? 0.12 : 0) - tiltY) * 0.04;
    root.rotation.x = tiltY;

    el('dkPhase').textContent = label;
    el('dkOcc').textContent = `${occ.toFixed(0)}%`;

    renderer.render(scene, cam);
  }

  setTarget(cur);
  loop(performance.now());
}
