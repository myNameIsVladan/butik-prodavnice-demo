// Administracija prodavnice: roba, slike, stanje, porudžbine i podešavanja.
// Polja se izvode iz robe te prodavnice (brend, prilika, sloj...), pa isti panel radi za svih šest.
// Sve ostaje u pregledaču. Na pravom sajtu isto ovo čita i upisuje bazu, uz prijavu lozinkom.
import { M, esc, eur, ik, sifra, slika, zaliha } from './motor.js'
import { citaj, kljucBaze, kljuceviSlika, mijenjaj, pisi, primijeni, slikaKljucevi, slikaObrisi, slikaUpisi, slikaUzmi, slikeOd, ucitajSlike, zalihe } from './baza.js'

const $ = (s, o = document) => o.querySelector(s), $$ = (s, o = document) => [...o.querySelectorAll(s)]
const D = {
  kuca: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', roba: '<path d="M8 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 0 1-8 0Z"/>', paket: '<path d="m12 3 8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10"/>',
  zup: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.600 5.600l2.100 2.100m8.600 8.600 2.100 2.100m0-12.800-2.100 2.100m-8.600 8.600-2.100 2.100"/>',
  oko: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="2.800"/>', kopija: '<rect x="8" y="8" width="12" height="12" rx="1"/><path d="M16 8V4H4v12h4"/>', kanta: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  aparat: '<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3.500"/>', kadar: '<path d="M7 3v14h14M3 7h14v14"/>', makaze: '<circle cx="6" cy="7" r="2.500"/><circle cx="6" cy="17" r="2.500"/><path d="m8 8.500 12 8M8 15.500l12-8"/>', izlaz: '<path d="M14 5h5v5M19 5l-8 8M11 6H5v13h13v-6"/>',
}
const ic = (n) => (D[n] ? `<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">${D[n]}</svg>` : ik(n))
const mn = (n, a, b, c) => { const d = n % 10, s = n % 100; return `${n} ${d === 1 && s !== 11 ? a : d >= 2 && d <= 4 && (s < 12 || s > 14) ? b : c}` }
const art = (n) => mn(n, 'proizvod', 'proizvoda', 'proizvoda'), kom = (n) => `${n} kom.`, porN = (n) => mn(n, 'porudžbina', 'porudžbine', 'porudžbina')
const uBroj = (t) => { const s = String(t ?? '').trim().replace(/\s|€/g, ''); return s && /^\d+([.,]\d{1,2})?$/.test(s) ? +s.replace(',', '.') : NaN }
const cij = (n) => (n || n === 0 ? n.toFixed(2).replace('.', ',') : '')
const isto = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const cista = (s) => String(s).toLowerCase().replaceAll('đ', 'dj').normalize('NFD').replace(/\p{M}/gu, '')

let O, KLJ, K, F = null, F0 = null // osnovni podaci, ključ prodavnice, polja prodavnice, nacrt u formi i kako je bio
const ucitaj = async () => { Object.assign(M, primijeni(KLJ, O.radnja, O.proizvodi)); await ucitajSlike(kljuceviSlika(M.svi)) }
const upisi = async (f) => { try { mijenjaj(KLJ, f) } catch (e) { poruka('Pregledač nema više mjesta. Preuzmi kopiju u Podešavanjima.'); throw e } await ucitaj() }
const bilo = (id) => M.svi.find((p) => p.id === id)
const uPonudi = () => M.svi.filter((p) => !M.baza.obrisani[p.id])
const imaSliku = (p) => slikeOd(p).length > 0

/* ---------- šta ova prodavnica koristi ---------- */
function polja() {
  const P = O.proizvodi, ima = (f) => P.some((p) => p[f] !== undefined), jed = (l) => [...new Set(l.flat().filter(Boolean))]
  const cesto = (l) => { const m = new Map(); l.forEach((x) => { const k = JSON.stringify(x); m.set(k, (m.get(k) ?? 0) + 1) }); return [...m].sort((a, b) => b[1] - a[1]).map((x) => JSON.parse(x[0])) }
  const tip = {}
  for (const t of jed(P.map((p) => p.tip))) { const l = P.filter((p) => p.tip === t); tip[t] = { vrsta: cesto(l.map((p) => p.vrsta))[0], sloj: l[0].sloj, sirina: l[0].sirina } }
  return {
    tip, polNiz: P.some((p) => Array.isArray(p.pol)), pol: jed(P.map((p) => p.pol ?? [])), brend: ima('brend') ? jed(P.map((p) => p.brend)).sort() : null, prilika: jed(P.map((p) => p.prilika ?? [])),
    boje: ima('boje'), sirina: ima('sirina'), krupnije: ima('krupnije'), sifra: O.radnja.svojeSifre, model: ima('model'),
    velicine: (t, pol) => { const g = (f) => cesto(P.filter(f).map((p) => Object.keys(p.vel))); return g((p) => p.tip === t && (!pol?.length || isto([p.pol].flat(), pol)))[0] ?? g((p) => p.tip === t)[0] ?? ['S', 'M', 'L', 'XL'] },
    nizovi: cesto(P.map((p) => Object.keys(p.vel))).slice(0, 7), sastavi: jed(P.map((p) => p.sastav)).slice(0, 12),
  }
}

/* ---------- porudžbine: prave iz ovog pregledača i označeni primjeri ---------- */
const STATUSI = { primljena: 'Primljena', spakovana: 'Spakovana', poslata: 'Poslata', isporucena: 'Isporučena', otkazana: 'Otkazana' }
const DALJE = { primljena: ['spakovana', 'Označi kao spakovanu'], spakovana: ['poslata', 'Predata kuriru'], poslata: ['isporucena', 'Isporučena i plaćena'] }
const dan0 = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return +d }
let primjeri
function napraviPrimjere() {
  let s = [...KLJ].reduce((a, z) => (a * 31 + z.charCodeAt(0)) >>> 0, 7)
  const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32, iz = (l) => l[Math.floor(r() * l.length)]
  const IME = ['Ana', 'Marko', 'Jelena', 'Nikola', 'Milica', 'Luka', 'Ivana', 'Stefan', 'Sara', 'Petar'], PR = ['Primjer', 'Probić', 'Uzorak'], GR = ['Podgorica', 'Nikšić', 'Bar', 'Budva', 'Kotor', 'Berane'], l = []
  for (let d = 13; d >= 0; d--) for (let n = 1 + Math.floor(r() * 4) + (d % 7 === 1 ? 2 : 0); n > 0; n--) {
    const st = Array.from({ length: r() > .62 ? 2 : 1 }, () => { const p = iz(O.proizvodi); return { id: p.id, vel: iz(Object.keys(p.vel)) + (p.boje ? ` · ${p.boje[0][0]}` : ''), kol: 1, cijena: p.cijena } }), z = st.reduce((a, x) => a + x.cijena, 0)
    const kad = dan0(Date.now()) - d * 864e5 + (d ? (8 + r() * 13) * 36e5 : r() * (Date.now() - dan0(Date.now())))
    l.push({ primjer: 1, broj: String(400100 + l.length), kad, ime: iz(IME), prezime: iz(PR), telefon: '060 000 000', adresa: 'Ulica primjera 1', grad: iz(GR), dostava: r() > .8 ? 'radnja' : 'kurir', placanje: 'pouzeće', napomena: '', stavke: st, ukupno: z + (z >= O.radnja.besplatnaOd ? 0 : O.radnja.dostava), st0: d > 3 ? (r() > .94 ? 'otkazana' : 'isporucena') : d > 1 ? 'poslata' : d ? 'spakovana' : 'primljena' })
  }
  return l
}
const porudzbine = () => {
  let prave = []; try { prave = JSON.parse(localStorage.getItem(`demo-prodavnica-${KLJ}`))?.porudzbine ?? [] } catch { /* nema ih */ }
  return [...prave, ...(M.baza.bezPrimjera ? [] : (primjeri ??= napraviPrimjere()))].map((o) => ({ ...o, status: M.baza.statusi[o.broj] ?? o.st0 ?? 'primljena' })).sort((a, b) => b.kad - a.kad)
}
const kad = (t) => { const d = new Date(t), s = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`, n = Math.round((dan0(Date.now()) - dan0(t)) / 864e5); return n === 0 ? `danas u ${s}` : n === 1 ? `juče u ${s}` : `${d.getDate()}. ${d.getMonth() + 1}. u ${s}` }
const stat = (s) => `<span class="st st-${s}">${STATUSI[s]}</span>`
const kupac = (o) => `${o.ime} ${o.prezime}`

/* ---------- okvir ---------- */
const NAV = [['', 'Pregled', 'kuca'], ['roba', 'Roba', 'roba'], ['porudzbine', 'Porudžbine', 'paket'], ['podesavanja', 'Podešavanja', 'zup']]
const okvir = () => `<a class="preskoci" href="#sadrzaj">Preskoči na sadržaj</a>
<aside class="bok"><a class="bok-l" href="#/">${esc(M.radnja.ime)}<small>Administracija</small></a>
<nav aria-label="Administracija">${NAV.map(([h, n, i]) => `<a href="#/${h}" data-nav="${h}">${ic(i)}<span>${n}</span>${h === 'porudzbine' ? '<b class="bok-b" hidden></b>' : ''}</a>`).join('')}</nav>
<div class="bok-d"><a href="./" target="_blank">${ic('izlaz')}<span>Otvori prodavnicu</span></a><p>Demo bez lozinke. Sve što upišeš ostaje u ovom pregledaču.</p></div></aside>
<main id="sadrzaj" tabindex="-1"></main><div class="por-u" role="status" aria-live="polite"></div>`
let sat
function poruka(t, d) {
  const e = $('.por-u'); e.innerHTML = `<span>${esc(t)}</span>`
  if (d) { const b = document.createElement('button'); b.textContent = d[0]; b.onclick = () => { e.classList.remove('ima'); d[1]() }; e.append(b) }
  ;($$('dialog[open]').at(-1) ?? document.body).append(e)
  requestAnimationFrame(() => e.classList.add('ima')); clearTimeout(sat); sat = setTimeout(() => e.classList.remove('ima'), d ? 8000 : 4000)
}
function prozor(naslov, html, klasa = '') {
  const d = document.createElement('dialog'); d.className = `pz ${klasa}`; d.setAttribute('aria-label', naslov)
  d.innerHTML = `<header><h2>${esc(naslov)}</h2><button type="button" class="ikd" data-a="zatvori" aria-label="Zatvori">${ic('x')}</button></header><div class="pz-t">${html}</div>`
  d.addEventListener('close', () => { if (d.contains($('.por-u'))) document.body.append($('.por-u')); d.remove() })
  d.addEventListener('click', (e) => { if (e.target === d) d.close() })
  document.body.append(d); d.showModal(); return d
}
const dugmad = (da, tip = 'data-da', k = '') => `<div class="pz-d"><button type="button" class="dug drugo" data-a="zatvori">Odustani</button><button class="dug ${k}" ${tip}>${esc(da)}</button></div>`
const pitaj = (naslov, tekst, dugme, opasno) => new Promise((da) => {
  const d = prozor(naslov, `<p>${esc(tekst)}</p>${dugmad(dugme, 'data-da', opasno ? 'crv' : '')}`, 'mali')
  let r = false; $('[data-da]', d).onclick = () => { r = true; d.close() }; d.addEventListener('close', () => da(r))
})
const glava = (n, d = '', naz = '') => `<header class="gl"><div>${naz}<h1>${n}</h1></div>${d ? `<div class="gl-d">${d}</div>` : ''}</header>`
const NOVI = `<a class="dug" href="#/roba/novo">${ic('plus')}Novi proizvod</a>`

/* ---------- pregled ---------- */
function pregled() {
  const l = porudzbine(), vaze = l.filter((o) => o.status !== 'otkazana')
  const dani = Array.from({ length: 14 }, (_, i) => { const t = new Date(dan0(Date.now())); t.setDate(t.getDate() - 13 + i); const x = vaze.filter((o) => dan0(o.kad) === +t); return { t: `${t.getDate()}. ${t.getMonth() + 1}.`, z: x.reduce((a, o) => a + o.ukupno, 0), n: x.length } })
  const zb = (a, b) => dani.slice(a, b).reduce((x, d) => x + d.z, 0), ned = zb(7), prije = zb(0, 7), max = Math.max(...dani.map((d) => d.z), 1), gore = [50, 100, 200, 300, 400, 600, 800, 1000, 2000, 5000].find((x) => x >= max) ?? max
  const cekaju = l.filter((o) => o.status === 'primljena'), sva = uPonudi(), malo = sva.filter((p) => !p.skriven && Object.values(p.vel).some((n) => n < 3)).sort((a, b) => zaliha(a) - zaliha(b))
  const pr = {}; vaze.forEach((o) => o.stavke.forEach((s) => (pr[s.id] = (pr[s.id] ?? 0) + s.kol)))
  const top = Object.entries(pr).filter(([id]) => bilo(id)).sort((a, b) => b[1] - a[1]).slice(0, 5), razl = prije ? Math.round((ned / prije - 1) * 100) : 0
  return `${glava('Pregled', NOVI)}
  ${l.some((o) => o.primjer) ? '<p class="nap">Porudžbine sa oznakom „primjer“ su izmišljene, da se vidi kako pregled izgleda. <button class="veza" data-a="primjeri">Sakrij primjere</button></p>' : ''}
  <section class="cifre" aria-label="Stanje danas"><a href="#/porudzbine?s=primljena"><span>Čeka pakovanje</span><b>${cekaju.length}</b><small>${cekaju.length ? 'otvori i spakuj' : 'sve je spakovano'}</small></a><div><span>Danas</span><b>${eur(dani[13].z)}</b><small>${porN(dani[13].n)}</small></div><div><span>Posljednjih 7 dana</span><b>${eur(ned)}</b><small>${prije ? (razl ? `${razl > 0 ? '+' : '−'}${Math.abs(razl)}% prema 7 dana ranije` : 'isto kao 7 dana ranije') : 'nema ranijih podataka'}</small></div><a href="#/roba?f=nema"><span>Rasprodato</span><b>${sva.filter((p) => !zaliha(p)).length}</b><small>od ${art(sva.length)}</small></a></section>
  <div class="dva-s"><section class="kut gr"><header><h2>Prodaja po danima</h2><button class="veza" data-a="tabela" aria-pressed="false">Tabela</button></header>
  <div class="gr-o"><div class="gr-y" aria-hidden="true"><span>${gore} €</span><span>${gore / 2} €</span><span>0</span></div><div class="gr-p">${dani.map((d, i) => `<button class="gr-s" aria-label="${d.t}, ${eur(d.z)}, ${porN(d.n)}"><i style="height:${d.z / gore * 100}%"></i><em class="${i > 9 ? 'l' : i < 3 ? 'd' : ''}"><b>${eur(d.z)}</b>${d.t} ${porN(d.n)}</em><span>${i % 2 ? '' : d.t}</span></button>`).join('')}</div></div>
  <table class="gr-t" hidden><thead><tr><th>Dan</th><th>Porudžbina</th><th>Promet</th></tr></thead><tbody>${dani.map((d) => `<tr><td>${d.t}</td><td>${d.n}</td><td>${eur(d.z)}</td></tr>`).join('')}</tbody></table></section>
  <section class="kut"><header><h2>Najtraženije</h2></header>${top.length ? `<ol class="mali-l">${top.map(([id, n]) => { const p = bilo(id); return `<li><a href="#/roba/${id}"><img src="${slika(p)}" alt="" width="42" height="56" loading="lazy"><span>${esc(p.ime)}<small>${kom(zaliha(p))} na stanju</small></span><b>${kom(n)}</b></a></li>` }).join('')}</ol>` : '<p class="tiho">Kad stigne prva porudžbina, ovdje vidiš šta se najviše traži.</p>'}</section></div>
  <div class="dva-s obr"><section class="kut"><header><h2>Ponestaje</h2>${malo.length > 6 ? '<a class="veza" href="#/roba?f=malo">Sve</a>' : ''}</header>${malo.length ? `<ul class="mali-l">${malo.slice(0, 6).map((p) => `<li><button data-a="stanje" data-id="${p.id}"><img src="${slika(p)}" alt="" width="42" height="56" loading="lazy"><span>${esc(p.ime)}<small>${Object.entries(p.vel).filter(([, n]) => n < 3).slice(0, 4).map(([v, n]) => `${esc(v)}: ${n || 'nema'}`).join(', ')}</small></span><em>Dopuni</em></button></li>`).join('')}</ul>` : '<p class="tiho">Svih veličina ima dovoljno.</p>'}</section>
  <section class="kut"><header><h2>Posljednje porudžbine</h2><a class="veza" href="#/porudzbine">Sve</a></header>${redPor(l.slice(0, 6))}</section></div>`
}
const redPor = (l) => (l.length ? `<ul class="por-l">${l.map((o) => `<li><a href="#/porudzbine/${o.broj}"><b>${o.broj}${o.primjer ? '<i>primjer</i>' : ''}</b><span>${esc(kupac(o))}<small>${o.dostava === 'radnja' ? 'preuzima u radnji' : esc(o.grad)}, ${kad(o.kad)}</small></span>${stat(o.status)}<strong>${eur(o.ukupno)}</strong></a></li>`).join('')}</ul>` : '<p class="tiho">Još nema porudžbina. Poruči nešto u prodavnici i pojaviće se ovdje.</p>')

/* ---------- roba ---------- */
const FIL = { sve: ['Sve', () => true], nema: ['Rasprodato', (p) => !zaliha(p)], malo: ['Ponestaje', (p) => zaliha(p) && Object.values(p.vel).some((n) => n < 3)], snizeno: ['Sniženo', (p) => p.stara], skriveno: ['Sakriveno', (p) => p.skriven], bez: ['Bez slike', (p) => !imaSliku(p)], uneseno: ['Moj unos', (p) => p.unesen] }
const L = { f: 'sve', q: '', tip: '', red: 'novo' }, OZN = new Set()
const RED = { novo: () => 0, ime: (a, b) => a.ime.localeCompare(b.ime, 'sr-Latn'), manje: (a, b) => a.cijena - b.cijena, vise: (a, b) => b.cijena - a.cijena, stanje: (a, b) => zaliha(a) - zaliha(b) }
const lista = () => {
  const r = cista(L.q).split(/\s+/).filter(Boolean)
  return (L.f === 'obrisano' ? M.svi.filter((p) => M.baza.obrisani[p.id]) : uPonudi().filter(FIL[L.f][1]))
    .filter((p) => (!L.tip || p.tip === L.tip) && r.every((x) => cista([p.ime, p.brend, sifra(p), p.boja, p.tip, p.pol].flat().join(' ')).includes(x))).sort(RED[L.red])
}
const redRobe = (p) => {
  const z = zaliha(p), v = Object.entries(p.vel), nema = v.filter((x) => !x[1]).length, ozn = [p.skriven && '<i class="s">Sakriven</i>', p.novo && '<i>Novo</i>', p.unesen && '<i>Moj unos</i>'].filter(Boolean)
  return `<li class="rr ${p.skriven ? 'skr' : ''}" data-id="${p.id}"><label class="ozn"><input type="checkbox" data-c="ozn" ${OZN.has(p.id) ? 'checked' : ''} aria-label="Označi: ${esc(p.ime)}"></label><a class="rr-s" href="#/roba/${p.id}" tabindex="-1" aria-hidden="true"><img src="${slika(p)}" alt="" width="54" height="72" loading="lazy"></a>
  <div class="rr-i"><a href="#/roba/${p.id}">${esc(p.ime)}</a><small>${esc([p.brend, p.tip, p.boje ? mn(p.boje.length, 'boja', 'boje', 'boja') : p.boja].filter(Boolean).join(', '))}</small>${ozn.length ? `<span class="rr-o">${ozn.join('')}</span>` : ''}</div>
  <div class="rr-c">${p.stara ? `<s>${eur(p.stara)}</s>` : ''}<b>${eur(p.cijena)}</b></div>
  <button class="rr-z ${!z ? 'n' : v.some((x) => x[1] < 3) ? 'm' : ''}" data-a="stanje" data-id="${p.id}" aria-label="Promijeni stanje: ${esc(p.ime)}"><b>${z ? kom(z) : 'Rasprodato'}</b><small>${z && nema ? `nema ${mn(nema, 'veličine', 'veličine', 'veličina')}` : v.length === 1 ? 'jedna veličina' : mn(v.length, 'veličina', 'veličine', 'veličina')}</small></button>
  <div class="rr-d">${M.baza.obrisani[p.id] ? `<button class="dug drugo" data-a="vrati" data-id="${p.id}">Vrati</button>` : `<button class="ikd" data-a="vidljivost" data-id="${p.id}" aria-pressed="${!p.skriven}" aria-label="${p.skriven ? 'Prikaži na sajtu' : 'Sakrij sa sajta'}" title="${p.skriven ? 'Prikaži na sajtu' : 'Sakrij sa sajta'}">${ic('oko')}</button><a class="ikd" href="#/roba/kopija/${p.id}" aria-label="Napravi kopiju" title="Napravi kopiju">${ic('kopija')}</a><button class="ikd" data-a="obrisi" data-id="${p.id}" aria-label="Obriši" title="Obriši">${ic('kanta')}</button>`}</div></li>`
}
const grupno = () => (OZN.size ? `<div class="gru"><b>${art(OZN.size)}</b><button data-a="g-snizi">Snizi</button><button data-a="g-skini">Ukini sniženje</button><button data-a="g-sakrij">Sakrij</button><button data-a="g-prikazi">Prikaži</button><button data-a="g-obrisi">Obriši</button><button class="ikd" data-a="g-nista" aria-label="Poništi izbor">${ic('x')}</button></div>` : '')
const opc = (l, v) => l.map(([x, n]) => `<option value="${esc(x)}" ${x === v ? 'selected' : ''}>${esc(n)}</option>`).join('')
function roba() {
  const br = (f) => uPonudi().filter(FIL[f][1]).length, ob = Object.keys(M.baza.obrisani).length
  return `${glava('Roba', NOVI)}
  <div class="al"><label class="tra">${ic('lupa')}<input type="search" data-c="q" placeholder="Naziv, šifra, boja" value="${esc(L.q)}" aria-label="Pretraga robe"></label><label class="iz"><span class="vh">Vrsta</span><select data-c="tip">${opc([['', 'Sve vrste'], ...Object.keys(K.tip).map((t) => [t, t])], L.tip)}</select>${ic('dole')}</label><label class="iz"><span class="vh">Redoslijed</span><select data-c="red">${opc([['novo', 'Kao na sajtu'], ['ime', 'Po nazivu'], ['manje', 'Najjeftinije'], ['vise', 'Najskuplje'], ['stanje', 'Najmanje na stanju']], L.red)}</select>${ic('dole')}</label></div>
  <div class="cip" role="group" aria-label="Prikaži">${Object.keys(FIL).filter((f) => f === 'sve' || f === L.f || br(f)).map((f) => `<button data-a="fil" data-f="${f}" aria-pressed="${f === L.f}">${FIL[f][0]} <span>${br(f)}</span></button>`).join('')}${ob ? `<button data-a="fil" data-f="obrisano" aria-pressed="${L.f === 'obrisano'}">Obrisano <span>${ob}</span></button>` : ''}</div>
  <div class="rl">${listaHtml()}</div><div class="gru-m">${grupno()}</div>`
}
const listaHtml = () => { const l = lista(); return l.length ? `<label class="sve-o"><input type="checkbox" data-c="sve" ${l.every((p) => OZN.has(p.id)) ? 'checked' : ''}> Označi sve (${l.length})</label><ul class="rl-l">${l.map(redRobe).join('')}</ul>` : `<div class="pra"><p>${L.q ? `Nema ničega za „${esc(L.q)}“.` : 'Ovdje nema ničega.'}</p>${L.q || L.tip || L.f !== 'sve' ? '<button class="dug drugo" data-a="sve-fil">Prikaži sve</button>' : ''}</div>` }
const osvjeziListu = () => { $('.rl').innerHTML = listaHtml(); $('.gru-m').innerHTML = grupno() }
const izmijeni = (b, id, sta) => {
  const i = b.novi.findIndex((p) => p.id === id)
  if (i < 0) return void (b.izmjene[id] = { ...b.izmjene[id], ...sta })
  const n = (b.novi[i] = { ...b.novi[i], ...b.izmjene[id], ...sta }); delete b.izmjene[id]
  for (const k in n) if (n[k] === null) delete n[k]
}
async function grupa(sta, tekst) {
  const l = [...OZN], prije = citaj(KLJ)
  await upisi((b) => l.forEach((id) => sta(b, id, bilo(id)))); OZN.clear(); crtaj(true)
  poruka(`${art(l.length)}: ${tekst}`, ['Vrati', async () => { pisi(KLJ, prije); await ucitaj(); crtaj(true) }])
}
const velPolje = (v, n, bris = '') => `<div class="vp ${n ? '' : 'nula'}"><label><span>${esc(v)}</span><input type="number" min="0" max="999" step="1" inputmode="numeric" data-v="${esc(v)}" value="${n}"></label>${bris}</div>`
function stanje(id) {
  const p = bilo(id), d = prozor(p.ime, `<form data-f="stanje" data-id="${id}"><p class="tiho">Upiši koliko komada stvarno imaš. Nula znači rasprodato.</p><div class="vel-m">${Object.entries(p.vel).map(([v, n]) => velPolje(v, n)).join('')}</div>${dugmad('Sačuvaj stanje', '')}</form>`, 'mali')
  $('input', d)?.select()
}

/* ---------- unos proizvoda ---------- */
const noviNacrt = () => { const t = L.tip || Object.keys(K.tip)[0], pol = K.pol.length ? [K.pol[0]] : []; return { id: null, ime: '', tip: t, pol, brend: '', boja: '', cijena: '', stara: '', novo: true, vel: K.velicine(t, pol).map((v) => [v, 0]), velDirano: false, slike: [], opis: '', sastav: '', model: '', uz: [], par: '', sifra: '', prilika: [], boje: [], pod: '#d9d6cd', skriven: false } }
const nacrtOd = (p, kopija) => {
  const red = slikeOd(p)
  return {
    id: kopija ? null : p.id, ime: kopija ? `${p.ime} (kopija)` : p.ime, tip: p.tip, pol: [p.pol ?? []].flat(), brend: p.brend ?? '', boja: p.boja ?? '', cijena: cij(p.cijena), stara: cij(p.stara), novo: kopija || !!p.novo, vel: Object.entries(p.vel).map(([v, n]) => [v, kopija ? 0 : n]), velDirano: true,
    slike: kopija ? red.filter((x) => !/^f\d+$/.test(x)) : [...red], opis: p.opis ?? '', sastav: p.sastav ?? '', model: p.model ?? '', uz: [...(p.uz ?? [])], par: '', sifra: kopija ? '' : p.sifra ?? '', prilika: [...(p.prilika ?? [])],
    boje: K.boje && !kopija ? (p.boje ?? (p.boja ? [[p.boja, 1]] : [])).map(([b, n]) => [b, red[n - 1] ?? red[0] ?? '']) : [], pod: p.pod ?? '#d9d6cd', skriven: !!p.skriven, grupa: kopija ? undefined : p.grupa,
  }
}
/** Proizvod onako kako ga prodavnica očekuje. */
function uProizvod(f) {
  const t = K.tip[f.tip], ima = (s) => s?.trim() || undefined, vel = Object.fromEntries(f.vel), boje = f.boje.filter((b) => b[0]).map(([b, x]) => [b, Math.max(0, f.slike.indexOf(x)) + 1])
  const p = { ime: f.ime.trim(), vrsta: t.vrsta, tip: f.tip, sloj: t.sloj, pol: K.pol.length ? (K.polNiz ? f.pol : f.pol[0]) : undefined, brend: ima(f.brend), boja: boje[0]?.[0] ?? ima(f.boja), boje: boje.length > 1 ? boje : undefined, cijena: uBroj(f.cijena), stara: uBroj(f.stara) || undefined, novo: f.novo ? 1 : undefined, vel, opis: ima(f.opis) ?? '', sastav: ima(f.sastav), model: ima(f.model), uz: f.uz.length ? f.uz : undefined, grupa: f.grupa, sifra: ima(f.sifra), prilika: f.prilika.length ? f.prilika : undefined, slikeRed: f.slike, skriven: f.skriven ? 1 : undefined, sirina: t.sirina, pod: K.sirina ? f.pod : undefined }
  if (K.krupnije && f.pol[0] === 'Žene' && Object.keys(vel).some((v) => /^[3-7]XL$/.test(v))) p.krupnije = 1
  if (t.vrsta !== 'Obuća' && !Object.keys(vel).every((v) => /^(\dXL|X{0,2}L|X{0,2}S|M)$/.test(v))) p.bezSavjeta = 1
  for (const k in p) if (p[k] === undefined) delete p[k]
  return p
}
const vidiSe = (f) => { const p = uProizvod(f); return M.radnja.kategorije.filter((k) => { try { return k.uslov(p) } catch { return false } }) }
function greske(f) {
  const g = {}, c = uBroj(f.cijena), s = uBroj(f.stara)
  if (!f.ime.trim()) g.ime = 'Upiši naziv.'
  if (K.pol.length && !f.pol.length) g.pol = 'Izaberi za koga je.'
  if (!(c > 0)) g.cijena = f.cijena.trim() ? 'Cijena je broj, na primjer 59,90.' : 'Upiši cijenu.'
  if (f.stara.trim() && !(s > c)) g.stara = isNaN(s) ? 'Stara cijena je broj, na primjer 79,90.' : 'Stara cijena mora biti veća od nove.'
  if (!f.vel.length) g.vel = 'Dodaj bar jednu veličinu.'
  return g
}
const po = (n, i, h, pom = '') => `<div class="po" data-p="${i}"><label for="p-${i}">${n}</label>${h}${pom ? `<small>${pom}</small>` : ''}<p class="gre" role="alert"></p></div>`
const slikaRef = (x) => slika({ id: F.id ?? 'x', slikeRed: x ? [x] : [] })
const slikeHtml = () => F.slike.map((x, i) => `<li draggable="true" data-i="${i}"><img src="${slikaRef(x)}" alt="Slika ${i + 1}" draggable="false">${i ? '' : '<span class="gl-s">Glavna</span>'}<div>${i ? `<button type="button" class="ikd" data-a="sl-l" data-i="${i}" aria-label="Pomjeri lijevo">${ic('lijevo')}</button>` : ''}${/^f\d+$/.test(x) ? '' : `<button type="button" class="ikd" data-a="sl-k" data-i="${i}" aria-label="${K.sirina ? 'Skini pozadinu' : 'Namjesti kadar'}" title="${K.sirina ? 'Skini pozadinu' : 'Namjesti kadar'}">${ic(K.sirina ? 'makaze' : 'kadar')}</button>`}<button type="button" class="ikd" data-a="sl-x" data-i="${i}" aria-label="Ukloni sliku ${i + 1}">${ic('kanta')}</button></div></li>`).join('')
  + `<li class="nova"><label>${ic('aparat')}<b>${F.slike.length ? 'Dodaj još' : 'Dodaj slike'}</b><small>${F.slike.length ? 'ili prevuci ovdje' : 'Slikaj telefonom, izaberi iz galerije ili prevuci ovdje'}</small><input type="file" accept="image/jpeg,image/png,image/webp" multiple data-c="slike"></label></li>`
const velHtml = () => `<div class="vel-m">${F.vel.map(([v, n], i) => velPolje(v, n, `<button type="button" class="vp-x" data-a="v-x" data-i="${i}" aria-label="Ukloni veličinu ${esc(v)}">${ic('x')}</button>`)).join('')}</div>`
const nizIme = (l) => (l.length === 1 ? l[0] : `${l[0]} – ${l.at(-1)}`)
const bojeOpc = (b) => opc([['', 'Izaberi boju'], ...Object.keys(M.radnja.boje).map((x) => [x, x]), ['+', 'Nova boja…']], b)
const bojeHtml = () => F.boje.map(([b, x], i) => `<li><i style="background:${M.radnja.boje[b] ?? 'transparent'}"></i><span class="iz"><select data-c="boja-i" data-i="${i}" aria-label="Boja ${i + 1}">${bojeOpc(b)}</select>${ic('dole')}</span><span class="iz"><select data-c="boja-s" data-i="${i}" aria-label="Slika za boju ${i + 1}">${F.slike.length ? opc(F.slike.map((s, n) => [s, `slika ${n + 1}`]), x) : '<option value="">bez slike</option>'}</select>${ic('dole')}</span><button type="button" class="ikd" data-a="b-x" data-i="${i}" aria-label="Ukloni boju">${ic('x')}</button></li>`).join('')
const mali = (p, x = '') => `<li><img src="${slika(p)}" alt="" width="42" height="56"><span>${esc(p.ime)}<small>${esc(p.boja ?? p.tip)}</small></span>${x}</li>`
const uzHtml = () => F.uz.map(bilo).filter(Boolean).map((p) => mali(p, `<button type="button" class="ikd" data-a="uz-x" data-id="${p.id}" aria-label="Ukloni ${esc(p.ime)}">${ic('x')}</button>`)).join('')
const parHtml = () => { const g = F.grupa ? uPonudi().filter((p) => p.grupa === F.grupa && p.id !== F.id) : F.par ? [bilo(F.par)] : []; return g.length ? `<ul class="uz-l">${g.map((p) => mali(p)).join('')}</ul><button type="button" class="veza" data-a="par-x">Razdvoji</button>` : '<button type="button" class="dug drugo" data-a="biraj" data-za="par">Poveži sa istim artiklom</button>' }
const sek = (t, h, o = '') => `<section class="kut"><h2>${t}</h2>${o ? `<p class="tiho">${o}</p>` : ''}${h}</section>`
const izb = (i, o) => `<span class="iz"><select id="p-${i}" name="${i}">${o}</select>${ic('dole')}</span>`
const tekst = (i, o = '', l) => `<input id="p-${i}" name="${i}" value="${esc(F[i])}" autocomplete="off" ${o} ${l ? `list="l-${i}"` : ''}>${l ? `<datalist id="l-${i}">${l.map((b) => `<option value="${esc(b)}">`).join('')}</datalist>` : ''}`
const cipovi = (ime, l, tip) => `<div class="cip">${l.map((x) => `<label><input type="${tip}" name="${ime}" value="${esc(x)}" ${F[ime].includes(x) ? 'checked' : ''}><span>${esc(x)}</span></label>`).join('')}</div>`
const prekidac = (ime, da, t) => `<label class="pre"><input type="checkbox" name="${ime}" ${da ? 'checked' : ''}><i></i><span>${t}</span></label>`

function forma() {
  const n = !F.id
  return `<form class="fo" data-f="proizvod" novalidate>${glava(n ? 'Novi proizvod' : esc(F.ime), '', `<a class="naz" href="#/roba">${ic('lijevo')}Roba</a>`)}
  <div class="fo-m"><div class="fo-l">
  ${sek('Slike', `<ul class="sli">${slikeHtml()}</ul>`, `Prva slika je glavna, druga se vidi kad se pređe mišem. ${K.sirina ? 'Komad visi na štriku, pa mu treba slika bez pozadine: slikaj ga na jednobojnom zidu, pa pritisni makaze.' : 'Uspravne slike se najbolje uklapaju.'}`)}
  ${sek('Osnovno', `${po('Naziv', 'ime', tekst('ime', `placeholder="npr. ${esc(O.proizvodi[0].ime)}"`))}<div class="dva">${po('Vrsta', 'tip', izb('tip', opc(Object.keys(K.tip).map((t) => [t, t]), F.tip)))}${K.brend ? po('Brend', 'brend', tekst('brend', '', K.brend)) : ''}${K.boje ? '' : po('Boja', 'boja', izb('boja', bojeOpc(F.boja)))}</div>
  ${K.pol.length ? `<fieldset class="po" data-p="pol"><legend>Za koga</legend>${cipovi('pol', K.pol, K.polNiz ? 'checkbox' : 'radio')}<p class="gre" role="alert"></p></fieldset>` : ''}${K.prilika.length ? `<fieldset class="po"><legend>Prilika</legend>${cipovi('prilika', K.prilika, 'checkbox')}</fieldset>` : ''}`)}
  ${sek('Cijena', `<div class="dva">${po('Cijena', 'cijena', `<span class="eur">${tekst('cijena', 'inputmode="decimal" placeholder="59,90"')}</span>`)}${po('Stara cijena', 'stara', `<span class="eur">${tekst('stara', 'inputmode="decimal"')}</span>`, 'Samo ako je sniženo.')}</div><p class="pop" aria-live="polite"></p>`)}
  ${sek('Veličine i stanje', `<div class="po" data-p="vel"><div class="vel-o">${velHtml()}</div><p class="gre" role="alert"></p></div><div class="vel-a"><span class="spo"><input id="nova-v" placeholder="Nova veličina" aria-label="Nova veličina" autocomplete="off"><button type="button" class="dug drugo" data-a="v-dodaj">Dodaj</button></span><span class="spo"><input id="svuda" type="number" min="0" inputmode="numeric" placeholder="Komada" aria-label="Broj komada za sve veličine"><button type="button" class="dug drugo" data-a="v-svuda">Upiši svuda</button></span></div><div class="cip niz"><span>Gotovi nizovi</span>${K.nizovi.map((l, i) => `<button type="button" data-a="v-niz" data-i="${i}">${esc(nizIme(l))}</button>`).join('')}</div>`, 'Koliko komada imaš od svake veličine. Nula se na sajtu vidi kao rasprodato.')}
  ${K.boje ? sek('Boje', `<ul class="boj">${bojeHtml()}</ul><button type="button" class="dug drugo" data-a="b-dodaj">${ic('plus')}Dodaj boju</button>`, 'Za svaku boju izaberi sliku na kojoj se vidi.') : ''}
  ${sek('Opis', `${po('Opis', 'opis', `<textarea id="p-opis" name="opis" rows="4" placeholder="Kakav je kroj, šta je posebno, uz šta se nosi. Dvije rečenice su dovoljne.">${esc(F.opis)}</textarea>`)}${po('Materijal i održavanje', 'sastav', tekst('sastav', 'placeholder="npr. 100% pamuk. Pere se na 30 stepeni."', K.sastavi))}${K.model ? po('Ko nosi na slici', 'model', tekst('model', 'placeholder="npr. Model je visok 184 cm i nosi veličinu L."')) : ''}`)}
  ${sek('Povezano', `<div class="po"><b class="lab">Uz ovo ide</b><ul class="uz-l uz-m">${uzHtml()}</ul><button type="button" class="dug drugo" data-a="biraj" data-za="uz">${ic('plus')}Izaberi proizvod</button></div>${K.boje ? '' : `<div class="po"><b class="lab">Isti artikal u drugoj boji</b><div class="par">${parHtml()}</div></div>`}`)}
  ${sek('Ostalo', `<div class="dva">${po('Šifra', 'sifra', tekst('sifra', `placeholder="${K.sifra ? 'npr. D7651' : 'dodjeljuje se sama'}"`), K.sifra ? 'Kupac je upiše u pretragu i odmah nađe artikal.' : '')}${K.sirina ? po('Boja iza komada', 'pod', tekst('pod', 'type="color"'), 'Pozadina na stranici proizvoda.') : ''}</div>`)}
  </div>
  <aside class="fo-d"><div class="fo-p"><p class="lab">Ovako izgleda na sajtu</p><div class="kart"></div><div class="vis" aria-live="polite"></div>${prekidac('novo', F.novo, 'Oznaka „Novo“')}${prekidac('naSajtu', !F.skriven, 'Vidi se na sajtu')}</div></aside></div>
  <div class="fo-t"><span class="fo-s tiho" aria-live="polite"></span>${n ? '<button class="dug drugo" value="jos">Sačuvaj i unesi sljedeći</button>' : `<button type="button" class="dug drugo" data-a="obrisi" data-id="${F.id}">Obriši</button><a class="dug drugo" href="./#/p/${F.id}" target="_blank">Pogledaj na sajtu</a>`}<button class="dug" value="gotovo">${n ? 'Objavi proizvod' : 'Sačuvaj izmjene'}</button></div></form>`
}
function osvjeziPregled() {
  const c = uBroj(F.cijena), s = uBroj(F.stara), z = F.vel.reduce((a, v) => a + v[1], 0), k = vidiSe(F), sn = s > c
  $('.kart').innerHTML = `<div class="k-s" ${K.sirina ? `style="background:${esc(F.pod)}"` : ''}><img class="${K.sirina && F.slike.length ? 'cijela' : ''}" src="${slikaRef(F.slike[0])}" alt="">${sn ? `<i class="p">−${Math.round((1 - c / s) * 100)}%</i>` : F.novo ? '<i>Novo</i>' : ''}</div>${F.brend ? `<small>${esc(F.brend)}</small>` : ''}<b>${esc(F.ime) || 'Naziv proizvoda'}</b><p><span class="${sn ? 'sn' : ''}">${eur(c || 0)}</span>${sn ? ` <s>${eur(s)}</s>` : ''}</p>`
  $('.vis').innerHTML = F.skriven ? '<p>Sakriven je, kupci ga ne vide.</p>' : `<p>Pojaviće se u: <b>${k.map((x) => esc(x.ime)).join(', ') || 'pretrazi'}</b></p>${F.slike.length ? '' : '<p class="up">Nema slike.</p>'}${z ? '' : '<p class="up">Na stanju je 0 komada, pa će pisati da je rasprodato.</p>'}`
  $('.pop').textContent = sn ? `Kupac vidi sniženje od ${Math.round((1 - c / s) * 100)}%, štedi ${eur(s - c)}.` : ''
}
const dirano = () => !!F && !isto(F, F0)
const oznaciDirano = () => { const e = $('.fo-s'); if (e) e.textContent = dirano() ? 'Nije sačuvano' : '' }
const pokaziGreske = (g) => $$('.po[data-p]').forEach((e) => { const t = g[e.dataset.p], u = $('.gre', e); if (u) u.textContent = t ?? ''; $$('input,select', e).forEach((x) => (t ? x.setAttribute('aria-invalid', 'true') : x.removeAttribute('aria-invalid'))) })
const pocni = (f) => { F = f; F0 = structuredClone(f); $('main').innerHTML = forma(); osvjeziPregled() }

const IZVEDENO = ['vrsta', 'sloj', 'sirina', 'krupnije', 'bezSavjeta'], SAMO_OSNOVA = ['id', 'ocjena', 'slike', 'velOpis', 'akcija', 'procjena']
async function sacuvajProizvod(jos) {
  const g = greske(F), prva = Object.keys(g)[0]; pokaziGreske(g)
  if (prva) { const e = $(`.po[data-p="${prva}"]`); e.scrollIntoView({ block: 'center' }); $('input,select', e)?.focus({ preventScroll: true }); return poruka(`${mn(Object.keys(g).length, 'polje traži', 'polja traže', 'polja traži')} ispravku.`) }
  const nov = !F.id, p = uProizvod(F); let id = F.id
  await upisi((b) => {
    if (nov) id = `x${b.rb++}`
    if (F.par && !p.grupa) { const d = bilo(F.par); p.grupa = `g-${d.id}`; izmijeni(b, d.id, { grupa: p.grupa }) }
    const i = b.novi.findIndex((x) => x.id === id), o = O.proizvodi.find((x) => x.id === id)
    if (o) {
      const r = {}, n = { ...p }; if (isto(n.slikeRed, slikeOd(o))) delete n.slikeRed
      for (const k of new Set([...Object.keys(o), ...Object.keys(n)])) if (!SAMO_OSNOVA.includes(k) && (!IZVEDENO.includes(k) || p.tip !== o.tip) && !isto(o[k], n[k])) r[k] = n[k] ?? null
      Object.keys(r).length ? (b.izmjene[id] = r) : delete b.izmjene[id]
    } else { delete b.izmjene[id]; const x = { id, ...p }; i >= 0 ? (b.novi[i] = x) : b.novi.push(x) }
  })
  F = F0 = null
  if (jos) { const t = noviNacrt(); pocni({ ...t, tip: p.tip, pol: [p.pol ?? []].flat(), brend: p.brend ?? '', vel: Object.keys(p.vel).map((v) => [v, 0]) }); scrollTo(0, 0); $('#p-ime').focus() } else if (nov) { Object.assign(L, { f: 'sve', q: '', tip: '', red: 'novo' }); location.hash = '#/roba' } else pocni(nacrtOd(bilo(id)))
  poruka(nov ? (p.skriven ? `${p.ime} je sačuvan, ali sakriven.` : `${p.ime} je na sajtu.`) : 'Izmjene su sačuvane.', p.skriven ? null : ['Pogledaj', () => open(`./#/p/${id}`, '_blank')])
}

/* ---------- obrada slika ---------- */
const platno = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) })
const uBlob = (c) => new Promise((da) => c.toBlob(da, 'image/webp', .86))
const otvoriSliku = (b) => createImageBitmap(b, { imageOrientation: 'from-image' })
const kljSlike = () => `${KLJ}/${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
async function dodajSlike(l) {
  const f = F; $('.sli').classList.add('radi'); let lose = 0
  for (const d of l) {
    try {
      const s = await otvoriSliku(d), m = Math.min(1, 1600 / Math.max(s.width, s.height)), o = platno(s.width * m, s.height * m); o.getContext('2d').drawImage(s, 0, 0, o.width, o.height)
      const k = kljSlike(), org = await uBlob(o); await slikaUpisi(`${k}/o`, org); await slikaUpisi(k, K.sirina ? org : await uBlob(isjeci(o, .5, .5, 1))); await ucitajSlike([k]); f.slike.push(k)
    } catch { lose++ }
  }
  if (F !== f) return
  $('.sli').classList.remove('radi'); f.boje.forEach((b) => { b[1] ||= f.slike[0] ?? '' }); poslijeSlika()
  if (lose) poruka(`${mn(lose, 'slika nije dodata', 'slike nijesu dodate', 'slika nije dodato')}. Treba JPG, PNG ili WebP.`)
}
/** Isječak 3:4. x i y su sredina kadra (0–1), z je uvećanje. */
function isjeci(s, x, y, z) {
  const o = 3 / 4, sh = Math.min(s.height, s.width / o) / z, sw = sh * o, v = Math.min(1200, sh), c = platno(v * o, v), dx = Math.max(0, Math.min(s.width - sw, s.width * x - sw / 2)), dy = Math.max(0, Math.min(s.height - sh, s.height * y - sh / 2))
  c.getContext('2d').drawImage(s, dx, dy, sw, sh, 0, 0, c.width, c.height); return c
}
const poslijeSlika = () => { $('.sli').innerHTML = slikeHtml(); if ($('.boj')) $('.boj').innerHTML = bojeHtml(); osvjeziPregled(); oznaciDirano() }
async function zamijeniSliku(i, c) { const st = F.slike[i], k = kljSlike(); await slikaUpisi(`${k}/o`, await slikaUzmi(`${st}/o`)); await slikaUpisi(k, await uBlob(c)); await ucitajSlike([k]); F.slike[i] = k; F.boje.forEach((b) => { if (b[1] === st) b[1] = k }); poslijeSlika() }
async function kadar(i) {
  const s = await otvoriSliku(await slikaUzmi(`${F.slike[i]}/o`)); let x = .5, y = .5, z = 1, p = null
  const d = prozor('Namjesti kadar', `<p class="tiho">Povuci sliku da biraš šta se vidi.</p><div class="kad" tabindex="0" role="group" aria-label="Kadar, pomjeraj strelicama"></div><label class="po">Uvećanje<input type="range" min="1" max="3" step=".02" value="1"></label>${dugmad('Primijeni')}`, 'mali'), k = $('.kad', d)
  const vis = () => Math.min(s.height, s.width / .75) / z, crt = () => k.replaceChildren(isjeci(s, x, y, z)), gran = () => { const w = vis() * .75 / s.width / 2, h = vis() / s.height / 2; x = Math.max(w, Math.min(1 - w, x)); y = Math.max(h, Math.min(1 - h, y)) }
  const pom = (dx, dy) => { const r = vis() / k.clientHeight; x -= dx * r / s.width; y -= dy * r / s.height; gran(); crt() }
  k.onpointerdown = (e) => { p = [e.clientX, e.clientY]; k.setPointerCapture(e.pointerId) }; k.onpointermove = (e) => { if (p) { pom(e.clientX - p[0], e.clientY - p[1]); p = [e.clientX, e.clientY] } }; k.onpointerup = k.onpointercancel = () => (p = null)
  k.onkeydown = (e) => { const m = { ArrowLeft: [12, 0], ArrowRight: [-12, 0], ArrowUp: [0, 12], ArrowDown: [0, -12] }[e.key]; if (m) { e.preventDefault(); pom(...m) } }
  $('input', d).oninput = (e) => { z = +e.target.value; gran(); crt() }; $('[data-da]', d).onclick = async () => { await zamijeniSliku(i, isjeci(s, x, y, z)); d.close() }; crt()
}
/** Skida jednobojnu pozadinu: od ivice se širi ka komadu dok ne naiđe na drugu boju. */
function bezPozadine(s, prag) {
  const m = Math.min(1, 1600 / Math.max(s.width, s.height)), c = platno(s.width * m, s.height * m), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(s, 0, 0, c.width, c.height)
  const w = c.width, h = c.height, I = g.getImageData(0, 0, w, h), a = I.data, van = new Uint8Array(w * h), red = []
  const b = [0, 1, 2].map((n) => [0, w - 1, (h - 1) * w, h * w - 1].map((i) => a[i * 4 + n]).sort((p, q) => p - q)[1])
  const st = (i) => { if (!van[i] && Math.max(Math.abs(a[i * 4] - b[0]), Math.abs(a[i * 4 + 1] - b[1]), Math.abs(a[i * 4 + 2] - b[2])) < prag) { van[i] = 1; red.push(i) } }
  for (let x = 0; x < w; x++) { st(x); st((h - 1) * w + x) } for (let y = 0; y < h; y++) { st(y * w); st(y * w + w - 1) }
  while (red.length) { const i = red.pop(), x = i % w; if (x) st(i - 1); if (x < w - 1) st(i + 1); if (i >= w) st(i - w); if (i < w * (h - 1)) st(i + w) }
  let x0 = w, x1 = -1, y0 = h, y1 = -1
  for (let i = 0; i < w * h; i++) {
    if (van[i]) { a[i * 4 + 3] = 0; continue }
    const x = i % w, y = (i / w) | 0; if ((x && van[i - 1]) || (x < w - 1 && van[i + 1]) || van[i - w] || van[i + w]) a[i * 4 + 3] = 150
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y
  }
  g.putImageData(I, 0, 0); if (x1 < x0) return c
  const n = platno(x1 - x0 + 1, y1 - y0 + 1); n.getContext('2d').drawImage(c, -x0, -y0); return n
}
async function izrez(i) {
  const s = await otvoriSliku(await slikaUzmi(`${F.slike[i]}/o`)); let c
  const d = prozor('Skini pozadinu', `<p class="tiho">Radi najbolje kad je komad na jednobojnom zidu ili čaršafu.</p><div class="kad sah"></div><label class="po">Jačina<input type="range" min="6" max="90" value="32"></label>${dugmad('Primijeni')}`, 'mali')
  const crt = () => $('.kad', d).replaceChildren(c = bezPozadine(s, +$('input', d).value)); $('input', d).onchange = crt; $('[data-da]', d).onclick = async () => { await zamijeniSliku(i, c); d.close() }; crt()
}

function biraj(za) {
  const d = prozor(za === 'uz' ? 'Šta ide uz ovo?' : 'Koji je to artikal?', `<label class="tra">${ic('lupa')}<input type="search" placeholder="Naziv ili boja" aria-label="Pretraga"></label><ul class="bir"></ul>`)
  const crt = () => {
    const r = cista($('input', d).value).split(/\s+/), l = uPonudi().filter((p) => p.id !== F.id && !F.uz.includes(p.id) && (za === 'uz' || p.tip === F.tip) && r.every((x) => cista([p.ime, p.boja, p.tip].join(' ')).includes(x)))
    $('.bir', d).innerHTML = l.slice(0, 40).map((p) => `<li><button type="button" data-id="${p.id}"><img src="${slika(p)}" alt="" width="42" height="56" loading="lazy"><span>${esc(p.ime)}<small>${esc([p.tip, p.boja].filter(Boolean).join(', '))}</small></span><b>${eur(p.cijena)}</b></button></li>`).join('') || '<li class="tiho">Nema takvog proizvoda.</li>'
  }
  crt(); $('input', d).oninput = crt
  $('.bir', d).onclick = (e) => { const b = e.target.closest('[data-id]'); if (!b) return; if (za === 'uz') { F.uz.push(b.dataset.id); $('.uz-m').innerHTML = uzHtml() } else { F.par = b.dataset.id; F.grupa = bilo(F.par).grupa; $('.par').innerHTML = parHtml() } oznaciDirano(); d.close() }
}
const novaBoja = () => new Promise((da) => {
  let r = null; const d = prozor('Nova boja', `<form><div class="dva"><label class="po">Naziv<input name="ime" required autocomplete="off" placeholder="npr. višnja"></label><label class="po">Nijansa<input name="n" type="color" value="#8a2040"></label></div>${dugmad('Dodaj boju', '')}</form>`, 'mali')
  $('form', d).onsubmit = async (e) => { e.preventDefault(); const i = e.target.ime.value.trim().toLowerCase(), n = e.target.n.value; if (!i) return; await upisi((b) => { b.podesavanja.boje = { ...b.podesavanja.boje, [i]: n } }); r = i; d.close() }
  d.addEventListener('close', () => da(r))
})

/* ---------- porudžbine ---------- */
let PF = ''
function stranaPor() {
  const l = porudzbine()
  return `${glava('Porudžbine')}<div class="cip" role="group" aria-label="Status">${[['', 'Sve'], ...Object.entries(STATUSI)].map(([s, n]) => `<button data-a="pf" data-s="${s}" aria-pressed="${PF === s}">${n} <span>${s ? l.filter((o) => o.status === s).length : l.length}</span></button>`).join('')}</div><section class="kut">${redPor(l.filter((o) => !PF || o.status === PF))}</section>`
}
function porudzbina(broj) {
  const o = porudzbine().find((x) => x.broj === broj); if (!o) return nemaStrane()
  const r = o.dostava === 'radnja', d = r && o.status === 'spakovana' ? ['isporucena', 'Preuzeta i plaćena'] : DALJE[o.status], z = o.stavke.reduce((a, s) => a + s.cijena * s.kol, 0), raz = +(o.ukupno - z).toFixed(2)
  return `${glava(`Porudžbina ${o.broj}`, `<button class="dug drugo" data-a="stampaj">Štampaj</button>${d ? `<button class="dug" data-a="status" data-b="${o.broj}" data-s="${d[0]}">${d[1]}</button>` : ''}`, `<a class="naz" href="#/porudzbine">${ic('lijevo')}Porudžbine</a>`)}
  <p class="po-s">${stat(o.status)} ${o.primjer ? '<i class="prim">primjer</i>' : ''}<span class="tiho">${kad(o.kad)}</span></p>
  <div class="dva-s"><section class="kut"><h2>Za pakovanje</h2><ul class="mali-l st-p">${o.stavke.map((s) => { const p = bilo(s.id); return `<li><a href="#/roba/${s.id}">${p ? `<img src="${slika(p)}" alt="" width="60" height="80">` : ''}<span>${esc(p?.ime ?? s.id)}<small>${esc(s.vel)}${p && sifra(p) ? `, šifra ${esc(sifra(p))}` : ''}</small></span><em>${s.kol} ×</em><b>${eur(s.cijena * s.kol)}</b></a></li>` }).join('')}</ul><dl class="zb"><div><dt>Roba</dt><dd>${eur(z)}</dd></div>${raz ? `<div><dt>${raz > 0 ? 'Dostava' : 'Popust i dostava'}</dt><dd>${raz > 0 ? '' : '−'}${eur(Math.abs(raz))}</dd></div>` : ''}<div><dt>Za naplatu</dt><dd>${eur(o.ukupno)}</dd></div></dl></section>
  <section class="kut"><h2>${r ? 'Preuzima u radnji' : 'Šalje se na'}</h2><p class="adr"><b>${esc(kupac(o))}</b>${r ? '' : `<br>${esc(o.adresa)}<br>${esc(o.grad)}`}</p><p><a class="veza" href="tel:${esc(o.telefon.replace(/\s/g, ''))}">${esc(o.telefon)}</a>${o.mejl ? `<br>${esc(o.mejl)}` : ''}</p><p class="tiho">Plaćanje: ${esc(o.placanje)}</p>${o.napomena ? `<p class="nap">Napomena kupca: ${esc(o.napomena)}</p>` : ''}${['isporucena', 'otkazana'].includes(o.status) ? '' : `<button class="veza crv-t" data-a="otkazi" data-b="${o.broj}">Otkaži porudžbinu</button>`}</section></div>`
}

/* ---------- podešavanja ---------- */
function podesavanja() {
  const R = M.radnja, p = (n, i, v, x = '') => `<label class="po">${n}<input name="${i}" value="${esc(v)}" ${x}></label>`, kup = Object.entries(R.kuponi)
  return `${glava('Podešavanja')}<div class="uska"><form class="kut" data-f="radnja"><h2>Radnja</h2><div class="dva">${p('Telefon', 'telefon', R.telefon, 'type="tel" required')}${p('Mejl', 'mejl', R.mejl)}</div>${p('Adresa', 'adresa', R.adresa, 'required')}${p('Radno vrijeme', 'vrijeme', R.vrijeme)}<h2>Dostava</h2><div class="dva">${p('Cijena dostave, €', 'dostava', cij(R.dostava), 'inputmode="decimal" required')}${p('Besplatna preko, €', 'besplatnaOd', String(R.besplatnaOd).replace('.', ','), 'inputmode="decimal" required')}</div><button class="dug">Sačuvaj</button></form>
  <section class="kut"><h2>Kodovi za popust</h2><ul class="kup-l">${kup.map(([k, n]) => `<li><b>${esc(k)}</b><span>${n}% popusta</span><button class="ikd" data-a="k-x" data-k="${esc(k)}" aria-label="Ukini kod ${esc(k)}" ${kup.length > 1 ? '' : 'disabled'}>${ic('kanta')}</button></li>`).join('')}</ul><form data-f="kupon" class="spo sir"><input name="k" placeholder="Kod, npr. LJETO15" aria-label="Kod" required autocomplete="off"><input name="n" type="number" min="1" max="90" placeholder="%" aria-label="Popust u procentima" required><button class="dug drugo">Dodaj</button></form></section>
  <section class="kut"><h2>Kopija podataka</h2><p class="tiho">U fajlu je sve što si promijenio ovdje, zajedno sa slikama. Tako unos sa telefona prebaciš na računar.</p><div class="red-d"><button class="dug drugo" data-a="izvezi">Preuzmi kopiju</button><label class="dug drugo">Učitaj kopiju<input type="file" accept="application/json,.json" data-c="uvoz" class="vh"></label></div></section>
  <section class="kut"><h2>Demo</h2><label class="pre"><input type="checkbox" data-c="primjeri" ${M.baza.bezPrimjera ? '' : 'checked'}><i></i><span>Prikaži izmišljene porudžbine za primjer</span></label><p class="tiho">Vraćanje na početak briše sve što je uneseno u ovom pregledaču: proizvode, slike, stanje i podešavanja.</p><button class="dug drugo crv-t" data-a="pocetak">Vrati na početak</button></section></div>`
}
const nemaStrane = () => `${glava('Ovoga više nema')}<div class="pra"><a class="dug" href="#/roba">Na spisak robe</a></div>`
const uTekst = (b) => new Promise((da) => { const r = new FileReader(); r.onload = () => da(r.result); r.readAsDataURL(b) })

/* ---------- radnje ---------- */
const poslijeVel = () => { $('.vel-o').innerHTML = velHtml(); osvjeziPregled(); oznaciDirano() }
const poslijeBoja = () => { $('.boj').innerHTML = bojeHtml(); oznaciDirano() }
const vrati = async (id) => { await upisi((b) => { delete b.obrisani[id] }); if (L.f === 'obrisano' && !Object.keys(M.baza.obrisani).length) L.f = 'sve'; crtaj(true) }
const A = {
  zatvori: (e) => e.closest('dialog').close(), stanje: (e) => stanje(e.dataset.id), vrati: (e) => vrati(e.dataset.id),
  obrisi: async ({ dataset: { id } }) => {
    const p = bilo(id); if (!await pitaj('Obrisati proizvod?', `${p.ime} nestaje sa sajta. Možeš ga vratiti pod „Obrisano“.`, 'Obriši', true)) return
    await upisi((b) => { b.obrisani[id] = Date.now() }); OZN.delete(id); const uFormi = !!F; F = F0 = null; if (uFormi) location.hash = '#/roba'; else crtaj(true)
    poruka(`${p.ime} je obrisan.`, ['Vrati', () => vrati(id)])
  },
  vidljivost: async (e) => { const p = bilo(e.dataset.id); await upisi((b) => izmijeni(b, p.id, { skriven: p.skriven ? null : 1 })); crtaj(true); poruka(p.skriven ? `${p.ime} se opet vidi na sajtu.` : `${p.ime} je sakriven.`) },
  fil: (e) => { L.f = e.dataset.f; OZN.clear(); crtaj(true) }, 'sve-fil': () => { Object.assign(L, { f: 'sve', q: '', tip: '' }); crtaj(true) },
  primjeri: async () => { await upisi((b) => { b.bezPrimjera = 1 }); crtaj(true); poruka('Primjeri su sakriveni. Vraćaš ih u Podešavanjima.') },
  tabela: (e) => { const t = $('.gr-t'), j = t.hidden; t.hidden = !j; $('.gr-o').hidden = j; e.textContent = j ? 'Grafikon' : 'Tabela'; e.setAttribute('aria-pressed', j) },
  'g-nista': () => { OZN.clear(); osvjeziListu() }, 'g-sakrij': () => grupa((b, id) => izmijeni(b, id, { skriven: 1 }), 'sakriveno.'), 'g-prikazi': () => grupa((b, id) => izmijeni(b, id, { skriven: null }), 'na sajtu.'),
  'g-skini': () => grupa((b, id, p) => p.stara && izmijeni(b, id, { cijena: p.stara, stara: null }), 'vraćena stara cijena.'),
  'g-obrisi': async () => { if (await pitaj(`Obrisati ${art(OZN.size)}?`, 'Nestaju sa sajta. Možeš ih vratiti pod „Obrisano“.', 'Obriši', true)) grupa((b, id) => { b.obrisani[id] = Date.now() }, 'obrisano.') },
  'g-snizi': () => {
    const d = prozor('Snizi cijene', `<form><label class="po">Popust u procentima<input name="n" type="number" min="1" max="90" value="20" required inputmode="numeric"></label><p class="tiho">Sadašnja cijena postaje stara. Ako je artikal već snižen, popust se računa od stare cijene.</p>${dugmad(`Snizi ${art(OZN.size)}`, '')}</form>`, 'mali')
    $('form', d).onsubmit = (e) => { e.preventDefault(); const n = +e.target.n.value; d.close(); grupa((b, id, p) => { const s = p.stara ?? p.cijena; izmijeni(b, id, { stara: s, cijena: Math.round(s * (100 - n)) / 100 }) }, `sniženo ${n}%.`) }
  },
  'sl-x': (e) => { F.slike.splice(+e.dataset.i, 1); poslijeSlika() }, 'sl-l': (e) => { const i = +e.dataset.i; F.slike.splice(i - 1, 0, ...F.slike.splice(i, 1)); poslijeSlika() }, 'sl-k': (e) => (K.sirina ? izrez : kadar)(+e.dataset.i),
  'v-x': (e) => { F.vel.splice(+e.dataset.i, 1); F.velDirano = true; poslijeVel() },
  'v-dodaj': () => { const e = $('#nova-v'), l = e.value.split(/[,;]+/).map((x) => x.trim()).filter(Boolean).map((x) => (/^\d?x*[sml]$/i.test(x) ? x.toUpperCase() : x)); if (!l.length) return e.focus(); l.forEach((v) => { if (!F.vel.some((x) => x[0] === v)) F.vel.push([v, 0]) }); F.velDirano = true; e.value = ''; poslijeVel(); $$('.vel-o [data-v]').find((x) => x.dataset.v === l.at(-1))?.select() },
  'v-svuda': () => { const n = Math.max(0, Math.floor(+$('#svuda').value || 0)); F.vel.forEach((v) => (v[1] = n)); F.velDirano = true; poslijeVel() },
  'v-niz': (e) => { const st = new Map(F.vel); F.vel = K.nizovi[+e.dataset.i].map((v) => [v, st.get(v) ?? 0]); F.velDirano = true; poslijeVel() },
  'b-dodaj': () => { F.boje.push(['', F.slike[Math.min(F.boje.length, F.slike.length - 1)] ?? '']); poslijeBoja(); $$('.boj select').at(-2).focus() }, 'b-x': (e) => { F.boje.splice(+e.dataset.i, 1); poslijeBoja() },
  biraj: (e) => biraj(e.dataset.za), 'uz-x': (e) => { F.uz = F.uz.filter((x) => x !== e.dataset.id); $('.uz-m').innerHTML = uzHtml(); oznaciDirano() }, 'par-x': () => { F.par = ''; F.grupa = undefined; $('.par').innerHTML = parHtml(); oznaciDirano() },
  pf: (e) => { PF = e.dataset.s; crtaj(true) }, stampaj: () => print(),
  status: async (e) => { await upisi((b) => { b.statusi[e.dataset.b] = e.dataset.s }); crtaj(true); poruka(`Porudžbina ${e.dataset.b}: ${STATUSI[e.dataset.s].toLowerCase()}.`) },
  otkazi: async (e) => {
    const o = porudzbine().find((x) => x.broj === e.dataset.b); if (!await pitaj('Otkazati porudžbinu?', o.primjer ? 'Ovo je primjer, pa se stanje robe ne mijenja.' : 'Komadi se vraćaju na stanje.', 'Otkaži porudžbinu', true)) return
    if (!o.primjer) zalihe(KLJ, o.stavke, 1, M.svi); await upisi((b) => { b.statusi[o.broj] = 'otkazana' }); crtaj(true); poruka('Porudžbina je otkazana.')
  },
  'k-x': async (e) => { const k = { ...M.radnja.kuponi }; delete k[e.dataset.k]; await upisi((b) => { b.podesavanja.kuponi = k }); crtaj(true) },
  izvezi: async () => {
    const b = citaj(KLJ), slike = {}; for (const k of kljuceviSlika([...b.novi, ...Object.values(b.izmjene)])) for (const x of [k, `${k}/o`]) { const s = await slikaUzmi(x); if (s) slike[x] = await uTekst(s) }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ prodavnica: KLJ, kad: new Date().toISOString(), baza: b, slike })], { type: 'application/json' })); a.download = `${KLJ}-kopija-${new Date().toISOString().slice(0, 10)}.json`; a.click(); poruka('Kopija je preuzeta.')
  },
  pocetak: async () => { if (!await pitaj('Vratiti na početak?', 'Briše se sve što je uneseno u ovom pregledaču za ovu prodavnicu. Vraća se samo iz preuzete kopije.', 'Obriši moj unos', true)) return; localStorage.removeItem(kljucBaze(KLJ)); await ocisti(); await ucitaj(); OZN.clear(); crtaj(); poruka('Prodavnica je kao na početku.') },
}
const OB = {
  proizvod: (f, d) => sacuvajProizvod(d?.value === 'jos'),
  stanje: async (f) => { const v = Object.fromEntries($$('[data-v]', f).map((e) => [e.dataset.v, Math.max(0, Math.floor(+e.value || 0))])); await upisi((b) => izmijeni(b, f.dataset.id, { vel: v })); f.closest('dialog').close(); crtaj(true); poruka('Stanje je sačuvano.') },
  radnja: async (f) => { const d = Object.fromEntries(new FormData(f)); d.dostava = uBroj(d.dostava); d.besplatnaOd = uBroj(d.besplatnaOd); if (isNaN(d.dostava) || isNaN(d.besplatnaOd)) return poruka('Dostava se upisuje kao broj, na primjer 3,50.'); await upisi((b) => Object.assign(b.podesavanja, d)); poruka('Sačuvano. Na sajtu je već promijenjeno.') },
  kupon: async (f) => { const k = f.k.value.trim().toUpperCase().replace(/\s/g, ''); if (!k) return; await upisi((b) => { b.podesavanja.kuponi = { ...M.radnja.kuponi, [k]: +f.n.value } }); crtaj(true); poruka(`Kod ${k} radi.`) },
}
const C = {
  tip: (e) => { L.tip = e.value; osvjeziListu() }, red: (e) => { L.red = e.value; osvjeziListu() },
  ozn: (e) => { const id = e.closest('[data-id]').dataset.id; e.checked ? OZN.add(id) : OZN.delete(id); $('.gru-m').innerHTML = grupno(); $('[data-c=sve]').checked = lista().every((p) => OZN.has(p.id)) }, sve: (e) => { lista().forEach((p) => (e.checked ? OZN.add(p.id) : OZN.delete(p.id))); osvjeziListu() },
  slike: (e) => dodajSlike([...e.files]), 'boja-s': (e) => { F.boje[+e.dataset.i][1] = e.value; oznaciDirano() },
  'boja-i': async (e) => { const i = +e.dataset.i, b = e.value === '+' ? await novaBoja() : e.value; if (b !== null) F.boje[i][0] = b; poslijeBoja() },
  primjeri: (e) => upisi((b) => { b.bezPrimjera = e.checked ? 0 : 1 }),
  uvoz: async (e) => {
    try {
      const d = JSON.parse(await e.files[0].text()); if (d.prodavnica !== KLJ || !d.baza?.izmjene || !Array.isArray(d.baza.novi)) throw 0
      if (!await pitaj('Učitati kopiju?', 'Zamjenjuje sve što je sada uneseno u ovom pregledaču.', 'Učitaj')) return void (e.value = '')
      for (const [k, v] of Object.entries(d.slike ?? {})) if (k.startsWith(`${KLJ}/`) && /^data:image\/(webp|png|jpeg);/.test(v)) await slikaUpisi(k, await (await fetch(v)).blob())
      pisi(KLJ, d.baza); await ucitaj(); crtaj(); poruka('Kopija je učitana.')
    } catch { e.value = ''; poruka(`Ovo nije kopija prodavnice ${M.radnja.ime}.`) }
  },
}

/* ---------- pokretanje ---------- */
const ruta = () => { const [p, q] = decodeURIComponent(location.hash.slice(2)).split('?'), [a = '', b = '', c = ''] = p.split('/'); return { a, b, c, q: new URLSearchParams(q) } }
let zadnji = ''
function crtaj(ostani) {
  const r = ruta(), g = $('main'), y = scrollY; F = F0 = null; if (r.a !== 'roba') OZN.clear()
  if (r.q.has('f')) { Object.assign(L, { q: '', tip: '', f: FIL[r.q.get('f')] ? r.q.get('f') : 'sve' }); history.replaceState(null, '', '#/roba') }
  if (r.q.has('s')) { PF = STATUSI[r.q.get('s')] ? r.q.get('s') : ''; history.replaceState(null, '', '#/porudzbine') }
  if (r.a === 'roba' && r.b) { const kop = r.b === 'kopija', p = r.b === 'novo' ? null : bilo(kop ? r.c : r.b); if (r.b !== 'novo' && !p) g.innerHTML = nemaStrane(); else pocni(p ? nacrtOd(p, kop) : noviNacrt()) } else g.innerHTML = ({ '': pregled, roba, porudzbine: () => (r.b ? porudzbina(r.b) : stranaPor()), podesavanja }[r.a] ?? nemaStrane)()
  $$('[data-nav]').forEach((e) => (e.dataset.nav === r.a ? e.setAttribute('aria-current', 'page') : e.removeAttribute('aria-current')))
  const n = porudzbine().filter((o) => o.status === 'primljena').length, b = $('.bok-b'); b.hidden = !n; b.textContent = n; b.setAttribute('aria-label', `${n} čeka pakovanje`)
  document.body.classList.toggle('forma', !!F); document.title = `${$('h1')?.textContent ?? 'Administracija'} | ${M.radnja.ime}`; zadnji = location.hash
  scrollTo(0, ostani ? y : 0)
}
/** Briše slike koje više nijedan proizvod ne koristi. */
async function ocisti() { try { const b = citaj(KLJ), z = new Set(kljuceviSlika([...b.novi, ...Object.values(b.izmjene)])); for (const k of await slikaKljucevi()) if (k.startsWith(`${KLJ}/`) && !z.has(k.replace(/\/o$/, ''))) await slikaObrisi(k) } catch { /* bez IndexedDB */ } }

export async function administracija(o) {
  O = o; KLJ = o.radnja.kljuc; K = polja(); await ucitaj(); document.body.innerHTML = okvir(); document.body.classList.toggle('rezano', K.sirina); history.scrollRestoration = 'manual'
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a]?.(b); if (e.target.closest('.preskoci')) { e.preventDefault(); $('main').focus() } })
  document.addEventListener('submit', (e) => { const f = e.target.closest('[data-f]'); if (f) { e.preventDefault(); OB[f.dataset.f]?.(f, e.submitter) } })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.id === 'nova-v') { e.preventDefault(); A['v-dodaj']() } else if (e.key === 'Enter' && e.target.id === 'svuda') { e.preventDefault(); A['v-svuda']() } else if (e.key === 'Enter' && e.target.matches('.fo input')) e.preventDefault()
    if ((e.ctrlKey || e.metaKey) && e.key === 's' && F) { e.preventDefault(); sacuvajProizvod() }
  })
  document.addEventListener('input', (e) => {
    const t = e.target; if (t.dataset.c === 'q') { L.q = t.value; return osvjeziListu() } if (!F || !t.closest('.fo')) return
    if (t.dataset.v !== undefined) { const v = F.vel.find((x) => x[0] === t.dataset.v); v[1] = Math.max(0, Math.floor(+t.value || 0)); t.closest('.vp').classList.toggle('nula', !v[1]); F.velDirano = true } else if (['ime', 'brend', 'cijena', 'stara', 'opis', 'sastav', 'model', 'sifra', 'pod'].includes(t.name)) F[t.name] = t.value; else return
    osvjeziPregled(); oznaciDirano(); if (t.hasAttribute('aria-invalid')) pokaziGreske(greske(F))
  })
  document.addEventListener('change', async (e) => {
    const t = e.target; if (t.dataset.c && t.dataset.c !== 'q') return C[t.dataset.c]?.(t); if (!F || !t.closest('.fo')) return
    if (t.name === 'pol' || t.name === 'prilika') F[t.name] = $$(`[name=${t.name}]:checked`).map((x) => x.value); else if (t.name === 'novo') F.novo = t.checked; else if (t.name === 'naSajtu') F.skriven = !t.checked; else if (t.name === 'tip') F.tip = t.value
    else if (t.name === 'boja') { const b = t.value === '+' ? await novaBoja() : t.value; if (b !== null) F.boja = b; t.innerHTML = bojeOpc(F.boja) }
    if (!F.velDirano && ['tip', 'pol'].includes(t.name)) { F.vel = K.velicine(F.tip, F.pol).map((v) => [v, 0]); $('.vel-o').innerHTML = velHtml() }
    if (['cijena', 'stara'].includes(t.name) && !isNaN(uBroj(t.value))) t.value = F[t.name] = cij(uBroj(t.value))
    osvjeziPregled(); oznaciDirano(); if ($('.gre:not(:empty)')) pokaziGreske(greske(F))
  })
  let vuk = null; const sli = (e) => e.target.closest?.('.sli')
  document.addEventListener('dragstart', (e) => { const l = e.target.closest?.('.sli li[data-i]'); if (l) { vuk = +l.dataset.i; e.dataTransfer.effectAllowed = 'move' } })
  document.addEventListener('dragover', (e) => { if (sli(e)) { e.preventDefault(); sli(e).classList.add('iznad') } }); document.addEventListener('dragleave', (e) => { if (!e.relatedTarget?.closest?.('.sli')) $('.sli')?.classList.remove('iznad') })
  document.addEventListener('dragend', () => { vuk = null; $('.sli')?.classList.remove('iznad') })
  document.addEventListener('drop', (e) => { if (!sli(e)) return; e.preventDefault(); sli(e).classList.remove('iznad'); if (vuk !== null) { const n = +(e.target.closest('li[data-i]')?.dataset.i ?? F.slike.length - 1); F.slike.splice(n, 0, ...F.slike.splice(vuk, 1)); vuk = null; poslijeSlika() } else if (e.dataTransfer.files.length) dodajSlike([...e.dataTransfer.files]) })
  addEventListener('paste', (e) => { if (F && e.clipboardData.files.length) dodajSlike([...e.clipboardData.files]) })
  addEventListener('hashchange', async () => {
    if (location.hash === zadnji || (location.hash && !location.hash.startsWith('#/'))) return
    if (dirano()) { const cilj = location.hash; history.replaceState(null, '', zadnji); if (!await pitaj('Izaći bez čuvanja?', 'Ono što je upisano neće ostati.', 'Izađi', true)) return; history.replaceState(null, '', cilj) }
    $$('dialog[open]').forEach((d) => d.close()); crtaj()
  })
  addEventListener('beforeunload', (e) => { if (dirano()) e.preventDefault() })
  addEventListener('storage', async (e) => { if ([kljucBaze(KLJ), `demo-prodavnica-${KLJ}`].includes(e.key)) { await ucitaj(); if (!F && !$('dialog[open]') && !document.activeElement?.matches('input,select')) crtaj(true) } })
  crtaj(); ocisti()
}
