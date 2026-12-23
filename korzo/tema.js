import { M, brojProizvoda, foto, ik, kategorija, mreza, slika, uKategoriji, pravno } from '../zajednicko/motor.js'

const R = () => M.radnja
const k = (id) => `#/k/${id}`
const MEGA = {
  muskarci: [['Obuća', [['Patike', 'patike?pol=Muškarci'], ['Trčanje', 'trcanje?pol=Muškarci'], ['Gojzerice', 'cipele?pol=Muškarci']]], ['Odjeća', [['Jakne', 'jakne?pol=Muškarci'], ['Duksevi i trenerke', 'duksevi?pol=Muškarci'], ['Majice', 'majice?pol=Muškarci'], ['Oprema', 'oprema?pol=Muškarci']]]],
  zene: [['Obuća', [['Patike', 'patike?pol=Žene'], ['Trčanje', 'trcanje?pol=Žene'], ['Čizme', 'cipele?pol=Žene']]], ['Odjeća', [['Jakne', 'jakne?pol=Žene'], ['Duksevi i helanke', 'duksevi?pol=Žene'], ['Majice', 'majice?pol=Žene'], ['Oprema', 'oprema?pol=Žene']]]],
  djeca: [['Obuća', [['Patike', 'patike?pol=Djeca'], ['Za trčanje', 'trcanje?pol=Djeca'], ['Čizme', 'cipele?pol=Djeca']]], ['Odjeća', [['Jakne i flis', 'jakne?pol=Djeca'], ['Duksevi', 'duksevi?pol=Djeca']]]],
}
const SL = { muskarci: ['k1-1', 'Slojevi za zimu'], zene: ['k1-2', 'Kratke pufer jakne'], djeca: ['k2-1', 'Prvi koraci do škole'] }
const mega = (id) => `<li class="mg"><a href="${k(id)}">${kategorija(id).ime}</a><button aria-expanded="false" data-a="mega" aria-label="Otvori meni: ${kategorija(id).ime}">${ik('dole')}</button><div class="mg-p"><div class="om">${MEGA[id].map(([n, l]) => `<div><b>${n}</b>${l.map(([i, h]) => `<a href="#/k/${encodeURI(h)}">${i}</a>`).join('')}</div>`).join('')}<div><b>Brendovi</b>${R().brendovi.slice(0, 5).map((x) => `<a href="#/k/${id}?brend=${x}">${x}</a>`).join('')}</div><a class="mg-s" href="${k(id)}"><img src="${foto(SL[id][0])}" alt="" width="768" height="1024" loading="lazy"><span>${SL[id][1]}</span></a></div></div></li>`

let pol = 'Žene'
const BROJ = { Žene: [36, 41], Muškarci: [40, 47], Djeca: [25, 35] }
const brojeviHtml = () => Array.from({ length: BROJ[pol][1] - BROJ[pol][0] + 1 }, (_, i) => BROJ[pol][0] + i).map((n) => { const c = M.proizvodi.filter((p) => p.pol.includes(pol) && p.vrsta === 'Obuća' && p.vel[n]).length; return `<a href="#/k/sve?vel=${n}&pol=${encodeURI(pol)}" ${c ? '' : 'class="nula"'}><b>${n}</b><small>${c}</small></a>` }).join('')
const TAB = { novo: ['Novo', (p) => p.novo], najbolje: ['Najbolje ocijenjeno', (p) => p.ocjena?.[0] >= 4.8], snizeno: ['Sniženo', (p) => p.stara] }
const tabHtml = (t) => mreza(M.proizvodi.filter(TAB[t][1]).slice(0, 8))

const slajd = (sl, n, p, dug, kl, o) => `<article class="hs ${kl}" aria-label="${o}"><img src="${foto(sl)}" alt="" width="1536" height="1024" ${kl === 'bura' ? 'fetchpriority="high"' : 'loading="lazy"'}><div class="om"><div><h2>${n}</h2><p>${p}</p>${dug}</div></div></article>`

export const tema = {
  zaglavlje: () => `<div class="vrh"><div class="om"><span>Besplatna dostava preko ${R().besplatnaOd} €</span><nav aria-label="Pomoć"><a href="#/status">Gdje je porudžbina?</a><a href="#/s/zamjena">Zamjena</a><a href="#/s/kontakt">Radnje</a><span>${R().telefon}</span></nav></div></div>
  <header class="zag"><div class="om zag-r"><button class="ikd mob" data-a="meni" aria-label="Meni">${ik('meni')}</button><a class="logo" href="#/" aria-label="KORZO, početna">KORZO</a>
  <nav class="gl" aria-label="Glavni meni"><ul>${['muskarci', 'zene', 'djeca'].map(mega).join('')}<li><a href="${k('patike')}">Patike</a></li><li><a href="${k('jakne')}">Jakne</a></li><li><a class="ak" href="${k('akcija')}">Sniženo</a></li></ul></nav>
  <button class="polje-t" data-a="pretraga" aria-label="Pretraga">${ik('lupa')}<span>Traži patike, jaknu, brend</span></button><div class="ikone"><a class="ikd rac" href="#/nalog" aria-label="Moj nalog">${ik('korisnik')}</a><a class="ikd" href="#/omiljeno" aria-label="Omiljeno">${ik('srce')}<span data-broj="omiljeno" hidden></span></a><button class="ikd" data-a="korpa" aria-label="Korpa">${ik('korpa')}<span data-broj="korpa" hidden></span></button></div></div></header>`,

  meni: () => `<nav class="mm">${['muskarci', 'zene', 'djeca'].map((id) => `<details><summary>${kategorija(id).ime}${ik('dole')}</summary><a href="${k(id)}">Sve za ${{ muskarci: 'muškarce', zene: 'žene', djeca: 'djecu' }[id]}</a>${MEGA[id].flatMap((x) => x[1]).map(([i, h]) => `<a href="#/k/${encodeURI(h)}">${i}</a>`).join('')}</details>`).join('')}<a href="${k('patike')}">Patike</a><a href="${k('jakne')}">Jakne</a><a class="ak" href="${k('akcija')}">Sniženo</a><div class="mm-d"><a href="#/nalog">Moj nalog</a><a href="#/status">Gdje je porudžbina?</a><a href="#/s/dostava">Dostava</a><a href="#/s/zamjena">Zamjena i povrat</a><a href="#/s/kontakt">Radnje i kontakt</a></div></nav>`,

  pocetna: () => `<h1 class="vh">KORZO, patike i odjeća za cijelu porodicu</h1>
  <section class="hero" aria-label="Izdvojeno"><div class="hero-t" tabindex="0">
  ${slajd('h1', 'Zima,<br>ali vesela.', 'Pufer jakne koje se vide sa drugog kraja šetališta. Sada do 25% niže.', `<a class="dug" href="${k('jakne')}">Pogledaj jakne</a>`, 'bura', 'Jakne')}
  ${slajd('h2', 'Kilometar prije kafe.', 'Talas 3: mekana peta, živ korak. 109,90 € umjesto 139,90 €.', '<a class="dug" href="#/p/p02">Pogledaj Talas 3</a>', 'more', 'Trčanje')}
  </div><div class="hero-n om"><button class="ikd" data-a="hero" data-n="-1" aria-label="Prethodno">${ik('lijevo')}</button><button class="ikd" data-a="hero" data-n="1" aria-label="Sljedeće">${ik('desno')}</button></div></section>

  <section class="om broj"><div><h2>Koji broj nosiš?</h2><p>Izaberi ga i vidi samo ono što zaista imamo na stanju.</p></div><div class="broj-d"><div class="seg" role="group" aria-label="Za koga">${Object.keys(BROJ).map((x) => `<button data-a="pol" data-pol="${x}" aria-pressed="${x === pol}">${x}</button>`).join('')}</div><div class="broj-l">${brojeviHtml()}</div></div></section>

  <section class="om plo" aria-label="Kategorije">${[['k1-1', 'muskarci', 'Muškarci', 'zut'], ['k1-2', 'zene', 'Žene', 'neb'], ['k2-1', 'djeca', 'Djeca', 'kor'], ['k2-2', 'oprema', 'Oprema', 'zel']].map(([f, id, n, c]) => `<a class="${c}" href="${k(id)}"><img src="${foto(f)}" alt="" width="768" height="1024" loading="lazy"><span><b>${n}</b>${brojProizvoda(uKategoriji(kategorija(id)).length)}</span></a>`).join('')}</section>

  <section class="om izd"><header><h2>Izdvajamo</h2><div class="seg" role="group" aria-label="Izbor">${Object.entries(TAB).map(([x, [n]], i) => `<button data-a="tab" data-t="${x}" aria-pressed="${!i}">${n}</button>`).join('')}</div></header><div class="izd-l" aria-live="polite">${tabHtml('novo')}</div></section>

  <section class="akc"><div class="om"><div><h2>Zimsko sniženje</h2><p>Do 31. decembra, na modele koje još imamo u većini brojeva.</p><a class="dug" href="${k('akcija')}">Sve sniženo (${M.proizvodi.filter((p) => p.stara).length})</a></div><ul>${M.proizvodi.filter((p) => p.stara).sort((a, b) => a.cijena / a.stara - b.cijena / b.stara).slice(0, 3).map((p) => `<li><a href="#/p/${p.id}"><img src="${slika(p)}" alt="" width="768" height="1024" loading="lazy"><b>−${Math.round((1 - p.cijena / p.stara) * 100)}%</b><span>${p.ime}</span></a></li>`).join('')}</ul></div></section>

  <section class="om bre"><h2>Brendovi</h2><ul>${R().brendovi.map((x, i) => `<li><a class="b${i}" href="#/k/sve?brend=${x}">${x}</a></li>`).join('')}</ul></section>

  <section class="om izd tip"><header><h2>Za hladne noge</h2><a class="veza" href="${k('cipele')}">Sve čizme i gojzerice</a></header>${mreza(M.proizvodi.filter((p) => p.tip === 'Čizme i gojzerice').slice(0, 4))}</section>

  <section class="om dva-r"><a href="#/p/p09"><img src="${slika('p09', 2)}" alt="" width="768" height="1024" loading="lazy"><div><h2>Durmitor počinje od cipela</h2><p>Gojzerice sa membranom za cio dan na stazi. Razgazi ih po gradu prije prve ture.</p><span class="veza">Gojzerice Durmitor, 139,90 €</span></div></a><a href="${k('djeca')}"><img src="${slika('p07', 2)}" alt="" width="768" height="1024" loading="lazy"><div><h2>Same se obuju</h2><p>Čičak umjesto pertli i kapica od gume, jer znamo kako se koči.</p><span class="veza">Sve za djecu</span></div></a></section>`,

  podnozje: () => `<section class="bil"><div class="om"><div><h2>10% na prvu kupovinu</h2><p>Jedan mejl mjesečno: šta je stiglo i šta je sniženo.</p></div><form data-f="bilten"><label class="vh" for="bil">Mejl</label><input id="bil" type="email" required placeholder="ime@primjer.me" autocomplete="email"><button class="dug">Pošalji mi kod</button></form></div></section>
  <footer class="pod-n"><div class="om"><div><a class="logo" href="#/">KORZO</a><p>${R().adresa}<br>${R().vrijeme}<br>${R().telefon}</p></div><nav aria-label="Kupovina"><b>Kupovina</b><a href="${k('muskarci')}">Muškarci</a><a href="${k('zene')}">Žene</a><a href="${k('djeca')}">Djeca</a><a href="${k('akcija')}">Sniženo</a></nav><nav aria-label="Podrška"><b>Podrška</b><a href="#/status">Gdje je porudžbina?</a><a href="#/s/dostava">Dostava</a><a href="#/s/zamjena">Zamjena i povrat</a><a href="#/s/pitanja">Česta pitanja</a></nav><nav aria-label="Firma"><b>KORZO</b><a href="#/s/o-nama">O nama</a><a href="#/s/kontakt">Radnje i kontakt</a></nav>${pravno()}<p class="demo">Demo prodavnica. Proizvodi, brendovi, cijene i ocjene su primjer.</p></div></footer>`,

  radnje: {
    mega: (e) => { const o = e.getAttribute('aria-expanded') === 'true'; document.querySelectorAll('.mg button').forEach((b) => b.setAttribute('aria-expanded', 'false')); e.setAttribute('aria-expanded', String(!o)) },
    hero: (e) => { const t = document.querySelector('.hero-t'), n = t.children.length, i = Math.round(t.scrollLeft / t.clientWidth); t.scrollTo({ left: ((i + +e.dataset.n + n) % n) * t.clientWidth, behavior: 'smooth' }) },
    pol: (e) => { pol = e.dataset.pol; e.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === e)); document.querySelector('.broj-l').innerHTML = brojeviHtml() },
    tab: (e) => { e.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === e)); document.querySelector('.izd-l').innerHTML = tabHtml(e.dataset.t) },
  },
  poslije: () => document.querySelectorAll('.mg button').forEach((b) => b.setAttribute('aria-expanded', 'false')),
}
