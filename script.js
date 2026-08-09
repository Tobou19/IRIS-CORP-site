// ===== SERVICE WORKER — cache intelligent (rapide dès la 1ère visite, plus vite ensuite) =====
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  });
}

// ===== VIDÉO DE FOND DU HERO — respecte "réduire les animations", coupe si le fichier est absent =====
(function heroBgVideo(){
  const v = document.getElementById('heroBgVideo');
  if(!v) return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    v.remove();
    return;
  }
  v.addEventListener('error', ()=> v.remove());
  const playPromise = v.play();
  if(playPromise && playPromise.catch) playPromise.catch(()=>{ /* autoplay bloqué : le fond canvas reste visible */ });
})();

// ===== BANNIÈRE COOKIES — affichée en tout premier, avant toute autre interaction =====
(function cookieConsent(){
  const CONSENT_KEY = 'iris_cookie_consent'; // 'accepted' | 'declined'
  const saved = localStorage.getItem(CONSENT_KEY);

  const banner = document.createElement('div');
  banner.className = 'cookie-banner';
  banner.id = 'cookieBanner';
  banner.innerHTML = `
    <div class="cookie-inner">
      <div class="cookie-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none"><circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="1.4"/><circle cx="9" cy="10" r="1.1" fill="currentColor"/><circle cx="14.5" cy="9" r="1.1" fill="currentColor"/><circle cx="15" cy="14.5" r="1.1" fill="currentColor"/><circle cx="9.5" cy="15" r="1.1" fill="currentColor"/></svg>
      </div>
      <p class="cookie-text">Nous utilisons des cookies techniques pour faire fonctionner ce site correctement et améliorer votre navigation (préférences, chatbot, mise en cache). Aucune donnée n'est revendue. <a href="a-propos.html#confidentialite" data-hover>En savoir plus</a></p>
      <div class="cookie-actions">
        <button type="button" class="btn-cookie btn-cookie-outline" id="cookieDecline">Refuser</button>
        <button type="button" class="btn-cookie btn-cookie-fill" id="cookieAccept">Accepter</button>
      </div>
    </div>
  `;
  document.body.appendChild(banner);

  const toast = document.createElement('div');
  toast.className = 'cookie-toast';
  toast.id = 'cookieToast';
  document.body.appendChild(toast);

  function showToast(msg){
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(()=> toast.classList.remove('show'), 2600);
  }

  function closeBanner(){
    banner.classList.add('hide');
    setTimeout(()=> banner.remove(), 500);
  }

  if (saved) {
    banner.remove();
    return; // rien à écouter : la bannière n'existe plus dans le DOM
  }
  requestAnimationFrame(()=> setTimeout(()=> banner.classList.add('show'), 400));

  document.getElementById('cookieAccept').addEventListener('click', ()=>{
    try { localStorage.setItem(CONSENT_KEY, 'accepted'); } catch(e){}
    closeBanner();
    showToast('Préférences cookies enregistrées ✓ Merci, bonne navigation !');
  });
  document.getElementById('cookieDecline').addEventListener('click', ()=>{
    try { localStorage.setItem(CONSENT_KEY, 'declined'); } catch(e){}
    closeBanner();
    showToast('C\'est noté — seuls les cookies strictement nécessaires restent actifs.');
  });
})();

// ===== CONFIG IRIS CORP =====
const IRIS_CONFIG = {
  waNumber: '237688758020', // format international sans "+" ni espaces, pour les liens wa.me
  waDisplay: '+237 688 758 020',
  orangeMoney: '688 758 020',
  mtnMomo: '653 697 962',
  bank: { name: 'UBA — United Bank for Africa', iban: '5344 0003 3795 6019', holder: 'TOBOU DJILA YAN XAVIER' }
};
function waLink(message) {
  return `https://wa.me/${IRIS_CONFIG.waNumber}?text=${encodeURIComponent(message)}`;
}

// ===== LOADER =====
const loader = document.getElementById('loader');
const loaderCircle = document.getElementById('loaderCircle');
requestAnimationFrame(()=>{ loaderCircle.style.strokeDashoffset = '0'; });
window.addEventListener('load', ()=>{
  setTimeout(()=>{ loader.classList.add('done'); }, 700);
});

// ===== CUSTOM CURSOR =====
const dot = document.getElementById('cursorDot');
const ring = document.getElementById('cursorRing');
let mx=0,my=0, rx=0, ry=0;
window.addEventListener('mousemove', e=>{
  mx=e.clientX; my=e.clientY;
  dot.style.left = mx+'px'; dot.style.top = my+'px';
});
(function loop(){
  rx += (mx-rx)*0.16; ry += (my-ry)*0.16;
  ring.style.left = rx+'px'; ring.style.top = ry+'px';
  requestAnimationFrame(loop);
})();
document.querySelectorAll('[data-hover]').forEach(el=>{
  el.addEventListener('mouseenter', ()=>ring.classList.add('active'));
  el.addEventListener('mouseleave', ()=>ring.classList.remove('active'));
});

// ===== HEADER SCROLL STATE (dynamique : masque au scroll bas, réapparaît au scroll haut) =====
const header = document.getElementById('siteHeader');
let lastY = window.scrollY;
window.addEventListener('scroll', ()=>{
  const y = window.scrollY;
  header.classList.toggle('scrolled', y > 40);
  if(y > lastY && y > 160){ header.classList.add('hide-nav'); }
  else { header.classList.remove('hide-nav'); }
  lastY = y;
}, {passive:true});

// ===== MOBILE NAV =====
const burger = document.getElementById('burger');
const mobileNav = document.getElementById('mobileNav');
burger.addEventListener('click', ()=>{
  burger.classList.toggle('open');
  mobileNav.classList.toggle('open');
});
mobileNav.querySelectorAll('a').forEach(a=>a.addEventListener('click', ()=>{
  burger.classList.remove('open'); mobileNav.classList.remove('open');
}));

// ===== SCROLL REVEAL =====
const revealEls = document.querySelectorAll('.reveal, .reveal-line, .reveal-dir');
const io = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    }
  });
}, {threshold:0.15, rootMargin:'0px 0px -60px 0px'});
revealEls.forEach((el,i)=>{
  if(el.classList.contains('reveal-line')) el.style.transitionDelay = (i%6)*0.08+'s';
  if(el.classList.contains('reveal-dir')) el.style.transitionDelay = (i%6)*0.1+'s';
  io.observe(el);
});

// ===== STEP LINE FILL =====
const stepLine = document.querySelector('.approche');
const stepFill = document.getElementById('stepFill');
if(stepLine && stepFill){
  const stepIO = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){ stepFill.style.width='100%'; stepIO.disconnect(); }
    });
  }, {threshold:0.4});
  stepIO.observe(stepLine);
}

// ===== NETWORK 3D (voir assets/three-scene.js + assets/scene-init.js, chargés en module) =====

// ===== CONTACT FORM → WHATSAPP (sans serveur) =====
const form = document.getElementById('contactForm');
const note = document.getElementById('formNote');
if(form){
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form).entries());
    const lines = [
      `Bonjour IRIS CORP, je souhaite démarrer un projet.`,
      d.nom ? `Nom : ${d.nom}` : '',
      d.email ? `Email : ${d.email}` : '',
      d.profil ? `Profil : ${d.profil}` : '',
      d.besoin ? `Type de besoin : ${d.besoin}` : '',
      d.message ? `Message : ${d.message}` : ''
    ].filter(Boolean).join('\n');
    note.textContent = 'Merci — ouverture de WhatsApp pour finaliser votre demande…';
    window.open(waLink(lines), '_blank');
    form.reset();
  });
}

// ===== APPLY FORM (réseau) → WHATSAPP =====
const applyForm = document.getElementById('applyForm');
if(applyForm){
  const applyNote = applyForm.querySelector('#formNote');
  applyForm.addEventListener('submit', e=>{
    e.preventDefault();
    const d = Object.fromEntries(new FormData(applyForm).entries());
    const lines = [
      `Bonjour IRIS CORP, je souhaite rejoindre votre réseau d'informaticiens.`,
      d.nom ? `Nom : ${d.nom}` : '',
      d.email ? `Email : ${d.email}` : '',
      d.domaine ? `Domaine : ${d.domaine}` : '',
      d.localisation ? `Localisation : ${d.localisation}` : '',
      d.message ? `Profil : ${d.message}` : ''
    ].filter(Boolean).join('\n');
    if(applyNote) applyNote.textContent = 'Merci — ouverture de WhatsApp pour finaliser votre candidature…';
    window.open(waLink(lines), '_blank');
    applyForm.reset();
  });
}

// ===== ILLUSTRATIONS DÉCORATIVES DYNAMIQUES (parallax, thème circuits/réseau) =====
(function bgIllustrations(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.createElement('div');
  layer.className = 'bg-illustrations';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = `
    <svg class="bg-shape bg-shape-1" data-speed="0.06" viewBox="0 0 200 200" width="220"><circle cx="100" cy="100" r="70" fill="none" stroke="currentColor" stroke-width="1"/><circle cx="100" cy="100" r="45" fill="none" stroke="currentColor" stroke-width="1"/><circle cx="100" cy="100" r="3" fill="currentColor"/></svg>
    <svg class="bg-shape bg-shape-2" data-speed="0.1" viewBox="0 0 240 160" width="260"><path d="M10 80h50l20-30h60l20 30h70" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="60" cy="80" r="4" fill="currentColor"/><circle cx="150" cy="50" r="4" fill="currentColor"/><circle cx="220" cy="80" r="4" fill="currentColor"/></svg>
    <svg class="bg-shape bg-shape-3" data-speed="0.14" viewBox="0 0 160 160" width="170"><rect x="30" y="30" width="100" height="100" rx="10" fill="none" stroke="currentColor" stroke-width="1"/><rect x="55" y="55" width="50" height="50" rx="6" fill="none" stroke="currentColor" stroke-width="1"/><path d="M0 80h30M130 80h30M80 0v30M80 130v30" stroke="currentColor" stroke-width="1"/></svg>
    <svg class="bg-shape bg-shape-4" data-speed="0.08" viewBox="0 0 200 200" width="190"><path d="M100 20 L170 60 L170 140 L100 180 L30 140 L30 60 Z" fill="none" stroke="currentColor" stroke-width="1"/><path d="M100 60 L140 82 L140 126 L100 148 L60 126 L60 82 Z" fill="none" stroke="currentColor" stroke-width="1"/></svg>
  `;
  document.body.appendChild(layer);
  const shapes = [...layer.querySelectorAll('.bg-shape')];
  let ticking = false;
  function update(){
    const y = window.scrollY;
    shapes.forEach(s=>{
      const speed = parseFloat(s.dataset.speed);
      s.style.transform = `translateY(${y*speed}px) rotate(${y*speed*0.05}deg)`;
    });
    ticking = false;
  }
  window.addEventListener('scroll', ()=>{
    if(!ticking){ requestAnimationFrame(update); ticking = true; }
  }, {passive:true});
  update();
})();

// ===== YEAR =====
const yearEl = document.getElementById('year');
if(yearEl) yearEl.textContent = new Date().getFullYear();

// ===== PAGE TARIFS : sélection type de projet + paiement =====
(function tarifsPage(){
  const cards = document.querySelectorAll('.type-card');
  if(!cards.length) return;
  const panel = document.getElementById('paymentPanel');
  const panelType = document.getElementById('paymentPanelType');
  const panelClose = document.getElementById('paymentPanelClose');
  const panelCta = document.getElementById('paymentPanelCta');

  cards.forEach(card=>{
    card.addEventListener('click', ()=>{
      cards.forEach(c=>c.classList.remove('active'));
      card.classList.add('active');
      const title = card.querySelector('h3').textContent;
      panelType.textContent = title;
      panelCta.href = waLink(`Bonjour IRIS CORP, je souhaite un devis pour un projet : ${title}.`);
      panel.classList.add('open');
      panel.scrollIntoView({behavior:'smooth', block:'center'});
    });
  });
  if(panelClose){
    panelClose.addEventListener('click', ()=> panel.classList.remove('open'));
  }
  document.querySelectorAll('.btn-copy').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      const val = btn.getAttribute('data-copy');
      try{
        await navigator.clipboard.writeText(val);
        const original = btn.textContent;
        btn.textContent = 'Copié ✓';
        btn.classList.add('copied');
        setTimeout(()=>{ btn.textContent = original; btn.classList.remove('copied'); }, 1800);
      }catch(e){ /* silencieux si clipboard indisponible */ }
    });
  });
})();

// ===== EFFET "PLUIE NUMÉRIQUE" (clin d'œil cybersécurité, sobre et sur charte) =====
(function matrixFx(){
  document.querySelectorAll('[data-matrix]').forEach(canvas=>{
    const ctx = canvas.getContext('2d');
    const parent = canvas.parentElement;
    let w,h,cols,drops;
    const chars = '01アイウエカ01IRIS01';
    function resize(){
      w = parent.offsetWidth; h = parent.offsetHeight;
      canvas.width = w; canvas.height = h;
      cols = Math.floor(w/16);
      drops = Array.from({length:cols}, ()=> Math.random()*-h/16);
    }
    window.addEventListener('resize', resize);
    resize();
    function draw(){
      ctx.fillStyle = 'rgba(244,246,249,0.18)';
      ctx.fillRect(0,0,w,h);
      ctx.fillStyle = '#17BEB0';
      ctx.font = '13px monospace';
      drops.forEach((y,i)=>{
        const char = chars[Math.floor(Math.random()*chars.length)];
        ctx.fillText(char, i*16, y*16);
        drops[i] = (y*16 > h && Math.random()>0.975) ? 0 : y+1;
      });
      requestAnimationFrame(draw);
    }
    if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches) draw();
  });
})();

// ===== BOUTON WHATSAPP FLOTTANT =====
(function injectWhatsApp(){
  const a = document.createElement('a');
  a.href = waLink("Bonjour IRIS CORP, j'aimerais avoir plus d'informations.");
  a.target = '_blank';
  a.rel = 'noopener';
  a.className = 'wa-float';
  a.setAttribute('aria-label', 'Contacter IRIS CORP sur WhatsApp');
  a.innerHTML = `<svg viewBox="0 0 32 32" width="28" height="28" fill="currentColor"><path d="M16 2.9C8.8 2.9 2.9 8.8 2.9 16c0 2.5.7 4.9 2 7L3 29.1l6.3-1.9c2 1.1 4.3 1.7 6.7 1.7 7.2 0 13.1-5.9 13.1-13.1S23.2 2.9 16 2.9zm0 23.7c-2.1 0-4.1-.6-5.9-1.6l-.4-.2-4.2 1.3 1.3-4.1-.3-.4c-1.2-1.9-1.8-4-1.8-6.3 0-6 4.9-10.9 10.9-10.9S26.9 10 26.9 16 22 26.6 16 26.6zm5.9-8.2c-.3-.2-1.9-1-2.2-1.1-.3-.1-.5-.2-.7.2-.2.3-.8 1.1-1 1.3-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-2-1.8-2.3-.2-.3 0-.5.1-.7.1-.1.3-.4.5-.5.2-.2.2-.3.3-.5.1-.2 0-.4 0-.6-.1-.2-.7-1.7-1-2.3-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1.1 2.8 1.2 3c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.4.2-1.5-.1-.1-.3-.2-.6-.3z"/></svg>`;
  document.body.appendChild(a);
})();

// ===== DOCK FLOTTANT RÉSEAUX SOCIAUX (dynamique : se déploie au survol, se replie au scroll) =====
(function injectSocialDock(){
  const SOCIALS = [
    { name:'LinkedIn', url:'https://linkedin.com/company/iriscorp', icon:'<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M4.98 3.5C4.98 4.88 3.87 6 2.49 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.24 8.25h4.5V23H.24V8.25zM8.13 8.25h4.31v2.02h.06c.6-1.13 2.07-2.33 4.27-2.33 4.57 0 5.41 3.01 5.41 6.92V23h-4.5v-6.99c0-1.67-.03-3.81-2.32-3.81-2.33 0-2.69 1.82-2.69 3.7V23h-4.5V8.25z"/></svg>' },
    { name:'Facebook', url:'https://facebook.com/iriscorp', icon:'<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.16 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.91h-2.34V22c4.78-.78 8.44-4.94 8.44-9.94z"/></svg>' },
    { name:'Instagram', url:'https://instagram.com/iriscorp', icon:'<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 2c2.72 0 3.06.01 4.12.06 1.06.05 1.79.22 2.43.47.66.26 1.21.6 1.76 1.15.5.5.9 1.1 1.15 1.76.25.64.42 1.37.47 2.43.05 1.06.06 1.4.06 4.12s-.01 3.06-.06 4.12c-.05 1.06-.22 1.79-.47 2.43-.26.66-.6 1.21-1.15 1.76-.5.5-1.1.9-1.76 1.15-.64.25-1.37.42-2.43.47-1.06.05-1.4.06-4.12.06s-3.06-.01-4.12-.06c-1.06-.05-1.79-.22-2.43-.47-.66-.26-1.21-.6-1.76-1.15-.5-.5-.9-1.1-1.15-1.76-.25-.64-.42-1.37-.47-2.43C2.01 15.06 2 14.72 2 12s.01-3.06.06-4.12c.05-1.06.22-1.79.47-2.43.26-.66.6-1.21 1.15-1.76.5-.5 1.1-.9 1.76-1.15.64-.25 1.37-.42 2.43-.47C8.94 2.01 9.28 2 12 2zm0 5a5 5 0 100 10 5 5 0 000-10zm0 8.2a3.2 3.2 0 110-6.4 3.2 3.2 0 010 6.4zm5.4-8.4a1.2 1.2 0 100-2.4 1.2 1.2 0 000 2.4z"/></svg>' },
    { name:'X', url:'https://x.com/iriscorp', icon:'<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M18.9 2H22l-7.5 8.6L23.3 22H16.6l-5.2-6.8L5.4 22H2.3l8.1-9.3L1.5 2h6.9l4.7 6.2L18.9 2zm-1.2 18h1.7L7.4 3.9H5.6L17.7 20z"/></svg>' },
  ];
  const dock = document.createElement('div');
  dock.className = 'social-dock';
  dock.innerHTML = `
    <button class="social-dock-toggle" aria-label="Réseaux sociaux IRIS CORP">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="5" r="2.4"/><circle cx="18" cy="19" r="2.4"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/></svg>
    </button>
    <div class="social-dock-items">
      ${SOCIALS.map((s,i)=>`<a href="${s.url}" target="_blank" rel="noopener" style="transition-delay:${i*45}ms" aria-label="${s.name}">${s.icon}</a>`).join('')}
    </div>
  `;
  document.body.appendChild(dock);
  const toggle = dock.querySelector('.social-dock-toggle');
  toggle.addEventListener('click', ()=> dock.classList.toggle('open'));
  document.addEventListener('click', (e)=>{ if(!dock.contains(e.target)) dock.classList.remove('open'); });

  // Se replie automatiquement pendant un scroll actif, réapparaît une fois immobile
  let scrollT;
  window.addEventListener('scroll', ()=>{
    dock.classList.add('scrolling');
    clearTimeout(scrollT);
    scrollT = setTimeout(()=> dock.classList.remove('scrolling'), 500);
  }, {passive:true});
})();

// ===== TÉMOIGNAGES 3D RÉFLÉCHISSANTS =====
(function testimonials3D(){
  const stage = document.getElementById('testimonialsStage');
  if (!stage) return;

  const TESTIMONIALS = [
    { quote: "En moins d'une semaine, IRIS CORP nous a mis en relation avec un développeur capable de reprendre notre plateforme e-commerce. Le gain de temps a été considérable.", name: 'Porteur de projet', role: 'PME import-export, Douala', initials: 'PJ' },
    { quote: "J'ai rejoint le réseau comme designer UI/UX freelance. Les missions sont claires, bien cadrées, et je peux travailler depuis chez moi sans contrainte d'horaires.", name: 'Informaticienne du réseau', role: 'Designer UI/UX', initials: 'IR' },
    { quote: "Notre logiciel de gestion interne a été livré avec un vrai accompagnement, du cahier des charges jusqu'au support après livraison. Un seul interlocuteur, aucune lourdeur.", name: 'Institution', role: 'Structure publique, Yaoundé', initials: 'IN' },
    { quote: "En tant que développeur basé à l'international, IRIS CORP m'a permis de contribuer à des projets concrets en Afrique, avec une équipe réactive et organisée.", name: 'Informaticien du réseau', role: 'Développeur full-stack, international', initials: 'DR' },
    { quote: "Nous cherchions une application mobile fiable pour notre activité. Le profil confié à notre projet correspondait exactement à nos besoins techniques.", name: 'Porteuse de projet', role: 'Entrepreneuse, Cameroun', initials: 'EP' },
  ];

  stage.innerHTML = `
    <div class="ref3d-stage">
      <div class="ref3d-viewport">
        <article class="ref3d-card" id="ref3dCard"></article>
        <div class="ref3d-reflection" id="ref3dReflection" aria-hidden="true"></div>
      </div>
      <button type="button" class="ref3d-nav ref3d-prev" aria-label="Témoignage précédent">‹</button>
      <button type="button" class="ref3d-nav ref3d-next" aria-label="Témoignage suivant">›</button>
    </div>
    <div class="ref3d-dots" id="ref3dDots"></div>
  `;

  const cardEl = document.getElementById('ref3dCard');
  const reflectionEl = document.getElementById('ref3dReflection');
  const dotsEl = document.getElementById('ref3dDots');
  let current = 0, timer;

  function cardHTML(t){
    return `
      <span class="ref3d-quote-mark" aria-hidden="true">"</span>
      <p class="ref3d-quote">${t.quote}</p>
      <div class="ref3d-author">
        <span class="ref3d-avatar">${t.initials}</span>
        <div><strong>${t.name}</strong><small>${t.role}</small></div>
      </div>
    `;
  }

  function render(index, animate){
    current = (index + TESTIMONIALS.length) % TESTIMONIALS.length;
    const t = TESTIMONIALS[current];
    if (animate) {
      cardEl.classList.add('swap');
      setTimeout(()=>{
        cardEl.innerHTML = cardHTML(t);
        reflectionEl.innerHTML = cardHTML(t);
        cardEl.classList.remove('swap');
      }, 220);
    } else {
      cardEl.innerHTML = cardHTML(t);
      reflectionEl.innerHTML = cardHTML(t);
    }
    dotsEl.querySelectorAll('.ref3d-dot').forEach((d,i)=> d.classList.toggle('active', i===current));
  }

  TESTIMONIALS.forEach((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ref3d-dot';
    b.setAttribute('aria-label', `Témoignage ${i+1}`);
    b.addEventListener('click', () => { render(i, true); resetTimer(); });
    dotsEl.appendChild(b);
  });

  stage.querySelector('.ref3d-prev').addEventListener('click', () => { render(current - 1, true); resetTimer(); });
  stage.querySelector('.ref3d-next').addEventListener('click', () => { render(current + 1, true); resetTimer(); });

  function resetTimer(){
    clearInterval(timer);
    timer = setInterval(() => render(current + 1, true), 6000);
  }

  render(0, false);
  resetTimer();

  // Léger effet de parallaxe 3D au survol (desktop uniquement)
  const viewport = stage.querySelector('.ref3d-viewport');
  viewport.addEventListener('pointermove', (e) => {
    if (window.innerWidth < 760) return;
    const rect = viewport.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    cardEl.style.transform = `rotateX(${4 - py * 6}deg) rotateY(${px * 8}deg)`;
  });
  viewport.addEventListener('pointerleave', () => { cardEl.style.transform = ''; });
})();

// ===== CHATBOT "ASSISTANT IRIS" — moteur évolutif =====
(function irisBot(){
  const NAME_KEY = 'iris_visitor_name';
  const VOCAB_KEY = 'iris_bot_vocab';     // sujets déjà "appris" (grandit avec l'usage)
  const VISITS_KEY = 'iris_bot_visits';   // nombre de conversations démarrées

  const visitorName = localStorage.getItem(NAME_KEY) || '';
  let vocab = new Set(JSON.parse(localStorage.getItem(VOCAB_KEY) || '[]'));
  let visits = parseInt(localStorage.getItem(VISITS_KEY) || '0', 10) + 1;
  try { localStorage.setItem(VISITS_KEY, String(visits)); } catch(e){}

  function growVocab(key){
    if(!key) return;
    if(!vocab.has(key)){
      vocab.add(key);
      try { localStorage.setItem(VOCAB_KEY, JSON.stringify([...vocab])); } catch(e){}
    }
  }
  // Niveau du vocabulaire de l'assistant : grandit avec les échanges, comme un enfant qui apprend.
  function vocabLevel(){
    const n = vocab.size;
    if(n < 3) return 1;   // débutant — phrases courtes
    if(n < 7) return 2;   // intermédiaire — un peu plus détaillé
    return 3;              // expérimenté — vocabulaire riche, formulations variées
  }

  // --- Widget DOM ---
  const wrap = document.createElement('div');
  wrap.className = 'iris-bot';
  wrap.innerHTML = `
    <button class="iris-bot-toggle" id="irisBotToggle" aria-label="Ouvrir l'assistant IRIS">
      <svg viewBox="0 0 48 48" width="26" height="26" fill="none"><path d="M24 6c9.9 0 18 7.2 18 16 0 3-1 5.8-2.8 8.2L41 40l-9.4-2.7C29 38.4 26.5 39 24 39c-9.9 0-18-7.2-18-17S14.1 6 24 6z" stroke="currentColor" stroke-width="2"/><circle cx="17" cy="21" r="2" fill="currentColor"/><circle cx="24" cy="21" r="2" fill="currentColor"/><circle cx="31" cy="21" r="2" fill="currentColor"/></svg>
      <span class="iris-bot-badge" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8"/></svg>
      </span>
    </button>
    <div class="iris-bot-panel" id="irisBotPanel">
      <div class="iris-bot-head">
        <div class="iris-bot-head-info">
          <span class="iris-bot-dot"></span>
          <div><strong>Assistant IRIS</strong><small id="irisBotStatus">Répond en quelques secondes</small></div>
        </div>
        <button class="iris-bot-close" id="irisBotClose" aria-label="Fermer">✕</button>
      </div>
      <div class="iris-bot-messages" id="irisBotMessages"></div>
      <div class="iris-bot-quick" id="irisBotQuick"></div>
      <form class="iris-bot-input" id="irisBotForm">
        <input type="text" id="irisBotInput" placeholder="Écrivez votre question…" autocomplete="off">
        <button type="submit" aria-label="Envoyer">→</button>
      </form>
    </div>
  `;
  document.body.appendChild(wrap);

  const panel = document.getElementById('irisBotPanel');
  const toggle = document.getElementById('irisBotToggle');
  const closeBtn = document.getElementById('irisBotClose');
  const messagesEl = document.getElementById('irisBotMessages');
  const quickEl = document.getElementById('irisBotQuick');
  const form = document.getElementById('irisBotForm');
  const input = document.getElementById('irisBotInput');
  const statusEl = document.getElementById('irisBotStatus');

  toggle.addEventListener('click', ()=>{ panel.classList.toggle('open'); if(panel.classList.contains('open')) input.focus(); });
  closeBtn.addEventListener('click', ()=> panel.classList.remove('open'));

  function addMsg(text, from){
    const div = document.createElement('div');
    div.className = 'iris-msg ' + (from==='bot' ? 'iris-msg-bot' : 'iris-msg-user');
    div.innerHTML = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function addTyping(){
    const div = document.createElement('div');
    div.className = 'iris-msg iris-msg-bot iris-typing';
    div.id = 'irisTyping';
    div.innerHTML = '<span></span><span></span><span></span>';
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  function botSay(text, delay){
    const t = addTyping();
    return new Promise(res=>{
      setTimeout(()=>{
        t.remove();
        addMsg(text, 'bot');
        res();
      }, delay || 500 + Math.random()*450);
    });
  }

  function setQuickReplies(options){
    quickEl.innerHTML = '';
    options.forEach(opt=>{
      const b = document.createElement('button');
      b.type='button'; b.className='iris-chip'; b.textContent = opt.label;
      b.addEventListener('click', ()=>{ addMsg(opt.label,'user'); respond(opt.intent); });
      quickEl.appendChild(b);
    });
  }

  const MAIN_MENU = [
    {label:'Nos services', intent:'services'},
    {label:'Nos réalisations', intent:'realisations'},
    {label:'Direct & interviews', intent:'direct'},
    {label:'Tarifs & paiement', intent:'tarifs'},
    {label:'Comment ça marche', intent:'process'},
    {label:'Rejoindre le réseau', intent:'reseau'},
    {label:'Parler à un humain', intent:'humain'},
  ];

  // ===========================================================================
  // 🔧 ZONE DE MISE À JOUR RAPIDE DU VOCABULAIRE — le site évolue souvent,
  // l'assistant doit suivre. Pour ajouter/actualiser un sujet après une
  // modification du site :
  //   1) Si le sujet doit apparaître dans le menu principal, ajoutez une ligne
  //      à MAIN_MENU ci-dessus : {label:'Texte du bouton', intent:'maCle'}.
  //   2) Ajoutez ou modifiez un bloc dans INTENTS ci-dessous :
  //      { key:'maCle', kws:['mot1','mot2', ...], reply:[courte, moyenne, longue], quick:[...] }
  //      — kws : tous les mots-clés (sans accents, le bot normalise) qui doivent
  //        déclencher cette réponse.
  //      — reply : exactement 3 formulations, de la plus courte à la plus riche
  //        (le bot choisit automatiquement selon son "niveau de vocabulaire").
  //      — quick : les boutons de suggestion affichés après la réponse.
  //   3) Aucune autre étape : pas de build, pas de redémarrage — le fichier
  //      script.js est chargé tel quel sur chaque page.
  // ===========================================================================

  // Chaque intention porte 3 formulations (le bot choisit selon son niveau de vocabulaire,
  // qui grandit avec le nombre de sujets déjà abordés — comme un enfant qui enrichit son langage).
  const INTENTS = [
    { key:'services', kws:['service','site','application','app','mobile','logiciel','jeu','plateforme','offre','activite','solution'],
      reply:[
        `Nous faisons des sites, applications, logiciels, jeux et plateformes. Détails ici : <a href="services.html">Services</a>.`,
        `IRIS CORP connecte les meilleurs informaticiens à vos projets : <strong>sites web</strong>, <strong>applications mobiles</strong>, <strong>logiciels métiers</strong>, <strong>jeux vidéo</strong> et <strong>plateformes</strong>. Voyez le détail sur <a href="services.html">Services</a>.`,
        `Notre réseau couvre l'ensemble du spectre numérique — du site vitrine à la plateforme métier complexe, en passant par les applications mobiles, les logiciels de gestion et le jeu vidéo. Chaque brief est confié au profil le plus pertinent. La page <a href="services.html">Services</a> détaille chaque offre.`,
      ],
      quick:[{label:'Voir les tarifs',intent:'tarifs'},{label:'Démarrer un projet',intent:'demarrer'}] },
    { key:'realisations', kws:['realisation','projet livre','exemple','portfolio','reference','deja fait','cas'],
      reply:[
        `Oui, on a des exemples. Regardez <a href="realisations.html">Réalisations</a>.`,
        `Nous avons déjà accompagné plusieurs structures — logiciels métiers, plateformes, applications. Un aperçu sur <a href="realisations.html">Réalisations</a>.`,
        `Le réseau IRIS CORP a livré des projets variés — d'un tableau de bord santé sur mesure à des plateformes complètes. La page <a href="realisations.html">Réalisations</a> présente une sélection de cas concrets, avec le contexte et l'apport de chaque solution.`,
      ],
      quick:[{label:'Voir la galerie créative',intent:'creations'},{label:'Démarrer un projet',intent:'demarrer'}] },
    { key:'creations', kws:['video','image','galerie','catalogue','creation','arbre','3d'],
      reply:[
        `On a une galerie 3D. Voir <a href="creations.html">Créations</a>.`,
        `Une galerie interactive vous attend : un arbre 3D de vidéos et une constellation d'images. Rendez-vous sur <a href="creations.html">Créations</a>.`,
        `Nous avons imaginé un espace à part pour explorer notre univers visuel : un arbre tridimensionnel dont chaque fruit ouvre une vidéo, et une constellation d'illustrations animées. Une manière plus sensible de découvrir IRIS CORP — direction <a href="creations.html">Créations</a>.`,
      ],
      quick: MAIN_MENU },
    { key:'direct', kws:['direct','live','interview','streaming','stream','diffusion','carte du monde','carte mondiale','flux','legende','legendes','statistique','statistiques','tableau de bord','dashboard','bandeau','lower third','quartier','mobilite'],
      reply:[
        `Oui ! Studio live, mode interview, carte mondiale et légendes de l'IT : voir <a href="direct.html">Direct</a>.`,
        `Notre page <a href="direct.html">Direct</a> réunit un studio de diffusion façon réseau social avec tableau de bord de statistiques, un mode interview au bandeau éditable, une carte mondiale des flux IT et une galerie des pionniers de l'informatique.`,
        `La page <a href="direct.html">Direct</a> regroupe quatre espaces : un <strong>studio live</strong> façon réseau social avec un tableau de bord de statistiques détaillé (pays, appareil, métier, durée de visionnage, réseau, langue…), un <strong>mode interview</strong> qui bascule automatiquement entre un, deux ou plusieurs intervenants avec un bandeau éditable en direct, une <strong>carte mondiale</strong> des flux de demande et de mobilité des informaticiens jusqu'au niveau des quartiers, et un <strong>défilé des légendes</strong> qui ont marqué l'histoire de l'informatique.`,
      ],
      quick:[{label:'Voir la page Direct',intent:'__nav_direct__'},{label:'Rejoindre le réseau',intent:'reseau'}] },
    { key:'tarifs', kws:['tarif','prix','cout','payer','paiement','devis','budget','argent','money','momo','combien'],
      reply:[
        `Chaque projet a un devis sur mesure. Voir <a href="tarifs.html">Tarifs</a>.`,
        `Le tarif dépend de la complexité et des délais — c'est toujours établi sur devis. Nous acceptons Orange Money, MTN MoMo et virement bancaire. Détails : <a href="tarifs.html">Tarifs & Paiement</a>.`,
        `Chaque projet est unique, donc le tarif est établi <strong>sur devis</strong>, en fonction de la complexité, du périmètre fonctionnel et des délais souhaités. Nous acceptons <strong>Orange Money</strong>, <strong>MTN MoMo</strong> et le <strong>virement bancaire (UBA)</strong>, avec des modalités d'acompte définies ensemble. Tous les détails : <a href="tarifs.html">Tarifs & Paiement</a>.`,
      ],
      quick:[{label:'Demander un devis',intent:'demarrer'},{label:'Voir les moyens de paiement',intent:'moyens'}] },
    { key:'moyens', kws:['orange money','mtn','virement','iban','banque','uba','compte'],
      reply:[
        `Orange Money : ${IRIS_CONFIG.orangeMoney} · MTN MoMo : ${IRIS_CONFIG.mtnMomo} · IBAN UBA : ${IRIS_CONFIG.bank.iban}.`,
        `Moyens de paiement acceptés :<br>• Orange Money : <strong>${IRIS_CONFIG.orangeMoney}</strong><br>• MTN MoMo : <strong>${IRIS_CONFIG.mtnMomo}</strong><br>• Virement UBA : <strong>${IRIS_CONFIG.bank.iban}</strong> (${IRIS_CONFIG.bank.holder})`,
        `Voici l'ensemble de nos moyens de paiement :<br>• Orange Money : <strong>${IRIS_CONFIG.orangeMoney}</strong><br>• MTN MoMo : <strong>${IRIS_CONFIG.mtnMomo}</strong><br>• Virement UBA : <strong>${IRIS_CONFIG.bank.iban}</strong> (${IRIS_CONFIG.bank.holder})<br>Les modalités d'acompte et de solde sont toujours définies ensemble, lors du devis, pour rester adaptées à votre trésorerie.`,
      ],
      quick:[{label:'Demander un devis',intent:'demarrer'}] },
    { key:'process', kws:['marche','fonctionne','etape','processus','comment','deroul'],
      reply:[
        `4 étapes : besoin, sélection du profil, réalisation, suivi après livraison.`,
        `En 4 étapes : <strong>1)</strong> vous exprimez votre besoin, <strong>2)</strong> nous sélectionnons le bon profil, <strong>3)</strong> la réalisation est encadrée, <strong>4)</strong> nous accompagnons après livraison. Détails sur <a href="a-propos.html#approche">notre approche</a>.`,
        `Notre méthode tient en quatre temps forts : d'abord l'écoute de votre besoin, sans jargon technique imposé ; ensuite la sélection du profil le plus adapté dans notre réseau, local ou international ; puis une réalisation rigoureusement encadrée jusqu'à la livraison ; et enfin un accompagnement après-livraison, pour que la solution vive et évolue avec vous. Détail complet sur <a href="a-propos.html#approche">notre approche</a>.`,
      ],
      quick:[{label:'Démarrer un projet',intent:'demarrer'}] },
    { key:'reseau', kws:['rejoindre','freelance','informaticien','developpeur','reseau','mission','travailler','emploi','job','recrut'],
      reply:[
        `Informaticien ? Rejoignez notre réseau : <a href="reseau.html">Rejoindre le réseau</a>.`,
        `Vous êtes informaticien ? Rejoignez notre réseau et accédez à des missions flexibles, locales et internationales. Postulez sur <a href="reseau.html">Rejoindre le réseau</a>.`,
        `Si vous êtes développeur, designer ou tout autre profil IT, notre réseau vous ouvre des missions flexibles — au Cameroun comme à l'international — sans les contraintes d'un poste salarié classique. La candidature se fait en quelques minutes sur <a href="reseau.html">Rejoindre le réseau</a>.`,
      ],
      quick:[{label:'Postuler maintenant',intent:'postuler'}] },
    { key:'ressources', kws:['cahier des charges', 'cahier', 'modele', 'ressource', 'document', 'gabarit', 'brief'],
      reply:[
        `Des modèles gratuits sont là : <a href="ressources.html">Ressources</a>.`,
        `Vous pouvez télécharger un modèle de cahier des charges gratuit, adapté à votre type de projet, sur <a href="ressources.html">Ressources</a>.`,
        `Pour vous aider à formaliser votre besoin avant même de nous écrire, nous mettons à disposition cinq modèles de cahier des charges gratuits — site internet, e-commerce, application mobile, logiciel métier, plateforme web. Retrouvez-les sur <a href="ressources.html">Ressources</a>.`,
      ],
      quick: MAIN_MENU },
    { key:'demarrer', kws:['demarrer','commencer','projet','devis','commander','lancer'],
      reply:[
        `Le plus simple : WhatsApp ou le formulaire de contact.`,
        `Parfait ! Le plus rapide est d'en discuter directement sur WhatsApp, ou de remplir le formulaire de la page <a href="contact.html">Contact</a>.`,
        `Très bien, allons-y. La façon la plus rapide de démarrer est d'échanger directement avec notre équipe sur WhatsApp, ou de remplir le formulaire dédié sur la page <a href="contact.html">Contact</a> — nous revenons vers vous avec le bon profil et une première estimation.`,
      ],
      quick:[{label:'Ouvrir WhatsApp',intent:'humain'},{label:'Aller au formulaire',intent:'formulaire'}] },
    { key:'postuler', kws:[],
      reply:[
        `Direction <a href="reseau.html">Rejoindre le réseau</a>.`,
        `Rendez-vous sur la page <a href="reseau.html">Rejoindre le réseau</a> pour envoyer votre candidature en quelques clics.`,
        `Rendez-vous sur la page <a href="reseau.html">Rejoindre le réseau</a> : le formulaire de candidature est court et vous pouvez y préciser vos domaines de compétence et vos disponibilités.`,
      ],
      quick: MAIN_MENU },
    { key:'formulaire', kws:[],
      reply:[
        `Voir <a href="contact.html">Contact</a>.`,
        `Direction la page <a href="contact.html">Contact</a> — le formulaire ne prend qu'une minute.`,
        `Direction la page <a href="contact.html">Contact</a> — le formulaire ne prend qu'une minute et s'ouvre directement dans WhatsApp, déjà pré-rempli avec votre message.`,
      ],
      quick: MAIN_MENU },
    { key:'humain', kws:['humain','appeler','telephone','whatsapp','parler','contact','urgent','equipe'],
      reply:[
        `Je vous transfère sur WhatsApp (${IRIS_CONFIG.waDisplay}) 👇`,
        `Je vous transfère vers notre équipe sur WhatsApp (${IRIS_CONFIG.waDisplay}) — cliquez ci-dessous 👇`,
        `Je vous mets directement en relation avec un membre de notre équipe sur WhatsApp (${IRIS_CONFIG.waDisplay}) — cliquez ci-dessous, la conversation s'ouvre déjà amorcée 👇`,
      ],
      quick:[{label:'💬 Ouvrir WhatsApp', intent:'__wa__'}] },
    { key:'salutation', kws:['bonjour','salut','hello','bonsoir','hey','cc','coucou'],
      reply:[
        `Bonjour 👋 Que puis-je faire pour vous ?`,
        `Bonjour 👋 Je suis l'assistant IRIS, je peux vous renseigner sur nos services, notre page Direct, nos tarifs, notre fonctionnement ou comment rejoindre notre réseau. Que souhaitez-vous savoir ?`,
        `Bonjour, ravi de vous retrouver 👋 Je suis l'assistant IRIS — au fil de nos échanges, j'apprends à mieux répondre. Je peux vous parler de nos services, de nos réalisations, de notre studio Direct (live, interviews, carte mondiale), de nos tarifs, de notre fonctionnement, ou vous orienter vers notre réseau d'informaticiens. Par où commence-t-on ?`,
      ],
      quick: MAIN_MENU },
    { key:'merci', kws:['merci','thanks','top','cool','parfait','super'],
      reply:[`Avec plaisir 😊`, `Avec plaisir 😊 Autre chose ?`, `Avec grand plaisir 😊 N'hésitez pas si une autre question vous vient — je suis là.`],
      quick: MAIN_MENU },
  ];

  function normalize(s){
    return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  }

  // Détection simple du prénom : "je m'appelle X" / "je suis X" / "moi c'est X"
  function detectName(text){
    const m = normalize(text).match(/(?:je m'?appelle|je suis|moi c'?est)\s+([a-zA-Z\-]{2,20})/);
    return m ? m[1] : null;
  }

  function matchIntent(text){
    const t = normalize(text);
    let best=null, bestScore=0;
    for(const intent of INTENTS){
      let score=0;
      intent.kws.forEach(k=>{ if(t.includes(normalize(k))) score++; });
      if(score>bestScore){ bestScore=score; best=intent; }
    }
    return bestScore>0 ? best : null;
  }

  function pickReply(intent){
    const level = vocabLevel();
    const idx = Math.min(level-1, intent.reply.length-1);
    return intent.reply[idx];
  }

  async function respond(intentKey){
    if(intentKey === '__wa__'){
      window.open(waLink("Bonjour IRIS CORP, j'aimerais échanger avec un membre de l'équipe."), '_blank');
      await botSay(`Je vous ai ouvert la conversation WhatsApp. À très vite ! 👋`, 400);
      setQuickReplies(MAIN_MENU);
      return;
    }
    if(intentKey === '__nav_direct__'){
      await botSay(`Direction <a href="direct.html">la page Direct</a> 🎥`, 350);
      window.location.href = 'direct.html';
      return;
    }
    const intent = INTENTS.find(i=>i.key===intentKey);
    if(intent){
      growVocab(intent.key);
      statusEl.textContent = `Vocabulaire : ${vocab.size} sujet${vocab.size>1?'s':''} appris`;
      await botSay(pickReply(intent));
      setQuickReplies(intent.quick || MAIN_MENU);
    }
  }

  async function handleUserText(text){
    const name = detectName(text);
    if(name){
      const clean = name.charAt(0).toUpperCase()+name.slice(1);
      try { localStorage.setItem(NAME_KEY, clean); } catch(e){}
      await botSay(`Enchanté, ${clean} 😊 Je m'en souviendrai pour nos prochains échanges.`);
      setQuickReplies(MAIN_MENU);
      return;
    }
    const intent = matchIntent(text);
    if(intent){
      respond(intent.key);
    } else {
      const level = vocabLevel();
      const fallback = level >= 3
        ? `Cette question sort un peu de ce que je maîtrise pour l'instant 🤔 — mon vocabulaire s'enrichit avec chaque échange, mais là je préfère vous mettre en relation directe avec notre équipe sur WhatsApp, ou vous proposer un sujet ci-dessous.`
        : `Je n'ai pas encore la réponse à ça 🤔 Je vous propose d'en parler directement avec notre équipe sur WhatsApp, ou choisissez un sujet ci-dessous.`;
      await botSay(fallback);
      setQuickReplies([{label:'💬 Ouvrir WhatsApp', intent:'__wa__'}, ...MAIN_MENU.slice(0,3)]);
    }
  }

  form.addEventListener('submit', e=>{
    e.preventDefault();
    const val = input.value.trim();
    if(!val) return;
    addMsg(val, 'user');
    input.value='';
    handleUserText(val);
  });

  // Message d'accueil — s'adapte au visiteur (prénom connu, nombre de visites, vocabulaire déjà acquis)
  setTimeout(async ()=>{
    statusEl.textContent = vocab.size ? `Vocabulaire : ${vocab.size} sujet${vocab.size>1?'s':''} appris` : 'Répond en quelques secondes';
    let greeting;
    if(visitorName){
      greeting = `Re-bonjour ${visitorName} 👋 Content de vous retrouver. Je suis l'assistant IRIS — sur quoi puis-je vous aider aujourd'hui ?`;
    } else if(visits > 1){
      greeting = `Bonjour 👋 Je suis l'assistant IRIS. Nos échanges précédents m'ont permis d'apprendre ${vocab.size} sujet${vocab.size>1?'s':''} — je suis prêt à vous aider encore mieux aujourd'hui.`;
    } else {
      greeting = `Bonjour 👋 Je suis <strong>l'assistant IRIS</strong>. Je peux vous renseigner sur nos services, nos réalisations, nos tarifs & moyens de paiement, notre fonctionnement, ou vous aider à rejoindre notre réseau d'informaticiens.`;
    }
    await botSay(greeting, 600);
    setQuickReplies(MAIN_MENU);
  }, 500);
})();
