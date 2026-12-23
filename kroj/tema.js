import { M, najnovije, dodaj, esc, eur, foto, ik, kategorija, mreza, izlog, otvoriKorpu, poruka, slika, pravno } from '../zajednicko/motor.js'

const R = () => M.radnja
const KAT = () => ['jakne', 'odijela', 'pletivo', 'kosulje', 'pantalone', 'obuca', 'dodaci'].filter((x) => kategorija(x) && M.proizvodi.some(kategorija(x).uslov))
const KS = { jakne: 'm05-1', odijela: 'm08-1', dodaci: 'm13-1', pletivo: 'm01-1', kosulje: 'm03-1', pantalone: 'm06-1', obuca: 'm10-1' }

/* Složi kombinaciju: četiri sloja, svaki se lista, cijena se računa odmah. */
const SLOJ = [['gore', 'Gornji sloj'], ['ispod', 'Ispod'], ['dolje', 'Pantalone'], ['obuca', 'Obuća']]
const GOTOVE = { Posao: ['m08', 'm03', 'm07', 'm11'], Vikend: ['m05', 'm01', 'm06', 'm12'], 'Večernji izlazak': ['m04', 'm14', 'm07', 'm11'] }
let izbor = [...GOTOVE.Vikend], mjera = { slova: 'L', struk: '33', broj: '43' }
const uSloju = (s) => M.proizvodi.filter((p) => p.sloj === s)
const velZa = (p) => (p.sloj === 'obuca' ? mjera.broj : p.sloj === 'dolje' ? mjera.struk : mjera.slova)
const POPUST = 0.1
const zbirIzbora = () => izbor.map(izlog).reduce((a, p) => a + p.cijena, 0)
const daska = () => `${SLOJ.map(([s, n], i) => { const p = izlog(izbor[i]); return `<div class="sl-${s} slt"><a href="#/p/${p.id}"><img src="${slika(p, 2)}" alt="${esc(p.ime)}, ${esc(p.boja)}" width="768" height="1024"></a><button class="ikd" data-a="slt" data-i="${i}" data-n="-1" aria-label="${n}: prethodno">${ik('lijevo')}</button><button class="ikd" data-a="slt" data-i="${i}" data-n="1" aria-label="${n}: sljedeće">${ik('desno')}</button></div>` }).join('')}`
const izb = (ime, naz, l) => `<label>${naz}<span class="red"><select data-c="mjera" name="${ime}">${l.map((v) => `<option ${mjera[ime] === String(v) ? 'selected' : ''}>${v}</option>`).join('')}</select>${ik('dole')}</span></label>`
const racunK = () => { const z = zbirIzbora(); return `<ul>${izbor.map(izlog).map((p) => { const ima = p.vel[velZa(p)]; return `<li><a href="#/p/${p.id}">${esc(p.ime)}</a><span>${ima ? eur(p.cijena) : `nema ${velZa(p)}`}</span></li>` }).join('')}</ul><p class="kmb-u"><s>${eur(z)}</s><b>${eur(z * (1 - POPUST))}</b></p>` }
const kombinacija = (h = 'h2') => `<section class="kmb${h === 'h1' ? ' sama' : ''}" id="kombinacija"><div class="om"><header><${h}>Složi kombinaciju</${h}><p>Listaj slojeve dok ne sjedne. Za cijelu kombinaciju skidamo 10%.</p></header>
  <div class="kmb-m"><div class="kmb-d">${daska()}</div><div class="kmb-i"><div class="kmb-g" role="group" aria-label="Gotove kombinacije">${Object.keys(GOTOVE).map((g) => `<button data-a="gotova" data-g="${g}" aria-pressed="${GOTOVE[g].join() === izbor.join()}">${g}</button>`).join('')}</div>
  <div class="kmb-v">${izb('slova', 'Gore', ['S', 'M', 'L', 'XL', 'XXL'])}${izb('struk', 'Pantalone', [30, 31, 32, 33, 34, 36, 38])}${izb('broj', 'Obuća', [40, 41, 42, 43, 44, 45, 46])}</div><div class="kmb-r" aria-live="polite">${racunK()}</div><button class="dug puno veliko" data-a="uzmi-sve">Dodaj cijelu kombinaciju</button></div></div></div></section>`
const osvjezi = () => { document.querySelector('.kmb-d').innerHTML = daska(); osvjeziRacun(); document.querySelectorAll('.kmb-g button').forEach((b) => b.setAttribute('aria-pressed', GOTOVE[b.dataset.g].join() === izbor.join())) }
const osvjeziRacun = () => { document.querySelector('.kmb-r').innerHTML = racunK() }

export const tema = {
  // Jedan komad iz najmanje tri različita sloja: 10% na te komade.
  dodatniPopust: (st) => { const po = {}; for (const s of st) if (s.p.sloj) po[s.p.sloj] = Math.max(po[s.p.sloj] ?? 0, s.p.cijena); const v = Object.values(po); return v.length >= 3 ? +(v.reduce((a, b) => a + b, 0) * POPUST).toFixed(2) : 0 },

  zaglavlje: () => `<header class="zag"><div class="om"><button class="ikd mob" data-a="meni" aria-label="Meni">${ik('meni')}</button><nav aria-label="Glavni meni"><a href="#/k/sve">Kolekcija</a>${KAT().map((x) => `<a href="#/k/${x}">${kategorija(x).kratko ?? kategorija(x).ime}</a>`).join('')}</nav><a class="logo" href="#/" aria-label="KROJ, početna">KROJ</a><div class="ikone"><button class="ikd" data-a="pretraga" aria-label="Pretraga">${ik('lupa')}</button><a class="ikd rac" href="#/nalog" aria-label="Moj nalog">${ik('korisnik')}</a><a class="ikd" href="#/omiljeno" aria-label="Omiljeno">${ik('srce')}<span data-broj="omiljeno" hidden></span></a><button class="ikd" data-a="korpa" aria-label="Korpa">${ik('korpa')}<span data-broj="korpa" hidden></span></button></div></div></header>`,

  meni: () => `<nav class="mm"><a href="#/k/sve">Cijela kolekcija</a>${KAT().map((x) => `<a href="#/k/${x}">${kategorija(x).ime}</a>`).join('')}<a href="#/kombinacija">Složi kombinaciju</a><div><a href="#/s/o-nama">O nama</a><a href="#/s/dostava">Dostava</a><a href="#/s/zamjena">Zamjena i povrat</a><a href="#/nalog">Moj nalog</a><a href="#/status">Gdje je porudžbina?</a><a href="#/s/kontakt">Radnja i kontakt</a></div></nav>`,

  pocetna: () => `<section class="hero"><img src="${foto('h1')}" alt="Muškarac u bež džemperu ide pored zida od kamena" width="1536" height="1024" fetchpriority="high"><div class="om"><h1>Dobar kroj se ne objašnjava.</h1><p>Mala kolekcija u kojoj svaki komad ide uz bar tri druga. Ti biraš dva, mi garantujemo da se slažu.</p><div><a class="dug" href="#/k/sve">Pogledaj kolekciju</a><a class="veza" href="#/kombinacija">Složi kombinaciju</a></div></div></section>
  <section class="obc"><ul class="om">${R().obecanja.map(([i, t, o]) => `<li>${ik(i)}<p><b>${t}</b>${o}</p></li>`).join('')}</ul></section>
  <section class="ktg" aria-label="Kategorije">${KAT().map((x) => `<a href="#/k/${x}"><img src="${foto(KS[x])}" alt="" width="768" height="1024" loading="lazy"><span>${kategorija(x).ime}</span></a>`).join('')}</section>
  ${kombinacija()}
  <section class="om naj"><header><h2>Ono što se vraća po još jedan</h2><a class="veza" href="#/k/sve">Cijela kolekcija</a></header>${mreza(M.proizvodi.filter((p) => p.ocjena?.[1] > 40).sort((a, b) => b.ocjena[1] - a.ocjena[1]).slice(0, 8))}</section>
  <section class="maj"><img src="${foto('h2')}" alt="Krojač kredom obilježava tamnu vunu" width="1536" height="1024" loading="lazy"><div class="om"><h2>Pantalone dolaze sa tvojom dužinom.</h2><p>Izmjeri par koji ti dobro stoji, od koraka do kraja nogavice, i upiši broj u napomenu. Porubljujemo prije slanja, bez doplate.</p><a class="dug" href="#/k/pantalone">Pantalone</a></div></section>
  <section class="om naj niz"><header><h2>Tek stiglo</h2><a class="veza" href="#/k/novo">Sve novo</a></header>${mreza(najnovije(4))}</section>
  <section class="om pri"><h2>Gdje ideš?</h2><ul>${[['Posao', 'm08-1', 'Sako koji sjedi kao džemper i košulja koja stoji bez kravate.'], ['Svadba', 'm03-1', 'Bijela košulja, vunene pantalone i cipele koje ne klizaju.'], ['Večernji izlazak', 'm09-1', 'Rolka ispod kaputa. Ne treba ti ništa više.']].map(([n, f, t]) => `<li><a href="#/k/sve?prilika=${encodeURI(n)}"><img src="${foto(f)}" alt="" width="768" height="1024" loading="lazy"><h3>${n}</h3><p>${t}</p></a></li>`).join('')}</ul></section>`,

  strane: { kombinacija: { ime: 'Složi kombinaciju', html: () => `${kombinacija('h1')}<section class="om naj"><header><h2>Komadi iz kombinacije</h2></header>${mreza(M.proizvodi.filter((p) => p.sloj).slice(0, 12))}</section>` } },

  podnozje: () => `<footer class="pdn"><div class="om"><p class="pdn-l">KROJ</p><div class="pdn-t"><h2>Nisi siguran za veličinu?</h2><p>Pozovi ${R().telefon}. Javlja se čovjek iz radnje, a ne automat.</p></div><nav aria-label="Podrška"><a href="#/s/dostava">Dostava</a><a href="#/s/zamjena">Zamjena i povrat</a><a href="#/s/pitanja">Česta pitanja</a><a href="#/status">Gdje je porudžbina?</a></nav><nav aria-label="Firma"><a href="#/s/o-nama">O nama</a><a href="#/s/kontakt">Radnja i kontakt</a><a href="#/kombinacija">Složi kombinaciju</a><a href="#/k/snizeno">Sniženo</a></nav>${pravno()}<p class="demo">${R().adresa}. ${R().vrijeme}<br>Demo prodavnica: proizvodi, cijene i ocjene su primjer.</p></div></footer>`,

  radnje: {
    slt: (e) => { const i = +e.dataset.i, l = uSloju(SLOJ[i][0]), j = l.findIndex((p) => p.id === izbor[i]); izbor[i] = l[(j + +e.dataset.n + l.length) % l.length].id; osvjezi(); const s = document.querySelector(`[data-a="slt"][data-i="${i}"][data-n="${e.dataset.n}"]`); s.focus(); s.parentElement.querySelector('img').animate?.([{ opacity: 0, transform: `translateX(${e.dataset.n * 24}px)` }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }) },
    gotova: (e) => { izbor = [...GOTOVE[e.dataset.g]]; osvjezi() },
    'uzmi-sve': () => {
      const l = izbor.map(izlog), nema = l.filter((p) => !p.vel[velZa(p)])
      if (nema.length) return poruka(`${nema[0].ime}: veličina ${velZa(nema[0])} je rasprodata. Izaberi drugu ili drugi komad.`)
      if (l.every((p) => dodaj(p.id, velZa(p), 1, true))) otvoriKorpu('Kombinacija je u korpi.')
    },
  },
  promjena: (t) => { if (t.dataset.c === 'mjera') { mjera[t.name] = t.value; osvjeziRacun() } },
}
