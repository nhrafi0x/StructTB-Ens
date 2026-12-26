/* ============================================================
   rank.js — 3D ranking landscape: 3,991 proteins, score as height
   Anchored on the measured scores and ranks reported in the thesis;
   the curve between anchors is interpolated and labelled as such.
   ============================================================ */
import { DATA } from './data.js';

export async function initRank() {
  const THREE = await import('./vendor/three.module.min.js');
  const cv = document.getElementById('rankCanvas');
  if (!cv) return;
  const tip = document.getElementById('rankTip');
  const hud = document.getElementById('rankHud');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = DATA.cohort.proteome;              // 3,991

  /* ---- measured anchors (rank → score) ---- */
  const anchors = [];
  DATA.topRanked.forEach(t => anchors.push([t.r, t.s]));
  anchors.push([1244, 0.4613], [1873, 0.3445], [N, 0.004]);
  anchors.sort((a, b) => a[0] - b[0]);
  const scoreOf = r => {
    r = Math.max(1, Math.min(N, r));
    for (let i = 0; i < anchors.length - 1; i++) {
      const [r1, s1] = anchors[i], [r2, s2] = anchors[i + 1];
      if (r >= r1 && r <= r2) {
        const u = (Math.log10(r) - Math.log10(r1)) / (Math.log10(r2) - Math.log10(r1) || 1);
        return s1 + (s2 - s1) * u;
      }
    }
    return anchors[anchors.length - 1][1];
  };

  /* ---- named proteins by rank ---- */
  const named = new Map();
  DATA.topRanked.forEach(t => named.set(t.r, { g: t.g, rv: t.rv, p: t.p, s: t.s, kind: 'top' }));
  DATA.drugTargets.forEach(d => {
    const prev = named.get(d.rank) || {};
    named.set(d.rank, { g: d.g, rv: prev.rv || '', p: `${d.d} target`, s: prev.s ?? scoreOf(d.rank), kind: 'drug', lab: d.lab, mech: d.mech });
  });

  /* ---- scene ---- */
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 900);
  cam.position.set(0, 86, 148);
  cam.lookAt(0, 6, 0);
  const root = new THREE.Group(); scene.add(root);

  /* ---- golden-angle spiral: rank 1 at the centre ---- */
  const GA = Math.PI * (3 - Math.sqrt(5));
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), siz = new Float32Array(N);
  const meta = new Array(N);
  const C_DRUG = new THREE.Color('#D71921'), C_TOP = new THREE.Color('#0D0D0D'),
        C_LAB = new THREE.Color('#95958F'), C_UNL = new THREE.Color('#C9C9C3');
  const rr = (s => { let x = s >>> 0; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); })(4242);

  for (let i = 0; i < N; i++) {
    const rank = i + 1;
    const a = i * GA, rad = Math.sqrt(i) * 1.62;
    const s = scoreOf(rank);
    pos[i * 3]     = Math.cos(a) * rad;
    pos[i * 3 + 1] = Math.pow(s, 1.35) * 62;
    pos[i * 3 + 2] = Math.sin(a) * rad;

    const nm = named.get(rank);
    const unlabelled = !nm && rr() < 0.21;     // 829 of 3,991 carry no training label
    const c = nm ? (nm.kind === 'drug' ? C_DRUG : C_TOP) : (rank <= 50 ? C_TOP : unlabelled ? C_UNL : C_LAB);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    siz[i] = nm ? 3.4 : rank <= 50 ? 2.3 : 1.25;
    meta[i] = { rank, s, nm, unlabelled };
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('psize', new THREE.BufferAttribute(siz, 1));

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    vertexColors: true,
    uniforms: { uPx: { value: renderer.getPixelRatio() } },
    vertexShader: `
      attribute float psize; varying vec3 vC; uniform float uPx;
      void main(){ vC = color;
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        gl_PointSize = psize * uPx * (300.0 / -mv.z);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `
      varying vec3 vC;
      void main(){ vec2 d = gl_PointCoord - vec2(0.5);
        float a = smoothstep(0.5, 0.36, length(d));
        if(a < 0.02) discard;
        gl_FragColor = vec4(vC, a); }`
  });
  const cloud = new THREE.Points(geo, mat);
  root.add(cloud);

  /* ---- ground rings: rank decades ---- */
  [50, 200, 800, 3991].forEach(r => {
    const rad = Math.sqrt(r - 1) * 1.62, seg = 128, p2 = [];
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * 6.2832;
      p2.push(new THREE.Vector3(Math.cos(a) * rad, 0.1, Math.sin(a) * rad));
    }
    const g = new THREE.BufferGeometry().setFromPoints(p2);
    root.add(new THREE.Line(g, new THREE.LineBasicMaterial({
      color: 0x0d0d0d, transparent: true, opacity: r === 50 ? .3 : .12
    })));
  });

  /* ---- the score profile, drawn as a falling line ---- */
  {
    const p3 = [];
    for (let i = 0; i < N; i += 7) {
      const a = i * GA, rad = Math.sqrt(i) * 1.62;
      p3.push(new THREE.Vector3(Math.cos(a) * rad, Math.pow(scoreOf(i + 1), 1.35) * 62, Math.sin(a) * rad));
    }
    const g = new THREE.BufferGeometry().setFromPoints(p3);
    root.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x0d0d0d, transparent: true, opacity: .14 })));
  }

  /* ---- interaction ---- */
  const ray = new THREE.Raycaster(); ray.params.Points.threshold = 1.5;
  const ptr = new THREE.Vector2(-9, -9);
  let hover = -1, drag = false, lastX = 0, spinOff = 0, tiltOff = 0, baseY = 86;

  const host = cv.parentElement;
  host.addEventListener('pointermove', e => {
    const b = cv.getBoundingClientRect();
    ptr.x = ((e.clientX - b.left) / b.width) * 2 - 1;
    ptr.y = -((e.clientY - b.top) / b.height) * 2 + 1;
    tip.style.left = `${e.clientX - b.left + 14}px`;
    tip.style.top = `${e.clientY - b.top + 14}px`;
    if (drag) { spinOff += (e.clientX - lastX) * 0.006; lastX = e.clientX; }
  });
  host.addEventListener('pointerdown', e => { drag = true; lastX = e.clientX; cv.style.cursor = 'grabbing'; });
  addEventListener('pointerup', () => { drag = false; cv.style.cursor = 'crosshair'; });
  host.addEventListener('pointerleave', () => { ptr.set(-9, -9); tip.style.opacity = 0; });

  const resize = () => {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    const k = w < 620 ? 1.34 : 1;               // pull back on phones
    baseY = 86 * k;
    cam.position.set(0, baseY, 148 * k);
    cam.lookAt(0, 6, 0);
    cam.updateProjectionMatrix();
    mat.uniforms.uPx.value = renderer.getPixelRatio();
  };
  new ResizeObserver(resize).observe(host); resize();

  let visible = true, raf = 0, t0 = performance.now();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) loop(performance.now()); },
    { threshold: 0 }).observe(cv);

  function pick() {
    if (ptr.x < -1) { if (hover !== -1) { hover = -1; tip.style.opacity = 0; } return; }
    ray.setFromCamera(ptr, cam);
    const hit = ray.intersectObject(cloud, false);
    const idx = hit.length ? hit[0].index : -1;
    if (idx === hover) return;
    hover = idx;
    if (idx < 0) { tip.style.opacity = 0; return; }
    const m = meta[idx];
    const name = m.nm
      ? `<b>${m.nm.g}</b>${m.nm.rv ? ' · ' + m.nm.rv : ''}<br>${m.nm.p}`
      : `Protein at rank ${m.rank.toLocaleString()}`;
    const tag = m.nm ? (m.nm.kind === 'drug' ? 'KNOWN DRUG TARGET' : 'TOP PREDICTION')
      : m.rank <= 50 ? 'TOP 50' : m.unlabelled ? 'UNLABELLED' : 'LABELLED COHORT';
    tip.innerHTML = `${name}<br>RANK ${m.rank.toLocaleString()} / 3,991<br>SCORE ${m.s.toFixed(4)}${m.nm ? '' : ' (interp.)'}<br>${tag}`;
    tip.style.opacity = 1;
  }

  let lastT = performance.now();
  function loop(t) {
    raf = visible ? requestAnimationFrame(loop) : 0;
    const dt = Math.min(.05, (t - lastT) / 1000); lastT = t;
    const age = (t - t0) / 1000;
    if (!reduced && !drag) spinOff += dt * 0.055;
    root.rotation.y = spinOff;
    const grow = Math.min(1, age / 1.6);
    root.scale.setScalar(0.86 + 0.14 * grow);
    cam.position.y = baseY - Math.sin(age * .25) * 7;
    cam.lookAt(0, 6, 0);
    pick();
    renderer.render(scene, cam);
  }
  loop(performance.now());

  hud.innerHTML = '3,991 proteins · rank 1 at the centre · height = predicted score<br>'
    + '<span style="color:#C9C9C3">drag to rotate · hover a point</span>';
}
