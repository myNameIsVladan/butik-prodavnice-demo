// Motor demo prodavnice: ruter, korpa, omiljeno, filteri, pretraga i poručivanje.
// Izgled daje tema (tema.js), a robu i tekstove podaci.js. Ništa se ne šalje sa računara.

import { PRAZNA_SLIKA, kljucBaze, kljuceviSlika, primijeni, slikeOd, ucitajSlike, urlSlike, zalihe } from './baza.js'

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (z) => `&#${z.charCodeAt(0)};`)
export const eur = (n) => n.toFixed(2).replace('.', ',') + ' €'
const bezKvaka = (s) => String(s).toLowerCase().replaceAll('đ', 'dj').normalize('NFD').replace(/\p{M}/gu, '')
const mnozina = (n, a, b, c) => { const d = n % 10, s = n % 100; return d === 1 && s !== 11 ? a : d >= 2 && d <= 4 && (s < 12 || s > 14) ? b : c }
export const brojProizvoda = (n) => `${n} ${mnozina(n, 'proizvod', 'proizvoda', 'proizvoda')}`

const I = {
  korpa: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  srce: '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.4 4.2 4.2 0 0 1 19.500 10C19.500 15.400 12 20 12 20Z"/>',
  lupa: '<circle cx="11" cy="11" r="6"/><path d="m15.500 15.500 4.500 4.500"/>',
  meni: '<path d="M4 8h16M4 16h16"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  desno: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
  lijevo: '<path d="M19 12H5m5-5-5 5 5 5"/>',
  dole: '<path d="m7 10 5 5 5-5"/>',
  filter: '<path d="M4 7h10m4 0h2M4 17h2m4 0h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  kamion: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7.500" cy="17.500" r="1.800"/><circle cx="17.500" cy="17.500" r="1.800"/>',
  zamjena: '<path d="M4 9h14l-3-3M20 15H6l3 3"/>',
  novac: '<rect x="3" y="7" width="18" height="10" rx="1"/><circle cx="12" cy="12" r="2.500"/>',
  metar: '<rect x="3" y="9" width="18" height="7" rx="1"/><path d="M7 9v3m3-3v2m3-2v3m3-3v2"/>',
  kvaka: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
  podijeli: '<path d="M12 15V4m-4 4 4-4 4 4M5 13v7h14v-7"/>',
  radnja: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Z"/>',
  korisnik: '<circle cx="12" cy="8.500" r="3.500"/><path d="M5 20c.8-3.800 3.500-5.500 7-5.500s6.200 1.700 7 5.500"/>',
}
export const ik = (n) => `<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`

export const M = { radnja: null, proizvodi: [], svi: [], tema: {}, stanje: null, ruta: null }

/* ---------- stanje ---------- */
const PRAZNO = { korpa: [], omiljeno: [], vidjeno: [], porudzbine: [], kupon: '', nalog: null, trazeno: [], mojeOcjene: {} }
const kljuc = () => `demo-prodavnica-${M.radnja.kljuc}`
const ucitaj = () => { try { return { ...PRAZNO, ...JSON.parse(localStorage.getItem(kljuc())) } } catch { return { ...PRAZNO } } }
const sacuvaj = () => { try { localStorage.setItem(kljuc(), JSON.stringify(M.stanje)) } catch { /* privatni prozor */ } osvjeziBrojace() }

/* ---------- datumi: kurir ne radi nedjeljom, poslije 14 h paket kreće sjutra ---------- */
const DANI = ['nedjelja', 'ponedjeljak', 'utorak', 'srijeda', 'četvrtak', 'petak', 'subota']
const radniDan = (n) => { const d = new Date(); if (d.getHours() >= 14) d.setDate(d.getDate() + 1); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay()) n-- } if (!d.getDay()) d.setDate(d.getDate() + 1); return d }
const dan = (d) => `${DANI[d.getDay()]} ${d.getDate()}. ${d.getMonth() + 1}.`
export const rok = () => `${dan(radniDan(1))} – ${dan(radniDan(3))}`
export const sifra = (p) => p.sifra ?? (M.radnja.svojeSifre ? '' : `${M.radnja.kljuc.slice(0, 2)}-${p.id}`.toUpperCase())

export const nadji = (id) => M.proizvodi.find((p) => p.id === id)
/** I ono što više nije u ponudi, za stare porudžbine. */
const bilo = (id) => nadji(id) ?? M.svi.find((p) => p.id === id)
/** Za izloge sa stalnim izborom: ako je artikal sklonjen iz ponude, na njegovo mjesto dolazi najsličniji. */
export const izlog = (id) => { const p = nadji(id); if (p) return p; const s = bilo(id), l = M.proizvodi.filter((x) => x.pol === s?.pol || !s?.pol); return l.find((x) => x.tip === s?.tip) ?? l.find((x) => x.vrsta === s?.vrsta) ?? l[0] ?? M.proizvodi[0] ?? s }
/** Najnovije: prvo ono što je uneseno kroz administraciju, pa posljednje iz osnovne ponude. */
export const najnovije = (n) => { const l = M.proizvodi.filter((p) => p.novo); return [...l.filter((p) => p.unesen), ...l.filter((p) => !p.unesen).slice(-n)].slice(0, n) }
export const slika = (x, n = 1) => {
  const p = typeof x === 'string' ? bilo(x) : x, l = p?.slikeRed
  if (!l) return `../slike/${M.radnja.kljuc}/${p?.id ?? x}-${n}.webp`
  const k = l[n - 1] ?? l.at(-1)
  return !k ? PRAZNA_SLIKA : /^f\d+$/.test(k) ? `../slike/${M.radnja.kljuc}/${p.id}-${k.slice(1)}.webp` : urlSlike(k) ?? PRAZNA_SLIKA
}
export const brojSlika = (p) => Math.max(1, slikeOd(p).length)
export const foto = (ime) => `../slike/${M.radnja.kljuc}/${ime}.webp`
export const popust = (p) => (p.stara ? Math.round((1 - p.cijena / p.stara) * 100) : 0)
export const zaliha = (p) => Object.values(p.vel).reduce((a, b) => a + b, 0)
export const omiljen = (id) => M.stanje.omiljeno.includes(id)
const jednaVel = (p) => Object.keys(p.vel).length === 1

const cista = (v) => v.split(' · ')[0]
const opisVel = (s) => (jednaVel(s.p) ? s.vel.split(' · ')[1] ?? '' : `veličina ${s.vel.replace(' · ', ', ')}`)
export function racun() {
  const st = M.stanje.korpa.map((s) => ({ ...s, p: nadji(s.id) })).filter((s) => s.p)
  const medju = st.reduce((a, s) => a + s.p.cijena * s.kol, 0)
  const pr = M.radnja.kuponi?.[M.stanje.kupon] ?? 0
  const kombi = M.tema.dodatniPopust?.(st) ?? 0
  const manje = +(medju * pr / 100 + kombi).toFixed(2)
  const osnovica = medju - manje
  const besplatna = osnovica >= M.radnja.besplatnaOd
  return { st, kom: st.reduce((a, s) => a + s.kol, 0), medju, pr, kombi, manje, osnovica, besplatna, dost: besplatna || !st.length ? 0 : M.radnja.dostava, fali: Math.max(0, M.radnja.besplatnaOd - osnovica) }
}

export function dodaj(id, vel, kol = 1, tiho = false) {
  const p = nadji(id), s = M.stanje.korpa.find((x) => x.id === id && x.vel === vel)
  const ima = p.vel[cista(vel)] ?? 0
  if ((s?.kol ?? 0) + kol > ima) return poruka(ima ? `Od veličine ${vel} imamo još ${ima} kom.` : 'Ta veličina je rasprodata.')
  s ? (s.kol += kol) : M.stanje.korpa.push({ id, vel, kol })
  sacuvaj()
  if (!tiho) Promise.resolve(M.tema.poslijeDodavanja?.(p)).then(() => otvoriKorpu(`${p.ime} je u korpi.`))
  return true
}

/* ---------- poruke i prozori ---------- */
let sat
export function poruka(tekst, dugme) {
  const e = document.querySelector('.poruka')
  e.innerHTML = `<span>${esc(tekst)}</span>`
  if (dugme) { const b = document.createElement('button'); b.textContent = dugme.ime; b.onclick = () => { dugme.radi(); e.classList.remove('ima') }; e.append(b) }
  // Otvoren dijalog je iznad svega, pa poruka mora u njega.
  ;([...document.querySelectorAll('dialog[open]')].at(-1) ?? document.body).append(e)
  requestAnimationFrame(() => e.classList.add('ima'))
  clearTimeout(sat); sat = setTimeout(() => e.classList.remove('ima'), 4200)
}

export function prozor(ime, html, naslov) {
  let d = document.querySelector(`dialog[data-ime="${ime}"]`)
  if (!d) {
    d = document.createElement('dialog'); d.dataset.ime = ime; d.className = `pz pz-${ime}`
    d.addEventListener('click', (e) => { if (e.target === d) d.close() })
    document.body.append(d)
  }
  d.setAttribute('aria-label', naslov)
  d.innerHTML = `<div class="pz-u"><header class="pz-v"><h2>${naslov}</h2><button class="ikd" data-a="zatvori" aria-label="Zatvori">${ik('x')}</button></header>${html}</div>`
  if (!d.open) d.showModal()
  return d
}
export const zatvoriSve = () => document.querySelectorAll('dialog[open]').forEach((d) => d.close())

export const pravno = () => `<div class="pravno"><a href="#/s/velicine">Tabele veličina</a><a href="#/s/placanje">Plaćanje</a><a href="#/s/uslovi">Uslovi kupovine</a><a href="#/s/privatnost">Privatnost</a><a href="admin.html">Administracija</a><div class="plat" aria-label="Načini plaćanja"><span>Pouzećem</span><span>Karticom kuriru</span><span>Uplata na račun</span></div></div>`

/* ---------- korpa ---------- */
const redKorpe = (s) => `<li class="kr">
  <a href="#/p/${s.id}"><img src="${slika(s.p)}" alt="" width="96" height="128" loading="lazy"></a>
  <div><a class="kr-ime" href="#/p/${s.id}">${esc(s.p.ime)}</a><p class="tiho">${esc([s.p.boje ? '' : s.p.boja, opisVel(s)].filter(Boolean).join(', '))}</p>
  <div class="kol"><button data-a="kol" data-id="${s.id}" data-vel="${esc(s.vel)}" data-n="-1" aria-label="Manje">${ik('minus')}</button><span aria-label="Količina">${s.kol}</span><button data-a="kol" data-id="${s.id}" data-vel="${esc(s.vel)}" data-n="1" aria-label="Više">${ik('plus')}</button></div></div>
  <div class="kr-d"><b>${eur(s.p.cijena * s.kol)}</b><button class="veza" data-a="ukloni" data-id="${s.id}" data-vel="${esc(s.vel)}">Ukloni</button></div></li>`

const zbir = (r, dost = r.dost) => `<dl class="zbir"><div><dt>Proizvodi</dt><dd>${eur(r.medju)}</dd></div>
  ${r.pr ? `<div><dt>Kupon ${esc(M.stanje.kupon)} (−${r.pr}%)</dt><dd>−${eur(r.medju * r.pr / 100)}</dd></div>` : ''}
  ${r.kombi ? `<div><dt>Popust za kombinaciju</dt><dd>−${eur(r.kombi)}</dd></div>` : ''}
  <div><dt>Dostava</dt><dd>${dost ? eur(dost) : 'besplatna'}</dd></div><div class="uk"><dt>Ukupno</dt><dd>${eur(r.osnovica + dost)}</dd></div></dl>`

const traka = (r) => `<div class="do-besplatne"><p>${r.besplatna ? 'Dostava je besplatna.' : `Još <b>${eur(r.fali)}</b> do besplatne dostave`}</p><i style="--n:${Math.min(1, r.osnovica / M.radnja.besplatnaOd)}"></i></div>`

const kuponHtml = () => `<div class="kupon"><label for="kupon">Kod za popust</label><div><input id="kupon" name="kod" form="kupon-f" autocomplete="off" placeholder="npr. ${Object.keys(M.radnja.kuponi)[0]}" value="${esc(M.stanje.kupon)}"><button class="dug drugo" form="kupon-f">Primijeni</button></div></div>`

export function korpaHtml() {
  const r = racun()
  if (!r.st.length) return `<div class="prazno"><p class="prazno-n">Korpa je prazna.</p><p class="tiho">Kad nešto dodaš, čekaće te ovdje.</p><a class="dug" href="${M.radnja.pocniOd}">Pogledaj ponudu</a></div>`
  const nije = (p) => p && zaliha(p) && !r.st.some((s) => s.id === p.id)
  const uz = [...new Set([...r.st.flatMap((s) => s.p.uz ?? []).map(nadji), ...M.proizvodi.filter((p) => p.cijena < 80 && r.st.some((s) => [p.pol].flat().some((x) => [s.p.pol].flat().includes(x))))])].filter(nije).slice(0, 3)
  return `${traka(r)}<ul class="kr-l">${r.st.map(redKorpe).join('')}</ul>
  ${uz.length ? `<section class="uz"><h3>Ide uz ovo</h3><ul>${uz.map((p) => `<li><a href="#/p/${p.id}"><img src="${slika(p)}" alt="" width="60" height="80" loading="lazy"><span>${esc(p.ime)}<b>${eur(p.cijena)}</b></span></a><button class="ikd" data-a="brzo" data-id="${p.id}" aria-label="Dodaj ${esc(p.ime)}">${ik('plus')}</button></li>`).join('')}</ul></section>` : ''}
  <footer class="kr-dno">${zbir(r)}<a class="dug puno" href="#/poruci">Poruči</a><p class="tiho sit">Plaćaš kad paket stigne. Zamjena veličine je besplatna.</p></footer>`
}
export function otvoriKorpu(tekst) {
  document.querySelector('dialog[data-ime="brzo"]')?.close()
  const n = racun().kom
  prozor('korpa', korpaHtml(), `Korpa${n ? ` (${n})` : ''}`)
  if (tekst) document.querySelector('.uzivo').textContent = tekst
}
const osvjeziKorpu = () => {
  const d = document.querySelector('dialog[data-ime="korpa"]')
  if (d?.open) { const y = d.querySelector('.pz-u').scrollTop; otvoriKorpu(); d.querySelector('.pz-u').scrollTop = y }
}
const osvjeziBrojace = () => {
  const k = racun().kom, o = M.stanje.omiljeno.length
  document.querySelectorAll('[data-broj="korpa"]').forEach((e) => { e.textContent = k || ''; e.hidden = !k })
  document.querySelectorAll('[data-broj="omiljeno"]').forEach((e) => { e.textContent = o || ''; e.hidden = !o })
}

/* ---------- djelovi stranica koje teme koriste ---------- */
export const cijena = (p) => `<p class="cij${p.stara ? ' sniz' : ''}"><b>${eur(p.cijena)}</b>${p.stara ? ` <s><span class="vh">Stara cijena </span>${eur(p.stara)}</s>` : ''}</p>`
export const srce = (p) => `<button class="srce" data-a="srce" data-id="${p.id}" aria-pressed="${omiljen(p.id)}" aria-label="Sačuvaj ${esc(p.ime)} u omiljeno">${ik('srce')}</button>`
export const oznaka = (p) => (!zaliha(p) ? '<span class="ozn nema">Rasprodato</span>' : p.stara ? `<span class="ozn ak">−${popust(p)}%</span>` : p.novo ? '<span class="ozn">Novo</span>' : '')
export const zvijezde = (p) => !p.ocjena ? '' : `<span class="zv" style="--o:${p.ocjena[0]}" role="img" aria-label="Ocjena ${String(p.ocjena[0]).replace('.', ',')} od 5"></span>`
export const velicineBrzo = (p) => p.boje || jednaVel(p) ? '' : `<div class="kar-v" aria-label="Brzo dodavanje">${Object.entries(p.vel).map(([v, n]) => `<button data-a="dodaj-vel" data-id="${p.id}" data-vel="${esc(v)}" ${n ? '' : 'disabled'}>${esc(v)}</button>`).join('')}</div>`
export const kartica = (p, i = 9) => `<article class="kar" data-id="${p.id}">
  <div class="kar-s"><a href="#/p/${p.id}" tabindex="-1" aria-hidden="true"><img src="${slika(p)}" alt="" width="600" height="800" ${i < 4 ? '' : 'loading="lazy"'}><img class="dr" src="${slika(p, 2)}" alt="" width="600" height="800" loading="lazy"></a>${oznaka(p)}${srce(p)}
  <button class="kar-p" data-a="brzo" data-id="${p.id}" aria-label="Dodaj ${esc(p.ime)} u korpu">${ik('plus')}</button>${velicineBrzo(p)}</div>
  <div class="kar-o">${p.brend ? `<p class="kar-b">${esc(p.brend)}</p>` : ''}<h3><a href="#/p/${p.id}">${esc(p.ime)}</a></h3>${cijena(p)}</div></article>`
const kar = (p, i) => (M.tema.kartica ?? kartica)(p, i)
export const mreza = (l, k = '') => `<div class="mreza ${k}">${l.map(kar).join('')}</div>`
export const mrvice = (l) => `<nav class="mrv" aria-label="Putanja"><a href="#/">Početna</a>${l.map(([i, h]) => (h ? `<a href="${h}">${esc(i)}</a>` : `<span aria-current="page">${esc(i)}</span>`)).join('')}</nav>`

/* ---------- kategorija i filteri ---------- */
export const kategorija = (id) => M.radnja.kategorije.find((k) => k.id === id)
export const uKategoriji = (k) => M.proizvodi.filter(k.uslov)
const vrijednosti = (p, f) => (f === 'vel' ? Object.keys(p.vel).filter((v) => p.vel[v]) : f === 'boja' && p.boje ? p.boje.map((b) => b[0]) : [p[f]].flat().filter(Boolean))
const RED = { preporuka: 'Preporučeno', novo: 'Najnovije', manje: 'Cijena: niža prvo', vise: 'Cijena: viša prvo', popust: 'Najveći popust' }
const odgovara = (p, f, bez) => Object.entries(f).every(([k, v]) => {
  if (k === bez || k === 'red' || !v.length) return true
  if (k === 'do') return p.cijena <= +v[0]
  if (k === 'akcija') return !!p.stara
  return vrijednosti(p, k).some((x) => v.includes(x))
})
const poredaj = (l, r) => ({ novo: (a, b) => !!b.novo - !!a.novo, manje: (a, b) => a.cijena - b.cijena, vise: (a, b) => b.cijena - a.cijena, popust: (a, b) => popust(b) - popust(a) })[r] ? [...l].sort({ novo: (a, b) => !!b.novo - !!a.novo, manje: (a, b) => a.cijena - b.cijena, vise: (a, b) => b.cijena - a.cijena, popust: (a, b) => popust(b) - popust(a) }[r]) : l
const velRed = ['XS', 'S', 'S/M', 'M', 'M/L', 'L', 'L/XL', 'XL', 'XL/XXL', 'XXL', '2XL', '3XL', '4XL', '5XL', '6XL', '7XL']
const sortVr = (a, b) => (velRed.includes(a) && velRed.includes(b) ? velRed.indexOf(a) - velRed.indexOf(b) : velRed.includes(a) ? -1 : velRed.includes(b) ? 1 : a.localeCompare(b, 'sr-Latn', { numeric: true }))

export function filteri(lista, f) {
  const g = M.radnja.filteri.map(({ id, ime }) => {
    const sve = [...new Set(lista.flatMap((p) => vrijednosti(p, id)))].sort(sortVr)
    if (sve.length < 2) return ''
    return `<details class="fg fg-${id}" name="f"><summary>${ime}<span class="fg-n"></span>${ik('dole')}</summary><div class="fg-u">${sve.map((v) => `<label class="fo"><input type="checkbox" name="${id}" value="${esc(v)}" ${f[id]?.includes(v) ? 'checked' : ''}>${id === 'boja' ? `<i style="background:${M.radnja.boje[v] ?? '#ccc'}"></i>` : ''}<span>${esc(v)}</span><small></small></label>`).join('')}</div></details>`
  }).join('')
  const max = Math.ceil(Math.max(...lista.map((p) => p.cijena)) / 10) * 10
  return `<form class="filt" data-f="filt"><header class="filt-v"><b>Filteri</b><button type="button" class="ikd" data-a="filt-zatvori" aria-label="Zatvori filtere">${ik('x')}</button></header><div class="filt-g">${g}
  <details class="fg fg-do" name="f"><summary>Cijena<span class="fg-n"></span>${ik('dole')}</summary><div class="fg-u"><label class="fr">Do <output>${eur(+(f.do?.[0] ?? max))}</output><input type="range" name="do" min="10" max="${max}" step="5" value="${f.do?.[0] ?? max}" data-max="${max}"></label></div></details>
  ${lista.some((p) => p.stara) ? `<label class="fa"><input type="checkbox" name="akcija" value="1" ${f.akcija ? 'checked' : ''}><span>Samo sniženo</span></label>` : ''}</div>
  <footer class="filt-d"><button type="button" class="dug puno" data-a="filt-zatvori">Prikaži</button></footer></form>`
}
export const redoslijed = (f) => `<label class="red"><span class="vh">Redoslijed</span><select name="red" data-c="red">${Object.entries(RED).map(([k, v]) => `<option value="${k}" ${f.red?.[0] === k ? 'selected' : ''}>${v}</option>`).join('')}</select>${ik('dole')}</label>`

function osvjeziListu() {
  const { lista, f } = M.ruta, l = poredaj(lista.filter((p) => odgovara(p, f)), f.red?.[0])
  const r = document.querySelector('.rez'); if (!r) return
  const kor = M.radnja.poStrani ?? 12, ima = Math.min(l.length, M.ruta.jos ?? kor)
  r.innerHTML = l.length ? `${mreza(l.slice(0, ima))}${l.length > kor ? `<div class="jos"><p class="tiho">Vidiš ${ima} od ${l.length}</p><i style="--n:${ima / l.length}"></i>${ima < l.length ? '<button class="dug drugo" data-a="jos">Prikaži još</button>' : ''}</div>` : ''}` : `<div class="prazno"><p class="prazno-n">Nema ničega sa ovim filterima.</p><p class="tiho">Skloni jedan filter ili kreni ispočetka.</p><button class="dug" data-a="filt-ponisti">Poništi filtere</button></div>`
  document.querySelectorAll('.br-p').forEach((e) => { e.textContent = brojProizvoda(l.length) })
  const akt = Object.entries(f).filter(([k]) => k !== 'red').flatMap(([k, v]) => v.map((x) => [k, x]))
  document.querySelectorAll('.f-ukupno').forEach((e) => { e.textContent = akt.length || ''; e.hidden = !akt.length })
  document.querySelector('.cipovi').innerHTML = akt.length ? akt.map(([k, v]) => `<button data-a="cip" data-k="${k}" data-v="${esc(v)}">${k === 'do' ? `do ${eur(+v)}` : k === 'akcija' ? 'Sniženo' : esc(v)}${ik('x')}</button>`).join('') + '<button class="veza" data-a="filt-ponisti">Poništi sve</button>' : ''
  document.querySelectorAll('.filt .fo').forEach((e) => {
    const { name, value } = e.firstElementChild
    const n = lista.filter((p) => odgovara(p, f, name) && vrijednosti(p, name).includes(value)).length
    e.querySelector('small').textContent = n; e.classList.toggle('nula', !n)
  })
  document.querySelectorAll('.filt .fg').forEach((g) => { const n = g.querySelectorAll('input:checked').length; g.querySelector('.fg-n').textContent = n || (g.matches('.fg-do') && f.do ? '1' : '') })
  const d = document.querySelector('.filt-d .dug'); if (d) d.textContent = `Prikaži ${brojProizvoda(l.length)}`
  M.tema.poslijeListe?.(r)
}
function upisiFiltere(f) {
  M.ruta.f = f; M.ruta.jos = undefined
  const q = Object.entries(f).filter(([, v]) => v.length).map(([k, v]) => `${k}=${v.map(encodeURIComponent).join(',')}`).join('&')
  history.replaceState(history.state, '', `#/${M.ruta.put}${q ? '?' + q : ''}`)
  osvjeziListu()
}

const stranaKategorije = ({ k, lista, f }) => `<div class="om kat">${mrvice([[k.ime]])}<header class="kat-v"><h1>${esc(k.ime)}</h1>${k.opis ? `<p>${esc(k.opis)}</p>` : ''}</header>
  ${podkat(k)}${alatke(lista, f)}<div class="cipovi"></div><div class="rez" aria-live="polite"></div></div>`
export const podkat = (k) => (k.pod ? `<nav class="pod" aria-label="Potkategorije">${k.pod.map((x) => kategorija(x)).map((x) => `<a href="#/k/${x.id}" ${x.id === k.id ? 'aria-current="page"' : ''}>${esc(x.kratko === 'Sve' && x.pod !== k.pod ? x.ime : x.kratko ?? x.ime)}</a>`).join('')}</nav>` : '')
export const alatke = (lista, f) => `<div class="alat"><button class="f-dug" data-a="filt-otvori">${ik('filter')}Filteri <span class="f-ukupno" hidden></span></button>${filteri(lista, f)}<p class="br-p tiho"></p>${M.tema.gustina ?? ''}${redoslijed(f)}</div>`

/* ---------- proizvod ---------- */
export const izborVelicine = (p) => (jednaVel(p) ? `<input type="hidden" name="vel" value="${esc(Object.keys(p.vel)[0])}">${p.velOpis ? `<p class="uni">Veličina: <b>${esc(p.velOpis)}</b></p>` : ''}` : `<fieldset class="vel"><legend>Veličina</legend>${p.bezSavjeta ? '' : `<button type="button" class="veza" data-a="savjet" data-id="${p.id}">${ik('metar')}Koja je moja veličina?</button>`}<div class="vel-l">${Object.entries(p.vel).map(([v, n]) => `<label class="${n ? '' : 'nema'}"><input type="radio" name="vel" value="${esc(v)}" data-n="${n}"><span>${esc(v)}</span></label>`).join('')}</div><p class="vel-p" role="status"></p></fieldset>`)
export const drugeBoje = (p) => {
  if (p.boje) return `<fieldset class="bj bj-i"><legend>Boja: <b>${esc(p.boje[0][0])}</b></legend><div>${p.boje.map(([b, n], i) => `<label title="${esc(b)}"><input type="radio" name="boja" value="${esc(b)}" data-n="${n}" aria-label="${esc(b)}" ${i ? '' : 'checked'}><i style="background:${M.radnja.boje[b] ?? '#ccc'}"></i></label>`).join('')}</div></fieldset>`
  const g = p.grupa ? M.proizvodi.filter((x) => x.grupa === p.grupa) : [p]
  return `<div class="bj"><p>Boja: <b>${esc(p.boja)}</b></p>${g.length > 1 ? `<div>${g.map((x) => `<a href="#/p/${x.id}" ${x.id === p.id ? 'aria-current="true"' : ''} aria-label="${esc(x.boja)}"><img src="${slika(x)}" alt="" width="60" height="80"></a>`).join('')}</div>` : ''}</div>`
}
export const obrazacKupovine = (p) => `<form class="kup" data-f="kup" data-id="${p.id}">${drugeBoje(p)}${izborVelicine(p)}<div class="kup-d"><button class="dug puno veliko" ${zaliha(p) ? '' : 'disabled'}>${zaliha(p) ? 'Dodaj u korpu' : 'Rasprodato'}</button>${srce(p)}</div><ul class="kad"><li>${ik('kamion')}<span>Kod tebe <b>${rok()}</b></span></li><li>${ik('radnja')}<span class="u-r">${zaliha(p) ? `Ima i u radnji, ${esc(M.radnja.adresa)}` : 'Trenutno nema ni u radnji'}</span></li></ul><p class="sif">${sifra(p) ? `Šifra ${esc(sifra(p))}` : '<span></span>'}<button type="button" class="veza" data-a="podijeli" data-id="${p.id}">Podijeli</button></p></form>`
export const obecanja = () => `<ul class="obe">${M.radnja.obecanja.map(([i, t, o]) => `<li>${ik(i)}<div><b>${t}</b><span>${o}</span></div></li>`).join('')}</ul>`
export const detalji = (p) => `<div class="det"><details open><summary>Opis${ik('plus')}</summary><p>${esc(p.opis)}</p>${p.model ? `<p class="tiho">${esc(p.model)}</p>` : ''}</details>${p.sastav ? `<details><summary>Materijal i održavanje${ik('plus')}</summary><p>${esc(p.sastav)}</p></details>` : ''}<details><summary>Dostava i zamjena${ik('plus')}</summary><p>Kurir stiže za 1 do 3 radna dana. Dostava je ${eur(M.radnja.dostava)}, a besplatna preko ${eur(M.radnja.besplatnaOd)}. Rok za zamjenu ili povrat je 14 dana.</p></details></div>`
export const galerija = (p) => `<div class="gal">${Array.from({ length: brojSlika(p) }, (_, i) => i + 1).map((n) => `<button data-a="uvecaj" data-id="${p.id}" data-n="${n}" aria-label="Uvećaj sliku ${n}"><img src="${slika(p, n)}" alt="${esc(p.ime)}, slika ${n}" width="768" height="1024"></button>`).join('')}</div>`
// Ocjene su primjer: tekst se bira po vrsti robe, pa nijedan proizvod nema opis tuđeg.
const REC = {
  Obuća: [['Marija, Podgorica', 5, 'Broj odgovara, uzela sam isti kao inače. Stiglo za dva dana.'], ['Stefan, Nikšić', 5, 'Nosio cijeli dan bez žulja. Đon ne kliza po mokrom.'], ['Ivana, Bar', 4, 'Malo uže u prstima prva dva dana, poslije super.'], ['Luka, Budva', 5, 'Bolje izgledaju uživo nego na slici. Kurir zvao prije dolaska.'], ['Jelena, Kotor', 4, 'Zamijenila broj bez problema, novi je stigao za tri dana.'], ['Miloš, Berane', 3, 'Dobre su, ali sam čekao četiri dana.']],
  Odjeća: [['Ana, Podgorica', 5, 'Materijal je deblji nego što sam očekivala. Poslije tri pranja isto.'], ['Nikola, Tivat', 5, 'Veličina po tabeli tačna. Uzimam još jedan u drugoj boji.'], ['Milica, Nikšić', 4, 'Kroj odličan, boja je za nijansu tamnija nego na ekranu.'], ['Sara, Cetinje', 5, 'Naručeno uveče, za dva dana kod mene. Uredno spakovano.'], ['Petar, Herceg Novi', 4, 'Rukav je malo duži, sve ostalo kako treba.'], ['Dragana, Bijelo Polje', 3, 'Lijepo, ali sam morala da mijenjam za broj veće.']],
  ostalo: [['Tamara, Ulcinj', 5, 'Kupila za poklon, na kraju sebi uzela isti.'], ['Vuk, Podgorica', 5, 'Čvrsto urađeno, šavovi uredni. Vrijedi svaki euro.'], ['Nina, Kolašin', 4, 'Tačno kao na slici. Mogla bi da postoji i manja verzija.'], ['Đorđe, Pljevlja', 5, 'Koristim svaki dan već mjesec, izgleda kao novo.']],
}
const zbirSlova = (t) => [...t].reduce((x, y) => x * 7 + y.charCodeAt(0), 3) % 997
const ocjene = (p) => { const l = REC[p.vrsta] ?? REC.ostalo, i = zbirSlova(p.id + M.radnja.kljuc); return [...(M.stanje.mojeOcjene[p.id] ?? []), ...[0, 1, 2].map((n) => [...l[(i + n) % l.length], (i * (n + 3)) % 40 + 2 + n * 20])] }
export const recenzije = (p) => {
  if (!p.ocjena) return ''
  const o = p.ocjena[0], u = [5, 4, 3, 2, 1].map((x) => Math.exp(-((x - o - 0.15) ** 2) / 0.42)), z = u.reduce((a, b) => a + b)
  return `<section class="om rec" id="recenzije"><header><h2>Šta kažu kupci</h2><p class="rec-o"><b>${String(o).replace('.', ',')}</b>${zvijezde(p)}<span class="tiho">${p.ocjena[1]} ocjena (primjer)</span></p><ol class="rec-t">${u.map((x, i) => `<li><span>${5 - i}</span><i style="--n:${(x / z).toFixed(2)}"></i></li>`).join('')}</ol><button class="dug drugo" data-a="ocijeni" data-id="${p.id}">Napiši utisak</button></header><ul class="rec-l">${ocjene(p).map(([k, n, t, d]) => `<li>${zvijezde({ ocjena: [n] })}<p>${esc(t)}</p><span class="tiho">${esc(k)}${d ? `, prije ${d} ${mnozina(d, 'dan', 'dana', 'dana')}` : ', upravo'}</span></li>`).join('')}</ul></section>`
}
const nedavno = (p) => { const l = M.stanje.vidjeno.filter((x) => x !== p?.id).map(nadji).filter(Boolean).slice(0, 4); return l.length > 1 ? `<section class="om sl ned"><h2>Nedavno gledano</h2>${mreza(l)}</section>` : '' }
const istiPol = (x, p) => !p.pol || !x.pol || [x.pol].flat().some((y) => [p.pol].flat().includes(y))
export const slicni = (p, n = 4) => {
  const uz = (p.uz ?? []).map(nadji).filter(Boolean)
  const l = [...uz, ...M.proizvodi.filter((x) => x.id !== p.id && !uz.includes(x) && zaliha(x) && istiPol(x, p)).sort((a, b) => (b.tip === p.tip) - (a.tip === p.tip) || (b.vrsta === p.vrsta) - (a.vrsta === p.vrsta))].filter((x, i, a) => !x.grupa || (x.grupa !== p.grupa && a.findIndex((y) => y.grupa === x.grupa) === i)).slice(0, n)
  return `<section class="om sl"><h2>${uz.length ? 'Uz ovo ide' : 'Slično ovome'}</h2>${mreza(l)}</section>`
}
const stranaProizvoda = (p) => `<div class="om pr">${mrvice([[kategorijaOd(p).ime, `#/k/${kategorijaOd(p).id}`], [p.ime]])}<div class="pr-m">${galerija(p)}<div class="pr-i">${p.brend ? `<p class="kar-b">${esc(p.brend)}</p>` : ''}<h1>${esc(p.ime)}</h1><div class="pr-c">${cijena(p)}${p.ocjena ? `<a class="ocj" href="#recenzije" data-a="na-rec">${zvijezde(p)} ${p.ocjena[1]}</a>` : ''}</div>${obrazacKupovine(p)}${obecanja()}</div>${detalji(p)}</div></div>${slicni(p)}${recenzije(p)}`
export const kategorijaOd = (p) => M.radnja.kategorije.find((k) => k.glavna !== false && k.id !== 'sve' && k.uslov(p)) ?? M.radnja.kategorije[0]
const ljepljivo = (p) => `<div class="ljep" aria-hidden="true"><div><b>${esc(p.ime)}</b><span>${eur(p.cijena)}</span></div><button class="dug" tabindex="-1" data-a="ljep">${zaliha(p) ? 'Dodaj u korpu' : 'Rasprodato'}</button></div>`

function brzo(id) {
  const p = nadji(id)
  if (jednaVel(p) && !p.boje) return dodaj(id, Object.keys(p.vel)[0])
  prozor('brzo', `<div class="brz"><img src="${slika(p)}" alt="" width="120" height="160"><div><p class="kr-ime">${esc(p.ime)}</p>${cijena(p)}<p class="tiho">${esc(p.boje ? p.velOpis ?? '' : p.boja)}</p></div></div>${p.boje ? drugeBoje(p) : ''}<div class="vel-l">${Object.entries(p.vel).map(([v, n]) => `<button data-a="dodaj-vel" data-id="${id}" data-vel="${esc(v)}" ${n ? '' : 'disabled'}>${esc(v)}</button>`).join('')}</div><a class="veza" href="#/p/${id}">Svi detalji</a>`, p.boje ? 'Izaberi boju i veličinu' : 'Izaberi veličinu')
}

/* ---------- savjetnik za veličinu ---------- */
const jeObuca = (p) => Object.keys(p.vel).every((v) => /^\d\d$/.test(v) && +v <= 48) && p.vrsta === 'Obuća'
function savjet(id) {
  const p = nadji(id), o = jeObuca(p), vel = Object.keys(p.vel)
  const tabela = o ? `<table><thead><tr><th>Broj</th><th>Dužina stopala</th></tr></thead><tbody>${vel.map((v) => `<tr><td>${v}</td><td>${((+v - 2) / 1.5).toFixed(1).replace('.', ',')} cm</td></tr>`).join('')}</tbody></table>`
    : `<table><thead><tr><th>Veličina</th><th>Grudi</th><th>Struk</th><th>Kukovi</th></tr></thead><tbody>${[['XS', 82, 64, 90], ['S', 88, 70, 96], ['M', 96, 78, 102], ['L', 104, 88, 108], ['XL', 112, 98, 114], ['XXL', 120, 108, 120], ...(vel.some((v) => /^[2-7]XL$/.test(v)) ? [['3XL', 128, 116, 128], ['4XL', 136, 124, 136], ['5XL', 144, 132, 144], ['6XL', 152, 140, 152], ['7XL', 160, 148, 160]] : [])].map((r) => `<tr>${r.map((x, i) => `<td>${x}${i ? ' cm' : ''}</td>`).join('')}</tr>`).join('')}</tbody></table>`
  prozor('savjet', `<form data-f="savjet" data-id="${id}" class="sav">${o ? '<label class="po">Dužina stopala u cm<input name="stopalo" type="number" inputmode="decimal" min="15" max="32" step="0.1" required placeholder="26,5"></label><p class="tiho">Stani na papir uz zid i izmjeri od pete do najdužeg prsta.</p>' : '<div class="dva"><label class="po">Visina u cm<input name="visina" type="number" inputmode="numeric" min="140" max="215" required placeholder="180"></label><label class="po">Težina u kg<input name="tezina" type="number" inputmode="numeric" min="40" max="160" required placeholder="80"></label></div><div class="krj"><label><input type="radio" name="kroj" value="0" checked><span>Uz tijelo</span></label><label><input type="radio" name="kroj" value="1"><span>Komotno</span></label></div>'}<button class="dug puno">Predloži veličinu</button><div class="sav-r" role="status"></div></form><details class="tab"><summary>Tabela veličina${ik('plus')}</summary>${tabela}</details>`, 'Koja je moja veličina?')
}
function predlozi(form) {
  const p = nadji(form.dataset.id), d = new FormData(form), vel = Object.keys(p.vel); let v
  if (d.has('stopalo')) { const t = Math.round(+d.get('stopalo') * 1.5 + 2); v = vel.reduce((a, b) => (Math.abs(+b - t) < Math.abs(+a - t) ? b : a)) }
  else {
    const h = +d.get('visina'), t = +d.get('tezina'), z = (t - 50) / 11 + (h - 165) / 25 + +d.get('kroj')
    const B = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL', '6XL', '7XL'], i = Math.max(0, Math.min(10, Math.round(z)))
    const dalj = (x) => Math.min(...x.replace('2XL', 'XXL').split('/').map((y) => Math.abs(B.indexOf(y) - i)))
    v = vel.some((x) => /\d\d/.test(x)) ? vel[Math.min(vel.length - 1, Math.round(Math.min(i, 7) / 7 * (vel.length - 1)))] : vel.reduce((a, b) => (dalj(b) < dalj(a) ? b : a))
  }
  form.querySelector('.sav-r').innerHTML = `<p>Tvoja veličina je najvjerovatnije <strong>${v}</strong>.</p>${p.vel[v] ? `<button type="button" class="dug drugo" data-a="uzmi-vel" data-vel="${v}">Izaberi ${v}</button>` : '<p class="tiho">Trenutno je nema na stanju.</p>'}<p class="tiho sit">Procjena za primjer. Ako ne odgovara, zamjena je besplatna.</p>`
}

/* ---------- pretraga ---------- */
export const trazi = (q) => { const r = bezKvaka(q).split(/\s+/).filter(Boolean).map((x) => (x.length > 4 ? x.slice(0, -1) : x)); 
  if (!r.length) return []
  const nadje = (p) => { const [ime, ost, op] = [[p.ime, p.brend, p.sifra], [p.tip, p.vrsta, p.boja, p.pol, p.prilika].flat(), [p.opis]].map((x) => bezKvaka(x.filter(Boolean).join(' ')).split(/[^a-z0-9]+/)); let b = 0; for (const x of r) { const n = ime.some((w) => w.startsWith(x)) ? 9 : ost.some((w) => w.startsWith(x)) ? 4 : x.length > 3 && op.some((w) => w.startsWith(x)) ? 1 : 0; if (!n) return 0; b += n } return b }
  return M.proizvodi.map((p) => [nadje(p), p]).filter(([b]) => b).sort((a, b) => b[0] - a[0]).map(([, p]) => p) }
function otvoriPretragu() {
  const d = prozor('trazi', `<form data-f="trazi" role="search" class="tr">${ik('lupa')}<input type="search" name="q" aria-label="Šta tražiš?" placeholder="Šta tražiš?" autocomplete="off"></form><div class="tr-r"></div>`, 'Pretraga')
  prikaziPretragu(''); d.querySelector('input').focus()
}
function prikaziPretragu(q) {
  const l = trazi(q), e = document.querySelector('.tr-r'), t = bezKvaka(q.trim()), kat = t.length > 1 ? M.radnja.kategorije.filter((k) => bezKvaka(k.ime).split(/[^a-z0-9]+/).some((w) => w.startsWith(t))).slice(0, 4) : []
  const pilule = (n, x) => (x.length ? `<p class="tr-n">${n}</p><div class="pod">${x.map((c) => `<button data-a="tr-cesto" data-q="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : '')
  e.innerHTML = !q.trim() ? `${pilule('Zadnje traženo', M.stanje.trazeno)}${pilule('Često traženo', M.radnja.cesto)}<p class="tr-n">Izdvajamo</p><ul class="tr-l">${M.proizvodi.filter((p) => p.novo).slice(0, 4).map(redTr).join('')}</ul>`
    : l.length ? `${kat.length ? `<p class="tr-n">Odjeljenja</p><div class="pod">${kat.map((k) => `<a href="#/k/${k.id}">${esc(k.ime)}</a>`).join('')}</div>` : ''}<p class="tr-n">${brojProizvoda(l.length)}</p><ul class="tr-l">${l.slice(0, 6).map(redTr).join('')}</ul><a class="dug drugo" href="#/trazi/${encodeURIComponent(q)}">Prikaži sve rezultate</a>`
      : `<p class="prazno-n">Ništa za „${esc(q)}“.</p><p class="tiho">Probaj kraću riječ, na primjer „${esc(M.radnja.cesto[0])}“.</p>`
}
const redTr = (p) => `<li><a href="#/p/${p.id}"><img src="${slika(p)}" alt="" width="72" height="96" loading="lazy"><span>${p.brend ? `<small>${esc(p.brend)}</small>` : ''}${esc(p.ime)}</span>${cijena(p)}</a></li>`

/* ---------- poručivanje ---------- */
const GRADOVI = ['Podgorica', 'Nikšić', 'Bar', 'Budva', 'Bijelo Polje', 'Herceg Novi', 'Kotor', 'Tivat', 'Ulcinj', 'Cetinje', 'Pljevlja', 'Berane', 'Danilovgrad', 'Rožaje', 'Kolašin', 'Mojkovac', 'Žabljak', 'Plav', 'Tuzi']
const polje = (ime, naz, o = '') => `<label class="po">${naz}<input name="${ime}" ${o}><span class="gr"></span></label>`
const stranaPoruci = () => {
  const r = racun(), N = { ime: '', prezime: '', telefon: '', mejl: '', adresa: '', grad: '', ...M.stanje.nalog }
  if (!r.st.length) return `<div class="om">${korpaHtml()}</div>`
  return `<div class="om por"><h1>Poručivanje</h1><form data-f="poruci" novalidate class="por-m"><div class="por-l">
  <fieldset><legend>Kome šaljemo</legend><div class="dva">${polje('ime', 'Ime', `autocomplete="given-name" required value="${esc(N.ime)}"`)}${polje('prezime', 'Prezime', `autocomplete="family-name" required value="${esc(N.prezime)}"`)}</div>${polje('telefon', 'Telefon', `type="tel" autocomplete="tel" inputmode="tel" required placeholder="067 000 000" value="${esc(N.telefon)}"`)}<p class="tiho sit">Kurir zove prije dolaska.</p><label class="po">Mejl za potvrdu (nije obavezno)<input name="mejl" type="email" autocomplete="email" placeholder="ime@primjer.me" value="${esc(N.mejl)}"></label></fieldset>
  <fieldset><legend>Kako preuzimaš</legend><div class="izb"><label><input type="radio" name="dostava" value="kurir" checked><span><b>Kurir na adresu</b><small>${rok()}</small></span><em>${r.dost ? eur(r.dost) : 'besplatno'}</em></label><label><input type="radio" name="dostava" value="radnja"><span><b>Preuzimanje u radnji</b><small>${esc(M.radnja.adresa)}, spremno sjutra</small></span><em>besplatno</em></label></div>
  <div class="adr">${polje('adresa', 'Ulica i broj', `autocomplete="street-address" required value="${esc(N.adresa)}"`)}<label class="po">Grad<select name="grad" required autocomplete="address-level2"><option value="">Izaberi grad</option>${GRADOVI.map((g) => `<option ${g === N.grad ? 'selected' : ''}>${g}</option>`).join('')}</select><span class="gr"></span></label></div></fieldset>
  <fieldset><legend>Kako plaćaš</legend><div class="izb"><label><input type="radio" name="placanje" value="pouzeće" checked><span><b>Pouzećem</b><small>Gotovinom ili karticom kuriru</small></span>${ik('novac')}</label><label><input type="radio" name="placanje" value="uplata na račun"><span><b>Uplatom na račun</b><small>Podatke dobijaš poslije porudžbine</small></span></label><label class="nema"><input type="radio" disabled name="placanje"><span><b>Karticom na sajtu</b><small>Uključuje se uz ugovor sa bankom</small></span></label></div></fieldset>
  <label class="po">Napomena (nije obavezno)<textarea name="napomena" rows="2" placeholder="Sprat, interfon, kad te ima kod kuće"></textarea></label></div>
  <aside class="por-d"><h2>Tvoja porudžbina</h2><ul class="mini">${r.st.map((s) => `<li><img src="${slika(s.p)}" alt="" width="60" height="80"><span>${esc(s.p.ime)}<small>${opisVel(s) ? `${esc(opisVel(s))}, ` : ''}${s.kol} kom</small></span><b>${eur(s.p.cijena * s.kol)}</b></li>`).join('')}</ul>${kuponHtml()}<div class="zb-o">${zbir(r)}</div><button class="dug puno veliko">Poruči</button><p class="tiho sit">Klikom na „Poruči“ prihvataš <a class="veza" href="#/s/uslovi">uslove kupovine</a>.</p><p class="tiho sit">Ovo je demo prodavnica: porudžbina ostaje samo u tvom pregledaču i ništa se ne naplaćuje.</p></aside></form><form id="kupon-f" data-f="kupon" hidden></form></div>`
}
const GRESKE = { ime: 'Upiši ime.', prezime: 'Upiši prezime.', telefon: 'Upiši broj telefona, na primjer 067 123 456.', adresa: 'Upiši ulicu i broj.', grad: 'Izaberi grad.', mejl: 'Upiši mejl, na primjer ime@primjer.me.', pitanje: 'Upiši pitanje.' }
const provjeri = (e) => {
  const v = e.value.trim(), lose = !v || (e.type === 'email' && !/^\S+@\S+\.\S+$/.test(v)) || (e.name === 'telefon' && !/^\+?[\d\s/-]{8,16}$/.test(v))
  e.setAttribute('aria-invalid', lose); const g = e.parentElement.querySelector('.gr'); if (g) g.textContent = lose ? GRESKE[e.name] : ''
  return !lose
}
function poruci(form) {
  const kurir = form.dostava.value === 'kurir'
  const lose = [...form.querySelectorAll('[required]')].filter((e) => (kurir || !['adresa', 'grad'].includes(e.name)) && !provjeri(e))
  if (lose.length) return lose[0].focus()
  const r = racun(), d = Object.fromEntries(new FormData(form)), broj = String(Date.now()).slice(-6), dost = kurir ? r.dost : 0
  M.stanje.porudzbine.unshift({ broj, kad: Date.now(), ...d, stavke: r.st.map(({ id, vel, kol, p }) => ({ id, vel, kol, cijena: p.cijena })), ukupno: r.osnovica + dost })
  M.stanje.korpa = []; M.stanje.kupon = ''; if (M.stanje.nalog) Object.assign(M.stanje.nalog, { telefon: d.telefon, ...(kurir ? { adresa: d.adresa, grad: d.grad } : {}) }); sacuvaj(); zalihe(M.radnja.kljuc, r.st, -1, M.svi); location.hash = `#/hvala/${broj}`
}
const KORACI = ['primljena', 'spakovana', 'poslata', 'isporucena']
const tok = (o, st = M.baza.statusi[o.broj] ?? 'primljena') => st === 'otkazana' ? '<p class="tok-x"><b>Porudžbina je otkazana.</b></p>' : `<ol class="tok">${[['Primljena', 'sada'], ['Spakovana', 'danas'], [o.dostava === 'radnja' ? 'Spremna u radnji' : 'Kod kurira', 'sjutra'], [o.dostava === 'radnja' ? 'Preuzeta' : 'Isporučena', dan(radniDan(2))]].map(([a, b], i) => `<li class="${i <= KORACI.indexOf(st) ? 'je' : ''}"><b>${a}</b><span>${b}</span></li>`).join('')}</ol>`
const stranaHvala = (br) => {
  const o = M.stanje.porudzbine.find((x) => x.broj === br)
  if (!o) return nema()
  return `<div class="om hv"><p class="hv-b">Porudžbina ${o.broj}</p><h1>Hvala, ${esc(o.ime)}. Pakujemo.</h1><p>${o.dostava === 'radnja' ? `Javljamo na ${esc(o.telefon)} kad bude spremno u radnji.` : `Šaljemo na ${esc(o.adresa)}, ${esc(o.grad)}. Kurir zove na ${esc(o.telefon)}.`} Za plaćanje: <b>${eur(o.ukupno)}</b>, ${esc(o.placanje)}.</p>${tok(o)}<ul class="mini">${o.stavke.map((s) => { const p = bilo(s.id); return `<li><img src="${slika(p)}" alt="" width="60" height="80"><span>${esc(p.ime)}<small>${esc(s.vel)}, ${s.kol} kom</small></span><b>${eur(s.cijena * s.kol)}</b></li>` }).join('')}</ul><div class="hv-d"><a class="dug" href="#/">Nazad u prodavnicu</a><button class="dug drugo" data-a="ponovo" data-broj="${o.broj}">Poruči isto ponovo</button></div><p class="tiho sit">Demo: ništa nije poslato ni naplaćeno.</p></div>`
}
const stranaStatus = () => `<div class="om uska"><h1>Gdje je moja porudžbina?</h1><form data-f="status" class="st"><label class="po">Broj porudžbine<input name="broj" inputmode="numeric" required placeholder="123456"></label><button class="dug">Provjeri</button></form><div class="st-r" role="status"></div>${M.stanje.porudzbine.length ? `<h2>Tvoje porudžbine</h2><ul class="st-l">${M.stanje.porudzbine.map((o) => `<li><a href="#/hvala/${o.broj}"><b>${o.broj}</b><span>${new Date(o.kad).toLocaleDateString('sr-Latn-ME')}</span><span>${eur(o.ukupno)}</span></a></li>`).join('')}</ul>` : '<p class="tiho">Kad poručiš, porudžbina se pojavi i ovdje.</p>'}</div>`

/* ---------- ostale stranice ---------- */
const nema = () => `<div class="om prazno"><h1 class="prazno-n">Ove stranice nema.</h1><a class="dug" href="#/">Na početnu</a></div>`
const stranaOmiljeno = () => { const l = M.stanje.omiljeno.map(nadji).filter(Boolean); return `<div class="om kat"><header class="kat-v"><h1>Omiljeno</h1></header>${l.length ? mreza(l) : `<div class="prazno"><p class="prazno-n">Još ništa nije sačuvano.</p><p class="tiho">Dodirni srce na proizvodu i naći ćeš ga ovdje.</p><a class="dug" href="${M.radnja.pocniOd}">Pogledaj ponudu</a></div>`}</div>` }
const stranaTrazi = ({ k, lista, f }) => `<div class="om kat">${mrvice([['Pretraga']])}<header class="kat-v"><h1>${esc(k.ime)}</h1></header>${lista.length ? `${alatke(lista, f)}<div class="cipovi"></div><div class="rez" aria-live="polite"></div>` : `<div class="prazno"><p class="prazno-n">Nema rezultata.</p><p class="tiho">Provjeri kako je napisano ili probaj kraću riječ.</p><button class="dug" data-a="pretraga">Traži ponovo</button></div><section class="sl"><h2>Možda ti se svidi</h2>${mreza(M.proizvodi.filter((p) => p.novo).slice(0, 4))}</section>`}</div>`
const stranaTekst = (id) => { const s = M.radnja.strane[id]; return s ? `<div class="om uska tx">${mrvice([[s.ime]])}<h1>${esc(s.ime)}</h1>${s.html}</div>` : nema() }

/* ---------- nalog: bez lozinke, demo kod je ispisan ---------- */
const stranaNalog = () => {
  const n = M.stanje.nalog
  if (!n) return `<div class="om uska nal"><h1>Moj nalog</h1><p>Sa nalogom vidiš porudžbine, a adresa te čeka upisana. Lozinka ti ne treba: na mejl stiže kod.</p><form data-f="prijava" class="nal-f"><div class="dva">${polje('ime', 'Ime', 'autocomplete="given-name" required')}${polje('prezime', 'Prezime', 'autocomplete="family-name" required')}</div>${polje('mejl', 'Mejl', 'type="email" autocomplete="email" required placeholder="ime@primjer.me"')}<button class="dug">Pošalji mi kod</button></form><p class="tiho sit">Poručivanje radi i bez naloga. Demo: podaci ostaju u ovom pregledaču.</p></div>`
  const o = M.stanje.porudzbine
  return `<div class="om nal"><header class="nal-v"><div><h1>Zdravo, ${esc(n.ime)}.</h1><p class="tiho">${esc(n.mejl)}</p></div><button class="veza" data-a="odjava">Odjavi se</button></header><div class="nal-m"><section><h2>Porudžbine</h2>${o.length ? `<ul class="st-l">${o.map((x) => `<li><a href="#/hvala/${x.broj}"><b>${x.broj}</b><span>${new Date(x.kad).toLocaleDateString('sr-Latn-ME')}</span><span>${eur(x.ukupno)}</span></a></li>`).join('')}</ul>` : `<p class="tiho">Još nema porudžbina.</p><a class="dug drugo" href="${M.radnja.pocniOd}">Pogledaj ponudu</a>`}<h2>Omiljeno</h2>${M.stanje.omiljeno.length ? `<div class="nal-o">${M.stanje.omiljeno.map(nadji).filter(Boolean).slice(0, 6).map((p) => `<a href="#/p/${p.id}"><img src="${slika(p)}" alt="${esc(p.ime)}" width="120" height="160" loading="lazy"></a>`).join('')}</div>` : '<p class="tiho">Dodirni srce na proizvodu i naći ćeš ga ovdje.</p>'}</section><section><h2>Adresa za dostavu</h2><form data-f="adresa" class="nal-f">${polje('telefon', 'Telefon', `type="tel" autocomplete="tel" value="${esc(n.telefon)}"`)}${polje('adresa', 'Ulica i broj', `autocomplete="street-address" value="${esc(n.adresa)}"`)}<label class="po">Grad<select name="grad"><option value="">Izaberi grad</option>${GRADOVI.map((g) => `<option ${g === n.grad ? 'selected' : ''}>${g}</option>`).join('')}</select></label><button class="dug drugo">Sačuvaj adresu</button></form></section></div></div>`
}

/* ---------- ruter ---------- */
const pozicije = new Map(); let klik = false, prije = null
function procitaj() {
  const [put, q = ''] = location.hash.replace(/^#\/?/, '').split('?'), [a = '', ...b] = put.split('/')
  const f = {}; for (const x of q.split('&').filter(Boolean)) { const [k, v = ''] = x.split('='); f[k] = v.split(',').filter(Boolean).map(decodeURIComponent) }
  return { put, a, b: decodeURIComponent(b.join('/')), f }
}
function crtaj() {
  const r = (M.ruta = procitaj()), T = M.tema; let h, n = ''
  if (r.a === '') h = T.pocetna()
  else if (r.a === 'k' && kategorija(r.b)) { r.k = kategorija(r.b); r.lista = uKategoriji(r.k); n = r.k.ime; h = (T.kategorija ?? stranaKategorije)(r) }
  else if (r.a === 'p' && nadji(r.b)) { r.p = nadji(r.b); n = r.p.ime; h = (T.proizvod ?? stranaProizvoda)(r.p) + nedavno(r.p) + ljepljivo(r.p); M.stanje.vidjeno = [r.b, ...M.stanje.vidjeno.filter((x) => x !== r.b)].slice(0, 8); sacuvaj() }
  else if (r.a === 'p' && bilo(r.b)) { h = `<div class="om prazno"><h1 class="prazno-n">${esc(bilo(r.b).ime)} više nije u ponudi.</h1><a class="dug" href="${M.radnja.pocniOd}">Pogledaj ponudu</a></div>${slicni({ ...bilo(r.b), uz: [] })}`; n = bilo(r.b).ime }
  else if (r.a === 'korpa') { h = `<div class="om kr-s"><h1>Korpa</h1>${korpaHtml()}</div>${nedavno()}`; n = 'Korpa' }
  else if (r.a === 'poruci') { h = stranaPoruci(); n = 'Poručivanje' }
  else if (r.a === 'hvala') { h = stranaHvala(r.b); n = 'Hvala' }
  else if (r.a === 'omiljeno') { h = stranaOmiljeno(); n = 'Omiljeno' }
  else if (r.a === 'trazi') { r.k = { id: 'trazi', ime: `„${r.b}“` }; r.lista = trazi(r.b); h = stranaTrazi(r); n = `Pretraga: ${r.b}`; if (r.lista.length) { M.stanje.trazeno = [r.b, ...M.stanje.trazeno.filter((x) => x !== r.b)].slice(0, 5); sacuvaj() } }
  else if (r.a === 'nalog') { h = stranaNalog(); n = 'Moj nalog' }
  else if (r.a === 'status') { h = stranaStatus(); n = 'Status porudžbine' }
  else if (r.a === 's') { h = stranaTekst(r.b); n = M.radnja.strane[r.b]?.ime }
  else if (T.strane?.[r.a]) { h = T.strane[r.a].html(r); n = T.strane[r.a].ime }
  else h = nema()
  document.title = n ? `${n} | ${M.radnja.ime}` : `${M.radnja.ime} | ${M.radnja.slogan}`
  document.body.dataset.strana = r.a || 'pocetna'
  const g = document.querySelector('main'); g.innerHTML = h
  document.querySelectorAll('.zag a[href^="#/"]').forEach((e) => (e.getAttribute('href') === `#/${r.put}` ? e.setAttribute('aria-current', 'page') : e.removeAttribute('aria-current')))
  if (r.k) osvjeziListu()
  if (r.a === 'p') {
    const o = new IntersectionObserver(([x]) => g.querySelector('.ljep')?.classList.toggle('ima', !x.isIntersecting && x.boundingClientRect.top < 0 || !x.isIntersecting && innerWidth < 800))
    const d = g.querySelector('.kup-d'); if (d) o.observe(d)
  }
  T.poslije?.(r, g)
}
const miran = () => matchMedia('(prefers-reduced-motion: reduce)').matches
function idi() {
  if (prije !== null) pozicije.set(prije, scrollY)
  const cilj = location.hash, y = klik ? 0 : pozicije.get(cilj) ?? 0, prvi = prije === null
  prije = cilj; const jeKlik = klik; klik = false; zatvoriSve(); document.querySelector('.poruka')?.classList.remove('ima'); document.body.classList.remove('filt-otv')
  const radi = () => { crtaj(); scrollTo({ top: y, behavior: 'instant' }) }
  const fokus = () => { if (!prvi && jeKlik) { const h = document.querySelector('main h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) } } }
  if (prvi || miran() || !document.startViewTransition) { radi(); fokus() } else document.startViewTransition(radi).updateCallbackDone.then(fokus)
}

const slikaHtml = (p, n) => `<div class="sl-l"><img src="${slika(p, n)}" alt="${esc(p.ime)}, slika ${n}"><button class="ikd" data-a="listaj" data-id="${p.id}" data-n="${+n % brojSlika(p) + 1}" aria-label="Sljedeća slika">${ik('desno')}</button></div>`

/* ---------- radnje ---------- */
const RADNJE = {
  zatvori: (e) => e.closest('dialog').close(),
  korpa: () => otvoriKorpu(),
  pretraga: otvoriPretragu,
  brzo: (e) => brzo(e.dataset.id),
  'dodaj-vel': (e) => { const b = e.closest('dialog')?.querySelector('[name=boja]:checked')?.value; dodaj(e.dataset.id, e.dataset.vel + (b ? ` · ${b}` : '')) },
  srce: (e) => {
    const { id } = e.dataset, l = M.stanje.omiljeno, i = l.indexOf(id)
    i < 0 ? l.unshift(id) : l.splice(i, 1); sacuvaj()
    document.querySelectorAll(`.srce[data-id="${id}"]`).forEach((s) => s.setAttribute('aria-pressed', i < 0))
    poruka(i < 0 ? 'Sačuvano u omiljeno.' : 'Uklonjeno iz omiljenog.')
    if (M.ruta.a === 'omiljeno') crtaj()
  },
  kol: (e) => {
    const { id, vel, n } = e.dataset, s = M.stanje.korpa.find((x) => x.id === id && x.vel === vel)
    if (+n > 0) dodaj(id, vel, 1, true); else if (s.kol > 1) { s.kol--; sacuvaj() } else return RADNJE.ukloni(e)
    osvjeziKorpu(); if (M.ruta.a === 'korpa') crtaj()
    document.querySelector(`dialog[open] [data-a="kol"][data-id="${id}"][data-vel="${CSS.escape(vel)}"][data-n="${n}"]`)?.focus()
  },
  ukloni: (e) => {
    const { id, vel } = e.dataset, i = M.stanje.korpa.findIndex((x) => x.id === id && x.vel === vel), [s] = M.stanje.korpa.splice(i, 1)
    const opet = () => { sacuvaj(); osvjeziKorpu(); if (M.ruta.a === 'korpa') crtaj() }
    opet(); poruka('Uklonjeno iz korpe.', { ime: 'Vrati', radi: () => { M.stanje.korpa.splice(i, 0, s); opet() } })
  },
  jos: () => { const pr = document.querySelectorAll('.rez .kar').length; M.ruta.jos = pr + (M.radnja.poStrani ?? 12); osvjeziListu(); document.querySelectorAll('.rez .kar')[pr]?.querySelector('h3 a, a')?.focus({ preventScroll: true }) },
  podijeli: async (e) => { const p = nadji(e.dataset.id); try { if (navigator.share && innerWidth < 800) await navigator.share({ title: p.ime, url: location.href }); else { await navigator.clipboard.writeText(location.href); poruka('Link je kopiran.') } } catch (x) { if (x.name !== 'AbortError') poruka('Link kopiraj iz adrese pregledača.') } },
  ocijeni: (e) => prozor('ocjena', `<form data-f="ocjena" data-id="${e.dataset.id}" class="sav"><fieldset class="oc-z"><legend>Tvoja ocjena</legend><div>${[5, 4, 3, 2, 1].map((n) => `<input type="radio" name="n" id="oc${n}" value="${n}" ${n === 5 ? 'checked' : ''}><label for="oc${n}" aria-label="${n} od 5">★</label>`).join('')}</div></fieldset><label class="po">Ime i grad<input name="ko" required maxlength="40" placeholder="Ana, Podgorica"></label><label class="po">Utisak<textarea name="tekst" rows="3" required maxlength="280" placeholder="Kako stoji, kakav je materijal"></textarea></label><button class="dug puno">Objavi</button><p class="tiho sit">Demo: utisak vidiš samo ti.</p></form>`, 'Napiši utisak'),
  odjava: () => { M.stanje.nalog = null; sacuvaj(); crtaj(); poruka('Odjava je gotova.') },
  ponovo: (e) => { const o = M.stanje.porudzbine.find((x) => x.broj === e.dataset.broj); const n = o.stavke.filter((s) => nadji(s.id) && dodaj(s.id, s.vel, s.kol, true)).length; if (n) otvoriKorpu('Stavke su u korpi.') },
  listaj: (e) => { const p = nadji(e.dataset.id); prozor('slika', slikaHtml(p, e.dataset.n), p.ime); document.querySelector('.sl-l [data-a=listaj]')?.focus() },
  savjet: (e) => savjet(e.dataset.id),
  'uzmi-vel': (e) => { e.closest('dialog').close(); const i = document.querySelector(`.kup input[value="${e.dataset.vel}"]`); if (i) { i.checked = true; i.dispatchEvent(new Event('change', { bubbles: true })); i.focus() } },
  uvecaj: (e) => { const p = nadji(e.dataset.id); prozor('slika', slikaHtml(p, e.dataset.n), p.ime) },
  'na-rec': () => document.querySelector('.rec')?.scrollIntoView({ behavior: 'smooth' }),
  ljep: () => { const f = document.querySelector('.kup'); if (f.querySelector('input[name=vel]:checked, input[type=hidden]')) f.requestSubmit(); else brzo(f.dataset.id) },
  'filt-otvori': () => { document.body.classList.toggle('filt-otv'); if (document.body.classList.contains('filt-otv')) document.querySelector('.filt summary')?.focus({ preventScroll: true }) },
  'filt-zatvori': () => { document.body.classList.remove('filt-otv'); document.querySelector('.f-dug')?.focus() },
  'filt-ponisti': () => { const f = document.querySelector('.filt'); f.querySelectorAll('input[type=checkbox]').forEach((i) => { i.checked = false }); const d = f.elements.do; d.value = d.dataset.max; upisiFiltere(M.ruta.f.red ? { red: M.ruta.f.red } : {}) },
  cip: (e) => { const { k, v } = e.dataset, f = { ...M.ruta.f, [k]: M.ruta.f[k].filter((x) => x !== v) }; if (!f[k].length) delete f[k]; const i = [...document.querySelectorAll(`.filt [name="${k}"]`)].find((x) => k === 'do' || x.value === v); if (i) k === 'do' ? (i.value = i.dataset.max) : (i.checked = false); upisiFiltere(f) },
  'tr-cesto': (e) => { const i = document.querySelector('.tr input'); i.value = e.dataset.q; prikaziPretragu(i.value); i.focus() },
  meni: () => prozor('meni', M.tema.meni(), 'Meni'),
  gust: (e) => { document.body.dataset.gust = e.dataset.g; document.querySelectorAll('[data-a="gust"]').forEach((b) => b.setAttribute('aria-pressed', b === e)) },
}
const OBRASCI = {
  kup: (f) => {
    const v = new FormData(f).get('vel'), p = f.querySelector('.vel-p')
    if (!v) { p.textContent = 'Prvo izaberi veličinu.'; f.querySelector('.vel').classList.add('fali'); return f.querySelector('.vel input').focus() }
    if (!nadji(f.dataset.id).vel[v]) return poruka('Zabilježeno. Javljamo kad stigne (demo).')
    const b = new FormData(f).get('boja'); dodaj(f.dataset.id, v + (b ? ` · ${b}` : ''))
  },
  kupon: (f) => {
    const k = document.querySelector('#kupon').value.trim().toUpperCase()
    if (!k && !M.stanje.kupon) return poruka('Prvo upiši kod.')
    if (k && !M.radnja.kuponi[k]) return poruka('Taj kod ne postoji ili je istekao.')
    M.stanje.kupon = k; sacuvaj(); poruka(k ? `Popust od ${M.radnja.kuponi[k]}% je uračunat.` : 'Kod je uklonjen.')
    const r = racun(), z = document.querySelector('.zb-o'); if (z) z.innerHTML = zbir(r, document.querySelector('[name=dostava]:checked').value === 'kurir' ? r.dost : 0)
  },
  savjet: predlozi,
  trazi: (f) => { if (f.q.value.trim()) { klik = true; location.hash = `#/trazi/${encodeURIComponent(f.q.value.trim())}` } },
  prijava: (f) => {
    if ([...f.querySelectorAll('[required]')].filter((e) => !provjeri(e)).length) return f.querySelector('[aria-invalid=true]').focus()
    const d = Object.fromEntries(new FormData(f)); M.stanje.nalog = { ...d, telefon: '', adresa: '', grad: '' }
    prozor('kod', `<form data-f="kod" class="sav"><p>Poslali bismo kod na <b>${esc(d.mejl)}</b>. Ovo je demo, pa je već upisan.</p><label class="po">Kod<input name="kod" inputmode="numeric" value="246810" required></label><button class="dug puno">Prijavi me</button></form>`, 'Upiši kod')
  },
  kod: () => { sacuvaj(); zatvoriSve(); crtaj(); poruka('Prijava je gotova.') },
  adresa: (f) => { Object.assign(M.stanje.nalog, Object.fromEntries(new FormData(f))); sacuvaj(); poruka('Adresa je sačuvana.') },
  ocjena: (f) => { const d = new FormData(f), id = f.dataset.id; (M.stanje.mojeOcjene[id] ??= []).unshift([d.get('ko').trim(), +d.get('n'), d.get('tekst').trim(), 0]); sacuvaj(); zatvoriSve(); const r = document.querySelector('.rec-l'); r?.insertAdjacentHTML('afterbegin', `<li>${zvijezde({ ocjena: [+d.get('n')] })}<p>${esc(d.get('tekst'))}</p><span class="tiho">${esc(d.get('ko'))}, upravo</span></li>`); poruka('Hvala na utisku.') },
  pitaj: (f) => { if ([...f.querySelectorAll('[required]')].filter((e) => !provjeri(e)).length) return f.querySelector('[aria-invalid=true]').focus(); f.innerHTML = '<p class="bil-ok">Poruka je zabilježena. Na pravom sajtu odgovor stiže na mejl.</p>' },
  poruci, filt: () => {},
  status: (f) => { const o = M.stanje.porudzbine.find((x) => x.broj === f.broj.value.trim()); document.querySelector('.st-r').innerHTML = o ? tok(o) : `<p>Nema porudžbine sa tim brojem. Provjeri broj ili pozovi ${esc(M.radnja.telefon)}.</p>` },
  bilten: (f) => { f.innerHTML = `<p class="bil-ok">${ik('kvaka')} Hvala! Kod za prvu kupovinu: <b>${Object.keys(M.radnja.kuponi)[0]}</b></p>` },
}

async function spojiBazu() {
  Object.assign(M, primijeni(OSNOVA.radnja.kljuc, OSNOVA.radnja, OSNOVA.proizvodi))
  const k = kljuceviSlika(M.svi); if (k.length) await ucitajSlike(k)
}
let OSNOVA
export async function pokreni(o) {
  OSNOVA = o; M.tema = o.tema; await spojiBazu(); M.stanje = ucitaj()
  Object.assign(RADNJE, M.tema.radnje); Object.assign(OBRASCI, M.tema.obrasci)
  document.body.innerHTML = `<a class="preskoci" href="#sadrzaj">Preskoči na sadržaj</a>${M.tema.zaglavlje()}<main id="sadrzaj"></main>${M.tema.podnozje()}<div class="uzivo vh" aria-live="polite"></div><div class="poruka" role="status"></div>`
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#/"]')
    if (a) { klik = true; if (a.getAttribute('href') === location.hash) { klik = false; zatvoriSve(); scrollTo({ top: 0, behavior: 'smooth' }) } else { const k = a.closest('.kar')?.querySelector('.kar-s img'); if (k) k.style.viewTransitionName = 'proizvod' } }
    if (e.target.closest('.preskoci')) { e.preventDefault(); const h = document.querySelector('main'); h.tabIndex = -1; h.focus() }
    const b = e.target.closest('[data-a]'); if (b) { if (b.tagName === 'A') e.preventDefault(); RADNJE[b.dataset.a]?.(b, e) }
    if (document.body.classList.contains('filt-otv') && !e.target.closest('.filt, .f-dug, .cipovi')) document.body.classList.remove('filt-otv')
    document.querySelectorAll('.filt details[open]').forEach((d) => { if (!e.target.closest('.filt')) d.open = false })
  })
  document.addEventListener('submit', (e) => { const f = e.target.closest('[data-f]'); if (f) { e.preventDefault(); OBRASCI[f.dataset.f]?.(f) } })
  document.addEventListener('input', (e) => {
    const t = e.target
    if (t.closest('.tr')) prikaziPretragu(t.value)
    if (t.type === 'range' && t.closest('.fr')) t.parentElement.querySelector('output').textContent = eur(+t.value)
    if (t.getAttribute('aria-invalid') === 'true') provjeri(t)
  })
  document.addEventListener('focusout', (e) => { if (e.target.matches('.por [required], .nal-f [required], .pit [required]') && e.target.value) provjeri(e.target) })
  document.addEventListener('change', (e) => {
    const t = e.target, f = t.closest('.filt')
    if (f) { const n = {}; for (const [k, v] of new FormData(f)) if (k !== 'do' || +v < +f.elements.do.dataset.max) (n[k] ??= []).push(v); if (M.ruta.f.red) n.red = M.ruta.f.red; upisiFiltere(n) }
    if (t.name === 'boja' && t.closest('.bj-i')) { t.closest('.bj-i').querySelector('b').textContent = t.value; const g = t.closest('.kup') && document.querySelectorAll('.gal button')[+t.dataset.n - 1]; if (g) { const G = g.parentElement; G.scrollWidth > G.clientWidth + 4 ? G.scrollTo({ left: g.offsetLeft - G.offsetLeft, behavior: 'smooth' }) : g.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) } }
    if (t.dataset.c === 'red') upisiFiltere({ ...M.ruta.f, red: [t.value] })
    if (t.name === 'vel' && t.closest('.vel')) { const p = t.closest('.vel').querySelector('.vel-p'), n = +t.dataset.n, d = t.form.querySelector('.kup-d .dug'); t.closest('.vel').classList.remove('fali'); p.textContent = !n ? 'Rasprodato. Ostavi zahtjev i javljamo čim stigne.' : n < 3 ? `Još ${n} kom. na stanju.` : 'Na stanju, šaljemo sjutra.'; d.textContent = n ? 'Dodaj u korpu' : 'Javi mi kad stigne'; const u = t.form.querySelector('.u-r'); if (u) u.textContent = n > 2 ? `Ima i u radnji, ${M.radnja.adresa}` : n ? 'U radnji pozovi prije dolaska, zadnji komadi' : 'Te veličine nema ni u radnji' }
    if (t.name === 'dostava') { const k = t.value === 'kurir', r = racun(); document.querySelector('.adr').hidden = !k; document.querySelector('.zb-o').innerHTML = zbir(r, k ? r.dost : 0) }
    M.tema.promjena?.(t)
  })
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('filt-otv')) RADNJE['filt-zatvori'](); if (e.key === '/' && !e.target.closest('input,textarea,select') && !document.querySelector('dialog[open]')) { e.preventDefault(); otvoriPretragu() } })
  // Izmjena iz administracije u drugom prozoru vidi se odmah.
  addEventListener('storage', async (e) => { if (e.key !== kljucBaze(M.radnja.kljuc)) return; await spojiBazu(); if (!document.querySelector('dialog[open]')) { const y = scrollY; crtaj(); scrollTo(0, y); osvjeziBrojace() } })
  history.scrollRestoration = 'manual'
  addEventListener('hashchange', () => { if (location.hash === '' || location.hash.startsWith('#/')) idi() })
  osvjeziBrojace(); idi()
}
