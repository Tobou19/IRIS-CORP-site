// Initialise les scènes WebGL présentes sur la page, avec repli silencieux si WebGL indisponible.
import { initHeroScene, initWorldGlobe } from './three-scene.js';

const WORLD_MARKERS = [
  { name: 'Douala (siège)', country: 'Cameroun', lat: 4.05, lon: 9.70, category: 'siege', desc: "Notre siège social et point d'ancrage : c'est de Douala que le réseau IRIS CORP coordonne chaque mission." },
  { name: 'Yaoundé', country: 'Cameroun', lat: 3.87, lon: 11.52, category: 'afrique', desc: 'Capitale politique du Cameroun — vivier de talents en développement logiciel et en gestion de projets institutionnels.' },
  { name: 'Abidjan', country: "Côte d'Ivoire", lat: 5.36, lon: -4.03, category: 'afrique', desc: "Hub numérique ouest-africain, riche en développeurs mobiles et en experts fintech." },
  { name: 'Dakar', country: 'Sénégal', lat: 14.72, lon: -17.47, category: 'afrique', desc: 'Écosystème startup dynamique — designers UI/UX et ingénieurs cloud.' },
  { name: 'Lagos', country: 'Nigéria', lat: 6.52, lon: 3.38, category: 'afrique', desc: "L'une des plus grandes scènes tech d'Afrique — développeurs full-stack et data scientists." },
  { name: 'Nairobi', country: 'Kenya', lat: -1.29, lon: 36.82, category: 'afrique', desc: "Silicon Savannah — forte expertise en mobile money et en solutions cloud." },
  { name: 'Le Caire', country: 'Égypte', lat: 30.04, lon: 31.24, category: 'afrique', desc: 'Pôle historique du développement logiciel en Afrique du Nord.' },
  { name: 'Paris', country: 'France', lat: 48.86, lon: 2.35, category: 'international', desc: 'Accès à des architectes logiciels et consultants IT expérimentés pour les projets complexes.' },
  { name: 'Montréal', country: 'Canada', lat: 45.50, lon: -73.57, category: 'international', desc: 'Expertise en jeux vidéo, IA et intelligence artificielle appliquée.' },
  { name: 'Dubaï', country: 'Émirats Arabes Unis', lat: 25.20, lon: 55.27, category: 'international', desc: 'Passerelle vers les marchés du Golfe — plateformes e-commerce et cybersécurité.' },
];
const HQ = { lat: 4.05, lon: 9.70 };
const CAT_LABEL = { siege: 'Siège', afrique: 'Réseau Afrique', international: 'Réseau international' };

function boot() {
  const preset = document.body.getAttribute('data-hero-preset') || 'core';
  if (document.getElementById('network')) initHeroScene('network', { preset });
  if (document.getElementById('networkSmall')) initHeroScene('networkSmall', { preset: 'core' });

  const globeCanvas = document.getElementById('worldGlobe');
  if (globeCanvas) {
    const tooltip = document.getElementById('globeTooltip');
    const card = document.getElementById('globeCard');
    const zoomHint = document.getElementById('globeZoomHint');

    function closeCard(){ if (card) card.classList.remove('show'); }

    const handle = initWorldGlobe('worldGlobe', WORLD_MARKERS, {
      hq: HQ,
      onHover(hit) {
        if (!tooltip) return;
        if (hit) {
          tooltip.textContent = hit.data.name;
          tooltip.style.left = hit.x + 'px';
          tooltip.style.top = hit.y + 'px';
          tooltip.classList.add('show');
        } else {
          tooltip.classList.remove('show');
        }
      },
      onClick(hit) {
        if (!card) return;
        if (!hit) { closeCard(); return; }
        const m = hit.data;
        card.innerHTML = `
          <button type="button" class="globe-card-close" aria-label="Fermer">✕</button>
          <span class="globe-card-cat cat-${m.category}">${CAT_LABEL[m.category] || ''}</span>
          <h4>${m.name}</h4>
          <p class="globe-card-country">${m.country || ''}</p>
          <p class="globe-card-desc">${m.desc || ''}</p>
        `;
        card.classList.add('show');
        card.querySelector('.globe-card-close').addEventListener('click', closeCard);
      },
      onZoom(level) {
        if (!zoomHint) return;
        zoomHint.textContent = level > 0.35 ? 'Vue rapprochée — cliquez un point pour la zone' : 'Vue mondiale — molette ou pincement pour zoomer';
      }
    });
    document.querySelectorAll('.legend-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        chip.classList.toggle('active');
        if (handle) handle.setVisible(chip.dataset.cat, chip.classList.contains('active'));
      });
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
