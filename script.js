/* Osteopathie Max Muster – gemeinsame Interaktionen */
(function(){
  /* Mobiles Menü */
  const t=document.querySelector('.menu-toggle'), n=document.getElementById('nav');
  if(t&&n){
    t.addEventListener('click',()=>{const o=n.classList.toggle('open'); t.setAttribute('aria-expanded',o);});
  }
  /* Jahr im Footer */
  document.querySelectorAll('.jahr').forEach(e=>e.textContent=new Date().getFullYear());

  /* Elemente beim Scrollen sanft einblenden */
  const io='IntersectionObserver' in window ? new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12}) : null;
  document.querySelectorAll('.reveal').forEach((el,i)=>{ el.style.transitionDelay=(el.dataset.delay||0)+'ms'; io?io.observe(el):el.classList.add('in'); });

  /* Tabs */
  document.querySelectorAll('[data-tabs]').forEach(box=>{
    const btns=box.querySelectorAll('.tabbar button'), panels=box.querySelectorAll('.tabpanel');
    btns.forEach((b,i)=>b.addEventListener('click',()=>{
      btns.forEach(x=>x.setAttribute('aria-selected',x===b)); panels.forEach((p,j)=>p.hidden=j!==i);
    }));
  });

  /* Werte-Karten auf Touch-Geräten antippen */
  document.querySelectorAll('.value').forEach(v=>v.addEventListener('click',()=>v.classList.toggle('flip')));
})();

/* ---------- Körperkarte (Seite Osteopathie) ---------- */
function initBodyMap(regions){
  const info=document.getElementById('mapinfo'), hots=document.querySelectorAll('.hot'), chips=document.getElementById('chips');
  if(!info) return;
  chips.innerHTML=Object.keys(regions).map(k=>`<button data-k="${k}">${regions[k].kurz}</button>`).join('');
  function show(k){
    const r=regions[k];
    info.innerHTML=`<div class="anim"><div class="region">${r.bereich}</div><h3>${r.titel}</h3><p>${r.text}</p>
      <p style="margin-bottom:0"><b>Häufige Anliegen:</b></p><ul class="check">${r.anliegen.map(a=>`<li>${a}</li>`).join('')}</ul>
      <p class="note">${r.blick}</p></div>`;
    hots.forEach(h=>h.classList.toggle('active',h.dataset.k===k));
    chips.querySelectorAll('button').forEach(c=>c.classList.toggle('on',c.dataset.k===k));
  }
  function pick(k){ show(k); if(window.innerWidth<960) info.scrollIntoView({behavior:'smooth',block:'start'}); }
  hots.forEach(h=>{
    h.addEventListener('click',()=>pick(h.dataset.k));
    h.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(h.dataset.k);}});
  });
  chips.querySelectorAll('button').forEach(c=>c.addEventListener('click',()=>show(c.dataset.k)));
  show(Object.keys(regions)[0]);
}

/* ---------- Schritt-für-Schritt (Seite Ablauf) ---------- */
function initStepper(){
  const btns=[...document.querySelectorAll('.steplist button')], panels=[...document.querySelectorAll('.steppanel')];
  const prev=document.getElementById('prev'), next=document.getElementById('next'), count=document.getElementById('count'), bar=document.querySelector('.steplist .bar');
  if(!btns.length) return;
  let i=0;
  function go(k){
    i=Math.max(0,Math.min(btns.length-1,k));
    btns.forEach((b,j)=>{b.setAttribute('aria-selected',j===i); b.classList.toggle('done',j<i);});
    panels.forEach((p,j)=>p.hidden=j!==i);
    prev.disabled=i===0; next.textContent=i===btns.length-1?'Termin vereinbaren':'Weiter';
    count.textContent=`Schritt ${i+1} von ${btns.length}`;
    if(bar){const a=btns[0].getBoundingClientRect(), b=btns[i].getBoundingClientRect(); bar.style.height=(b.top-a.top)+'px';}
  }
  btns.forEach((b,j)=>b.addEventListener('click',()=>go(j)));
  prev.addEventListener('click',()=>go(i-1));
  next.addEventListener('click',()=>{ if(i===btns.length-1) location.href='kontakt.html'; else go(i+1); });
  go(0);
}

/* ---------- Kostenrechner (Seite Kosten) ---------- */
function initCalc(cfg){
  const f=document.getElementById('calc'); if(!f) return;
  const anz=f.querySelector('#anz'), art=f.querySelector('#art'), out=f.querySelector('#gesamt'), anzOut=f.querySelector('#anzOut'), hinweis=f.querySelector('#hinweis');
  const eur=n=>n.toLocaleString('de-DE',{style:'currency',currency:'EUR'});
  function calc(){
    const n=+anz.value; anzOut.textContent=n+(n===1?' Behandlung':' Behandlungen');
    const total=cfg.erst+(n-1)*cfg.folge; out.textContent=eur(total);
    hinweis.textContent=cfg.hinweise[art.value];
  }
  anz.addEventListener('input',calc); art.addEventListener('change',calc); calc();
}

/* ---------- Kontakt: Öffnungsstatus & Anfrage ---------- */
function initKontakt(cfg){
  // cfg.zeiten: Index 0=Sonntag … 6=Samstag, je [von,bis] in Stunden oder null
  const st=document.getElementById('status'); if(!st) return;
  const now=new Date(), d=now.getDay(), h=now.getHours()+now.getMinutes()/60, z=cfg.zeiten[d];
  const offen=z&&h>=z[0]&&h<z[1];
  st.classList.toggle('open',!!offen);
  st.querySelector('span').textContent=offen?'Jetzt erreichbar – ich rufe ggf. zurück':'Gerade außerhalb der Sprechzeiten – schreiben Sie mir gern';
  const row=document.querySelector(`.hours tr[data-d~="${d}"]`); if(row) row.classList.add('today');

  const form=document.getElementById('anfrage');
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const v=k=>form.elements[k].value.trim();
    if(!v('name')||!v('tel')){ alert('Bitte Name und Telefonnummer angeben.'); return; }
    const zeiten=[...form.querySelectorAll('input[name=zeit]:checked')].map(x=>x.value).join(', ')||'egal';
    const art=form.querySelector('input[name=art]:checked').value;
    const body=`Guten Tag Herr Muster,\n\nich möchte gern einen Termin vereinbaren.\n\nName: ${v('name')}\nTelefon: ${v('tel')}\nTermin: ${art}\nBevorzugte Zeit: ${zeiten}\n\n${v('msg')}\n\nViele Grüße\n${v('name')}`;
    location.href=`mailto:${cfg.email}?subject=${encodeURIComponent('Terminanfrage – '+v('name'))}&body=${encodeURIComponent(body)}`;
  });
}
