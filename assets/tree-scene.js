// IRIS CORP — Arbre 3D de vidéos : chaque fruit est une vidéo, les branches poussent à l'infini.
import * as THREE from './vendor/three.module.min.js';

const COLOR_TEAL = 0x17beb0;
const COLOR_TEAL_BRIGHT = 0x3fe0d0;
const COLOR_VIOLET = 0x6c5ce7;
const COLOR_TRUNK = 0x4a5a82;

function fruitTexture(video){
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(size*0.35, size*0.32, 10, size/2, size/2, size*0.62);
  grad.addColorStop(0, '#3FE0D0');
  grad.addColorStop(0.55, '#17BEB0');
  grad.addColorStop(1, '#0F7F76');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(size/2, size/2, size*0.46, 0, Math.PI*2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.35)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // icône "play"
  ctx.fillStyle = 'rgba(10,14,24,.85)';
  ctx.beginPath();
  const cx=size/2, cy=size/2, r=size*0.16;
  ctx.moveTo(cx - r*0.55, cy - r*0.85);
  ctx.lineTo(cx - r*0.55, cy + r*0.85);
  ctx.lineTo(cx + r*0.95, cy);
  ctx.closePath();
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace || tex.colorSpace;
  return tex;
}

function rand(min, max){ return min + Math.random()*(max-min); }

export function initVideoTree(canvasId, videos, opts = {}){
  const canvas = document.getElementById(canvasId);
  if(!canvas || !window.WebGLRenderingContext) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch(e){ return null; }

  const parent = canvas.parentElement;
  const isMobile = window.innerWidth < 760;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.4 : 2));

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0a0e18, 0.014);

  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  camera.position.set(0, 6, 26);
  camera.lookAt(0, 4, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.6));
  const dl = new THREE.DirectionalLight(0x9fe8df, 0.8);
  dl.position.set(10, 20, 10);
  scene.add(dl);

  const trunkGroup = new THREE.Group();
  scene.add(trunkGroup);

  const fruitGroup = new THREE.Group();
  scene.add(fruitGroup);
  const fruits = []; // {sprite, video}

  const branchMat = new THREE.LineBasicMaterial({ color: COLOR_TRUNK, transparent: true, opacity: 0.85 });

  let videoIdx = 0;
  function nextVideo(){
    const v = videos[videoIdx % videos.length];
    videoIdx++;
    return v;
  }

  // Génération procédurale récursive — chaque appel peut créer de nouvelles branches ("à l'infini" via growBranch()).
  function branch(origin, dir, length, depth, maxDepth, thickness){
    const end = origin.clone().add(dir.clone().multiplyScalar(length));

    const points = [origin, end];
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(geo, branchMat);
    trunkGroup.add(line);

    if(depth >= maxDepth){
      // Extrémité de branche : place un fruit (vidéo)
      if(Math.random() < 0.85){
        addFruit(end);
      }
      return;
    }

    const nBranches = depth < 2 ? 2 + Math.round(Math.random()) : (Math.random() < 0.7 ? 2 : 1);
    for(let i=0;i<nBranches;i++){
      const spread = 0.55 + depth*0.06;
      const newDir = dir.clone();
      newDir.x += rand(-spread, spread);
      newDir.y += rand(-0.1, spread*0.9);
      newDir.z += rand(-spread, spread);
      newDir.normalize();
      const newLength = length * rand(0.62, 0.8);
      branch(end, newDir, newLength, depth+1, maxDepth, thickness*0.72);
    }
    if(Math.random() < 0.3) addFruit(end);
  }

  function addFruit(pos){
    const video = nextVideo();
    const tex = fruitTexture(video);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
    const sprite = new THREE.Sprite(mat);
    const s = rand(1.0, 1.55);
    sprite.scale.set(s, s, 1);
    sprite.position.copy(pos);
    sprite.userData.baseY = pos.y;
    sprite.userData.phase = Math.random()*Math.PI*2;
    sprite.userData.video = video;
    fruitGroup.add(sprite);
    fruits.push(sprite);
  }

  function growInitialTree(){
    branch(new THREE.Vector3(0,-10,0), new THREE.Vector3(0,1,0), 8, 0, 5, 1);
  }
  growInitialTree();

  // "Croissance infinie" : ajoute une nouvelle grande branche depuis un point aléatoire du tronc existant.
  function growExtraBranch(){
    const originIdx = Math.floor(Math.random()*fruits.length);
    const origin = fruits.length ? fruits[originIdx].position.clone() : new THREE.Vector3(0,0,0);
    const dir = new THREE.Vector3(rand(-1,1), rand(0.4,1), rand(-1,1)).normalize();
    branch(origin, dir, rand(3,5), 3, 6, 0.5);
  }

  // Interaction : survol / clic sur les fruits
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
    const hits = raycaster.intersectObjects(fruits);
    if(hits.length){
      canvas.style.cursor = 'pointer';
      hovered = hits[0].object;
    } else {
      canvas.style.cursor = '';
      hovered = null;
    }
  });
  canvas.addEventListener('click', (e)=>{
    updatePointer(e.clientX, e.clientY);
    raycaster.setFromCamera(mouseNDC, camera);
    const hits = raycaster.intersectObjects(fruits);
    if(hits.length && opts.onSelect){
      opts.onSelect(hits[0].object.userData.video);
    }
  });

  // Rotation contrôlée à la souris/tactile (glisser pour tourner)
  let dragging = false, lastX = 0, targetRotY = 0.3, currentRotY = 0.3;
  canvas.addEventListener('pointerdown', (e)=>{ dragging = true; lastX = e.clientX; });
  window.addEventListener('pointerup', ()=> dragging = false);
  window.addEventListener('pointermove', (e)=>{
    if(!dragging) return;
    const dx = e.clientX - lastX; lastX = e.clientX;
    targetRotY += dx * 0.005;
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
    currentRotY += (targetRotY - currentRotY) * 0.05;
    if(!dragging) targetRotY += 0.0018;
    trunkGroup.rotation.y = currentRotY;
    fruitGroup.rotation.y = currentRotY;

    fruits.forEach(s=>{
      s.position.y = s.userData.baseY + Math.sin(t*0.6 + s.userData.phase)*0.18;
      const targetScale = (hovered === s) ? 1.35 : 1;
      const cur = s.scale.x / (s.userData.baseScale || s.scale.x);
      s.material.opacity = 1;
    });

    renderer.render(scene, camera);
  }
  animate();

  return {
    growExtraBranch,
    dispose(){
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      renderer.dispose();
    }
  };
}
