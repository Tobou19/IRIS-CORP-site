import { initVideoTree } from './tree-scene.js';
import { initImageConstellation } from './star-scene.js';

const VIDEOS = [
  { label: 'Le pont numérique', title: 'Le pont numérique', desc: "Une présentation animée de la mission d'IRIS CORP : relier compétences et besoins numériques au Cameroun et à l'international." },
  { label: 'Créer un site en 4 étapes', title: 'Créer un site en 4 étapes', desc: "Un explainer visuel sur notre méthode, du premier échange jusqu'à la mise en ligne." },
  { label: "L'e-commerce en Afrique", title: "L'e-commerce en Afrique", desc: 'Un tour d\'horizon des opportunités du commerce en ligne sur le continent, illustré en motion design.' },
  { label: 'Rejoindre le réseau', title: 'Rejoindre le réseau', desc: 'Le témoignage (recréé) d\'un informaticien freelance sur les missions accessibles via IRIS CORP.' },
  { label: 'Applications mobiles, mode d\'emploi', title: "Applications mobiles, mode d'emploi", desc: 'Les grandes étapes de conception d\'une application mobile, expliquées simplement.' },
  { label: 'Sécuriser son activité', title: 'Sécuriser son activité en ligne', desc: 'Les bons réflexes de cybersécurité pour une petite structure qui se digitalise.' },
  { label: 'Cloud, mode d\'emploi', title: 'Le cloud expliqué simplement', desc: 'Ce que le cloud change concrètement pour une entreprise camerounaise.' },
  { label: "L'IA au service des PME", title: "L'intelligence artificielle au service des PME", desc: "Des cas d'usage concrets de l'IA pour automatiser des tâches répétitives." },
  { label: 'Notre réseau en chiffres', title: 'Notre réseau en chiffres', desc: 'Une infographie animée sur la portée locale et internationale du réseau IRIS CORP.' },
  { label: 'Du besoin au devis', title: 'Du besoin au devis', desc: 'Comment un simple message WhatsApp devient un devis clair en quelques échanges.' },
];

const IMAGES = [
  { label: 'Réseau', title: 'Réseau', desc: 'Une interprétation visuelle du maillage de compétences IRIS CORP.' },
  { label: 'Cybersécurité', title: 'Cybersécurité', desc: 'Motif circuit évoquant la protection des systèmes numériques.' },
  { label: 'Cloud', title: 'Cloud', desc: "Illustration abstraite de l'infrastructure cloud." },
  { label: 'Mobile', title: 'Mobile', desc: 'Représentation graphique des usages mobiles.' },
  { label: 'Données', title: 'Données', desc: 'Motif inspiré des flux de données et tableaux de bord.' },
  { label: 'Innovation', title: 'Innovation', desc: "Composition géométrique évoquant l'innovation numérique." },
  { label: 'Collaboration', title: 'Collaboration', desc: "Illustration du travail en réseau, à distance." },
  { label: 'Afrique', title: 'Ancrage africain', desc: "Une évocation graphique de l'ancrage local et panafricain." },
  { label: 'Croissance', title: 'Croissance', desc: 'Motif organique évoquant une expansion continue.' },
  { label: 'Code', title: 'Code', desc: "Interprétation abstraite du code et de la logique logicielle." },
  { label: 'IA', title: 'Intelligence artificielle', desc: "Illustration évoquant les réseaux de neurones." },
  { label: 'Connexion', title: 'Connexion', desc: 'Un nœud du réseau IRIS CORP, stylisé.' },
];

const lightbox = document.getElementById('lightbox');
const lightboxBody = document.getElementById('lightboxBody');
const lightboxClose = document.getElementById('lightboxClose');

function openVideoModal(video){
  lightboxBody.innerHTML = `
    <div class="lb-video-placeholder">
      <svg viewBox="0 0 64 64" width="52" height="52" fill="none"><circle cx="32" cy="32" r="30" stroke="#3FE0D0" stroke-width="2"/><path d="M26 22l18 10-18 10V22z" fill="#3FE0D0"/></svg>
    </div>
    <h3>${video.title}</h3>
    <p>${video.desc}</p>
    <p class="lb-note">Vidéo générée par IA — bientôt disponible dans le catalogue. Soyez averti dès sa sortie :</p>
    <a class="btn btn-fill" target="_blank" rel="noopener" href="https://wa.me/237688758020?text=${encodeURIComponent('Bonjour IRIS CORP, je souhaite être averti à la sortie de la vidéo « '+video.title+' ».')}">Être averti sur WhatsApp</a>
  `;
  lightbox.classList.add('open');
}

function openImageModal(item){
  lightboxBody.innerHTML = `
    <h3>${item.title}</h3>
    <p>${item.desc}</p>
    <p class="lb-note">Illustration générée, recréée dans l'esprit de la charte IRIS CORP.</p>
  `;
  lightbox.classList.add('open');
}

lightboxClose.addEventListener('click', ()=> lightbox.classList.remove('open'));
lightbox.addEventListener('click', (e)=>{ if(e.target === lightbox) lightbox.classList.remove('open'); });

function boot(){
  const treeHandle = initVideoTree('videoTree', VIDEOS, { onSelect: openVideoModal });
  initImageConstellation('imageConstellation', IMAGES, { onSelect: openImageModal });

  const growBtn = document.getElementById('growBtn');
  if(growBtn && treeHandle){
    growBtn.addEventListener('click', ()=>{
      treeHandle.growExtraBranch();
      growBtn.textContent = '🌱 Une branche de plus a poussé';
      setTimeout(()=> growBtn.textContent = '🌱 Faire pousser une branche', 1600);
    });
  } else if(growBtn){
    growBtn.style.display = 'none';
  }
}

if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
