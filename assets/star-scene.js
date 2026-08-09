// IRIS CORP — Galerie d'images en constellation 3D : illustrations générées, disposées comme des étoiles.
import * as THREE from './vendor/three.module.min.js';

function rand(min, max){ return min + Math.random()*(max-min); }

// Génère une illustration abstraite originale (jamais une photo existante), unique par seed,
// dans l'esprit circuits/réseau de la charte IRIS CORP.
function generateArt(seed, label){
  const size = 320;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');

  let s = seed;
  const rnd = () => { s = (s*9301+49297) % 233280; return s/233280; };

  const palettes = [
    ['#0A0E18','#17BEB0','#3FE0D0'],
    ['#141B30','#6C5CE7','#17BEB0'],
    ['#1A233E','#3FE0D0','#8891A3'],
  ];
  const pal = palettes[Math.floor(rnd()*palettes.length)];

  const grad = ctx.createLinearGradient(0,0,size,size);
  grad.addColorStop(0, pal[0]);
  grad.addColorStop(1, '#000000');
  ctx.fillStyle = grad;
  ctx.fillRect(0,0,size,size);

  // motif circuits générés proceduralement
  ctx.strokeStyle = pal[1];
  ctx.lineWidth = 1.4;
  ctx.globalAlpha = 0.75;
  let x = rnd()*size, y = rnd()*size;
  ctx.beginPath();
  ctx.moveTo(x,y);
  for(let i=0;i<7;i++){
    if(rnd() > 0.5) x += rnd()*60-30; else y += rnd()*60-30;
    x = Math.max(10, Math.min(size-10, x));
    y = Math.max(10, Math.min(size-10, y));
    ctx.lineTo(x,y);
  }
  ctx.stroke();

  ctx.globalAlpha = 1;
  for(let i=0;i<5;i++){
    ctx.fillStyle = i%2===0 ? pal[2] : pal[1];
    const r = rnd()*4+1.5;
    ctx.beginPath();
    ctx.arc(rnd()*size, rnd()*size, r, 0, Math.PI*2);
    ctx.fill();
  }

  // forme géométrique centrale
  ctx.save();
  ctx.translate(size/2, size/2);
  ctx.rotate(rnd()*Math.PI);
  ctx.strokeStyle = pal[2];
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  const sides = 5 + Math.floor(rnd()*3);
  const R = size*0.22;
  for(let i=0;i<=sides;i++){
    const a = (i/sides)*Math.PI*2;
    const px = Math.cos(a)*R, py = Math.sin(a)*R;
    if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
  }
  ctx.stroke();
  ctx.restore();

  if(label){
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.font = '600 13px monospace';
    ctx.fillText(label.toUpperCase(), 14, size-16);
  }

  return new THREE.CanvasTexture(c);
}

export function initImageConstellation(canvasId, items, opts = {}){
  const canvas = document.getElementById(canvasId);
  if(!canvas || !window.WebGLRenderingContext) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch(e){ return null; }

  const parent = canvas.parentElement;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 300);
  camera.position.set(0, 0, 34);

  // Fond étoilé discret
  const starGeo = new THREE.BufferGeometry();
  const starCount = 500;
  const starPos = new Float32Array(starCount*3);
  for(let i=0;i<starCount;i++){
    starPos[i*3] = rand(-80,80);
    starPos[i*3+1] = rand(-80,80);
    starPos[i*3+2] = rand(-80,20);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0x8891A3, size: 0.35, transparent: true, opacity: 0.5 });
  scene.add(new THREE.Points(starGeo, starMat));

  const group = new THREE.Group();
  scene.add(group);
  const nodes = [];

  items.forEach((item, i)=>{
    const tex = generateArt(i*97 + 13, item.label);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0 });
    const sprite = new THREE.Sprite(mat);
    // disposition en sphère (constellation)
    const phi = Math.acos(-1 + (2*i)/items.length);
    const theta = Math.sqrt(items.length*Math.PI) * phi;
    const R = 15;
    sprite.position.set(
      R*Math.cos(theta)*Math.sin(phi),
      R*Math.sin(theta)*Math.sin(phi),
      R*Math.cos(phi)
    );
    const s = rand(2.6, 4.2);
    sprite.scale.set(s, s, 1);
    sprite.userData.item = item;
    sprite.userData.phase = rand(0, Math.PI*2);
    sprite.userData.speed = rand(0.35, 0.7);
    group.add(sprite);
    nodes.push(sprite);
  });

  const raycaster = new THREE.Raycaster();
  const mouseNDC = new THREE.Vector2();
  let hovered = null;

  function updatePointer(clientX, clientY){
    const rect = canvas.getBoundingClientRect();
    mouseNDC.x = ((clientX-rect.left)/rect.width)*2-1;
    mouseNDC.y = -((clientY-rect.top)/rect.height)*2+1;
  }
  canvas.addEventListener('mousemove', (e)=>{
    updatePointer(e.clientX, e.clientY);
    raycaster.setFromCamera(mouseNDC, camera);
    const hits = raycaster.intersectObjects(nodes);
    canvas.style.cursor = hits.length ? 'pointer' : '';
    hovered = hits.length ? hits[0].object : null;
  });
  canvas.addEventListener('click', ()=>{
    if(hovered && opts.onSelect) opts.onSelect(hovered.userData.item);
  });

  let dragging=false, lastX=0, lastY=0, rotX=0.15, rotY=0, targetRotX=0.15, targetRotY=0;
  canvas.addEventListener('pointerdown', e=>{ dragging=true; lastX=e.clientX; lastY=e.clientY; });
  window.addEventListener('pointerup', ()=> dragging=false);
  window.addEventListener('pointermove', e=>{
    if(!dragging) return;
    targetRotY += (e.clientX-lastX)*0.004;
    targetRotX += (e.clientY-lastY)*0.004;
    lastX=e.clientX; lastY=e.clientY;
  });

  function resize(){
    const w = parent.offsetWidth, h = parent.offsetHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w/h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  let raf;
  const clock = new THREE.Clock();
  function animate(){
    raf = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    if(!dragging) targetRotY += 0.0012;
    rotX += (targetRotX-rotX)*0.06;
    rotY += (targetRotY-rotY)*0.06;
    group.rotation.x = rotX;
    group.rotation.y = rotY;

    nodes.forEach(s=>{
      // fondu façon "étoiles qui scintillent"
      const fade = 0.35 + 0.65*Math.abs(Math.sin(t*s.userData.speed*0.3 + s.userData.phase));
      s.material.opacity = fade;
      const sc = (s===hovered ? 1.25 : 1);
      const base = s.userData.baseScale || (s.userData.baseScale = s.scale.x);
    });

    renderer.render(scene, camera);
  }
  animate();

  return { dispose(){ cancelAnimationFrame(raf); window.removeEventListener('resize', resize); renderer.dispose(); } };
}
