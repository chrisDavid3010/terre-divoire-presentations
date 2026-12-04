(() => {
  const $ = id => document.getElementById(id);
  const icons = {
    phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>',
    tablet:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M19 11v2"/>',
    desktop:'<rect x="4" y="3" width="16" height="13" rx="1.5"/><path d="M4 16l-3 4h22l-3-4M10 20h4"/>',
    rotate:'<path d="M20 9a8 8 0 1 0 0 7M20 3v6h-6"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    moon:'<path d="M21 13a9 9 0 1 1-10-10 7.3 7.3 0 0 0 10 10Z"/>',
    prev:'<path d="m14 6-6 6 6 6"/>',next:'<path d="m10 6 6 6-6 6"/>',
    chevron:'<path d="m6 9 6 6 6-6"/>',
  };
  const ico = name=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;
  const iframe = $('telephone');
  const contexte=$('contextuelle');
  const mondeB06=$('monde-b06');
  const coqueB06=$('coque-b06');
  const apercuB06=$('apercu-b06');
  const stage = $('planche');
  const cadreUniversel = $('universal-display');
  const composition = cadreUniversel.firstElementChild;
  const tailleReference = getComputedStyle(cadreUniversel);
  const largeurReference = parseFloat(tailleReference.getPropertyValue('--reference-largeur'));
  const hauteurReference = parseFloat(tailleReference.getPropertyValue('--reference-hauteur'));
  const largeurUtile = parseFloat(tailleReference.getPropertyValue('--reference-largeur-utile'));
  let echelleAffichage = 1;
  const logementCadre = stage.querySelector('.cadre-simule');
  // Largeur de composition et ratio du contour calibré propre à chaque format.
  const formatsLogiques = {
    portrait:[360,947,1948], paysage:[720,1948,947],
    tablette:[790,740,530], ordinateur:[980,868,597],
  };
  const explications = $('explications');
  const gauche=explications.querySelector('.gauche');
  const droite=explications.querySelector('.droite');
  const traits=stage.querySelector('svg');
  const index=$('screen-index');
  const compteur=$('counter');
  const storage='td-r41d:tdi-navigation-v43-portrait';
  let prefs={};
  try { prefs=JSON.parse(sessionStorage.getItem(storage))||{}; } catch {}
  const lireRoute=()=>ecransV43.find(e=>location.hash===`#${e.slug}`)?.slug;
  const optionsDirectes=new URLSearchParams(location.search);
  const formatDirect=optionsDirectes.get('jeu');
  const entreesDirectes=new Map([
    ['smartphone','paysage-exploration'],['tablette','tablette-exploration'],['ordinateur','ordinateur-exploration']
  ]);
  const depart=lireRoute()||entreesDirectes.get(formatDirect)||ecransV43.find(e=>e.slug===prefs.chapitre)?.slug;
  const themeDepart=prefs.theme==='light'?'light':'dark';
  let info=prefs.info===true;
  const dernier={portrait:'accueil',paysage:'paysage-exploration',tablette:'tablette-exploration',
    ordinateur:'ordinateur-exploration',...prefs.dernier};
  let orientationTelephone=prefs.orientationTelephone==='paysage'?'paysage':'portrait';
  const coque=stage.querySelector('.coque');
  const sourceCoque=coque.getAttribute('src');
  let contexteEtat={bloque:false,notes:[]};
  let hoteContexte;
  let orientationIndex;
  const contexteActif=()=>vueHorizontale(cadre.chapitre)==='paysage-contexte';
  const bloque=()=>cadre.bloque || contexteActif()&&contexteEtat.bloque;
  const envoyerContexte=d=>contexte.contentWindow.postMessage(d,'*');
  const appareil=()=>appareilV44(cadre);
  const liste=()=>ecransV43.filter(e=>appareilV44(e)===appareil());
  let cadre={chapitre:'accueil',nom:'Accueil Fusion',theme:'dark',bloque:true,notes:[]};
  let initialisation=false;
  let restaurerTheme=false;
  let enCours=null;
  let compteurMessages=0;
  let dessin=0;
  const format=n=>String(n).padStart(2,'0');
  const position=()=>liste().findIndex(e=>e.slug===cadre.chapitre);
  const transmettre=d=>iframe.contentWindow.postMessage(d,'*');
  function memoriser() {
    try { sessionStorage.setItem(storage,JSON.stringify({info,theme:cadre.theme,chapitre:cadre.chapitre,dernier,orientationTelephone})); } catch {}
  }

  for(const bouton of ['phone','tablet','desktop','rotate','prev','next']) $(bouton).innerHTML=ico(bouton);
  $('info').innerHTML=ico('info');
  let lignes=[];
  function reconstruireIndex() {
    orientationIndex=appareil();
    index.replaceChildren();
    lignes=liste().map((e,i)=>{
    const li=document.createElement('li');
    const b=document.createElement('button');
    b.type='button';
    const numero=document.createElement('span');
    numero.className='num';
    numero.textContent=format(i+1);
    numero.setAttribute('aria-hidden','true');
    b.append(numero,e.nom);
    b.addEventListener('click',()=>{
      fermerIndex(true);
      demander('navigation',{slug:e.slug},true);
    });
    li.append(b);
    index.append(li);
      return b;
    });
  }

  function dimensionnerB06(){
    if(!stage.hasAttribute('data-physique-b06'))return;
    const surface=iframe.parentElement;
    const largeurHote=surface.clientWidth;
    const hauteurHote=surface.clientHeight;
    const [largeur,l,h]=formatsLogiques.portrait;
    const hauteur=largeur*h/l;
    const echelle=Math.min(.92*hauteurHote/hauteur,.42*largeurHote/largeur);
    const x=largeurHote-largeur*echelle-Math.min(30,.038*largeurHote);
    const y=(hauteurHote-hauteur*echelle)/2;
    const dimensions={
      '--b06-x':x+'px','--b06-y':y+'px',
      '--b06-largeur':largeur*echelle+'px','--b06-hauteur':hauteur*echelle+'px',
      '--b06-ouverture-x':(x+largeur*.045406547*echelle)+'px',
      '--b06-ouverture-y':(y+hauteur*.0184804928*echelle)+'px',
      '--b06-echelle':String(echelle),
    };
    for(const [cle,valeur] of Object.entries(dimensions))stage.style.setProperty(cle,valeur);
  }
  function afficherPhysique(actif,decor){
    stage.toggleAttribute('data-physique-b06',actif);
    for(const el of [mondeB06,coqueB06,apercuB06])el.hidden=!actif;
    if(actif&&typeof decor==='string')mondeB06.srcdoc=decor;
    apercuB06.disabled=bloque();
    dimensionnerB06();
    demanderDessin();
  }
  function themeMondeB06(){
    if(mondeB06.hidden)return;
    const scene=mondeB06.contentDocument?.querySelector('#scene');
    if(!scene)return;
    scene.dataset.theme=cadre.theme;
    const image=scene.querySelector('img.quartier-r5-image');
    const source=image?.dataset[cadre.theme];
    if(source&&image.getAttribute('src')!==source)image.src=source;
  }
  mondeB06.addEventListener('load',themeMondeB06);
  apercuB06.addEventListener('click',()=>transmettre({type:'v44:b06-apercu'}));

  const conseilRotation=entreesDirectes.has(formatDirect)&&formatDirect!=='ordinateur'
    ?document.createElement('span'):null;
  if(conseilRotation){
    conseilRotation.className='orientation-directe';
    conseilRotation.setAttribute('role','status');
    conseilRotation.textContent='Tournez votre appareil en paysage pour jouer.';
    $('orientation').after(conseilRotation);
  }
  function synchroniserOrientationDirecte(){
    if(conseilRotation)conseilRotation.hidden=!cadre.paysage||innerWidth>=innerHeight;
  }
  addEventListener('resize',synchroniserOrientationDirecte);

  function controls() {
    if(orientationIndex!==appareil()) reconstruireIndex();
    const i=position();
    synchroniserOrientationDirecte();
    const indisponible=bloque()||enCours!==null;
    apercuB06.disabled=indisponible;
    const total=liste().length;
    const etaitVisible=!contexte.hidden;
    const tournait=stage.hasAttribute('data-paysage')!==Boolean(cadre.paysage);
    replanifierComposition();
    const tablette=appareil()==='tablette';
    const ordinateur=appareil()==='ordinateur';
    const image=tablette?sourceCoque.replace('IMG_6432','IMG_6435')
      :ordinateur?sourceCoque.replace('IMG_6432','IMG_6437'):sourceCoque;
    contexte.hidden=!contexteActif();
    const rendreFusionVisible=iframe.hidden&&!contexteActif();
    iframe.hidden=contexteActif();
    // Une bascule rapide peut garder la même taille entre deux observations de l’iframe.
    if(rendreFusionVisible) requestAnimationFrame(()=>{
      if(!iframe.hidden) transmettre({type:'v43:mesure'});
    });
    stage.toggleAttribute('data-paysage',Boolean(cadre.paysage));
    stage.toggleAttribute('data-tablette',tablette);
    stage.toggleAttribute('data-ordinateur',ordinateur);
    stage.classList.toggle('interaction',tablette);
    stage.classList.toggle('monde',ordinateur);
    ajusterCadre();
    dimensionnerB06();
    stage.setAttribute('aria-label',ordinateur?'Ordinateur interactif':tablette?'Tablette paysage interactive':'Téléphone interactif');
    if(coque.getAttribute('src')!==image) coque.src=image;
    if(tournait&&!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      stage.querySelector('.appareil').animate([{opacity:.65,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:260,easing:'ease-out'});
    }
    $('scenario-radar').hidden=vueHorizontale(cadre.chapitre)!=='paysage-radar';
    $('scenario-signal').hidden=vueHorizontale(cadre.chapitre)!=='paysage-signal';
    for(const k of ['etape-radar','guidage-radar','topologie-radar','epingle-radar','type-signal','declencher-signal']) $(k).disabled=indisponible;
    if(cadre.radar){
      $('etape-radar').value=cadre.radar.etape;
      $('guidage-radar').value=cadre.radar.guidage;
      $('topologie-radar').value=cadre.radar.topologie;
      $('epingle-radar').checked=cadre.radar.epingle;
    }
    $('orientation').textContent=ordinateur?'Ordinateur':tablette?'Tablette / Paysage':cadre.paysage?'Téléphone / Paysage':'Téléphone / Portrait';
    $('rotate').hidden=hoteB06(appareil());
    const libelleRotation=cadre.paysage?'Passer en portrait':'Passer en paysage';
    $('rotate').disabled=indisponible;
    $('rotate').setAttribute('aria-pressed',String(Boolean(cadre.paysage)));
    $('rotate').setAttribute('aria-label',libelleRotation);
    $('rotate').title=libelleRotation;
    for(const [id,actif] of [['phone',!hoteB06(appareil())],['tablet',tablette],['desktop',ordinateur]]){
      $(id).setAttribute('aria-pressed',String(actif));
      $(id).disabled=actif||indisponible;
    }
    if(!etaitVisible&&contexteActif()) {
      envoyerContexte({type:'v43:theme-contexte',theme:cadre.theme});
      envoyerContexte({type:'v43:info',active:info});
    }
    if(contexteActif()&&hoteContexte!==appareil()){
      hoteContexte=appareil();
      envoyerContexte({type:'v44:hote-contexte',appareil:hoteContexte});
    }
    $('prev').disabled=indisponible||i===0;
    $('next').disabled=indisponible||i===total-1;
    compteur.disabled=indisponible;
    $('theme').disabled=indisponible;
    $('info').disabled=!initialisation;
    const label=info?'Masquer les explications':'Afficher les explications';
    $('info').setAttribute('aria-pressed',String(info));
    $('info').setAttribute('aria-label',label);
    $('info').title=label;
    const clair=cadre.theme==='light';
    const themeLabel=clair?'Activer le thème sombre':'Activer le thème clair';
    $('theme').title=themeLabel;
    $('theme').setAttribute('aria-label',themeLabel);
    $('theme').setAttribute('aria-pressed',String(clair));
    if ($('theme').dataset.icone!==String(clair)) {
      $('theme').dataset.icone=String(clair);
      $('theme').innerHTML=ico(clair?'moon':'sun');
    }
    const contenu=`${format(i+1)} <span class="total">/ ${format(total)}</span> ${ico('chevron')}`;
    if (compteur.dataset.position!==i+'/'+total) {
      compteur.dataset.position=i+'/'+total;
      compteur.innerHTML=contenu;
    }
    compteur.setAttribute('aria-label',`Index des écrans, ${i+1} sur ${total}`);
    lignes.forEach((b,j)=>b.setAttribute('aria-current',String(i===j)));
    if(cadre.nom) $('title').textContent=contexteActif()?'Interface contextuelle':cadre.nom;
    if(indisponible) fermerIndex();
  }

  function demander(type,options,ajouter=false) {
    if (bloque()||enCours||(type==='navigation'&&options.slug===cadre.chapitre)) return;
    const id=++compteurMessages;
    enCours={id,type,ajouter,slug:options.slug};
    if(type==='navigation') {
      cadre.notes=[];
      explications.hidden=true;
      traits.hidden=true;
    }
    controls();
    transmettre({type:'v43:'+type,id,...options});
  }

  function route(rendre) {
    if(location.hash===`#${cadre.chapitre}`) return;
    history[rendre?'pushState':'replaceState'](null,'',`#${cadre.chapitre}`);
  }

  function fermerIndex(focus=false) {
    if(index.hidden) return;
    index.hidden=true;
    compteur.setAttribute('aria-expanded','false');
    if(focus) compteur.focus({preventScroll:true});
  }

  compteur.addEventListener('click',()=>{
    if(enCours) return;
    if(!index.hidden) return fermerIndex(true);
    index.hidden=false;
    compteur.setAttribute('aria-expanded','true');
    lignes[position()].focus({preventScroll:true});
    lignes[position()].scrollIntoView({block:'nearest'});
  });
  addEventListener('keydown',e=>{
    if(index.hidden) return;
    if(e.key==='Escape') {
      e.preventDefault();
      fermerIndex(true);
    } else if(index.contains(document.activeElement) && ['ArrowDown','ArrowUp','Home','End'].includes(e.key)) {
      e.preventDefault();
      const i=lignes.indexOf(document.activeElement);
      const d=e.key==='Home'?0:e.key==='End'?lignes.length-1:Math.max(0,Math.min(lignes.length-1,i+(e.key==='ArrowDown'?1:-1)));
      lignes[d].focus({preventScroll:true});
      lignes[d].scrollIntoView({block:'nearest'});
    }
  });
  document.addEventListener('click',e=>{
    if(!e.target.closest('.indexwrap')) fermerIndex(!e.target.closest('button,a'));
  });
  iframe.addEventListener('focus',()=>fermerIndex());
  addEventListener('hashchange',()=>{
    const slug=lireRoute()||'accueil';
    if(bloque() || enCours) route(false);
    else demander('navigation',{slug});
  });
  for(const [id,delta] of [['prev',-1],['next',1]]) $(id).addEventListener('click',()=>{
    const e=liste()[position()+delta];
    if(e) demander('navigation',{slug:e.slug},true);
  });
  function scenario(action,valeur){ transmettre({type:'v44:scenario',action,valeur}); }
  for (const k of ['etape','guidage','topologie','epingle']) {
    const champ=$(k+'-radar');
    champ.addEventListener('change',()=>scenario(k,champ.type==='checkbox'?champ.checked:champ.value));
  }
  $('declencher-signal').addEventListener('click',()=>scenario('declencher',$('type-signal').value));

  $('rotate').addEventListener('click',()=>{
    fermerIndex();
    demander('navigation',{slug:cadre.paysage?dernier.portrait:dernier.paysage},true);
  });
  $('tablet').addEventListener('click',()=>{
    fermerIndex();
    demander('navigation',{slug:dernier.tablette},true);
  });
  $('phone').addEventListener('click',()=>{
    fermerIndex();
    demander('navigation',{slug:dernier[orientationTelephone]},true);
  });
  $('desktop').addEventListener('click',()=>{
    fermerIndex();
    demander('navigation',{slug:dernier.ordinateur},true);
  });
  $('theme').addEventListener('click',()=>demander('theme',{theme:cadre.theme==='light'?'dark':'light'}));
  $('info').addEventListener('click',()=>{
    info=!info;
    cadre.notes=[];
    controls();
    memoriser();
    demanderDessin();
    transmettre({type:'v43:info',active:info});
    envoyerContexte({type:'v43:info',active:info});
  });

  const svg=(name,attrs,text)=>{
    const node=document.createElementNS('http://www.w3.org/2000/svg',name);
    for(const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
    if(text) node.textContent=text;
    return node;
  };

  function construireSchema() {
    dessin=0;
    const visible=contexteActif()?contexte:iframe;
    const lecture=contexteActif()?contexteEtat:cadre;
    const dalle=lecture.dalle;
    const aLaBonneTaille=dalle && Math.abs(dalle.largeur-visible.clientWidth)<=1 &&
      Math.abs(dalle.hauteur-visible.clientHeight)<=1;
    // La géométrie publiée avant la rotation n’est pas utilisable dans le nouveau cadre.
    const notes=info && aLaBonneTaille ? lecture.notes.map(note=>({
      ...note,x:Math.max(0,note.x),y:Math.max(0,note.y),
      droite:Math.min(visible.clientWidth,note.droite),
      bas:Math.min(visible.clientHeight,note.bas),
    })).filter(note=>note.droite>note.x&&note.bas>note.y) : [];
    traits.hidden=!notes.length;
    explications.hidden=!notes.length;
    traits.replaceChildren();
    gauche.replaceChildren();
    droite.replaceChildren();
    if(!notes.length) return;
    const coteDroit=note=>(note.x+note.droite)>visible.clientWidth;
    const etiquettes=notes.map((note,i)=>{
      const article=document.createElement('article');
      article.className='note';
      article.dataset.ordre=String(i);
      article.style.setProperty('--ordre',i);
      const n=document.createElement('span');
      n.className='numero';
      n.textContent=format(i+1);
      const titre=document.createElement('strong');
      titre.textContent=note.titre;
      article.append(n,titre);
      if(note.description) {
        const p=document.createElement('p');
        p.textContent=note.description;
        article.append(p);
      }
      const aDroite=cadre.paysage?i%2:coteDroit(note);
      (aDroite ? droite : gauche).append(article);
      return article;
    });
    const badges=[];
    // SVG exprimé dans le repère logique de la planche, indépendamment de l’hôte.
    function coordonneesLogiques(element){
      const {left,top,right,bottom,width,height}=element.getBoundingClientRect();
      return {left:left/echelleAffichage,top:top/echelleAffichage,right:right/echelleAffichage,
        bottom:bottom/echelleAffichage,width:width/echelleAffichage,height:height/echelleAffichage};
    }
    const rep=coordonneesLogiques(stage);
    const phone=coordonneesLogiques(stage.querySelector('.appareil'));
    const fenetre=coordonneesLogiques(visible);
    const facteurX=fenetre.width/visible.clientWidth;
    const facteurY=fenetre.height/visible.clientHeight;
    traits.setAttribute('viewBox',`0 0 ${rep.width} ${rep.height}`);
    for(const [i,note] of notes.entries()) {
      const x0=fenetre.left-rep.left+note.x*facteurX;
      const x1=fenetre.left-rep.left+note.droite*facteurX;
      const y0=fenetre.top-rep.top+note.y*facteurY;
      const y1=fenetre.top-rep.top+note.bas*facteurY;
      const y=(y0+y1)/2;
      const right=cadre.paysage?i%2===1:coteDroit(note);
      const x=(right?phone.right+9:phone.left-9)-rep.left;
      const r=coordonneesLogiques(etiquettes[i]);
      const depart=(right?r.left:r.right)-rep.left;
      const ord=(r.top+r.bottom)/2-rep.top;
      const angle=x+(right?12:-12);
      traits.append(svg('rect',{x:x0,y:y0,width:x1-x0,height:y1-y0,rx:5,'data-repere':note.titre}));
      if(cadre.paysage) {
        const haut=y < (phone.top+phone.bottom)/2-rep.top;
        const marque=(haut?phone.top-8:phone.bottom+8)-rep.top;
        const cible=(x0+x1)/2;
        let bx=cible;
        while(badges.some(b=>b.y===marque&&Math.abs(b.x-bx)<18)) bx+=18;
        badges.push({x:bx,y:marque});
        traits.append(svg('path',{d:`M${cible},${haut?y0:y1} V${marque} H${bx}`}),
          svg('circle',{cx:bx,cy:marque,r:7.5}),svg('text',{x:bx,y:marque},String(i+1)));
        continue;
      }
      let marque=y;
      while(badges.some(b=>b.x===x&&Math.abs(b.y-marque)<18)) marque+=18;
      badges.push({x,y:marque});
      traits.append(svg('path',{class:'trait-externe',d:`M${depart},${ord} H${angle} V${marque} H${x}`}));
      const bord=right?x1:x0;
      traits.append(svg('path',{d:`M${x},${marque} H${(x+bord)/2} V${y} H${bord}`}),
        svg('circle',{cx:x,cy:marque,r:7.5}),svg('text',{x,y:marque},String(i+1)));
    }
  }

  function demanderDessin() { if(!dessin) dessin=requestAnimationFrame(construireSchema); }
  const redimensionnement=new ResizeObserver(()=>{
    demanderDessin();
    transmettre({type:'v43:mesure'});
    envoyerContexte({type:'v43:mesure'});
  });
  redimensionnement.observe(iframe);
  redimensionnement.observe(contexte);
  redimensionnement.observe(iframe.parentElement);

  iframe.addEventListener('load',()=>{
    transmettre({type:'v43:info',active:info});
    transmettre({type:'v43:mesure'});
  });
  contexte.addEventListener('load',()=>{
    envoyerContexte({type:'v43:theme-contexte',theme:cadre.theme});
    envoyerContexte({type:'v43:info',active:info});
    envoyerContexte({type:'v44:hote-contexte',appareil:appareil()});
  });
  addEventListener('message',event=>{
    if(event.source===contexte.contentWindow) {
      if(event.data?.type==='v43:interaction') fermerIndex();
      if(event.data?.type==='v43:contexte') {
        contexteEtat=event.data;
        if(contexteActif()) { controls(); demanderDessin(); }
      }
      return;
    }
    if(event.source!==iframe.contentWindow) return;
    const d=event.data;
    if(d?.type==='v44:b06-affichage') {
      afficherPhysique(d.actif===true,d.decor);
      return;
    }
    if(d?.type==='v43:etat') {
      if(enCours?.type==='navigation' && enCours.slug!==d.chapitre) return;
      const changementTheme=cadre.theme!==d.theme;
      cadre=d;
      dernier[appareil()]=cadre.chapitre;
      if(!hoteB06(appareil())&&(initialisation||!depart||depart===cadre.chapitre)) orientationTelephone=appareil();
      if(changementTheme) themeMondeB06();
      if(changementTheme) envoyerContexte({type:'v43:theme-contexte',theme:cadre.theme});
      controls();
      demanderDessin();
      if(!initialisation) {
        initialisation=true;
        controls();
        transmettre({type:'v43:info',active:info});
        if(depart && depart!==cadre.chapitre) {
          restaurerTheme=themeDepart!==cadre.theme;
          demander('navigation',{slug:depart});
        }
        else if(themeDepart!==cadre.theme) demander('theme',{theme:themeDepart});
      }
      memoriser();
    } else if(d?.type==='v44:ranger'&&!cadre.paysage) {
      const retour=ecransV43.find(e=>e.paysage&&e.slug===dernier.paysage);
      demander('navigation',{slug:retour?.slug||'paysage-exploration'},true);
    } else if(d?.type==='v44:passage') {
      const page=ecransV43.find(e=>e.slug===d.chapitre);
      if(!page) return;
      cadre={...cadre,chapitre:page.slug,nom:page.nom,paysage:!!page.paysage,appareil:page.appareil,notes:[]};
      route(true);
      controls();
      demanderDessin();
    } else if(d?.type==='v43:interaction') {
      fermerIndex();
    } else if(d?.type==='v43:reponse'&&d.id===enCours?.id) {
      const requete=enCours;
      enCours=null;
      if(requete.type==='navigation') {
        const page=ecransV43.find(e=>e.slug===d.chapitre);
        cadre={...cadre,chapitre:page.slug,nom:page.nom,paysage:!!page.paysage,appareil:page.appareil,notes:[]};
        route(d.ok&&requete.ajouter);
        if(!d.ok) transmettre({type:'v43:info',active:info});
        demanderDessin();
      }
      controls();
      if(requete.type==='navigation'&&restaurerTheme) {
        restaurerTheme=false;
        demander('theme',{theme:themeDepart});
      }
    }
  });
  const enveloppe=stage.closest('.shell');
  const commandes=[...enveloppe.children].filter(el=>el!==stage);
  let mesureComposition=0;
  function synchroniserHauteur(){
    const hauteur=Math.max(hauteurReference,composition.offsetHeight);
    const valeur=hauteur+'px';
    if(cadreUniversel.style.getPropertyValue('--hauteur-composee')!==valeur){
      cadreUniversel.style.setProperty('--hauteur-composee',valeur);
    }
  }
  function ajusterCadre(){
    const style=getComputedStyle(enveloppe);
    const stylePlanche=getComputedStyle(stage);
    const visibles=commandes.filter(el=>el.getClientRects().length);
    const chrome=visibles.reduce((total,el)=>total+el.getBoundingClientRect().height/echelleAffichage,0)
      +parseFloat(style.rowGap)*visibles.length;
    const disponible=Math.max(1,hauteurReference-chrome
      -parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)
      -parseFloat(stylePlanche.paddingTop)-parseFloat(stylePlanche.paddingBottom)-8);
    const [l,rapportL,rapportH]=formatsLogiques[appareil()];
    const h=l*rapportH/rapportL;
    const largeur=Math.max(1,stage.clientWidth-(appareil()==='portrait'?24:0));
    const echelle=Math.min(largeur/l,disponible/h,1);
    const valeurs={'--appareil-largeur':l+'px','--cadre-largeur':l*echelle+'px',
      '--cadre-hauteur':h*echelle+'px','--echelle-appareil':String(echelle)};
    if(stage.style.getPropertyValue('--cadre-largeur')!==valeurs['--cadre-largeur']){
      stage.style.setProperty('--cadre-largeur',valeurs['--cadre-largeur']);
    }
    for(const [propriete,valeur] of Object.entries(valeurs)){
      if(logementCadre.style.getPropertyValue(propriete)!==valeur) logementCadre.style.setProperty(propriete,valeur);
    }
  }
  function replanifierComposition(){
    if(mesureComposition)return;
    mesureComposition=requestAnimationFrame(()=>{
      mesureComposition=0;
      ajusterCadre();
      dimensionnerB06();
      demanderDessin();
    });
  }

  const tailleEcran=()=>[screen.width,screen.height].sort((a,b)=>a-b).join('×');
  let ecranInitial=tailleEcran();
  let densiteInitiale=devicePixelRatio;
  function ajusterAffichage(){
    const ecran=tailleEcran();
    if(ecran!==ecranInitial){
      ecranInitial=ecran;
      densiteInitiale=devicePixelRatio;
    }
    // Le pincement natif change le viewport visuel, jamais l’échelle de référence.
    if(window.visualViewport?.scale>1.01)return;
    // Le zoom de bureau réduit le viewport CSS et augmente la densité rapportée.
    // Neutraliser ce facteur dans le calcul d’ajustement laisse le navigateur agrandir.
    const zoom=devicePixelRatio/densiteInitiale;
    const largeurDisponible=document.documentElement.clientWidth*zoom;
    const hauteurDisponible=innerHeight*zoom;
    const echelle=Math.min(largeurDisponible/largeurUtile,hauteurDisponible/hauteurReference,1);
    const largeurFenetre=Math.min(largeurReference,largeurDisponible/echelle);
    const marge=(largeurReference-largeurFenetre)/2;
    echelleAffichage=echelle;
    cadreUniversel.toggleAttribute('data-zoom-adaptatif',marge>.5);
    for(const [propriete,valeur] of [
      ['--echelle-affichage',String(echelle)],
      ['--largeur-fenetre',largeurFenetre+'px'],
      ['--marge-laterale-logique',marge+'px'],
    ]){
      if(cadreUniversel.style.getPropertyValue(propriete)!==valeur){
        cadreUniversel.style.setProperty(propriete,valeur);
      }
    }
  }
  const observerComposition=new ResizeObserver(synchroniserHauteur);
  observerComposition.observe(composition);
  const observerCommandes=new ResizeObserver(replanifierComposition);
  commandes.forEach(el=>observerCommandes.observe(el));
  addEventListener('resize',ajusterAffichage);
  ajusterAffichage();
  controls();
  synchroniserHauteur();
})();
