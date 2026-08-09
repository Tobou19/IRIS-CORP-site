// IRIS CORP — moteur de scènes WebGL 3D (réseau de particules + noyau/globe)
// Utilise Three.js vendorisé localement (assets/vendor/three.module.min.js) — pas de dépendance CDN.
import * as THREE from './vendor/three.module.min.js';

const COLOR_TEAL = 0x17beb0;
const COLOR_TEAL_BRIGHT = 0x3fe0d0;
const COLOR_VIOLET = 0x6c5ce7;

const activeScenes = [];

export function initHeroScene(canvasId, opts = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || !window.WebGLRenderingContext) return null;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const preset = opts.preset || 'core'; // 'core' | 'globe'

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    return null; // pas de WebGL disponible : le canvas reste transparent, le fond CSS prend le relais
  }

  const parent = canvas.parentElement;
  const isMobile = window.innerWidth < 760;
  const lowPower = (navigator.hardwareConcurrency || 4) < 4;
  const density = (isMobile || lowPower) ? 0.42 : 1;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 0, preset === 'globe' ? 9 : 7);

  function resize() {
    const w = parent.offsetWidth || window.innerWidth;
    const h = parent.offsetHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  // ---- Champ de particules (réseau) ----
  const count = Math.floor((isMobile ? 42 : 105) * density);
  const spread = preset === 'globe' ? 4.2 : 5.6;
  const positions = new Float32Array(count * 3);
  const drift = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    if (preset === 'globe') {
      const r = spread * (0.78 + Math.random() * 0.4);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    } else {
      positions[i * 3] = (Math.random() - 0.5) * spread * 2.1;
      positions[i * 3 + 1] = (Math.random() - 0.5) * spread * 1.3;
      positions[i * 3 + 2] = (Math.random() - 0.5) * spread;
    }
    drift[i * 3] = (Math.random() - 0.5) * 0.004;
    drift[i * 3 + 1] = (Math.random() - 0.5) * 0.004;
    drift[i * 3 + 2] = (Math.random() - 0.5) * 0.004;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: COLOR_TEAL_BRIGHT, size: isMobile ? 0.055 : 0.045,
    transparent: true, opacity: 0.85, sizeAttenuation: true
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  // ---- Lignes de connexion dynamiques ----
  const maxLines = isMobile ? 55 : 150;
  const lineGeo = new THREE.BufferGeometry();
  const linePositions = new Float32Array(maxLines * 2 * 3);
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
  const lineMat = new THREE.LineBasicMaterial({ color: COLOR_TEAL, transparent: true, opacity: 0.22 });
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  scene.add(lines);

  // ---- Noyau central (icosaèdre wireframe ou globe) ----
  let core;
  if (preset === 'globe') {
    core = new THREE.Mesh(
      new THREE.SphereGeometry(2.15, 22, 16),
      new THREE.MeshBasicMaterial({ color: COLOR_TEAL, wireframe: true, transparent: true, opacity: 0.16 })
    );
  } else {
    core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.55, 1),
      new THREE.MeshBasicMaterial({ color: COLOR_TEAL, wireframe: true, transparent: true, opacity: 0.32 })
    );
  }
  scene.add(core);

  const glow = new THREE.Mesh(
    new THREE.IcosahedronGeometry(preset === 'globe' ? 1.9 : 1.25, 1),
    new THREE.MeshBasicMaterial({ color: COLOR_VIOLET, transparent: true, opacity: 0.07 })
  );
  scene.add(glow);

  // ---- Interaction souris / gyroscope léger ----
  const mouse = { x: 0, y: 0 };
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    mouse.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  });
  window.addEventListener('deviceorientation', (e) => {
    if (e.gamma == null) return;
    mouse.x = Math.max(-1, Math.min(1, e.gamma / 30));
    mouse.y = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
  }, { passive: true });

  let raf = null;
  const clock = new THREE.Clock();
  const threshold = preset === 'globe' ? 2.5 : 2.3;

  function frame() {
    raf = requestAnimationFrame(frame);
    const t = clock.getElapsedTime();

    const posAttr = geo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      posAttr[i * 3] += drift[i * 3];
      posAttr[i * 3 + 1] += drift[i * 3 + 1];
      posAttr[i * 3 + 2] += drift[i * 3 + 2];
    }
    geo.attributes.position.needsUpdate = true;

    points.rotation.y = t * 0.025;
    lines.rotation.y = t * 0.025;
    core.rotation.y = t * 0.07;
    core.rotation.x = t * 0.03;
    glow.rotation.y = -t * 0.045;

    camera.position.x += (mouse.x * 1.15 - camera.position.x) * 0.035;
    camera.position.y += (-mouse.y * 0.85 - camera.position.y) * 0.035;
    camera.lookAt(0, 0, 0);

    // recalcul des lignes proches (limité à maxLines pour la performance)
    let vidx = 0;
    outer: for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const dx = posAttr[i * 3] - posAttr[j * 3];
        const dy = posAttr[i * 3 + 1] - posAttr[j * 3 + 1];
        const dz = posAttr[i * 3 + 2] - posAttr[j * 3 + 2];
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d < threshold) {
          if (vidx >= maxLines) break outer;
          const b = vidx * 6;
          linePositions[b] = posAttr[i * 3]; linePositions[b + 1] = posAttr[i * 3 + 1]; linePositions[b + 2] = posAttr[i * 3 + 2];
          linePositions[b + 3] = posAttr[j * 3]; linePositions[b + 4] = posAttr[j * 3 + 1]; linePositions[b + 5] = posAttr[j * 3 + 2];
          vidx++;
        }
      }
    }
    lineGeo.setDrawRange(0, vidx * 2);
    lineGeo.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  }

  if (reduceMotion) {
    renderer.render(scene, camera); // un seul rendu statique, pas d'animation
  } else {
    frame();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = null; }
    else if (!reduceMotion && !raf) { frame(); }
  });

  const handle = { renderer, scene, camera, canvas };
  activeScenes.push(handle);
  return handle;
}

// ===== GLOBE INTERACTIF DU RÉSEAU MONDIAL =====
function latLonToVec3(lat, lon, r) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
}

export function initWorldGlobe(canvasId, markers, opts = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || !window.WebGLRenderingContext) return null;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch (e) { return null; }

  const parent = canvas.parentElement;
  const isMobile = window.innerWidth < 760;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  const ZOOM_MIN = 3.1, ZOOM_MAX = 9.5;
  let camDist = 6.2;
  camera.position.set(0, 0, camDist);

  function resize() {
    const w = parent.offsetWidth, h = parent.offsetHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  const R = 2.2;
  const globeGroup = new THREE.Group();
  scene.add(globeGroup);

  // sphère wireframe (méridiens/parallèles)
  const wire = new THREE.Mesh(
    new THREE.SphereGeometry(R, 28, 20),
    new THREE.MeshBasicMaterial({ color: COLOR_TEAL, wireframe: true, transparent: true, opacity: 0.22 })
  );
  globeGroup.add(wire);

  // halo intérieur
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(R * 0.985, 28, 20),
    new THREE.MeshBasicMaterial({ color: COLOR_VIOLET, transparent: true, opacity: 0.05 })
  );
  globeGroup.add(halo);

  // marqueurs
  const markerMeshes = [];
  const hitMeshes = []; // zones de clic invisibles, plus larges, pour un ciblage confortable (souris/tactile)
  const HQ_COLOR = new THREE.Color(0x3fe0d0);
  const AFR_COLOR = new THREE.Color(0x17beb0);
  const INTL_COLOR = new THREE.Color(0x6c5ce7);
  const colorFor = (cat) => cat === 'siege' ? HQ_COLOR : (cat === 'afrique' ? AFR_COLOR : INTL_COLOR);

  markers.forEach(m => {
    const pos = latLonToVec3(m.lat, m.lon, R);
    const size = m.category === 'siege' ? 0.055 : 0.04;
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(size, 10, 10),
      new THREE.MeshBasicMaterial({ color: colorFor(m.category) })
    );
    dot.position.copy(pos);
    dot.userData = m;
    globeGroup.add(dot);
    markerMeshes.push(dot);

    // zone de clic invisible (rayon élargi) pour un ciblage confortable
    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(size * 3.2, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.copy(pos);
    hit.userData = m;
    globeGroup.add(hit);
    hitMeshes.push(hit);

    // halo pulsant
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(size * 1.6, size * 2.1, 16),
      new THREE.MeshBasicMaterial({ color: colorFor(m.category), transparent: true, opacity: 0.5, side: THREE.DoubleSide })
    );
    ring.position.copy(pos);
    ring.lookAt(pos.clone().multiplyScalar(2));
    ring.userData = { pulse: Math.random() * Math.PI * 2, category: m.category };
    globeGroup.add(ring);

    // arc reliant au siège (Douala) si ce n'est pas le siège
    if (m.category !== 'siege' && opts.hq) {
      const hqPos = latLonToVec3(opts.hq.lat, opts.hq.lon, R);
      const mid = hqPos.clone().add(pos).multiplyScalar(0.5).normalize().multiplyScalar(R * 1.28);
      const curve = new THREE.QuadraticBezierCurve3(hqPos, mid, pos);
      const pts = curve.getPoints(24);
      const arcGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const arc = new THREE.Line(arcGeo, new THREE.LineBasicMaterial({ color: colorFor(m.category), transparent: true, opacity: 0.35 }));
      arc.userData = { category: m.category };
      globeGroup.add(arc);
    }
  });

  // ---- Rotation manuelle (drag) ----
  let dragging = false, lastX = 0, lastY = 0;
  let autoRotate = true;
  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', (e) => { dragging = true; autoRotate = false; lastX = e.clientX; lastY = e.clientY; canvas.style.cursor = 'grabbing'; });
  window.addEventListener('pointerup', () => { dragging = false; canvas.style.cursor = 'grab'; });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    globeGroup.rotation.y += dx * 0.005;
    globeGroup.rotation.x = Math.max(-0.9, Math.min(0.9, globeGroup.rotation.x + dy * 0.005));
    lastX = e.clientX; lastY = e.clientY;
  });

  // ---- Zoom molette (desktop) ----
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    autoRotate = false;
    camDist = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, camDist + e.deltaY * 0.0035));
    camera.position.z = camDist;
    if (opts.onZoom) opts.onZoom(zoomLevel());
  }, { passive: false });

  // ---- Zoom pincement (tactile) ----
  let pinchStartDist = null, pinchStartCam = camDist;
  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      autoRotate = false;
      pinchStartDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      pinchStartCam = camDist;
    }
  }, { passive: true });
  canvas.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && pinchStartDist) {
      const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      camDist = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, pinchStartCam - (d - pinchStartDist) * 0.012));
      camera.position.z = camDist;
      if (opts.onZoom) opts.onZoom(zoomLevel());
    }
  }, { passive: true });
  canvas.addEventListener('touchend', (e) => { if (e.touches.length < 2) pinchStartDist = null; });

  function zoomLevel() {
    // 0 = vue large (monde entier), 1 = vue rapprochée (zone/pays)
    return 1 - (camDist - ZOOM_MIN) / (ZOOM_MAX - ZOOM_MIN);
  }

  // ---- Survol / tooltip via raycaster ----
  const raycaster = new THREE.Raycaster();
  const mouseNDC = new THREE.Vector2(-9, -9);
  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  });
  canvas.addEventListener('pointerleave', () => { mouseNDC.set(-9, -9); if (opts.onHover) opts.onHover(null); });

  // ---- Clic sur un marqueur : carte persistante (zone/pays) ----
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(hitMeshes);
    if (hits.length && opts.onClick) {
      const p = hits[0].object.position.clone().project(camera);
      opts.onClick({
        data: hits[0].object.userData,
        x: rect.left + (p.x * 0.5 + 0.5) * rect.width,
        y: rect.top + (-p.y * 0.5 + 0.5) * rect.height
      });
    } else if (opts.onClick) {
      opts.onClick(null);
    }
  });

  const clock = new THREE.Clock();
  let raf;
  function frame() {
    raf = requestAnimationFrame(frame);
    const t = clock.getElapsedTime();
    if (autoRotate) globeGroup.rotation.y += 0.0022;

    globeGroup.children.forEach(c => {
      if (c.userData && c.userData.pulse !== undefined) {
        const s = 1 + Math.sin(t * 2.2 + c.userData.pulse) * 0.35;
        c.scale.set(s, s, s);
      }
    });

    raycaster.setFromCamera(mouseNDC, camera);
    const hits = raycaster.intersectObjects(hitMeshes);
    if (opts.onHover) {
      if (hits.length) {
        const p = hits[0].object.position.clone().project(camera);
        const rect = canvas.getBoundingClientRect();
        opts.onHover({
          data: hits[0].object.userData,
          x: rect.left + (p.x * 0.5 + 0.5) * rect.width,
          y: rect.top + (-p.y * 0.5 + 0.5) * rect.height
        });
      } else {
        opts.onHover(null);
      }
    }

    renderer.render(scene, camera);
  }
  frame();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = null; }
    else if (!raf) frame();
  });

  return { setVisible(category, visible) {
    globeGroup.children.forEach(m => { if (m.userData && m.userData.category === category) m.visible = visible; });
  }};
}

export function disposeAll() {
  activeScenes.forEach(({ renderer }) => { try { renderer.dispose(); } catch (e) {} });
}
