
    const THEMES = [
      { nom: "Rose poudré", p: "#d88c9a", c: "#fbeff1", f: "#fff8f9", o: "#b56576", oc: "#f7e3e7" },
      { nom: "Violet lilas", p: "#9d81ba", c: "#f3eef8", f: "#faf7fc", o: "#765898", oc: "#eae1f3" },
      { nom: "Jaune poussin", p: "#d4a338", c: "#fdf6e2", f: "#fffdf5", o: "#b0821e", oc: "#faeed0" },
      { nom: "Orange doux", p: "#e08e6d", c: "#fcf0eb", f: "#fff9f6", o: "#c26d4b", oc: "#f8e3da" },
      { nom: "Rouge clair", p: "#d96b6b", c: "#fbecec", f: "#fff7f7", o: "#b34b4b", oc: "#f7dcdc" },
      { nom: "Vert sauge", p: "#7da88b", c: "#eef5f0", f: "#f7fbf8", o: "#568265", oc: "#dfece3" },
      { nom: "Vert forêt", p: "#4e7a62", c: "#e6efe9", f: "#f4f9f6", o: "#335844", oc: "#d6e4dc" },
      { nom: "Bleu clair doux", p: "#6ba3be", c: "#ebf4f8", f: "#f6fbfe", o: "#477f9b", oc: "#dcebf2" },
      { nom: "Bleu foncé doux", p: "#546e8a", c: "#eaeff4", f: "#f5f8fb", o: "#39506a", oc: "#dae2eb" },
      { nom: "Marron châtaigne doux", p: "#9c7a65", c: "#f4efec", f: "#faf7f5", o: "#7a5945", oc: "#e9e0da" }
    ];


    const DEFAULT_SYMPTOMES = ["⚡ Crampes", "🤕 Migraine", "🌡️ Fièvre", "🥱 Fatigue", "🧱 Constipation", "💧 Diarrhée", "👙 Seins sensibles", "🤢 Nausées", "✨ Acné"];
    const DEFAULT_HUMEURS = ["😌 Sereine", "😰 Stress", "🧠 Fatigue mentale", "🤩 Excitation", "😤 Irritabilité", "😢 Tristesse", "🔋 Énergie ++"];
    const FLUX_NIVEAUX = ["Aucun", "💧 Spotting", "🩸 Léger", "🩸🩸 Moyen", "🩸🩸🩸 Abondant"];
    const JOURS_SEM = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

    let db = JSON.parse(localStorage.getItem('mon_cycle_db')) || {};
    let customSymptomes = JSON.parse(localStorage.getItem('mon_cycle_symptomes')) || DEFAULT_SYMPTOMES;
    let customHumeurs = JSON.parse(localStorage.getItem('mon_cycle_humeurs')) || DEFAULT_HUMEURS;
    let themeActuel = parseInt(localStorage.getItem('mon_cycle_theme')) || 0;
    let darkMode = localStorage.getItem('mon_cycle_dark') === 'true';
    let accessMode = localStorage.getItem('mon_cycle_access') === 'true';
    let prenom = localStorage.getItem('mon_cycle_prenom') || "";
    const ICONES_TITRE = ["🌸", "🐝", "🌳", "❤️", "☁️", "☀️", "🌻", "🐱", "🐶", "🦋", "🌙", "✨"];
    let iconeTitre = localStorage.getItem('mon_cycle_icone') || "🌸";
    let dateAffichee = new Date();
    let dateSelectionnee = formatDateISO(new Date());

    Object.keys(db).forEach(k => {
      if (db[k].regles === true && !db[k].flux) db[k].flux = 3;
      if (db[k].flux === undefined) db[k].flux = 0;
    });

    function appliquerTheme(idx) {
      themeActuel = idx;
      localStorage.setItem('mon_cycle_theme', idx);
      const t = THEMES[idx];
      document.documentElement.style.setProperty('--theme', t.p);
      document.documentElement.style.setProperty('--theme-clair', t.c);
      if (!accessMode) {
        document.documentElement.style.setProperty('--vert', t.o);
        document.documentElement.style.setProperty('--vert-clair', darkMode ? 'rgba(255,255,255,0.08)' : t.oc);
      }
      if (!darkMode && !accessMode) document.documentElement.style.setProperty('--theme-fond', t.f);

      const metaTheme = document.getElementById('meta-theme-color');
      if (metaTheme) {
metaTheme.setAttribute('content', accessMode ? '#ffffff' : t.p);
      }

      document.getElementById('palette-themes').innerHTML = THEMES.map((th, i) => 
        `<span class="pastille-theme ${i === idx ? 'actif' : ''}" style="background:${th.p}" title="${th.nom}" onclick="appliquerTheme(${i})"></span>`
      ).join('');
    }



        function toggleDarkMode() {
      darkMode = !darkMode;
      localStorage.setItem('mon_cycle_dark', darkMode);
      document.body.classList.toggle('dark', darkMode);
      document.getElementById('btn-dark').innerText = darkMode ? "☀️ Clair" : "🌙 Sombre";
      if (darkMode && accessMode) toggleAccessMode();
      if (!darkMode && !accessMode) document.documentElement.style.setProperty('--theme-fond', THEMES[themeActuel].f);
      else document.documentElement.style.removeProperty('--theme-fond');
      appliquerTheme(themeActuel);
    }

    function toggleAccessMode() {
      accessMode = !accessMode;
      localStorage.setItem('mon_cycle_access', accessMode);
      document.body.classList.toggle('access', accessMode);
      document.getElementById('btn-access').innerText = accessMode ? "👁️ Standard" : "👁️ Lisibilité +";
      if (accessMode && darkMode) toggleDarkMode();
      appliquerTheme(themeActuel);
    }

    function formatDateISO(d) {
      return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, '0') + "-" + String(d.getDate()).padStart(2, '0');
    }
	
	function parseDateLocale(iso) {
      const [y, m, d] = iso.split('-').map(Number);
      return new Date(y, m - 1, d, 12, 0, 0);
    }

    function togglePaletteCouleurs() {
      const pal = document.getElementById('palette-themes');
      if (!pal) return;
      pal.style.display = pal.style.display === 'flex' ? 'none' : 'flex';
    }

    function sauverDB() {
      localStorage.setItem('mon_cycle_db', JSON.stringify(db));
      rafraichirTout();
    }

    function getJourData(iso) {
      if (!db[iso]) db[iso] = { flux: 0, symptomes: [], humeurs: [], note: "" };
      return db[iso];
    }

    function estPleineLuneFrance(annee, mois, jour) {
      const refPleineLune = Date.UTC(2000, 0, 21, 4, 40);
      const synodique = 29.530588853 * 86400000;
      const debutJourFR = new Date(annee, mois, jour, 0, 0, 0).getTime();
      const finJourFR = new Date(annee, mois, jour, 23, 59, 59).getTime();
      const cycleIndex = Math.round((debutJourFR - refPleineLune) / synodique);
      const instantPleineLune = refPleineLune + cycleIndex * synodique;
      return instantPleineLune >= debutJourFR && instantPleineLune <= finJourFR;
    }

    function analyserCycles() {
      const joursRegles = Object.keys(db).filter(k => db[k].flux > 0).sort();
      let debutsCycles = [];
      for (let i = 0; i < joursRegles.length; i++) {
        if (i === 0 || (parseDateLocale(joursRegles[i]) - parseDateLocale(joursRegles[i - 1])) / 86400000 > 10) {
          debutsCycles.push(joursRegles[i]);
        }
      }
      let durees = [];
      for (let i = 1; i < debutsCycles.length; i++) {
      const d = Math.round((parseDateLocale(debutsCycles[i]) - parseDateLocale(debutsCycles[i - 1])) / 86400000);
        if (d >= 18 && d <= 45) durees.push(d);
      }
      const moyenne = durees.length > 0 ? Math.round(durees.reduce((a, b) => a + b, 0) / durees.length) : 28;
      const dernierDebut = debutsCycles.length > 0 ? debutsCycles[debutsCycles.length - 1] : null;
      return { debutsCycles, moyenne, dernierDebut };
    }

    function calculerPrevisions(analyse) {
      let prev = { regles: [], fertile: [], ovulation: [], prochainesRegles: "--/--", prochaineOvulation: "--/--" };
      if (!analyse.dernierDebut) return prev;
      const base = parseDateLocale(analyse.dernierDebut);
      for (let c = 1; c <= 6; c++) {
        const deb = new Date(base);
        deb.setDate(deb.getDate() + (analyse.moyenne * c));
        if (c === 1) prev.prochainesRegles = deb.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
        for (let r = 0; r < 5; r++) {
          const jr = new Date(deb); jr.setDate(jr.getDate() + r);
          prev.regles.push(formatDateISO(jr));
        }
        const ovu = new Date(deb); ovu.setDate(ovu.getDate() - 14);
        prev.ovulation.push(formatDateISO(ovu));
        if (c === 1) prev.prochaineOvulation = ovu.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
        for (let f = -4; f <= 1; f++) {
          const jf = new Date(ovu); jf.setDate(jf.getDate() + f);
          prev.fertile.push(formatDateISO(jf));
        }
      }
      return prev;
    }

    function dessinerCalendrier(prev) {
      const annee = dateAffichee.getFullYear(), mois = dateAffichee.getMonth();
      const nomsMois = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
      document.getElementById('mois-titre').innerText = `${nomsMois[mois]} ${annee}`;
      document.getElementById('cal-jours-noms').innerHTML = JOURS_SEM.map(j => `<div class="cal-jour-nom">${j}</div>`).join('');
      const premierJour = new Date(annee, mois, 1).getDay();
      const decalage = premierJour === 0 ? 6 : premierJour - 1;
      const nbJours = new Date(annee, mois + 1, 0).getDate();
      const aujourdhuiISO = formatDateISO(new Date());
      let html = "<div></div>".repeat(decalage);
      for (let j = 1; j <= nbJours; j++) {
        const iso = `${annee}-${String(mois + 1).padStart(2, '0')}-${String(j).padStart(2, '0')}`;
        const data = db[iso];
        let cl = ["cal-case"];
        if (iso === aujourdhuiISO) cl.push("aujourdhui");
        if (iso === dateSelectionnee) cl.push("selected");
        if (data && data.flux > 0) cl.push(`flux-${data.flux}`);
        else if (prev.regles.includes(iso)) cl.push("regles-prev");
        else if (prev.ovulation.includes(iso)) cl.push("ovulation");
        else if (prev.fertile.includes(iso)) cl.push("fertile");
        const dot = data && (data.symptomes.length || data.humeurs.length || data.note.trim()) ? '<span class="dot"></span>' : '';
        const lune = estPleineLuneFrance(annee, mois, j) ? '<span class="lune-icon" title="Pleine lune">🌕</span>' : '';
             let indicateurHtml = '';
     if (data && data.flux > 0) {
       const svgGoutte = '<svg class="goutte-svg" viewBox="0 0 10 14"><path d="M5 0C5 0 0 6 0 9.5C0 12 2.2 14 5 14C7.8 14 10 12 10 9.5C10 6 5 0 5 0Z"/></svg>';
       if (data.flux === 1) indicateurHtml = '<div class="flux-icons"><span class="spotting-dot"></span></div>';
       else indicateurHtml = `<div class="flux-icons">${svgGoutte.repeat(data.flux - 1)}</div>`;
     } else if (cl.includes('fertile')) {
       indicateurHtml = `<svg class="feuille-fertile" viewBox="0 0 24 24"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/></svg>`;
     }
     html += `<div class="${cl.join(' ')}" onclick="selectionnerJour('${iso}')">${lune}<span>${j}</span>${indicateurHtml}${dot}</div>`;		
}
           document.getElementById('cal-grille').innerHTML = html;
      appliquerEtatFertilite();
    }

let afficherFertilite = localStorage.getItem('mon_cycle_fertilite') !== 'false';
 function toggleFertilite() {
   afficherFertilite = !afficherFertilite;
   localStorage.setItem('mon_cycle_fertilite', afficherFertilite);
   appliquerEtatFertilite();
 }
 function appliquerEtatFertilite() {
   const grille = document.getElementById('cal-grille');
   const btn = document.getElementById('btn-toggle-fertilite');
   if (grille) grille.classList.toggle('masquer-fertilite', !afficherFertilite);
   if (btn) btn.innerText = afficherFertilite ? '🌿 Fertilité : affichée' : '🌿 Fertilité : masquée';
 }



    function selectionnerJour(iso) {
      dateSelectionnee = iso;
      rafraichirTout();
      const data = db[iso];
      // Ouvre le petit pop-up uniquement si ce jour contient déjà des données
      if (data && (data.flux > 0 || data.symptomes.length > 0 || data.humeurs.length > 0 || (data.note && data.note.trim() !== ""))) {
        const d = parseDateLocale(iso);
        document.getElementById('titre-modal-suppr').innerText = "📅 " + d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
        let details = [];
        if (data.flux > 0) details.push(`• Flux : <b>${FLUX_NIVEAUX[data.flux]}</b>`);
        if (data.symptomes.length > 0) details.push(`• Symptômes : ${data.symptomes.join(', ')}`);
        if (data.humeurs.length > 0) details.push(`• Humeurs : ${data.humeurs.join(', ')}`);
        if (data.note && data.note.trim() !== "") details.push(`• Note : <i>"${data.note}"</i>`);
        document.getElementById('resume-modal-suppr').innerHTML = details.join('<br>');
        document.getElementById('modal-suppr').classList.add('ouvert');
      }
    }

    function fermerModal() {
      document.getElementById('modal-suppr').classList.remove('ouvert');
    }

    function modifierEnBas() {
      fermerModal();
      document.getElementById('panneau-saisie').scrollIntoView({ behavior: 'smooth' });
    }

    function effacerJourSelectionne() {
      if (confirm("Supprimer toutes les informations enregistrées pour cette date ?")) {
        delete db[dateSelectionnee];
        sauverDB();
        fermerModal();
      }
    }


    function changerMois(delta) { dateAffichee.setMonth(dateAffichee.getMonth() + delta); rafraichirTout(); }
    function allerAujourdhui() { dateAffichee = new Date(); dateSelectionnee = formatDateISO(new Date()); rafraichirTout(); }
    function setFlux(niveau) { getJourData(dateSelectionnee).flux = niveau; sauverDB(); }

    function toggleTag(type, val) {
      const liste = getJourData(dateSelectionnee)[type];
      const idx = liste.indexOf(val);
      idx > -1 ? liste.splice(idx, 1) : liste.push(val);
      sauverDB();
    }

    function ajouterTagPerso(type, inputId) {
      const inp = document.getElementById(inputId);
      const val = inp.value.trim();
      if (!val) return;
      const label = "🏷️ " + val;
      if (type === 'symptomes' && !customSymptomes.includes(label)) {
        customSymptomes.push(label);
        localStorage.setItem('mon_cycle_symptomes', JSON.stringify(customSymptomes));
      } else if (type === 'humeurs' && !customHumeurs.includes(label)) {
        customHumeurs.push(label);
        localStorage.setItem('mon_cycle_humeurs', JSON.stringify(customHumeurs));
      }
      toggleTag(type, label);
      inp.value = "";
    }

    function sauverNote() {
      if (db[dateSelectionnee] || document.getElementById('note-jour').value.trim() !== "") {
        getJourData(dateSelectionnee).note = document.getElementById('note-jour').value;
        sauverDB();
      }
    }

    function rafraichirStatsSymptomes() {
      const compteur = {};
      Object.values(db).forEach(j => {
        [...(j.symptomes || []), ...(j.humeurs || [])].forEach(tag => {
          compteur[tag] = (compteur[tag] || 0) + 1;
        });
      });
      const tries = Object.entries(compteur).sort((a, b) => b[1] - a[1]).slice(0, 5);
      const div = document.getElementById('liste-stats-symptomes');
      if (tries.length === 0) {
        div.innerHTML = "Notez vos symptômes sur plusieurs jours pour voir vos statistiques ici.";
        return;
      }
      div.innerHTML = tries.map(([nom, nb]) => 
        `<div class="hist-item"><span>${nom}</span><b>${nb} fois</b></div>`
      ).join('');
    }

    const PHASES_INFO = {
      menstruelle: {
        titre: "🩸 Phase menstruelle (Règles)",
        badge: "Jours 1 à 5 env.",
        desc: "La chute des œstrogènes et de la progestérone déclenche l'évacuation de la muqueuse utérine. Une fatigue passagère ou des crampes liées aux prostaglandines sont fréquentes.",
        alim: "Privilégiez les apports en fer (lentilles, pois chiches, viande maigre, épinards) associés à la vitamine C (kiwi, agrumes, poivron) pour faciliter son absorption, ainsi que les oméga-3 (sardines, maquereau, noix) aux effets anti-inflammatoires. Limitez thé et café juste autour des repas (ils freinent l'absorption du fer).",
        act: "Écoutez votre besoin de récupération : marche douce, étirements légers, yoga restauratif, chaleur sur le bas-ventre (bouillotte) et sommeil réparateur."
      },
      folliculaire: {
        titre: "🌱 Phase folliculaire",
        badge: "Après les règles → Ovulation",
        desc: "Sous l'impulsion de la FSH, un follicule ovarien mûrit et la sécrétion d'œstrogènes remonte progressivement, régénérant l'endomètre. L'énergie physique et mentale augmente souvent.",
        alim: "Misez sur des repas frais et équilibrés : protéines variées (œufs, légumineuses, volaille, tofu), légumes verts et crucifères (brocoli, radis), et céréales complètes (quinoa, avoine, sarrasin) pour une énergie stable.",
        act: "Période propice aux activités dynamiques (course, vélo, renforcement musculaire, natation) ainsi qu'aux projets demandant concentration, créativité ou apprentissage."
      },
      ovulatoire: {
        titre: "☀️ Phase ovulatoire",
        badge: "Autour de J14 (variable)",
        desc: "Le pic d'œstrogènes déclenche une hausse rapide de l'hormone lutéinisante (LH), libérant l'ovule. C'est généralement le moment où le tonus et la sociabilité sont à leur maximum.",
        alim: "Favorisez les aliments riches en antioxydants et vitamines (fruits rouges, légumes colorés, amandes, graines de courge riches en zinc) et maintenez une bonne hydratation (1,5 à 2 L d'eau par jour).",
        act: "Idéal pour les sports d'endurance ou collectifs, les sorties, les échanges sociaux et les activités qui demandent de l'élan."
      },
      luteale: {
        titre: "🌙 Phase lutéale (Prémenstruelle)",
        badge: "Après l'ovulation → Règles",
        desc: "Le corps jaune sécrète de la progestérone pour préparer l'utérus. En fin de phase, la baisse hormonale peut entraîner fatigue, irritabilité ou sensibilité (syndrome prémenstruel).",
        alim: "Privilégiez le magnésium (chocolat noir ≥ 70 %, amandes, bananes, céréales complètes), la vitamine B6 et les glucides complexes pour stabiliser la glycémie et limiter les fringales ou la rétention d'eau (modérez le sel et les sucres raffinés).",
        act: "Privilégiez les rythmes apaisants et réguliers : marche en plein air, Pilates, natation tranquille, lecture, écriture et coucher à heure régulière."
      }
    };

    function determinerPhaseActuelle(jourCycle, dureeMoyenne) {
      const jourOvuEstime = Math.max(10, dureeMoyenne - 14);
      if (jourCycle <= 5) return PHASES_INFO.menstruelle;
      if (jourCycle < jourOvuEstime - 1) return PHASES_INFO.folliculaire;
      if (jourCycle <= jourOvuEstime + 1) return PHASES_INFO.ovulatoire;
      return PHASES_INFO.luteale;
    }

    function mettreAJourGuidePhase(analyse) {
      const carte = document.getElementById('carte-phase-guide');
      if (!analyse.dernierDebut) {
        carte.style.display = 'none';
        return;
      }
      const diff = Math.floor((parseDateLocale(formatDateISO(new Date())) - parseDateLocale(analyse.dernierDebut)) / 86400000) + 1;
      if (diff <= 0) {
        carte.style.display = 'none';
        return;
      }

      // Ramène le jour dans la longueur du cycle moyen si les règles suivantes ne sont pas encore saisies
      const jourDansCycle = ((diff - 1) % analyse.moyenne) + 1;
      const phase = determinerPhaseActuelle(jourDansCycle, analyse.moyenne);

      document.getElementById('phase-titre').innerText = phase.titre;
      document.getElementById('phase-jours-badge').innerText = phase.badge;
      document.getElementById('phase-desc').innerText = phase.desc;
      document.getElementById('phase-alim').innerText = phase.alim;
      document.getElementById('phase-act').innerText = phase.act;
      carte.style.display = 'block';
    }


    function rafraichirTout() {
      const analyse = analyserCycles();
      const prev = calculerPrevisions(analyse);
      document.getElementById('stat-moyenne').innerText = analyse.moyenne + " j";
      document.getElementById('stat-prochaines').innerText = prev.prochainesRegles;
      document.getElementById('stat-ovulation').innerText = prev.prochaineOvulation;

      const banner = document.getElementById('jour-cycle-banner');
      if (analyse.dernierDebut) {
        const diff = Math.floor((parseDateLocale(formatDateISO(new Date())) - parseDateLocale(analyse.dernierDebut)) / 86400000) + 1;
        banner.innerText = diff > 0 ? `✨ Aujourd'hui : Jour ${diff} de votre cycle` : `Dernier cycle enregistré : ${analyse.dernierDebut}`;
      } else {
        banner.innerText = "Bienvenue ! Cliquez sur une date pour commencer";
      }
	  
      mettreAJourGuidePhase(analyse);
      dessinerCalendrier(prev);

      const d = parseDateLocale(dateSelectionnee);
      document.getElementById('titre-jour').innerText = "📅 " + d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
      const data = db[dateSelectionnee] || { flux: 0, symptomes: [], humeurs: [], note: "" };

      document.getElementById('flux-selector').innerHTML = FLUX_NIVEAUX.map((lbl, i) => 
        `<button class="flux-btn ${data.flux === i ? 'actif' : ''}" onclick="setFlux(${i})">${lbl}</button>`
      ).join('');

      document.getElementById('liste-symptomes').innerHTML = customSymptomes.map(s => `<span class="tag ${data.symptomes.includes(s) ? 'actif' : ''}" onclick="toggleTag('symptomes', '${s.replace(/'/g, "\\'")}')">${s}</span>`).join('');
      document.getElementById('liste-humeurs').innerHTML = customHumeurs.map(h => `<span class="tag ${data.humeurs.includes(h) ? 'actif' : ''}" onclick="toggleTag('humeurs', '${h.replace(/'/g, "\\'")}')">${h}</span>`).join('');
      document.getElementById('note-jour').value = data.note || "";

      rafraichirStatsSymptomes();

      const hist = document.getElementById('liste-historique');
      if (analyse.debutsCycles.length > 0) {
        hist.innerHTML = analyse.debutsCycles.slice().reverse().map((dt, idx, arr) => {
          const str = parseDateLocale(dt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
          const dur = idx < arr.length - 1 ? `Durée : ${Math.round((parseDateLocale(dt) - parseDateLocale(arr[idx + 1])) / 86400000)} j` : "1er cycle";
          return `<div class="hist-item"><span>Début : <b>${str}</b></span><span>${dur}</span></div>`;
        }).join('');
      } else {
        hist.innerHTML = "Aucun cycle enregistré.";
      }
    }


   

    function importerDonnees(e) {
      const f = e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = ev => {
        try {
          const dataImport = JSON.parse(ev.target.result);
          if (dataImport && dataImport.cycles) {
            db = dataImport.cycles;
            if (dataImport.profil) {
              profil = dataImport.profil;
              localStorage.setItem('mon_cycle_profil', JSON.stringify(profil));
            }
            if (Array.isArray(dataImport.customSymptomes)) {
              customSymptomes = dataImport.customSymptomes;
              localStorage.setItem('mon_cycle_symptomes', JSON.stringify(customSymptomes));
            }
            if (Array.isArray(dataImport.customHumeurs)) {
              customHumeurs = dataImport.customHumeurs;
              localStorage.setItem('mon_cycle_humeurs', JSON.stringify(customHumeurs));
            }
            if (dataImport.prenom !== undefined) {
              prenom = dataImport.prenom;
              localStorage.setItem('mon_cycle_prenom', prenom);
            }
            if (dataImport.iconeTitre) {
              iconeTitre = dataImport.iconeTitre;
              localStorage.setItem('mon_cycle_icone', iconeTitre);
            }
            afficherTitre();
            sauverDB();
            alert("Sauvegarde complète restaurée avec succès !");
          } else {
            db = dataImport;
            sauverDB();
            alert("Données restaurées !");
          }
        } catch {
          alert("Fichier invalide");
        }
      };
      r.readAsText(f);
      e.target.value = '';
    }


    function reinitialiserTout() {
      if (confirm("⚠️ Voulez-vous vraiment effacer tout l'historique et remettre l'application à zéro ?")) {
        db = {};
        localStorage.removeItem('mon_cycle_db');
        rafraichirTout();
      }
    }

    function stopperLectureVocale() {
      window.speechSynthesis.cancel();
      document.getElementById('btn-vocal').innerText = "🔊 Écouter";
      document.getElementById('btn-vocal-stop').style.display = "none";
    }
	
	

    function gererLectureVocale() {
      if (!('speechSynthesis' in window)) { alert("Lecture vocale non supportée."); return; }
      const synth = window.speechSynthesis;
      const btn = document.getElementById('btn-vocal');
      const btnStop = document.getElementById('btn-vocal-stop');
      if (synth.paused) { synth.resume(); btn.innerText = "⏸️ Pause"; return; }
      if (synth.speaking) { synth.pause(); btn.innerText = "▶️ Reprendre"; return; }

      const bannerTexte = document.getElementById('jour-cycle-banner').innerText.replace(/[^\w\sÀ-ÿ':-]/g, '');
      const prochRegles = document.getElementById('stat-prochaines').innerText;
      const prochOvu = document.getElementById('stat-ovulation').innerText;
      const d = parseDateLocale(dateSelectionnee);
      const dateClaire = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
      const data = db[dateSelectionnee] || { flux: 0, symptomes: [], humeurs: [], note: "" };

      let texte = `${bannerTexte}. `;
      if (prochRegles !== "--/--") texte += `Prochaines règles estimées le ${prochRegles}, et ovulation autour du ${prochOvu}. `;
      texte += `Pour le ${dateClaire} : `;
      if (data.flux > 0) texte += `flux ${FLUX_NIVEAUX[data.flux].replace(/[^\w\sÀ-ÿ]/g, '').trim()}. `;
      if (data.symptomes.length > 0) texte += `Symptômes : ${data.symptomes.map(s => s.replace(/[^\w\sÀ-ÿ+-]/g, '').trim()).join(', ')}. `;
      if (data.humeurs.length > 0) texte += `Humeurs : ${data.humeurs.map(h => h.replace(/[^\w\sÀ-ÿ+-]/g, '').trim()).join(', ')}. `;
      if (data.note && data.note.trim() !== "") texte += `Note personnelle : ${data.note}. `;
      if (data.flux === 0 && data.symptomes.length === 0 && data.humeurs.length === 0 && !data.note) texte += `aucune donnée enregistrée ce jour.`;

      const cartePhase = document.getElementById('carte-phase-guide');
      if (cartePhase && cartePhase.style.display !== 'none') {
        const pTitre = document.getElementById('phase-titre').innerText.replace(/[^\w\sÀ-ÿ()'-]/g, '').trim();
        const pDesc = document.getElementById('phase-desc').innerText;
        const pAlim = document.getElementById('phase-alim').innerText;
        const pAct = document.getElementById('phase-act').innerText;
        texte += `Vous êtes actuellement en ${pTitre}. ${pDesc} Côté alimentation : ${pAlim} Côté activités : ${pAct} `;
      }


      const enonce = new SpeechSynthesisUtterance(texte);
      enonce.lang = 'fr-FR';
      enonce.rate = 0.95;
      enonce.onend = stopperLectureVocale;
      enonce.onerror = stopperLectureVocale;

      btn.innerText = "⏸️ Pause";
      btnStop.style.display = "inline-block";
      synth.speak(enonce);
    }

        function afficherTitre() {
      document.getElementById('titre-app').innerText = prenom ? `${iconeTitre} Le Cycle de ${prenom} ✏️` : `${iconeTitre} Mon Cycle Privé ✏️`;
    }

    function changerPrenom() {
      document.getElementById('input-prenom-modal').value = prenom;
      dessinerGrilleIcones();
      document.getElementById('modal-titre').classList.add('ouvert');
    }

    function dessinerGrilleIcones() {
      document.getElementById('grille-icones').innerHTML = ICONES_TITRE.map(ic => 
        `<button type="button" onclick="choisirIcone('${ic}')" style="font-size:1.3rem; padding:6px; border-radius:8px; cursor:pointer; background:${ic === iconeTitre ? 'var(--theme-clair)' : 'transparent'}; border:2px solid ${ic === iconeTitre ? 'var(--theme)' : 'var(--bordure)'};">${ic}</button>`
      ).join('');
    }

    function choisirIcone(ic) {
      iconeTitre = ic;
      dessinerGrilleIcones();
    }

    function fermerModalTitre() {
      document.getElementById('modal-titre').classList.remove('ouvert');
    }

    function sauverTitrePerso() {
      prenom = document.getElementById('input-prenom-modal').value.trim();
      localStorage.setItem('mon_cycle_prenom', prenom);
      localStorage.setItem('mon_cycle_icone', iconeTitre);
      afficherTitre();
      fermerModalTitre();
    }


    if (darkMode) { document.body.classList.add('dark'); document.getElementById('btn-dark').innerText = "☀️ Clair"; }
    if (accessMode) { document.body.classList.add('access'); document.getElementById('btn-access').innerText = "👁️ Standard"; }
    afficherTitre();
        let profil = JSON.parse(localStorage.getItem('mon_cycle_profil')) || { age: "", poids: "", vie: "", sang: "", contra: "", allergies: "" };

    function toggleMenuProfil() {
      const m = document.getElementById('menu-profil-dropdown');
      m.style.display = m.style.display === 'block' ? 'none' : 'block';
    }

        function ouvrirPage(pageId) {
      document.getElementById('menu-profil-dropdown').style.display = 'none';
      document.getElementById('vue-principale').style.display = 'none';
      document.getElementById('page-profil').style.display = 'none';
      document.getElementById('page-securite').style.display = 'none';
      document.getElementById('page-export').style.display = 'none';
      document.getElementById('page-apropos').style.display = 'none';
      document.getElementById('page-aide').style.display = 'none';
      document.getElementById(pageId).style.display = 'block';

      if (pageId === 'page-securite') rafraichirStatutPin();

      if (pageId === 'page-profil') {
        document.getElementById('profil-age').value = profil.age || "";
        document.getElementById('profil-poids').value = profil.poids || "";
        document.getElementById('profil-vie').value = profil.vie || "";
        document.getElementById('profil-sang').value = profil.sang || "";
        document.getElementById('profil-contra').value = profil.contra || "";
        document.getElementById('profil-allergies').value = profil.allergies || "";
      }
    }

    function retourAccueil() {
      document.getElementById('page-profil').style.display = 'none';
      document.getElementById('page-securite').style.display = 'none';
      document.getElementById('page-export').style.display = 'none';
      document.getElementById('page-apropos').style.display = 'none';
      document.getElementById('page-aide').style.display = 'none';
      document.getElementById('vue-principale').style.display = 'block';
    }


    function sauverProfil() {
      profil = {
        age: document.getElementById('profil-age').value,
        poids: document.getElementById('profil-poids').value,
        vie: document.getElementById('profil-vie').value,
        sang: document.getElementById('profil-sang').value,
        contra: document.getElementById('profil-contra').value,
        allergies: document.getElementById('profil-allergies').value
      };
      localStorage.setItem('mon_cycle_profil', JSON.stringify(profil));
      alert("Profil enregistré !");
      retourAccueil();
    }

    function genererContenuSauvegarde() {
      return JSON.stringify({
        version: 2,
        dateExport: new Date().toISOString(),
        profil: profil,
        cycles: db,
        customSymptomes: customSymptomes,
        customHumeurs: customHumeurs,
        prenom: prenom,
        iconeTitre: iconeTitre
      }, null, 2);
    }

    let actionExportEnAttente = null;

    function confirmerActionExport(type) {
      const titreEl = document.getElementById('titre-confirm-export');
      const texteEl = document.getElementById('texte-confirm-export');

      if (type === 'partage') {
        titreEl.innerText = "📤 Envoyer vers Files / Drive";
        texteEl.innerText = "Cette action ouvre le menu de partage de votre téléphone pour enregistrer une copie complète (cycles, profil santé et préférences) :\n\n• Vers Files by Google : sauvegarde en interne sur la mémoire du téléphone (100 % hors cloud, à l'abri d'un nettoyage des cookies Chrome).\n• Vers Google Drive : sauvegarde externe sur votre espace cloud personnel.\n\nVoulez-vous continuer ?";
        actionExportEnAttente = partagerFichierMobile;
      } else if (type === 'json') {
        titreEl.innerText = "⬇️ Télécharger la sauvegarde (.json)";
        texteEl.innerText = "Un fichier technique complet (.json) va être enregistré directement dans le dossier « Téléchargements » de votre appareil.\n\nIl permet de tout restaurer en un clic en cas de nettoyage de Chrome ou de changement de téléphone.\n\nContinuer le téléchargement ?";
        actionExportEnAttente = exporterDonnees;
      } else if (type === 'csv') {
        titreEl.innerText = "📊 Exporter en tableau (.csv)";
        texteEl.innerText = "Vos jours enregistrés vont être convertis en fichier tableau (.csv) dans vos Téléchargements.\n\nVous pourrez l'ouvrir facilement avec Excel, Google Sheets ou Numbers pour consulter ou imprimer votre suivi.\n\nContinuer l'export ?";
        actionExportEnAttente = exporterCSV;
      } else if (type === 'import') {
        titreEl.innerText = "⬆️ Restaurer une sauvegarde";
        texteEl.innerText = "⚠️ Attention : cette action va remplacer les données actuellement enregistrées dans l'application par celles contenues dans votre fichier de sauvegarde (.json).\n\nVoulez-vous choisir le fichier à restaurer ?";
        actionExportEnAttente = () => document.getElementById('import-file').click();
      } else if (type === 'reset') {
        titreEl.innerText = "🗑️ Tout effacer (Remise à zéro)";
        texteEl.innerText = "⚠️ Attention : tout votre historique de cycles, vos symptômes et vos notes vont être définitivement supprimés de cet appareil.\n\nÊtes-vous sûre de vouloir tout effacer ?";
        actionExportEnAttente = () => {
          db = {};
          localStorage.removeItem('mon_cycle_db');
          rafraichirTout();
          alert("Application remise à zéro.");
        };
      }

      document.getElementById('modal-confirm-export').classList.add('ouvert');
    }

    function fermerModalConfirm() {
      document.getElementById('modal-confirm-export').classList.remove('ouvert');
      actionExportEnAttente = null;
    }

    document.getElementById('btn-valider-confirm').addEventListener('click', () => {
      const fn = actionExportEnAttente;
      fermerModalConfirm();
      if (typeof fn === 'function') fn();
    });

    function exporterDonnees() {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([genererContenuSauvegarde()], { type: "application/json" }));
      a.download = `mon_cycle_${formatDateISO(new Date())}.json`;
      a.click();
    }

    function exporterCSV() {
      const dates = Object.keys(db).sort();
      if (dates.length === 0) { alert("Aucune donnée à exporter."); return; }
      const entetes = ["Date", "Intensité du flux", "Symptômes", "Humeurs", "Note personnelle"];
      const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const lignes = dates.map(iso => {
        const j = db[iso];
        return [
          iso,
          FLUX_NIVEAUX[j.flux || 0],
          (j.symptomes || []).join(', '),
          (j.humeurs || []).join(', '),
          j.note || ''
        ].map(esc).join(';');
      });
      const csv = '\uFEFF' + [entetes.join(';'), ...lignes].join('\r\n');
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
      a.download = `mon_cycle_${formatDateISO(new Date())}.csv`;
      a.click();
    }

    async function partagerFichierMobile() {
      const nomFichier = `mon_cycle_sauvegarde.json`;
      const fichier = new File([genererContenuSauvegarde()], nomFichier, { type: "application/json" });
      if (navigator.canShare && navigator.canShare({ files: [fichier] })) {
        try {
          await navigator.share({ files: [fichier], title: "Sauvegarde Mon Cycle Privé", text: "Fichier de sauvegarde de mon suivi de cycle" });
          return;
        } catch (err) {
          if (err.name === 'AbortError') return;
        }
      }
      exporterDonnees();
    }


    async function partagerCodeSource() {
      const codeComplet = "<!DOCTYPE html>\n" + document.documentElement.outerHTML;
      const fichierCode = new File([codeComplet], "mon_cycle_code_source.html", { type: "text/html" });

      if (navigator.canShare && navigator.canShare({ files: [fichierCode] })) {
        try {
          await navigator.share({
            files: [fichierCode],
            title: "Code source - Mon Cycle Privé",
            text: "Voici le code source HTML complet et modifiable de l'application."
          });
          return;
        } catch (err) {}
      }

      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([codeComplet], { type: "text/html" }));
      a.download = "mon_cycle_code_source.html";
      a.click();
      alert("Le fichier mon_cycle_code_source.html a été téléchargé ! Vous pouvez l'envoyer par e-mail ou Bluetooth.");
    }

    appliquerTheme(themeActuel);
    rafraichirTout();
	
	    async function activerProtectionMemoire() {
      const el = document.getElementById('statut-persistance');
      if (!navigator.storage || !navigator.storage.persist) {
        if (el) el.innerText = "Standard (navigateur)";
        return;
      }
      const deja = await navigator.storage.persisted();
      const ok = deja || await navigator.storage.persist();
      if (el) {
        el.innerText = ok
          ? "🔒 Verrouillée (protégée contre le nettoyage auto)"
          : "🔓 Standard (pensez à exporter régulièrement)";
      }
    }
    activerProtectionMemoire();


    function toggleMenuOptions() {
      const t = document.getElementById('tiroir-options');
      t.style.display = t.style.display === 'flex' ? 'none' : 'flex';
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js');
    }

    // =========================================================
    // CODE PIN OPTIONNEL & SECOURS E-MAIL
    // =========================================================
    function rafraichirStatutPin() {
      const pinActuel = localStorage.getItem('mon_cycle_pin');
      const statutEl = document.getElementById('statut-pin');
      const btnSuppr = document.getElementById('btn-supprimer-pin');
      const btnMail = document.getElementById('btn-mail-pin');
      if (!statutEl) return;

      document.getElementById('input-email-pin').value = localStorage.getItem('mon_cycle_pin_email') || "";
      document.getElementById('input-secours-pin').value = localStorage.getItem('mon_cycle_pin_secours') || "";

      if (pinActuel) {
        statutEl.innerText = "🔒 Activé (code à 4 chiffres actif)";
        btnSuppr.style.display = "block";
        btnMail.style.display = "block";
      } else {
        statutEl.innerText = "🔓 Désactivé (accès libre)";
        btnSuppr.style.display = "none";
        btnMail.style.display = "none";
      }
    }

    function enregistrerPin() {
      const val = document.getElementById('input-nouveau-pin').value.trim();
      const email = document.getElementById('input-email-pin').value.trim();
      const secours = document.getElementById('input-secours-pin').value.trim();
      if (!/^\d{4}$/.test(val)) return alert("Veuillez saisir exactement 4 chiffres (ex : 1234).");

      localStorage.setItem('mon_cycle_pin', val);
      localStorage.setItem('mon_cycle_pin_email', email);
      localStorage.setItem('mon_cycle_pin_secours', secours);
      document.getElementById('input-nouveau-pin').value = "";
      rafraichirStatutPin();

      if (email && confirm("🔒 Code PIN enregistré ! Voulez-vous ouvrir votre messagerie maintenant pour vous l'envoyer en mémo par e-mail ?")) {
        envoyerMemoPinMail();
      } else {
        alert("🔒 Code PIN enregistré !");
      }
    }

    function envoyerMemoPinMail() {
      const pin = localStorage.getItem('mon_cycle_pin');
      const email = localStorage.getItem('mon_cycle_pin_email') || document.getElementById('input-email-pin').value.trim();
      if (!pin) return;
      const sujet = encodeURIComponent("Mémo confidentiel - Code PIN Mon Cycle Privé");
      const corps = encodeURIComponent(`Bonjour,\n\nVoici votre code PIN de secours pour l'application Mon Cycle Privé : ${pin}\n\n(Conservez ce message dans un dossier privé.)`);
      window.location.href = `mailto:${encodeURIComponent(email)}?subject=${sujet}&body=${corps}`;
    }

    function recupererPinOublie() {
      const pin = localStorage.getItem('mon_cycle_pin');
      const email = localStorage.getItem('mon_cycle_pin_email');
      const secours = localStorage.getItem('mon_cycle_pin_secours');
      if (secours) {
        const rep = prompt("Saisissez votre mot-clé de secours pour afficher votre code PIN :");
        if (rep !== null && rep.trim().toLowerCase() === secours.toLowerCase()) {
          alert(`🔓 Votre code PIN est : ${pin}`);
          return;
        } else if (rep !== null) {
          alert("Mot-clé incorrect.");
        }
      }
      if (email) alert(`💡 Vérifiez votre boîte mail (${email}) : recherchez « Mémo confidentiel - Code PIN Mon Cycle Privé ».`);
      else alert("Aucun mot-clé ni e-mail de secours n'avait été configuré.");
    }

    function desactiverPin() {
      if (confirm("Voulez-vous vraiment désactiver le verrouillage par code PIN ?")) {
        localStorage.removeItem('mon_cycle_pin');
        localStorage.removeItem('mon_cycle_pin_email');
        localStorage.removeItem('mon_cycle_pin_secours');
        rafraichirStatutPin();
        alert("🔓 Code PIN désactivé.");
      }
    }

    function verifierPinSaisi(val) {
      const pinSauve = localStorage.getItem('mon_cycle_pin');
      const errEl = document.getElementById('erreur-pin');
      if (val.length < 4) { errEl.innerText = ""; return; }
      if (val === pinSauve) {
        document.getElementById('ecran-verrouillage').style.display = 'none';
        document.getElementById('input-verif-pin').value = "";
        errEl.innerText = "";
      } else {
        errEl.innerText = "Code incorrect, réessayez.";
        document.getElementById('input-verif-pin').value = "";
      }
    }

    // =========================================================
    // FERMETURE DU SPLASH SCREEN & NOTICE DE BIENVENUE
    // =========================================================
    function fermerBienvenue() {
      localStorage.setItem('mon_cycle_bienvenue_vu', 'true');
      document.getElementById('ecran-bienvenue')?.classList.remove('ouvert');
    }

    if (localStorage.getItem('mon_cycle_pin')) {
      const lock = document.getElementById('ecran-verrouillage');
      if (lock) lock.style.display = 'flex';
    }

    setTimeout(() => {
      const splash = document.getElementById('splash-screen');
      if (splash) {
        splash.classList.add('cache');
        setTimeout(() => splash.remove(), 650);
      }
      if (!localStorage.getItem('mon_cycle_bienvenue_vu')) {
        document.getElementById('ecran-bienvenue')?.classList.add('ouvert');
      }
    }, 1500);
