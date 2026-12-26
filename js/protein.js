/* ============================================================
   protein.js — hero: procedural AlphaFold-style backbone in 3D
   Monochrome by predicted-confidence, one red accent for pockets.
   ============================================================ */
import * as THREE from 'three';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* deterministic pseudo-random so the shape is the same every load */
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

/* Build a backbone: alternating helices, sheets and loops. */
function backbone(seed, nRes) {
  const r = rng(seed), pts = [], conf = [];
  let p = new THREE.Vector3(0, 0, 0);
  let dir = new THREE.Vector3(1, .18, .1).normalize();
  let i = 0;
  while (i < nRes) {
    const kind = r();
    if (kind < 0.48) {                               // alpha helix
      const len = 8 + Math.floor(r() * 12), rad = 2.1, rise = 1.42, turn = 1.75;
      const axis = dir.clone();
      const u = new THREE.Vector3(0, 1, 0).cross(axis).normalize();
      if (!isFinite(u.x) || u.length() < .1) u.set(1, 0, 0);
      const v = axis.clone().cross(u).normalize();
      const start = p.clone();
      for (let k = 0; k < len && i < nRes; k++, i++) {
        const a = k * turn;
        pts.push(start.clone()
          .addScaledVector(axis, k * rise)
          .addScaledVector(u, Math.cos(a) * rad)
          .addScaledVector(v, Math.sin(a) * rad));
        conf.push(0.88 + r() * 0.12);                // helices are confidently predicted
      }
      p = start.clone().addScaledVector(axis, len * rise);
    } else if (kind < 0.80) {                        // beta strand
      const len = 5 + Math.floor(r() * 7), step = 2.6;
      const perp = new THREE.Vector3(r() - .5, r() - .5, r() - .5).normalize();
      for (let k = 0; k < len && i < nRes; k++, i++) {
        p.addScaledVector(dir, step).addScaledVector(perp, (k % 2 ? .75 : -.75));
        pts.push(p.clone());
        conf.push(0.80 + r() * 0.16);
      }
    } else {                                          // loop — the low-confidence regions
      const len = 4 + Math.floor(r() * 7);
      for (let k = 0; k < len && i < nRes; k++, i++) {
        dir.add(new THREE.Vector3(r() - .5, r() - .5, r() - .5).multiplyScalar(.55)).normalize();
        p.addScaledVector(dir, 2.5);
        pts.push(p.clone());
        conf.push(0.32 + r() * 0.34);
      }
    }
    // steer back toward the origin so the chain stays globular
    const pull = Math.min(0.85, 0.34 + (p.length() / 46) * 0.6);
    dir.lerp(p.clone().negate().normalize(), pull).normalize();
  }
  // centre
  const box = new THREE.Box3().setFromPoints(pts), ctr = box.getCenter(new THREE.Vector3());
  pts.forEach(q => q.sub(ctr));
  // two smoothing passes so the backbone reads as a chain, not a zigzag
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 1; i < pts.length - 1; i++) {
      pts[i].lerp(pts[i - 1].clone().add(pts[i + 1]).multiplyScalar(0.5), 0.3);
    }
  }
  // make it globular: pull any residue beyond the shell back in
  const rg0 = Math.sqrt(pts.reduce((s, q) => s + q.lengthSq(), 0) / pts.length);
  const shell = rg0 * 1.22;
  pts.forEach(q => { const d = q.length(); if (d > shell) q.multiplyScalar(shell / d * (0.9 + 0.1 * shell / d)); });
  const rg = Math.sqrt(pts.reduce((s, q) => s + q.lengthSq(), 0) / pts.length);
  const k = 15 / rg; pts.forEach(q => q.multiplyScalar(k));
  return { pts, conf };
}

/* grey ramp: confident = near-black, uncertain = pale */
const CONF = [new THREE.Color('#C9C9C3'), new THREE.Color('#8A8A84'), new THREE.Color('#3A3A38'), new THREE.Color('#121212')];
function confColor(t) {
  const x = Math.max(0, Math.min(1, (t - 0.3) / 0.68)) * 3;
  const i = Math.min(2, Math.floor(x));
  return CONF[i].clone().lerp(CONF[i + 1], x - i);
}

function mount(canvas, opts = {}) {
  if (!canvas) return null;
  const { seed = 20261022, nRes = 340, spin = 0.055, pockets = 4, dots = true, tube = 0.6, zoom = 78 } = opts;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.85));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
  cam.position.set(0, 0, zoom);

  const root = new THREE.Group(); scene.add(root);

  const { pts, conf } = backbone(seed, nRes);
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);

  /* --- the chain, as short tube segments coloured by confidence --- */
  const SEG = Math.min(1000, pts.length * 2);
  const RAD = 8;
  const geo = new THREE.TubeGeometry(curve, SEG, tube, RAD, false);
  const col = new Float32Array(geo.attributes.position.count * 3);
  const rings = RAD + 1;
  for (let i = 0; i < geo.attributes.position.count; i++) {
    const t = Math.floor(i / rings) / SEG;
    const cc = confColor(conf[Math.min(conf.length - 1, Math.round(t * (conf.length - 1)))]);
    col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const chain = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: .92, metalness: 0, flatShading: false
  }));
  root.add(chain);

  /* --- pocket markers: the fpocket idea, as red rings --- */
  const pocketGroup = new THREE.Group(); root.add(pocketGroup);
  const r2 = rng(seed + 7);
  for (let i = 0; i < pockets; i++) {
    const t = 0.12 + r2() * 0.76;
    const at = curve.getPointAt(t);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.0 + r2() * 1.2, 0.15, 8, 40),
      new THREE.MeshBasicMaterial({ color: 0xD71921, transparent: true, opacity: .82 })
    );
    ring.position.copy(at);
    ring.rotation.set(r2() * 6.28, r2() * 6.28, r2() * 6.28);
    ring.userData.sp = 0.5 + r2();
    pocketGroup.add(ring);
  }

  /* --- surrounding dot field: the solvent-accessible shell --- */
  if (dots) {
    const N = 460, pos = new Float32Array(N * 3), r3 = rng(seed + 31);
    for (let i = 0; i < N; i++) {
      const u = r3() * 2 - 1, th = r3() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      const rad = 20 + r3() * 11;
      pos[i * 3] = Math.cos(th) * s * rad; pos[i * 3 + 1] = Math.sin(th) * s * rad; pos[i * 3 + 2] = u * rad;
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    root.add(new THREE.Points(pg, new THREE.PointsMaterial({
      size: .42, color: 0x95958F, transparent: true, opacity: .5, sizeAttenuation: true
    })));
  }

  /* --- matte studio light --- */
  scene.add(new THREE.AmbientLight(0xffffff, 1.5));
  const key = new THREE.DirectionalLight(0xffffff, 2.0); key.position.set(3, 5, 6); scene.add(key);
  const fill = new THREE.DirectionalLight(0xffffff, .9); fill.position.set(-5, -2, -4); scene.add(fill);

  /* --- interaction --- */
  const tgt = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  const host = canvas.parentElement;
  host.addEventListener('pointermove', e => {
    const b = host.getBoundingClientRect();
    tgt.x = ((e.clientX - b.left) / b.width - .5) * 0.7;
    tgt.y = ((e.clientY - b.top) / b.height - .5) * 0.45;
  });
  host.addEventListener('pointerleave', () => { tgt.x = tgt.y = 0; });

  const resize = () => {
    const w = canvas.clientWidth || host.clientWidth, h = canvas.clientHeight || host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(host); resize();

  let visible = true, raf = 0;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) loop(performance.now());
  }, { threshold: 0 }).observe(canvas);

  let last = performance.now();
  function loop(t) {
    raf = visible ? requestAnimationFrame(loop) : 0;
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (!reduced) {
      root.rotation.y += spin * dt * 6;
      cur.x += (tgt.x - cur.x) * 0.055; cur.y += (tgt.y - cur.y) * 0.055;
      root.rotation.x = cur.y; root.position.x = cur.x * 5;
      pocketGroup.children.forEach(r => { r.rotation.z += dt * r.userData.sp; });
    }
    renderer.render(scene, cam);
  }
  loop(performance.now());
  return { root, chain, renderer };
}

mount(document.getElementById('heroCanvas'), { seed: 20261022, nRes: 460, pockets: 5, zoom: 58, tube: 0.72 });
mount(document.getElementById('teaseCanvas'), { seed: 778811, nRes: 260, spin: 0.03, pockets: 3, dots: false, tube: 0.6, zoom: 72 });
mount(document.getElementById('futureCanvas'), { seed: 31415926, nRes: 420, spin: 0.042, pockets: 6, tube: 0.66, zoom: 60 });

export { mount, backbone, confColor };
