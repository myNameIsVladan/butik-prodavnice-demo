import { M, najnovije, cijena, detalji, esc, eur, foto, ik, mrvice, izlog, obecanja, obrazacKupovine, oznaka, recenzije, slicni, slika, srce, pravno } from '../zajednicko/motor.js'
import { mirno, naKraju, naSkrol, ugasiSve, zica } from './zica.js'

const R = () => M.radnja
const NAV = [['sve', 'Sve'], ['gore', 'Gore'], ['dolje', 'Dolje'], ['dodaci', 'Sitno'], ['patike', 'Patike']]
const VJESA = [['s02', 's01', 's05', 's06', 's03'], ['s11', 's13', 's18', 's07', 's12'], ['s19', 's04', 's09', 's08', 's17']]
let red = 0, glavna = null

const kom = (id) => { const p = izlog(id); return `<div class="kom" data-id="${id}" style="--s:${p.sirina}"><div class="kom-n"><div class="kom-t"><a href="#/p/${id}" draggable="false" aria-label="${esc(p.ime)}, ${eur(p.cijena)}"><img src="${slika(p)}" alt="" draggable="false"></a><button class="et" data-a="brzo" data-id="${id}" aria-label="Dodaj ${esc(p.ime)} u korpu"><b>${esc(p.ime)}</b>${eur(p.cijena)} ${ik('plus')}</button></div><i class="stp"></i><i class="stp"></i></div></div>` }
const kartica = (p, i = 9) => `<article class="kar" data-id="${p.id}" style="--s:${p.sirina};--k:${i % 4}"><div class="kar-s"><i class="stp"></i><i class="stp"></i><a class="okr" href="#/p/${p.id}" tabindex="-1" aria-hidden="true"><img src="${slika(p)}" alt="" ${i < 4 ? '' : 'loading="lazy"'}><img src="${slika(p, p.id === 's09' ? 1 : 2)}" alt="" loading="lazy"></a></div>${oznaka(p)}${srce(p)}<div class="kar-o"><h3><a href="#/p/${p.id}">${esc(p.ime)}</a></h3>${cijena(p)}</div><button class="kar-p" data-a="brzo" data-id="${p.id}" aria-label="Dodaj ${esc(p.ime)} u korpu">${ik('plus')}</button></article>`

const SLOJ = [['pertle', 'Pertle i jezik', 'Tkana traka drži jezik na mjestu. Ne klizi u stranu ni kad trčiš na bus.'], ['gornjiste', 'Gornjište', 'Mreža koja diše i antilop tamo gdje se patika najviše haba.'], ['ulozak', 'Uložak', 'Vadi se i pere. Pluta i lateks, pa pamti tvoje stopalo.'], ['pjena', 'Pjena', 'Četiri centimetra pod petom, dva pod prstima.'], ['djon', 'Đon', 'Guma sa dubokom šarom. Mokre pločice nijesu problem.']]
/* mjesto sloja na platnu 821 x 1220 [x, y, širina, visina] i pomak kad je patika sklopljena [dx, dy, razmjera] */
const MJ = { pertle: [158, 0, 407, 333, -12, 372, .88], gornjiste: [10, 315, 789, 354, 0, 122, 1], ulozak: [26, 724, 766, 85, 0, -50, 1], pjena: [6, 852, 807, 169, 0, -204, 1], djon: [0, 1092, 821, 128, 0, -380, 1] }

const slovo = (t) => [...t].map((s) => (s === ' ' ? '<i> </i>' : `<span>${s}</span>`)).join('')

export const tema = {
  kartica,
  zaglavlje: () => `<header class="zag"><div class="om"><a class="logo" href="#/" aria-label="ŠTRIK, početna">${slovo('ŠTRIK')}</a><nav aria-label="Glavni meni">${NAV.map(([i, n]) => `<a href="#/k/${i}">${n}</a>`).join('')}</nav><div class="ikone"><button class="ikd" data-a="pretraga" aria-label="Pretraga">${ik('lupa')}</button><a class="ikd rac" href="#/nalog" aria-label="Moj nalog">${ik('korisnik')}</a><a class="ikd sak" href="#/omiljeno" aria-label="Omiljeno">${ik('srce')}<span data-broj="omiljeno" hidden></span></a><button class="ikd" data-a="korpa" aria-label="Korpa">${ik('korpa')}<span data-broj="korpa" hidden></span></button><button class="ikd mob" data-a="meni" aria-label="Meni">${ik('meni')}</button></div></div></header>`,
  meni: () => `<nav class="mm">${NAV.map(([i, n]) => `<a href="#/k/${i}">${n}</a>`).join('')}<div><a href="#/omiljeno">Omiljeno</a><a href="#/nalog">Moj nalog</a><a href="#/status">Gdje je porudžbina?</a><a href="#/s/dostava">Dostava</a><a href="#/s/zamjena">Zamjena i povrat</a><a href="#/s/o-nama">Ko smo</a><a href="#/s/kontakt">Radnja</a></div></nav>`,

  pocetna: () => `<section class="hero"><div class="zica gl" tabindex="-1"><svg aria-hidden="true"><path/></svg>${VJESA[red].map(kom).join('')}</div><h1 aria-label="Skini sa štrika"><span class="rij" aria-hidden="true">${slovo('SKINI')}</span> <span class="rij" aria-hidden="true">${slovo('SA ŠTRIKA')}</span></h1><div class="om hero-d"><p><span class="za-mis">Povuci komad koji ti se sviđa.</span><span class="za-prst">Dodirni komad koji ti se sviđa.</span> Mala serija, teška tkanina, svakog petka nešto novo.</p><button class="dug pr" data-a="protresi">Protresi štrik</button><a class="dug" href="#/k/sve">Pogledaj sve</a></div></section>

  <div class="tra" aria-hidden="true"><div>${`<span>suši na vazduhu</span><b>ne peglaj ego</b><span>okreni naopako</span><b>30 stepeni</b><span>ne vraćaj bratu</span><b>okačeno u Podgorici</b>`.repeat(4)}</div></div>

  <section class="rast" aria-labelledby="rast-n"><div class="rast-s"><div class="rast-t"><h2 id="rast-n">Tresak, sloj po sloj</h2><ol>${SLOJ.map(([k, n, t], i) => `<li data-k="${k}"><b>${n}</b><p>${t}</p></li>`).join('')}</ol><div class="rast-k"><a class="dug" href="#/p/s09">Patike Tresak, ${eur(izlog('s09').cijena)}</a></div></div><div class="rast-p" aria-hidden="true">${['ulozak', 'gornjiste', 'pjena', 'djon', 'pertle'].map((k) => { const [x, y, w, h] = MJ[k]; return `<img data-k="${k}" src="${foto('sloj-' + k)}" alt="" style="left:${x / 8.21}%;top:${y / 12.2}%;width:${w / 8.21}%;height:${h / 12.2}%">` }).join('')}</div></div></section>

  <section class="om pet"><header><h2>Okačeno u petak</h2><a class="veza" href="#/k/novo">Sve novo</a></header><div class="mreza">${najnovije(8).map((p, i) => kartica(p, i)).join('')}</div></section>

  <section class="kamp"><div class="kamp-s"><div class="kamp-o"><img src="${foto('h1')}" alt="Ekipa na krovu zgrade između žica sa vešom, u odjeći iz kolekcije" width="1536" height="1024" loading="lazy"></div><h2 aria-label="Krov, ne studio."><span>Krov,</span> <span>ne studio.</span></h2></div></section>

  <section class="fot"><div class="zica"><svg aria-hidden="true"><path/></svg>${[['k1-1', 's06', 'Signal, petak popodne'], ['k1-2', 's07', 'Komšija, ista terasa']].map(([f, id, t]) => `<div class="kom ft"><div class="kom-n"><div class="kom-t"><a href="#/p/${id}" draggable="false"><img src="${foto(f)}" alt="${t}: ${esc(izlog(id).ime)}" width="768" height="1024" loading="lazy" draggable="false"><span>${esc(izlog(id).ime)}<b>${eur(izlog(id).cijena)}</b></span></a></div><i class="stp"></i><i class="stp"></i></div></div>`).join('')}</div><div class="fot-t"><h2>Jedna luda stvar po komadu.</h2><p>Narandžasta postava. Potez četkom na leđima. Sedmi džep. Ostalo je mirno, da možeš da nosiš svaki dan.</p><a class="dug" href="#/k/gore">Pogledaj jakne i duksove</a></div></section>`,

  proizvod: (p) => `<div class="pp" style="--pod:${p.pod}"><div class="pp-s"><div class="pp-z" aria-hidden="true"></div><div class="vrt" data-id="${p.id}" style="--s:${p.sirina}"><i class="stp"></i><i class="stp"></i><div class="vrt-t"><img src="${slika(p)}" alt="${esc(p.ime)}, sprijeda"><img src="${slika(p, p.id === 's09' ? 1 : 2)}" alt="${p.id === 's09' ? '' : `${esc(p.ime)}, pozadi`}"></div></div><div class="pp-o" role="group" aria-label="Strana"><button data-a="okreni" data-n="0" aria-pressed="true">Sprijeda</button><button data-a="okreni" data-n="1" aria-pressed="false">${p.id === 's09' ? 'Druga strana' : 'Pozadi'}</button></div></div><div class="pp-i">${mrvice([['Sve sa štrika', '#/k/sve'], [p.ime]])}<h1>${esc(p.ime)}</h1><div class="pp-c">${cijena(p)}${oznaka(p)}</div>${obrazacKupovine(p)}${obecanja()}${detalji(p)}</div></div>${slicni(p)}${recenzije(p)}`,

  podnozje: () => `<footer class="pdn"><div class="om"><div class="pdn-b"><h2>Petkom u 18 kačimo novo.</h2><form data-f="bilten"><label for="bil">Javimo ti petkom u 17:55</label><div><input id="bil" type="email" required placeholder="mejl" autocomplete="email"><button class="dug">Javi mi</button></div></form></div><nav aria-label="Podrška"><a href="#/s/dostava">Dostava</a><a href="#/s/zamjena">Zamjena i povrat</a><a href="#/s/pitanja">Pitanja</a><a href="#/status">Gdje je porudžbina?</a></nav><nav aria-label="Radnja"><a href="#/s/o-nama">Ko smo</a><a href="#/s/kontakt">Radnja</a><button data-a="mirno" aria-pressed="${document.body.classList.contains('mirno')}">Zaustavi animacije</button></nav>${pravno()}<p class="demo">${R().adresa}. ${R().vrijeme} Demo prodavnica: proizvodi, cijene i ocjene su primjer.</p></div><p class="pdn-l" aria-hidden="true">${slovo('ŠTRIK')}</p></footer>`,

  radnje: {
    protresi: () => {
      red = (red + 1) % VJESA.length; const k = document.querySelector('.zica.gl'), zamijeni = () => { k.querySelectorAll('.kom').forEach((e) => e.remove()); k.insertAdjacentHTML('beforeend', VJESA[red].map(kom).join('')); pocetnaZica()?.protresi(3) }
      if (mirno()) return zamijeni()
      glavna?.protresi(9)
      const t = [...k.querySelectorAll('.kom-t')].map((e, i) => e.animate([{ transform: 'none' }, { transform: `translate(${(i - 2) * 40}px,${innerHeight}px) rotate(${(i % 2 ? 1 : -1) * 50}deg)` }], { duration: 560, delay: 220 + i * 45, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' }).finished)
      Promise.all(t).then(() => k.isConnected && zamijeni()).catch(() => {})
    },
    okreni: (e) => { okret = +e.dataset.n * 180; postavi(true) },
    mirno: () => { const j = document.body.classList.toggle('mirno'); try { localStorage.setItem('strik-mirno', j ? '1' : '') } catch {} dispatchEvent(new HashChangeEvent('hashchange')) },
  },

  // Komad odleti u korpu prije nego što se korpa otvori.
  poslijeDodavanja: (p) => {
    if (mirno()) return
    const od = [...document.querySelectorAll(`[data-id="${p.id}"] img`)].map((i) => [i, i.getBoundingClientRect()]).find(([, r]) => r.width > 40 && r.bottom > 0 && r.top < innerHeight), cilj = document.querySelector('.zag [data-a=korpa]').getBoundingClientRect()
    if (!od) return
    const [i, r] = od, k = i.cloneNode(); k.removeAttribute('loading'); k.className = 'leti'; Object.assign(k.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); document.body.append(k)
    const x = cilj.left + cilj.width / 2 - r.left - r.width / 2, y = cilj.top + cilj.height / 2 - r.top - r.height / 2
    return k.animate([{ transform: 'none' }, { transform: `translate(${x * .4}px,${y * .55 - 90}px) scale(.6) rotate(-12deg)`, offset: .5 }, { transform: `translate(${x}px,${y}px) scale(.05) rotate(20deg)` }], { duration: 620, easing: 'cubic-bezier(.5,0,.3,1)' }).finished.catch(() => {}).then(() => k.remove())
  },

  poslije: (r, g) => {
    ugasiSve(); glavna = null; okret = 0
    slova(document.querySelector('.zag .logo')); slova(document.querySelector('.pdn-l'))
    if (r.a === 'p') return vrtnja(g)
    if (!g.querySelector('.hero')) return
    pocetnaZica(); g.querySelectorAll('.hero .rij').forEach((x) => slova(x, g.querySelector('.hero')))
    const f = g.querySelector('.fot .zica'); if (f) zica(f)
    if (mirno()) { g.querySelector('.rast').classList.add('mir'); return }
    // Rastavljanje patike: sklopljena, pa se širi, sloj po sloj, pa se opet sklopi.
    const ra = g.querySelector('.rast'), pl = ra.querySelector('.rast-p'), L = [...pl.children], li = [...ra.querySelectorAll('li')], glatko = (x) => x * x * (3 - 2 * x), od = (x, a, b) => glatko(Math.max(0, Math.min(1, (x - a) / (b - a))))
    naSkrol(ra, (n) => {
      const o = od(n, .06, .3) * (1 - od(n, .82, .97)), w = pl.clientWidth / 821, akt = n < .2 || n > .86 ? -1 : Math.min(4, Math.floor((n - .2) / .132))
      pl.style.transform = `scale(${1 + (innerWidth < 761 ? .06 : .3) * (1 - o)}) rotate(${(1 - o) * -7}deg)`
      for (const e of L) { const [, , , , dx, dy, s] = MJ[e.dataset.k], z = 1 - o, i = SLOJ.findIndex(([k]) => k === e.dataset.k); e.style.transform = `translate(${(dx * z + (akt === i ? 26 : 0) * o) * w}px,${dy * z * w}px) scale(${1 + (s - 1) * z})`; e.style.opacity = akt < 0 || akt === i ? 1 : .42 }
      li.forEach((x, i) => x.classList.toggle('je', i === akt)); ra.classList.toggle('kraj', n > .86); ra.classList.toggle('poc', n < .2)
    })
    const ka = g.querySelector('.kamp'), ko = ka.querySelector('.kamp-o'), [h1, h2] = ka.querySelectorAll('h2 span')
    naSkrol(ka, (n) => { const z = 1 - glatko(Math.min(1, n * 1.500)); ko.style.clipPath = `inset(${z * 24}% ${z * 32}% ${z * 24}% ${z * 32}% round ${z * 18}px)`; ko.firstElementChild.style.transform = `scale(${1 + z * .25})`; h1.style.transform = `translateX(${z * -14}vw)`; h2.style.transform = `translateX(${z * 14}vw)` })
  },
  poslijeListe: () => {
    if (mirno()) return
    const io = new IntersectionObserver((e) => e.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('njise'); io.unobserve(x.target) } }), { threshold: .2 })
    document.querySelectorAll('.kar').forEach((k) => io.observe(k)); naKraju(() => io.disconnect())
  },
}

const pocetnaZica = () => (glavna = zica(document.querySelector('.zica.gl'), { skini: (e) => setTimeout(() => e.isConnected && e.querySelector('[data-a=brzo]').click(), 420) }))

/* Slova se šire oko pokazivača, a ukupna širina riječi ostaje ista. */
function slova(el, zona = el) {
  if (!el || mirno()) return
  const S = [...el.querySelectorAll('span')]; let id = 0, x = null
  const cilj = S.map(() => 100), sad = [...cilj]
  const r = () => { id = 0; let jos = false; S.forEach((s, i) => { sad[i] += (cilj[i] - sad[i]) * .16; if (Math.abs(cilj[i] - sad[i]) > .4) jos = true; s.style.fontStretch = sad[i].toFixed(1) + '%' }); if (jos && el.isConnected) id = requestAnimationFrame(r) }
  const izr = () => { if (x === null) cilj.fill(100); else { const b = el.getBoundingClientRect(), u = (x - b.left) / b.width * S.length, t = S.map((_, i) => Math.exp(-((i + .5 - u) ** 2) / 2.200)), zb = t.reduce((a, c) => a + c, 0); const vis = zb ? 50 * S.length / zb : 0; t.forEach((c, i) => { cilj[i] = Math.min(142, 80 + Math.min(vis * .8, 62) * c) }) } id ||= requestAnimationFrame(r) }
  const mv = (e) => { if (e.pointerType === 'mouse') { x = e.clientX; izr() } }, van = () => { x = null; izr() }
  zona.addEventListener('pointermove', mv); zona.addEventListener('pointerleave', van); naKraju(() => { cancelAnimationFrame(id); zona.removeEventListener('pointermove', mv); zona.removeEventListener('pointerleave', van) })
}

/* Stranica proizvoda: komad se okreće povlačenjem ulijevo i udesno. */
let okret = 0
const postavi = (polako) => { const t = document.querySelector('.vrt-t'); if (!t) return; t.style.transition = polako && !mirno() ? '' : 'none'; t.style.transform = `rotateY(${okret}deg)`; const n = Math.abs(Math.round(okret / 180)) % 2; document.querySelectorAll('.pp-o button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.n === n)) }
function vrtnja(g) {
  const v = g.querySelector('.vrt'); if (!v) return; let x = null, p = 0
  v.addEventListener('pointerdown', (e) => { x = e.clientX; p = okret; v.setPointerCapture(e.pointerId) })
  v.addEventListener('pointermove', (e) => { if (x !== null) { okret = p + (e.clientX - x) * .6; postavi() } })
  const kraj = () => { if (x === null) return; x = null; okret = Math.round(okret / 180) * 180; postavi(true) }
  v.addEventListener('pointerup', kraj); v.addEventListener('pointercancel', kraj)
}
try { if (localStorage.getItem('strik-mirno')) document.body.classList.add('mirno') } catch {}
