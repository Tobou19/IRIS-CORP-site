/* ===================================================================
   DIRECT-INIT.JS — IRIS LIVE studio, interview mode, world map, runway
   Fully client-side simulation — no backend, no external API calls.
   =================================================================== */
(function(){
  if(!document.getElementById('live')) return; // only run on direct.html

  /* =========================================================
     1. LIVE STUDIO — Instagram-style stream + stats dashboard
     ========================================================= */
  (function liveStudio(){
    const viewerEl   = document.getElementById('igViewerCount');
    const kpiViewers = document.getElementById('kpiViewers');
    const kpiPeak    = document.getElementById('kpiPeak');
    const kpiInter   = document.getElementById('kpiInteractions');
    const kpiRetention = document.getElementById('kpiRetention');
    const kpiWatchTime = document.getElementById('kpiWatchTime');
    const kpiShareRate = document.getElementById('kpiShareRate');
    const dashTimer  = document.getElementById('dashTimer');
    const commentsEl = document.getElementById('igComments');
    const reactionsEl= document.getElementById('igReactions');
    const lineChart  = document.getElementById('dashLineChart');
    const barsEl     = document.getElementById('dashBars');
    const tagsEl     = document.getElementById('dashTags');
    const critListEl = document.getElementById('dashCriteriaList');
    const liveBadge  = document.querySelector('.ig-live-badge');
    const liveToggle = document.getElementById('liveToggle');
    const liveToggleLabel = document.getElementById('liveToggleLabel');
    const liveStatusText = document.getElementById('liveStatusText');

    let viewers = 1248, peak = 2013, seconds = 0, liveOn = true;
    const history = Array.from({length:24},()=> 900 + Math.random()*500);

    const users = ['@aisha_dev','@karim.codes','@fatou_ux','@ivan.cloud','@lea_ai','@moussa_web','@nora.sec','@tariq_data','@sofia.mobile','@yannick_qa'];
    const commentPool = [
      'Super plateau 👏', 'Est-ce que je peux rejoindre le réseau ?', 'Les stats en direct c\'est top !',
      'IRIS CORP toujours au sommet 🔥', 'Le mode interview a l\'air génial', 'Bravo à toute l\'équipe',
      'Je découvre la carte mondiale, incroyable', 'On peut avoir un devis en DM ?', 'Douala representing 🇨🇲',
      'La 3D est vraiment fluide', 'Quelqu\'un sait comment postuler au réseau ?'
    ];

    function pushComment(){
      if(!liveOn) return;
      const u = users[Math.floor(Math.random()*users.length)];
      const c = commentPool[Math.floor(Math.random()*commentPool.length)];
      const div = document.createElement('div');
      div.className = 'ig-comment';
      div.innerHTML = `<b>${u}</b> ${c}`;
      commentsEl.appendChild(div);
      while(commentsEl.children.length > 4) commentsEl.removeChild(commentsEl.firstChild);
    }

    function pushHeart(){
      if(!liveOn) return;
      const h = document.createElement('span');
      h.className = 'ig-heart';
      h.textContent = '❤️';
      h.style.setProperty('--drift', (Math.random()*40-20)+'px');
      reactionsEl.appendChild(h);
      setTimeout(()=> h.remove(), 2700);
    }

    function drawLineChart(){
      const w = 300, h = 110, pad = 6;
      const max = Math.max(...history), min = Math.min(...history);
      const step = (w - pad*2) / (history.length - 1);
      let d = '';
      let area = `M ${pad},${h-pad} `;
      history.forEach((v,i)=>{
        const x = pad + i*step;
        const y = h - pad - ((v-min)/(max-min||1)) * (h-pad*2);
        d += (i===0?'M ':'L ') + x.toFixed(1) + ',' + y.toFixed(1) + ' ';
        area += x.toFixed(1) + ',' + y.toFixed(1) + ' ';
      });
      area += `L ${(pad+(history.length-1)*step).toFixed(1)},${h-pad} Z`;
      lineChart.innerHTML = `
        <defs>
          <linearGradient id="lineFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#17BEB0" stop-opacity="0.35"/>
            <stop offset="100%" stop-color="#17BEB0" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <path d="${area}" fill="url(#lineFill)" stroke="none"/>
        <path d="${d}" fill="none" stroke="#3FE0D0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      `;
    }

    const platforms = [
      {label:'Web', val: 62},
      {label:'Mobile', val: 41},
      {label:'IG', val: 78},
      {label:'WhatsApp', val: 29},
      {label:'LinkedIn', val: 34},
    ];
    function drawBars(){
      barsEl.innerHTML = platforms.map(p=>`
        <div class="dash-bar-col">
          <div class="bar" style="height:${p.val}%"></div>
          <span>${p.label}</span>
        </div>
      `).join('');
    }

    // 10 critères d'analyse — facile à enrichir : ajoutez simplement une clé au-dessous
    // et un bouton correspondant data-crit="votreClé" dans direct.html (#dashTags).
    const criteria = {
      pays: [['Cameroun',34],['Nigéria',18],['France',14],['Côte d\'Ivoire',11],['Canada',9],['Autres',14]],
      appareil: [['Mobile',58],['Desktop',31],['Tablette',11]],
      metier: [['Développeur',37],['Chef de projet',19],['Designer UX/UI',16],['DevOps',14],['Data/IA',14]],
      age: [['18–24',22],['25–34',41],['35–44',24],['45+',13]],
      source: [['Instagram',33],['WhatsApp',27],['Recherche',21],['LinkedIn',19]],
      duree: [['< 1 min',19],['1–5 min',34],['5–15 min',29],['15 min +',18]],
      contenu: [['Démo produit',28],['Interview',24],['Q&A communauté',21],['Coulisses',15],['Lancement',12]],
      reseau: [['4G/5G mobile',47],['Wi-Fi domestique',33],['Fibre bureau',14],['Connexion faible',6]],
      langue: [['Français',52],['Anglais',31],['Pidgin',9],['Autres',8]],
      genre: [['Hommes',56],['Femmes',42],['Non précisé',2]],
    };
    function drawCriteria(key){
      critListEl.innerHTML = criteria[key].map(([label,val])=>`
        <div class="dcl-row"><span>${label}</span><span>${val}%</span></div>
      `).join('');
    }
    tagsEl.addEventListener('click', (e)=>{
      const btn = e.target.closest('.dash-tag');
      if(!btn) return;
      tagsEl.querySelectorAll('.dash-tag').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      drawCriteria(btn.dataset.crit);
    });

    drawLineChart(); drawBars(); drawCriteria('pays');
    for(let i=0;i<3;i++) pushComment();

    function setLiveState(on){
      liveOn = on;
      liveToggle.classList.toggle('on', on);
      liveToggleLabel.textContent = on ? 'Direct en cours — Arrêter' : 'Relancer le direct';
      liveStatusText.textContent = on ? 'En direct depuis 00:' + dashTimer.textContent : 'Direct en pause';
      if(liveBadge){
        liveBadge.style.background = on ? '' : '#4B5468';
        liveBadge.lastChild.textContent = on ? 'DIRECT' : 'EN PAUSE';
      }
    }
    liveToggle.addEventListener('click', ()=> setLiveState(!liveOn));

    setInterval(()=>{
      if(!liveOn) return;
      seconds++;
      const mm = String(Math.floor(seconds/60)).padStart(2,'0');
      const ss = String(seconds%60).padStart(2,'0');
      dashTimer.textContent = seconds < 60 ? String(seconds).padStart(2,'0') : mm+':'+ss;

      viewers += Math.round((Math.random()-0.4) * 40);
      viewers = Math.max(600, viewers);
      peak = Math.max(peak, viewers);
      history.push(viewers); history.shift();

      viewerEl.textContent = viewers.toLocaleString('fr-FR');
      kpiViewers.textContent = viewers.toLocaleString('fr-FR');
      kpiPeak.textContent = peak.toLocaleString('fr-FR');
      kpiInter.textContent = Math.round(70 + Math.random()*50);
      kpiRetention.textContent = Math.round(72 + Math.random()*10) + '%';
      const watchMin = 5 + Math.random()*3;
      kpiWatchTime.textContent = Math.floor(watchMin) + 'm ' + Math.round((watchMin%1)*60) + 's';
      kpiShareRate.textContent = (4.5 + Math.random()*2.5).toFixed(1) + '%';
      drawLineChart();
    }, 2200);

    setInterval(pushComment, 2600);
    setInterval(pushHeart, 1100);
  })();

  /* =========================================================
     2. INTERVIEW MODE — auto layout switch + editable lower third
     ========================================================= */
  (function interviewMode(){
    const toggleBtn = document.getElementById('interviewToggle');
    const toggleLabel = document.getElementById('interviewToggleLabel');
    const statusEl = document.getElementById('interviewStatus');
    const grid = document.getElementById('interviewGrid');
    const tiles = Array.from(grid.querySelectorAll('.interview-tile'));
    const ltTitle = document.getElementById('ltTitle');
    const ltSub = document.getElementById('ltSub');

    const speakerInfo = [
      {name:'Yan T.', role:'Fondateur — IRIS CORP'},
      {name:'Invité·e', role:'Expert Cloud & Cybersécurité'},
      {name:'Invité·e', role:'Développeur·se Full-Stack'},
    ];

    let interviewOn = false;
    let cycleTimer = null;
    let speakerIdx = 0;
    let editing = false;

    ltTitle.addEventListener('focus', ()=> editing = true);
    ltSub.addEventListener('focus', ()=> editing = true);
    ltTitle.addEventListener('blur', ()=> editing = false);
    ltSub.addEventListener('blur', ()=> editing = false);

    function applyLowerThird(idx){
      if(editing) return;
      ltTitle.textContent = speakerInfo[idx].name;
      ltSub.textContent = speakerInfo[idx].role;
    }

    function setLayout(nSpeaking){
      grid.classList.remove('layout-2','layout-3');
      if(nSpeaking === 2) grid.classList.add('layout-2');
      if(nSpeaking >= 3) grid.classList.add('layout-3');
      tiles.forEach((t,i)=>{
        t.classList.toggle('active', i===speakerIdx);
        t.classList.toggle('speaking', i===speakerIdx);
        const mic = t.querySelector('.tile-mic');
        mic.classList.toggle('on', i===speakerIdx);
      });
    }

    function cycleSpeaker(){
      speakerIdx = (speakerIdx + 1) % tiles.length;
      // vary the number of visible frames automatically based on who is speaking
      const layouts = [1,2,3,2];
      const n = layouts[speakerIdx % layouts.length];
      setLayout(n);
      applyLowerThird(speakerIdx);
    }

    toggleBtn.addEventListener('click', ()=>{
      interviewOn = !interviewOn;
      toggleBtn.classList.toggle('on', interviewOn);
      toggleLabel.textContent = interviewOn ? 'Quitter le mode interview' : 'Passer en mode interview';
      statusEl.textContent = interviewOn ? 'Mode interview — bascule automatique active' : 'Mode plateau simple';

      if(interviewOn){
        speakerIdx = 0;
        setLayout(1);
        applyLowerThird(0);
        cycleTimer = setInterval(cycleSpeaker, 3600);
      } else {
        clearInterval(cycleTimer);
        speakerIdx = 0;
        setLayout(1);
        applyLowerThird(0);
      }
    });
  })();

  /* =========================================================
     3. WORLD FLOWS MAP — continents, pays, villes, quartiers,
        domaines & informaticiens en mobilité, animés
     ========================================================= */
  (function worldFlows(){
    const svg = document.getElementById('flowsMap');
    const tooltip = document.getElementById('flowsTooltip');
    const wrap = document.querySelector('.flows-map-wrap');
    const countEl = document.getElementById('flowsCount');
    const demandTotalEl = document.getElementById('flowsDemandTotal');
    const mobileTotalEl = document.getElementById('flowsMobileTotal');
    const domainBarsEl = document.getElementById('flowsDomainBars');
    const panelEl = document.getElementById('flowsPanel');
    const backBtn = document.getElementById('flowsBack');
    const filtersEl = document.getElementById('flowsFilters');
    const searchEl = document.getElementById('flowsSearch');

    const fdContinent = document.getElementById('fdContinent');
    const fdCity = document.getElementById('fdCity');
    const fdCountry = document.getElementById('fdCountry');
    const fdDemand = document.getElementById('fdDemand');
    const fdMobility = document.getElementById('fdMobility');
    const fdGrowth = document.getElementById('fdGrowth');
    const fdFreelancers = document.getElementById('fdFreelancers');
    const fdDomainBars = document.getElementById('fdDomainBars');
    const fdPeople = document.getElementById('fdPeople');
    const fdNbWrap = document.getElementById('fdNeighborhoodsWrap');
    const fdNeighborhoods = document.getElementById('fdNeighborhoods');

    // Stylised continent / region blobs (approximate positions, not geographic precision)
    const continents = [
      'M120,90 C90,80 70,110 80,150 C60,180 90,220 130,215 C160,240 210,220 205,180 C230,150 210,110 170,105 C160,85 140,80 120,90 Z', // North America
      'M255,270 C240,255 230,290 245,320 C235,360 260,410 285,400 C300,430 320,400 310,360 C325,320 305,280 280,285 C275,265 265,265 255,270 Z', // South America
      'M500,95 C480,85 470,105 480,120 C465,135 480,155 505,150 C520,165 545,150 535,130 C555,120 545,100 520,100 C515,88 508,88 500,95 Z', // Europe
      'M470,175 C450,168 440,190 452,208 C440,235 450,270 475,278 C480,295 500,290 498,270 C512,250 505,220 490,210 C495,195 482,178 470,175 Z', // North/West Africa
      'M480,215 C465,255 470,300 500,320 C505,340 525,335 522,312 C540,290 535,255 515,235 C518,222 495,210 480,215 Z', // Central/East/South Africa
      'M580,150 C565,145 560,165 575,178 C565,195 585,210 605,198 C620,205 635,185 620,170 C625,155 605,145 580,150 Z', // Middle East
      'M660,95 C630,90 615,120 635,140 C610,165 630,205 670,200 C690,225 740,215 745,180 C775,170 780,135 745,120 C750,95 715,80 685,90 C680,80 668,85 660,95 Z', // Central/East Asia
      'M665,205 C650,200 645,220 660,232 C655,250 680,260 695,245 C710,250 720,230 705,218 C705,205 680,198 665,205 Z', // South/SE Asia
      'M830,300 C805,292 790,315 805,335 C795,358 825,375 855,362 C875,368 890,345 875,328 C880,310 855,295 830,300 Z', // Oceania
    ];

    // ---- Reference data ----
    const DOMAINS = ['Développement Web','Mobile','Cybersécurité','Cloud & DevOps','IA & Data','UX/UI Design','Blockchain/Web3','QA & Testing'];
    const FIRST = ['A.','B.','C.','D.','E.','F.','G.','H.','I.','J.','K.','L.','M.','N.','O.','P.','Q.','R.','S.','T.'];
    const SENIOR = ['Junior','Confirmé·e','Senior'];
    const AVAILABLE = [true,true,false];

    function lonlat(lat, lon){ return { x:(lon+180)/360*1000, y:(90-lat)/180*500 }; }
    function seedRand(seed){ let s = seed; return ()=>{ s = (s*9301+49297)%233280; return s/233280; }; }

    // raw = [id, continent, country, city, lat, lon, demandBase, mobility]
    const raw = [
      ['douala','Afrique','Cameroun','Douala',4.05,9.7,96,'sortant',true],
      ['yaounde','Afrique','Cameroun','Yaoundé',3.87,11.52,74,'équilibré'],
      ['lagos','Afrique','Nigéria','Lagos',6.5,3.4,88,'entrant'],
      ['abuja','Afrique','Nigéria','Abuja',9.1,7.5,63,'entrant'],
      ['nairobi','Afrique','Kenya','Nairobi',-1.29,36.8,74,'entrant'],
      ['accra','Afrique','Ghana','Accra',5.6,-0.2,68,'entrant'],
      ['dakar','Afrique','Sénégal','Dakar',14.7,-17.4,65,'équilibré'],
      ['kinshasa','Afrique','RD Congo','Kinshasa',-4.3,15.3,59,'entrant'],
      ['caire','Afrique','Égypte','Le Caire',30.0,31.2,72,'équilibré'],
      ['casablanca','Afrique','Maroc','Casablanca',33.6,-7.6,70,'sortant'],
      ['tunis','Afrique','Tunisie','Tunis',36.8,10.2,61,'sortant'],
      ['johannesburg','Afrique','Afrique du Sud','Johannesburg',-26.2,28.0,77,'équilibré'],
      ['capetown','Afrique','Afrique du Sud','Le Cap',-33.9,18.4,66,'entrant'],
      ['kigali','Afrique','Rwanda','Kigali',-1.9,30.1,57,'entrant'],
      ['abidjan','Afrique','Côte d\u2019Ivoire','Abidjan',5.3,-4.0,71,'équilibré'],

      ['paris','Europe','France','Paris',48.85,2.35,81,'sortant'],
      ['londres','Europe','Royaume-Uni','Londres',51.5,-0.12,89,'sortant'],
      ['berlin','Europe','Allemagne','Berlin',52.5,13.4,80,'sortant'],
      ['lisbonne','Europe','Portugal','Lisbonne',38.7,-9.1,68,'entrant'],
      ['barcelone','Europe','Espagne','Barcelone',41.4,2.2,70,'entrant'],
      ['amsterdam','Europe','Pays-Bas','Amsterdam',52.4,4.9,75,'sortant'],
      ['varsovie','Europe','Pologne','Varsovie',52.2,21.0,73,'sortant'],
      ['kiev','Europe','Ukraine','Kiev',50.45,30.5,62,'sortant'],
      ['stockholm','Europe','Suède','Stockholm',59.3,18.1,71,'sortant'],
      ['milan','Europe','Italie','Milan',45.5,9.2,64,'équilibré'],

      ['newyork','Amérique','États-Unis','New York',40.7,-74.0,85,'sortant'],
      ['sanfrancisco','Amérique','États-Unis','San Francisco',37.8,-122.4,94,'sortant'],
      ['toronto','Amérique','Canada','Toronto',43.7,-79.4,76,'sortant'],
      ['montreal','Amérique','Canada','Montréal',45.5,-73.6,69,'sortant'],
      ['mexico','Amérique','Mexique','Mexico',19.4,-99.1,63,'entrant'],
      ['saopaulo','Amérique','Brésil','São Paulo',-23.5,-46.6,58,'sortant'],
      ['buenosaires','Amérique','Argentine','Buenos Aires',-34.6,-58.4,55,'sortant'],
      ['bogota','Amérique','Colombie','Bogota',4.7,-74.1,52,'entrant'],
      ['santiago','Amérique','Chili','Santiago',-33.4,-70.6,54,'entrant'],

      ['dubai','Moyen-Orient','Émirats arabes unis','Dubaï',25.2,55.3,77,'entrant'],
      ['riyad','Moyen-Orient','Arabie saoudite','Riyad',24.7,46.7,72,'entrant'],
      ['telaviv','Moyen-Orient','Israël','Tel Aviv',32.1,34.8,84,'sortant'],
      ['istanbul','Moyen-Orient','Turquie','Istanbul',41.0,28.9,66,'équilibré'],

      ['bangalore','Asie','Inde','Bangalore',12.97,77.6,93,'entrant'],
      ['mumbai','Asie','Inde','Bombay',19.1,72.9,79,'entrant'],
      ['singapour','Asie','Singapour','Singapour',1.35,103.8,66,'entrant'],
      ['shanghai','Asie','Chine','Shanghai',31.2,121.5,75,'équilibré'],
      ['pekin','Asie','Chine','Pékin',39.9,116.4,73,'équilibré'],
      ['tokyo','Asie','Japon','Tokyo',35.7,139.7,71,'équilibré'],
      ['seoul','Asie','Corée du Sud','Séoul',37.6,127.0,74,'équilibré'],
      ['jakarta','Asie','Indonésie','Jakarta',-6.2,106.8,60,'entrant'],
      ['manille','Asie','Philippines','Manille',14.6,121.0,64,'sortant'],
      ['hanoi','Asie','Vietnam','Hanoï',21.0,105.8,61,'entrant'],

      ['sydney','Océanie','Australie','Sydney',-33.9,151.2,72,'entrant'],
      ['melbourne','Océanie','Australie','Melbourne',-37.8,144.96,67,'entrant'],
      ['auckland','Océanie','Nouvelle-Zélande','Auckland',-36.85,174.76,55,'entrant'],
    ];

    const NEIGHBORHOODS = {
      douala: ['Bonanjo','Akwa','Bonapriso','Bépanda','Deido','Makepe'],
      yaounde: ['Bastos','Centre-ville','Mvog-Mbi','Essos'],
      lagos: ['Yaba','Victoria Island','Lekki','Ikeja'],
    };

    const nodes = raw.map(r=>{
      const [id, continent, country, city, lat, lon, demandBase, mobility, hq] = r;
      const {x,y} = lonlat(lat, lon);
      const rnd = seedRand(Math.abs(Math.round(id.length*97 + city.length*13 + lat*7 + lon*3)) || 1);
      // pick 3 distinct domains deterministically via seeded shuffle (robust, no overflow risk)
      const domainPool = DOMAINS.map((_,i)=>i);
      for(let i = domainPool.length - 1; i > 0; i--){
        const j = Math.floor(rnd() * (i+1));
        [domainPool[i], domainPool[j]] = [domainPool[j], domainPool[i]];
      }
      const domainIdx = domainPool.slice(0,3);
      const domains = domainIdx.map((di,i)=> [DOMAINS[di], Math.max(38, demandBase - i*14 - Math.round(rnd()*8))]);
      const people = Array.from({length:3},(_,i)=>{
        const roleDomain = DOMAINS[domainIdx[i%domainIdx.length]];
        return {
          initials: FIRST[Math.floor(rnd()*FIRST.length)] + city[0],
          role: roleDomain,
          seniority: SENIOR[Math.floor(rnd()*SENIOR.length)],
          available: rnd() > 0.35,
        };
      });
      const growth = Math.round((rnd()*22 + 6) * 10) / 10; // % croissance 12 mois
      const freelancers = Math.round(120 + demandBase * 6 + rnd()*180);
      return { id, continent, country, city, x, y, demand:demandBase, mobility, hq: !!hq, domains, people, neighborhoods: NEIGHBORHOODS[id] || null, growth, freelancers };
    });

    // Mobility routes between select hubs (illustrative)
    const routePairs = [
      ['douala','paris'], ['douala','dubai'], ['lagos','douala'], ['nairobi','dubai'],
      ['bangalore','dubai'], ['montreal','paris'], ['newyork','paris'], ['singapour','bangalore'],
      ['saopaulo','newyork'], ['casablanca','paris'], ['tunis','paris'], ['kigali','nairobi'],
      ['abidjan','douala'], ['telaviv','londres'], ['manille','singapour'], ['mumbai','londres'],
      ['accra','londres'], ['capetown','londres'], ['istanbul','berlin'], ['sydney','singapour'],
    ];
    const nodeById = id => nodes.find(n=>n.id===id);
    const routes = routePairs.filter(([a,b])=> nodeById(a) && nodeById(b));

    function arcPath(a,b){
      const mx = (a.x+b.x)/2, my = (a.y+b.y)/2 - Math.abs(a.x-b.x)*0.18;
      return `M ${a.x},${a.y} Q ${mx},${my} ${b.x},${b.y}`;
    }

    let svgHTML = `<defs>
      <linearGradient id="arcGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#17BEB0"/>
        <stop offset="100%" stop-color="#6C5CE7"/>
      </linearGradient>
    </defs>`;
    svgHTML += `<g class="flows-continents">` + continents.map(d=>`<path class="flows-country" d="${d}"/>`).join('') + `</g>`;
    svgHTML += `<g class="flows-arcs">` + routes.map(([a,b])=>{
      const na = nodeById(a), nb = nodeById(b);
      return `<path class="flows-arc" d="${arcPath(na,nb)}"/>`;
    }).join('') + `</g>`;
    svgHTML += `<g class="flows-nodes">` + nodes.map(n=>{
      const r = 2.4 + n.demand/28;
      return `<g class="flows-node${n.hq?' hq':''}" data-id="${n.id}" data-continent="${n.continent}" transform="translate(${n.x.toFixed(1)},${n.y.toFixed(1)})">
        <circle class="pulse" r="6"/>
        <circle class="core" r="${r.toFixed(1)}"/>
      </g>`;
    }).join('') + `</g>`;
    svg.innerHTML = svgHTML;

    const nodeEls = Array.from(svg.querySelectorAll('.flows-node'));

    function showTip(n){
      const wrapBox = wrap.getBoundingClientRect();
      const pt = svg.createSVGPoint();
      pt.x = n.x; pt.y = n.y;
      const ctm = svg.getScreenCTM();
      const screenPt = pt.matrixTransform(ctm);
      tooltip.style.left = (screenPt.x - wrapBox.left) + 'px';
      tooltip.style.top = (screenPt.y - wrapBox.top) + 'px';
      tooltip.innerHTML = `<b>${n.city}${n.hq?' · Siège':''}</b>
        <div class="ft-row"><span>Pays</span><span>${n.country}</span></div>
        <div class="ft-row"><span>Demande</span><span>${n.demand}/100</span></div>
        <div class="ft-row"><span>Mobilité</span><span>${n.mobility}</span></div>`;
      tooltip.classList.add('show');
    }

    function renderDetail(n){
      panelEl.classList.add('detail');
      fdContinent.textContent = n.continent;
      fdCity.textContent = n.city + (n.hq ? ' — Siège IRIS CORP' : '');
      fdCountry.textContent = n.country;
      fdDemand.textContent = n.demand + '/100';
      fdMobility.textContent = n.mobility.charAt(0).toUpperCase() + n.mobility.slice(1);
      fdGrowth.textContent = '▲ ' + n.growth + '%';
      fdFreelancers.textContent = n.freelancers.toLocaleString('fr-FR') + '+';

      fdDomainBars.innerHTML = n.domains.map(([label,val])=>`
        <div class="fdb-row">
          <span class="fdb-label">${label}</span>
          <div class="fdb-track"><div class="fdb-fill" style="width:${val}%"></div></div>
          <span class="fdb-val">${val}%</span>
        </div>
      `).join('');

      const palette = ['#17BEB0','#6C5CE7','#e76c9c','#3FE0D0','#FF9F5A'];
      fdPeople.innerHTML = n.people.map((p,i)=>`
        <div class="fd-person">
          <div class="fd-avatar" style="background:${palette[i%palette.length]}">${p.initials}</div>
          <div class="fd-person-info">
            <p class="fd-person-name">Informaticien·ne ${p.initials} — ${p.role}</p>
            <p class="fd-person-role">${p.seniority} · ${n.city}</p>
          </div>
          <span class="fd-person-status" style="background:${p.available?'#3FE0A0':'#FF7A7A'}" title="${p.available?'Disponible':'En mission'}"></span>
        </div>
      `).join('');

      if(n.neighborhoods){
        fdNbWrap.style.display = '';
        fdNeighborhoods.innerHTML = n.neighborhoods.map(q=>`<span class="fd-neighborhood">${q}</span>`).join('');
      } else {
        fdNbWrap.style.display = 'none';
      }

      nodeEls.forEach(el=> el.classList.toggle('selected', el.dataset.id === n.id));
    }

    nodeEls.forEach(el=>{
      const n = nodeById(el.dataset.id);
      el.addEventListener('mouseenter', ()=> showTip(n));
      el.addEventListener('mouseleave', ()=> tooltip.classList.remove('show'));
      el.addEventListener('touchstart', ()=> showTip(n), {passive:true});
      el.addEventListener('click', ()=> renderDetail(n));
    });

    backBtn.addEventListener('click', ()=>{
      panelEl.classList.remove('detail');
      nodeEls.forEach(el=> el.classList.remove('selected'));
    });

    // ---- Continent filter ----
    let activeContinent = 'all';
    function applyFilters(){
      const q = searchEl.value.trim().toLowerCase();
      let visible = 0;
      nodeEls.forEach(el=>{
        const n = nodeById(el.dataset.id);
        const matchContinent = activeContinent === 'all' || n.continent === activeContinent;
        const matchSearch = !q || n.city.toLowerCase().includes(q) || n.country.toLowerCase().includes(q);
        const show = matchContinent && matchSearch;
        el.classList.toggle('dim', !show);
        if(show) visible++;
      });
      countEl.textContent = `${visible} ville${visible>1?'s':''} affichée${visible>1?'s':''} sur ${nodes.length}`;
    }
    filtersEl.addEventListener('click', (e)=>{
      const btn = e.target.closest('.flows-filter');
      if(!btn) return;
      filtersEl.querySelectorAll('.flows-filter').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      activeContinent = btn.dataset.continent;
      applyFilters();
    });
    searchEl.addEventListener('input', applyFilters);
    applyFilters();

    // KPI + global domain bars, animated counters
    const domainStats = [
      ['Développement Web', 92, 14], ['Cybersécurité', 84, 21], ['Cloud & DevOps', 79, 18],
      ['IA & Data', 88, 27], ['Mobile', 71, 9], ['UX / UI Design', 63, 11], ['Blockchain/Web3', 47, 6], ['QA & Testing', 58, 8],
    ];
    domainBarsEl.innerHTML = domainStats.map(([label,val,growth])=>`
      <div class="fdb-row">
        <span class="fdb-label">${label}</span>
        <div class="fdb-track"><div class="fdb-fill" style="width:0%" data-target="${val}"></div></div>
        <span class="fdb-val">${val}%</span>
        <span class="fdb-growth">▲${growth}%</span>
      </div>
    `).join('');

    const countriesCount = new Set(nodes.map(n=>n.country)).size;
    const avgGrowth = (nodes.reduce((s,n)=> s+n.growth, 0) / nodes.length).toFixed(1);

    function animateCount(el, target, suffix){
      let cur = 0;
      const step = Math.max(1, Math.round(target/40));
      const t = setInterval(()=>{
        cur += step;
        if(cur >= target){ cur = target; clearInterval(t); }
        el.textContent = cur.toLocaleString('fr-FR') + (suffix||'');
      }, 30);
    }

    const io = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          animateCount(demandTotalEl, 21460, '+');
          animateCount(mobileTotalEl, 6380, '+');
          animateCount(document.getElementById('flowsCountriesTotal'), countriesCount);
          document.getElementById('flowsGrowthTotal').textContent = '▲ ' + avgGrowth + '%';
          domainBarsEl.querySelectorAll('.fdb-fill').forEach(f=>{
            requestAnimationFrame(()=> f.style.width = f.dataset.target + '%');
          });
          io.disconnect();
        }
      });
    }, {threshold:0.3});
    io.observe(document.querySelector('.flows-panel'));
  })();

  /* =========================================================
     4. RUNWAY OF TECH LEGENDS — historical pioneers showcase
     ========================================================= */
  (function legendsRunway(){
    const track = document.getElementById('runwayTrack');

    const legends = [
      {name:'Ada Lovelace', role:'Première algorithmicienne', era:'1815–1852', c1:'#6C5CE7', c2:'#17BEB0'},
      {name:'Charles Babbage', role:'Machine analytique', era:'1791–1871', c1:'#17BEB0', c2:'#1A233E'},
      {name:'Alan Turing', role:'Fondateur de l\'informatique', era:'1912–1954', c1:'#3FE0D0', c2:'#6C5CE7'},
      {name:'Grace Hopper', role:'Inventrice du compilateur', era:'1906–1992', c1:'#e76c9c', c2:'#6C5CE7'},
      {name:'Margaret Hamilton', role:'Logicielle de vol Apollo', era:'1936–', c1:'#17BEB0', c2:'#e76c9c'},
      {name:'Dennis Ritchie', role:'Créateur du langage C', era:'1941–2011', c1:'#6C5CE7', c2:'#3FE0D0'},
      {name:'Ken Thompson', role:'Co-créateur d\'Unix', era:'1943–', c1:'#1A233E', c2:'#17BEB0'},
      {name:'Radia Perlman', role:'Architecte des réseaux', era:'1951–', c1:'#e76c9c', c2:'#17BEB0'},
      {name:'Tim Berners-Lee', role:'Inventeur du Web', era:'1955–', c1:'#3FE0D0', c2:'#1A233E'},
      {name:'Linus Torvalds', role:'Créateur de Linux', era:'1969–', c1:'#17BEB0', c2:'#6C5CE7'},
      {name:'Katherine Johnson', role:'Calculs orbitaux NASA', era:'1918–2020', c1:'#6C5CE7', c2:'#e76c9c'},
      {name:'Shigeru Miyamoto', role:'Pionnier du jeu vidéo', era:'1952–', c1:'#17BEB0', c2:'#3FE0D0'},
    ];

    function silhouetteSVG(c1, c2, i){
      return `<svg viewBox="0 0 100 200" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="rg${i}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/>
        </linearGradient></defs>
        <ellipse cx="50" cy="26" rx="16" ry="18" fill="url(#rg${i})"/>
        <path d="M50 44 C24 44 14 70 16 110 L20 190 L40 190 L44 120 L50 130 L56 120 L60 190 L80 190 L84 110 C86 70 76 44 50 44 Z" fill="url(#rg${i})"/>
      </svg>`;
    }

    function card(l, i){
      return `<div class="runway-figure">
        <div class="runway-silhouette">${silhouetteSVG(l.c1,l.c2,i)}</div>
        <p class="runway-name">${l.name}</p>
        <p class="runway-role">${l.role}</p>
        <p class="runway-era">${l.era}</p>
      </div>`;
    }

    // duplicate list for seamless infinite-loop scroll
    const doubled = legends.concat(legends);
    track.innerHTML = doubled.map((l,i)=> card(l,i)).join('');
  })();

})();
