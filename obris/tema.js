import { M, brojSlika, alatke, cijena, drugeBoje, esc, eur, foto, ik, izborVelicine, kategorija, mrvice, izlog, podkat, slicni, slika, srce, zaliha, pravno } from '../zajednicko/motor.js'

const R = () => M.radnja
let strana = 'zene'
const listaMenija = () => kategorija(strana).pod.map((x) => kategorija(x)).map((k) => `<a href="#/k/${k.id}" data-slika="${k.slika}">${esc(k.kratko === 'Sve' ? 'Pogledaj sve' : k.ime)}</a>`).join('')
const kartica = (p, i = 9) => `<article class="kar" data-id="${p.id}"><div class="kar-s"><a href="#/p/${p.id}" tabindex="-1" aria-hidden="true"><img src="${slika(p)}" alt="" width="768" height="1024" ${i < 3 ? '' : 'loading="lazy"'}><img class="dr" src="${slika(p, 2)}" alt="" width="768" height="1024" loading="lazy"></a></div><div class="kar-o"><div><h3><a href="#/p/${p.id}">${esc(p.ime)}</a></h3>${cijena(p)}</div><button class="kar-p" data-a="brzo" data-id="${p.id}" aria-label="Dodaj ${esc(p.ime)} u korpu">${ik('plus')}</button></div></article>`
const komad = (id, n, k) => { const p = izlog(id); return `<a class="ko ${k}" href="#/p/${id}"><img src="${slika(p, n)}" alt="" width="768" height="1024" loading="lazy"><span>${esc(p.ime)}<br>${eur(p.cijena)}</span></a>` }

export const tema = {
  kartica,
  gustina: `<div class="gst" role="group" aria-label="Prikaz mreže"><span>Prikaz</span>${[1, 2, 3].map((g) => `<button data-a="gust" data-g="${g}" aria-pressed="${g === 2}" aria-label="Prikaz ${g}">${g}</button>`).join('')}</div>`,

  zaglavlje: () => `<header class="zag"><div class="om"><button class="meni-d" data-a="meni">${ik('meni')}<span class="vh">Meni</span></button><a class="logo" href="#/" aria-label="OBRIS, početna">OBRIS</a><nav aria-label="Alati"><button data-a="pretraga">Pretraga</button><a class="sak" href="#/nalog">Nalog</a><a class="sak" href="#/omiljeno">Omiljeno <span data-broj="omiljeno" hidden></span></a><button data-a="korpa">Korpa <span data-broj="korpa" hidden></span></button></nav></div></header>`,

  meni: () => `<div class="mn"><div class="mn-l"><div class="mn-t" role="group" aria-label="Odjeljenje">${['zene', 'muskarci'].map((x) => `<button data-a="strana" data-s="${x}" aria-pressed="${x === strana}">${kategorija(x).ime}</button>`).join('')}</div><nav class="mn-k" aria-label="Kategorije">${listaMenija()}</nav><nav class="mn-d" aria-label="Podrška"><a href="#/k/novo">Novo</a><a href="#/k/snizeno">Sniženo</a><a href="#/nalog">Moj nalog</a><a href="#/status">Praćenje porudžbine</a><a href="#/s/dostava">Dostava</a><a href="#/s/zamjena">Zamjena i povrat</a><a href="#/s/kontakt">Prodavnica</a></nav></div><img class="mn-s" src="${foto(kategorija(strana).slika)}" alt="" width="768" height="1024"></div>`,

  pocetna: () => `<h1 class="vh">OBRIS, žensko i muško</h1><section class="spl" aria-label="Izaberi odjeljenje"><a href="#/k/zene"><img src="${foto('h1-1')}" alt="Žena u širokom crnom sakou" width="768" height="1024" fetchpriority="high"><span>Žensko</span></a><a href="#/k/muskarci"><img src="${foto('h1-2')}" alt="Muškarac u dugom crnom kaputu" width="768" height="1024" fetchpriority="high"><span>Muško</span></a></section>
  <section class="kam"><a href="#/p/o03"><img src="${foto('h2')}" alt="Žena u dugom kožnom mantilu u pokretu" width="1536" height="1024" loading="lazy"><div><h2>Koža u pokretu</h2><span>Kožni mantil, ${eur(izlog('o03').cijena)}</span></div></a></section>
  <section class="edi">${komad('o06', 2, 'a')}${komad('o05', 2, 'b')}<p class="edi-t">Ramena, dužina, težina tkanine.<br>Boja dolazi na kraju, ako dođe.</p>${komad('o10', 1, 'c')}${komad('o02', 2, 'd')}${komad('o13', 1, 'e')}</section>
  <section class="par">${komad('o14', 2, '')}${komad('o15', 2, '')}${komad('o21', 2, '')}${komad('o22', 2, '')}</section>
  <section class="kam lij"><a href="#/p/o09"><img src="${foto('h3')}" alt="Muškarac sjedi na metalnoj stolici, široke sive pantalone" width="1536" height="1024" loading="lazy"><div><h2>Falta</h2><span>Široke pantalone, ${eur(izlog('o09').cijena)}</span></div></a></section>
  <section class="nov"><header><h2>Novo ove sedmice</h2><a class="veza" href="#/k/novo">Pogledaj sve</a></header><div class="nov-l" tabindex="0" aria-label="Novi komadi">${M.proizvodi.filter((p) => p.novo).map((p) => kartica(p)).join('')}</div></section>`,

  kategorija: ({ k, lista, f }) => `<div class="kat"><h1 class="kat-n">${esc(k.ime)}</h1>${podkat(k)}${alatke(lista, f)}<div class="cipovi"></div><div class="rez" aria-live="polite"></div></div>`,

  proizvod: (p) => { const k = kategorija(p.pol === 'Žensko' ? 'zene' : 'muskarci'); return `<div class="pp"><div class="pp-l">${mrvice([[k.ime, `#/k/${k.id}`], [p.ime]])}<p>${esc(p.opis)}</p>${p.model ? `<p>${esc(p.model)}</p>` : ''}${p.sastav ? `<details><summary>Sastav i održavanje</summary><p>${esc(p.sastav)}</p></details>` : ''}<details><summary>Dostava, zamjena i povrat</summary><p>Kurir za 1 do 3 radna dana, ${eur(R().dostava)}. Besplatno preko ${eur(R().besplatnaOd)}. Zamjena i povrat u roku od 14 dana.</p></details></div>
  <div class="pp-g">${Array.from({ length: brojSlika(p) }, (_, i) => i + 1).map((n) => `<button data-a="uvecaj" data-id="${p.id}" data-n="${n}" aria-label="Uvećaj sliku ${n}"><img src="${slika(p, n)}" alt="${esc(p.ime)}, slika ${n}" width="768" height="1024"></button>`).join('')}</div>
  <div class="pp-d"><h1>${esc(p.ime)}</h1>${cijena(p)}<form class="kup" data-f="kup" data-id="${p.id}">${drugeBoje(p)}${izborVelicine(p)}<div class="kup-d"><button class="dug puno" ${zaliha(p) ? '' : 'disabled'}>Dodaj u korpu</button>${srce(p)}</div></form></div></div>${slicni(p, 4)}` },

  podnozje: () => `<footer class="pdn"><form data-f="bilten"><label for="bil">Novosti, jednom sedmično</label><div><input id="bil" type="email" required placeholder="Mejl adresa" autocomplete="email"><button>Prijava</button></div></form><nav aria-label="Podrška"><a href="#/s/dostava">Dostava</a><a href="#/s/zamjena">Zamjena i povrat</a><a href="#/s/pitanja">Pitanja</a><a href="#/status">Praćenje porudžbine</a><a href="#/s/kontakt">Prodavnica</a><a href="#/s/o-nama">O nama</a></nav>${pravno()}<p>${R().adresa}. ${R().telefon}<br>Demo prodavnica: proizvodi i cijene su primjer.</p></footer>`,

  radnje: {
    strana: (e) => { strana = e.dataset.s; e.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === e)); document.querySelector('.mn-k').innerHTML = listaMenija(); document.querySelector('.mn-s').src = foto(kategorija(strana).slika) },
  },
  poslije: (r) => {
    if (r.a === 'k') { strana = r.b.startsWith('m') ? 'muskarci' : 'zene'; document.body.dataset.gust ??= '2'; document.querySelectorAll('.gst button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.g === document.body.dataset.gust)) }
    document.addEventListener('pointerover', slikaMenija)
  },
}
// Meni pokazuje sliku kategorije iznad koje je miš.
const slikaMenija = (e) => { const a = e.target.closest?.('.mn-k a'); if (a) document.querySelector('.mn-s').src = foto(a.dataset.slika) }
