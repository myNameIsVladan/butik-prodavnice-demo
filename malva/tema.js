import { M, dodaj, esc, eur, foto, ik, kartica, kategorija, izlog, otvoriKorpu, poruka, slika, pravno } from '../zajednicko/motor.js'

const R = () => M.radnja
const NAV = ['haljine', 'bluze', 'dolje', 'kaputi', 'obuca']
const PRILIKE = [['Posao', 'k1-1', 'Od prvog sastanka do kafe poslije.'], ['Vjenčanje', 'k1-2', 'Kad si gošća, a slikaće te cio dan.'], ['Vikend', 'k2-1', 'Džemper, farmerke i nigdje da žuriš.'], ['More', 'k2-2', 'Lagane tkanine koje vole vjetar.']]
const TAB = { novo: ['Novo', (p) => p.novo], voljeno: ['Najvoljenije', (p) => p.ocjena?.[0] >= 4.8 && !p.novo], snizeno: ['Sniženo', (p) => p.stara] }
const niz = (t) => M.proizvodi.filter(TAB[t][1]).map((p) => kartica(p)).join('')

/* Tačke na fotografiji: x i y u procentima, broj = redni broj na listi. */
const LOOK = [['z04', 41, 34, 'S'], ['z07', 53, 65, '27'], ['z10', 50.5, 92, '38'], ['z12', 79.5, 80, 'Jedna veličina']]
const RASP = { žuta: ['žuto', '#f3d98f', ['z01', 'z02', 'z12']], lila: ['lila', '#dccbea', ['z13', 'z03', 'z21']], zelena: ['zeleno', '#cfe0bb', ['z18', 'z09', 'z11']], crvena: ['crveno', '#e9b1ab', ['z14', 'z10', 'z07']], plava: ['plavo', '#bfcfe2', ['z06', 'z07', 'z04']] }
const raspHtml = (b) => RASP[b][2].map((i) => kartica(izlog(i))).join('')

export const tema = {
  zaglavlje: () => `<header class="zag"><div class="om"><button class="ikd mob" data-a="meni" aria-label="Meni">${ik('meni')}</button><a class="logo" href="#/" aria-label="Malva, početna">Malva</a><nav aria-label="Glavni meni"><a href="#/k/novo">Novo</a>${NAV.map((x) => `<a href="#/k/${x}">${kategorija(x).kratko ?? kategorija(x).ime}</a>`).join('')}<a href="#/k/snizeno">Sniženo</a></nav><div class="ikone"><button class="ikd" data-a="pretraga" aria-label="Pretraga">${ik('lupa')}</button><a class="ikd rac" href="#/nalog" aria-label="Moj nalog">${ik('korisnik')}</a><a class="ikd" href="#/omiljeno" aria-label="Omiljeno">${ik('srce')}<span data-broj="omiljeno" hidden></span></a><button class="ikd" data-a="korpa" aria-label="Korpa">${ik('korpa')}<span data-broj="korpa" hidden></span></button></div></div></header>`,

  meni: () => `<nav class="mm"><a href="#/k/novo">Novo</a>${NAV.map((x) => `<a href="#/k/${x}">${kategorija(x).ime}</a>`).join('')}<a href="#/k/snizeno">Sniženo</a><div><a href="#/s/o-nama">O Malvi</a><a href="#/s/dostava">Dostava</a><a href="#/s/zamjena">Zamjena i povrat</a><a href="#/nalog">Moj nalog</a><a href="#/status">Gdje je porudžbina?</a><a href="#/s/kontakt">Radnja i kontakt</a></div></nav>`,

  pocetna: () => `<section class="hero"><img src="${foto('h1')}" alt="Dvije žene se smiju i šetaju, jedna u žutoj haljini, druga u lila kardiganu" width="1536" height="1024" fetchpriority="high"><div class="om"><h1>Boja je<br>pola raspoloženja.</h1><p>Haljine sa džepovima, džemperi koji ne bodu i nijanse iste kao na slici.</p><a class="dug" href="#/k/haljine">Pogledaj haljine</a></div></section>

  <section class="nz"><div class="om nz-v"><div class="tabo" role="group" aria-label="Izbor">${Object.entries(TAB).map(([k, [n]], i) => `<button data-a="tab" data-t="${k}" aria-pressed="${!i}">${n}</button>`).join('')}</div><div class="nz-s"><button class="ikd" data-a="klizi" data-n="-1" aria-label="Nazad">${ik('lijevo')}</button><button class="ikd" data-a="klizi" data-n="1" aria-label="Naprijed">${ik('desno')}</button></div></div><div class="nz-l" tabindex="0" aria-label="Proizvodi">${niz('novo')}</div></section>

  <section class="pril" aria-label="Izaberi po prilici"><div class="om"><h2>Šta je u planu?</h2></div><div class="har">${PRILIKE.map(([n, f, t], i) => `<a href="#/k/sve?prilika=${encodeURI(n)}" class="${i ? '' : 'otv'}"><img src="${foto(f)}" alt="" width="768" height="1024" loading="lazy"><span><b>${n}</b><small>${t}</small></span></a>`).join('')}</div></section>

  <section class="look"><div class="look-s"><img src="${foto('h2')}" alt="Žena u fotelji: bluza sa mašnom, farmerke, bordo cipele i mala torba" width="1536" height="1024" loading="lazy">${LOOK.map(([id, x, y], i) => `<button class="tac" style="left:${x}%;top:${y}%" data-a="tacka" data-i="${i}" aria-label="${esc(izlog(id).ime)}, ${eur(izlog(id).cijena)}"><i></i></button>`).join('')}</div>
  <div class="look-t"><h2>Cijeli izgled, bez traženja</h2><p>Dodirni tačku na slici ili uzmi sve odjednom.</p><ul>${LOOK.map(([id, , , v], i) => { const p = izlog(id); return `<li data-i="${i}"><a href="#/p/${id}"><img src="${slika(p)}" alt="" width="60" height="80" loading="lazy"><span>${esc(p.ime)}<small>${v === 'Jedna veličina' ? esc(p.boja) : `veličina ${v}`}</small></span></a><b>${eur(p.cijena)}</b><button class="ikd" data-a="brzo" data-id="${id}" aria-label="Dodaj ${esc(p.ime)}">${ik('plus')}</button></li>` }).join('')}</ul><button class="dug" data-a="cijeli-look">Dodaj sve, ${eur(LOOK.reduce((a, [id]) => a + izlog(id).cijena, 0))}</button></div></section>

  <section class="rasp" style="--b:${RASP.lila[1]}"><div class="om"><div class="rasp-t"><h2>Danas mi se nosi <em>lila</em></h2><div role="group" aria-label="Boja">${Object.entries(RASP).map(([k, [n, b]]) => `<button data-a="rasp" data-b="${k}" aria-pressed="${k === 'lila'}" style="--c:${b}" aria-label="${n}"></button>`).join('')}</div><a class="veza" href="#/k/sve?boja=lila">Sve u ovoj boji</a></div><div class="rasp-l" aria-live="polite">${raspHtml('lila')}</div></div></section>

  <section class="om uk"><header><h2>Gore svijetlo, dolje bilo šta</h2><a class="veza" href="#/k/bluze">Sve bluze i džemperi</a></header><div class="mreza">${['z21', 'z18', 'z19', 'z04', 'z14', 'z03', 'z22', 'z23'].map((i) => kartica(izlog(i))).join('')}</div></section>

  <section class="om rijec"><blockquote>„Kupila sam jednu haljinu za sestrino vjenčanje. Sad imam tri i nijedno vjenčanje na vidiku.“</blockquote><p>Jelena, Kotor <span class="tiho">(primjer utiska)</span></p></section>`,

  podnozje: () => `<footer class="pdn"><div class="om"><div class="pdn-b"><h2>Prvo saznaš, prva obučeš.</h2><p>Kad stigne nova boja, javljamo jednim mejlom. Uz prijavu ide 10% popusta.</p><form data-f="bilten"><label class="vh" for="bil">Mejl</label><input id="bil" type="email" required placeholder="ime@primjer.me" autocomplete="email"><button class="dug">Prijavi me</button></form></div><nav aria-label="Podrška"><a href="#/s/dostava">Dostava</a><a href="#/s/zamjena">Zamjena i povrat</a><a href="#/s/pitanja">Česta pitanja</a><a href="#/status">Gdje je porudžbina?</a></nav><nav aria-label="Firma"><a href="#/s/o-nama">O Malvi</a><a href="#/s/kontakt">Radnja i kontakt</a><a href="#/k/snizeno">Sniženo</a></nav>${pravno()}<p class="demo">${R().adresa}. ${R().vrijeme} ${R().telefon}. Demo prodavnica: proizvodi, cijene i ocjene su primjer.</p></div><p class="pdn-l" aria-hidden="true">Malva</p></footer>`,

  radnje: {
    tab: (e) => { e.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === e)); const l = document.querySelector('.nz-l'); l.innerHTML = niz(e.dataset.t); l.scrollLeft = 0; if (!matchMedia('(prefers-reduced-motion: reduce)').matches) [...l.children].forEach((k, i) => k.animate([{ opacity: 0, transform: 'translateX(60px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: i * 55, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' })) },
    klizi: (e) => { const l = document.querySelector('.nz-l'); l.scrollBy({ left: e.dataset.n * l.clientWidth * 0.7, behavior: 'smooth' }) },
    tacka: (e) => { const i = e.dataset.i; document.querySelectorAll('.look li, .tac').forEach((x) => x.classList.toggle('je', x.dataset.i === i)); if (innerWidth < 900) document.querySelector(`.look li[data-i="${i}"]`).scrollIntoView({ block: 'center', behavior: 'smooth' }) },
    'cijeli-look': () => { const nema = LOOK.find(([id, , , v]) => !izlog(id).vel[v]); if (nema) return poruka(`${izlog(nema[0]).ime} trenutno nema u toj veličini.`); if (LOOK.every(([id, , , v]) => dodaj(id, v, 1, true))) otvoriKorpu('Cijeli izgled je u korpi.') },
    rasp: (e) => { const k = e.dataset.b, s = document.querySelector('.rasp'); s.style.setProperty('--b', RASP[k][1]); s.querySelector('em').textContent = RASP[k][0]; s.querySelector('.veza').href = `#/k/sve?boja=${encodeURIComponent(k)}`; e.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === e)); s.querySelector('.rasp-l').innerHTML = raspHtml(k) },
  },
  poslije: (r, g) => {
    // Harmonika prilika: na telefonu i tastaturom prvi dodir otvara, na računaru prelazak mišem.
    g.querySelectorAll('.har a').forEach((a) => { const o = () => { g.querySelectorAll('.har a').forEach((x) => x.classList.toggle('otv', x === a)) }; a.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && o()); a.addEventListener('focus', o) })
    g.querySelectorAll('.look li').forEach((l) => l.addEventListener('pointerenter', () => g.querySelectorAll('.tac').forEach((t) => t.classList.toggle('je', t.dataset.i === l.dataset.i))))
  },
}
