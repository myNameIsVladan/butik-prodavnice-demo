import { brojevi as b, jedna, slova as s, strane } from '../zajednicko/pomoc.js'

const osnovno = { ime: 'ŠTRIK', telefon: '069 000 500', adresa: 'Bokeška 21, Podgorica', vrijeme: 'Od utorka do subote, 12 do 20.', mejl: 'ej@strik.primjer', dostava: 3, besplatnaOd: 80,
  prica: '<p>Prvu majicu smo odštampali u kuhinji i okačili da se suši na terasi. Komšija je pitao pošto je. Tako smo dobili ime i prvu mušteriju.</p><h2>Kako radimo</h2><p>Mala serija, teška tkanina, jedna luda stvar po komadu. Svakog petka na štrik ide nešto novo.</p><h2>Gdje nas naći</h2><p>U Bokeškoj, iza zelenih vrata. Ako vidiš veš preko ulice, tu si.</p>' }

const pod = ['sve', 'gore', 'dolje', 'dodaci', 'patike']
export const radnja = {
  ...osnovno, kljuc: 'strik', slogan: 'skini sa štrika', pocniOd: '#/k/sve',
  kuponi: { STIPALJKA: 10 }, cesto: ['duks', 'jakna', 'patike', 'kargo'],
  boje: { crna: '#141414', zelena: '#b8e000', teget: '#1f2a44', pijesak: '#cbb48e', siva: '#4a4b4d', narandžasta: '#ff5a1f', karirana: '#8c2f2a', plava: '#1f3bff', bijela: '#fff', roze: '#f48fb8', srebrna: '#c9ccd1' },
  filteri: [{ id: 'tip', ime: 'Vrsta' }, { id: 'vel', ime: 'Veličina' }, { id: 'boja', ime: 'Boja' }],
  obecanja: [['zamjena', 'Ne valja? Vrati.', '14 dana, bez objašnjavanja'], ['novac', 'Platiš kuriru', 'gotovinom ili karticom'], ['kamion', 'Stiže za 1 do 3 dana', 'besplatno preko 80 €']],
  strane: strane(osnovno),
  kategorije: [
    { id: 'sve', ime: 'Sve sa štrika', kratko: 'Sve', uslov: () => true, pod },
    { id: 'gore', ime: 'Gore', uslov: (p) => ['Jakne', 'Duksevi i majice'].includes(p.tip), pod },
    { id: 'dolje', ime: 'Dolje', uslov: (p) => p.tip === 'Pantalone', pod },
    { id: 'dodaci', ime: 'Sitno', opis: 'Kape, šalovi i torbe. Drže se na jednoj štipaljci.', uslov: (p) => p.tip === 'Dodaci', pod },
    { id: 'novo', ime: 'Okačeno u petak', uslov: (p) => !!p.novo, glavna: false },
    { id: 'snizeno', ime: 'Sniženo', uslov: (p) => !!p.stara, glavna: false },
    { id: 'patike', ime: 'Patike', uslov: (p) => p.vrsta === 'Obuća', pod },
  ],
}

const O = 'Odjeća', mm = 'Model je visok 184 cm i nosi veličinu L.'
/* sirina: koliko komad zauzima na štriku; pod: boja pozadine na stranici proizvoda */
export const proizvodi = [
  { id: 's02', ime: 'Duks Četka', vrsta: O, tip: 'Duksevi i majice', boja: 'zelena', cijena: 65, novo: 1, vel: s('S M L XL', '', 'M'), ocjena: [4.9, 73], model: mm, uz: ['s04', 's09'], sirina: 1, pod: '#1a1a1a', opis: 'Kisjelo zelena koju vidiš sa drugog kraja ulice. Na leđima jedan potez četkom, svaki malo drugačiji.', sastav: '100% pamuk, 460 g/m². Pere se naopako na 30 stepeni.' },
  { id: 's01', ime: 'Bomber Pomorandža', vrsta: O, tip: 'Jakne', boja: 'crna', cijena: 119, novo: 1, vel: s('S M L XL', 'S', 'L'), ocjena: [4.8, 41], model: mm, uz: ['s05', 's04'], sirina: 1.02, pod: '#ff5a1f', opis: 'Spolja crn i miran, iznutra narandžast. Možeš ga okrenuti kad ti dosadi biti ozbiljan.', sastav: 'Najlon, postava poliester. Pere se na 30 stepeni.' },
  { id: 's05', ime: 'Majica Krug', vrsta: O, tip: 'Duksevi i majice', boja: 'siva', cijena: 32, vel: s('S M L XL'), ocjena: [4.7, 128], model: mm, uz: ['s08', 's07'], sirina: .92, pod: '#d9d6cd', opis: 'Isprana siva, teška i kratka. Pozadi krug, ručna štampa.', sastav: '100% pamuk, 260 g/m². Pere se naopako na 30 stepeni.' },
  { id: 's06', ime: 'Prsluk Signal', vrsta: O, tip: 'Jakne', boja: 'narandžasta', cijena: 89, novo: 1, vel: s('S M L', '', 'M'), ocjena: [4.9, 36], model: mm, uz: ['s02', 's04'], sirina: .84, pod: '#b7d3e3', opis: 'Sedam džepova. Nađeš ključeve u trećem pokušaju, ali izgledaš kao da znaš šta radiš.', sastav: 'Ripstop najlon. Pere se na 30 stepeni.' },
  { id: 's03', ime: 'Teksas jakna Sirova', vrsta: O, tip: 'Jakne', boja: 'teget', cijena: 99, stara: 125, vel: s('S M L XL', '', 'S'), ocjena: [4.8, 57], model: mm, uz: ['s05', 's04'], sirina: 1, pod: '#ffb488', opis: 'Sirovi teksas sa narandžastim štepom. Prvih mjesec stoji sam, poslije stoji samo tebi.', sastav: '100% pamuk, 14 oz. Prvih šest mjeseci bez pranja, ako izdržiš.' },
  { id: 's07', ime: 'Flanel Komšija', vrsta: O, tip: 'Duksevi i majice', boja: 'karirana', cijena: 55, vel: s('S M L XL', '', 'XL'), ocjena: [4.6, 64], model: mm, uz: ['s05', 's08'], sirina: 1, pod: '#c6f000', opis: 'Debela kao jakna, meka kao košulja koju si uzeo od brata i nijesi vratio.', sastav: '100% pamuk, češljan sa obje strane.' },
  { id: 's04', ime: 'Kargo Pijesak', vrsta: O, tip: 'Pantalone', boja: 'pijesak', cijena: 79, vel: { 30: 5, 32: 9, 34: 6, 36: 2 }, ocjena: [4.8, 92], model: 'Model je visok 184 cm i nosi broj 32.', uz: ['s02', 's09'], sirina: .66, pod: '#1f2a44', opis: 'Široke, sa džepovima u koje stvarno nešto staje. Učkur dolje, pa biraš hoćeš li ih skupiti.', sastav: '100% pamuk, ripstop.' },
  { id: 's09', ime: 'Patike Tresak', vrsta: 'Obuća', tip: 'Patike', boja: 'pijesak', cijena: 129, novo: 1, vel: b(39, 46, [40], [43]), ocjena: [4.9, 88], uz: ['s04', 's08'], sirina: 1.02, pod: '#ff5a1f', opis: 'Pet slojeva, svaki sa svojim poslom. Đon koji drži na mokrom i pjena koja ne propada.', sastav: 'Mreža, antilop koža, EVA pjena, guma.' },
  { id: 's08', ime: 'Šorc Sirovi', vrsta: O, tip: 'Pantalone', boja: 'teget', cijena: 49, stara: 62, vel: { 30: 3, 32: 6, 34: 4, 36: 0 }, ocjena: [4.5, 29], model: 'Model je visok 184 cm i nosi broj 32.', uz: ['s05', 's09'], sirina: .84, pod: '#d9d6cd', opis: 'Širok i dug do koljena, od istog teksasa kao jakna.', sastav: '100% pamuk, 14 oz.' },
  { id: 's11', ime: 'Duks Struja', vrsta: O, tip: 'Duksevi i majice', boja: 'plava', cijena: 59, novo: 1, vel: s('S M L XL', '', 'M'), ocjena: [4.8, 36], model: mm, uz: ['s13', 's12'], sirina: 1, pod: '#ffb800', opis: 'Bez kapuljače i bez džepa, samo plava. Na leđima mali potpis.', sastav: '100% pamuk, 460 g/m². Pere se naopako na 30 stepeni.' },
  { id: 's12', ime: 'Kapa Fenjer', vrsta: 'Dodaci', tip: 'Dodaci', boja: 'narandžasta', cijena: 24, novo: 1, vel: jedna(20), ocjena: [4.9, 58], uz: ['s18', 's01'], sirina: .62, pod: '#1a1a1a', opis: 'Debelo rebro i duplo podvijen rub. Naći će te i u magli.', sastav: '50% vuna, 50% akril. Pere se ručno.' },
  { id: 's13', ime: 'Farmerke Padobran', vrsta: O, tip: 'Pantalone', boja: 'siva', cijena: 85, novo: 1, vel: s('S M L XL', '', 'S'), ocjena: [4.7, 44], model: mm, uz: ['s11', 's05'], sirina: .82, pod: '#b8e000', opis: 'Toliko široke da imaju svoj vjetar. Isprana crna, kruti teksas.', sastav: '100% pamuk. Pere se naopako.' },
  { id: 's17', ime: 'Torba Tačka', vrsta: 'Torbe', tip: 'Dodaci', boja: 'crna', cijena: 22, vel: jedna(25), ocjena: [4.7, 71], uz: ['s05', 's12'], sirina: .74, pod: '#ff5a1f', opis: 'Debelo platno i dugačke ručke. Ista tačka kao na majici.', sastav: '100% pamuk.' },
  { id: 's18', ime: 'Šal Kiselo', vrsta: 'Dodaci', tip: 'Dodaci', boja: 'zelena', cijena: 34, novo: 1, vel: jedna(12), ocjena: [4.8, 33], uz: ['s12', 's01'], sirina: .62, pod: '#141414', opis: 'Dva metra pletiva debelog kao prst.', sastav: '50% vuna, 50% akril. Pere se ručno.' },
  { id: 's19', ime: 'Trenerka Traka', vrsta: O, tip: 'Pantalone', boja: 'siva', cijena: 62, stara: 75, vel: s('S M L XL'), ocjena: [4.6, 40], model: mm, uz: ['s02', 's09'], sirina: .74, pod: '#ff5a1f', opis: 'Široka i lagana, sa narandžastom trakom koja ide do poda.', sastav: '100% poliamid. Pere se na 30 stepeni.' },
  { id: 's14', ime: 'Majica Crv', vrsta: O, tip: 'Duksevi i majice', boja: 'bijela', cijena: 32, novo: 1, vel: s('S M L XL', '', 'L'), ocjena: [4.6, 49], model: mm, uz: ['s04', 's08'], sirina: .95, pod: '#ff5a1f', opis: 'Sprijeda ništa. Pozadi jedna crna linija koja ne zna gdje je krenula.', sastav: '100% pamuk, 260 g/m².' },
  { id: 's15', ime: 'Jakna Šećerna vuna', vrsta: O, tip: 'Jakne', boja: 'roze', cijena: 95, stara: 119, vel: s('S M L XL', 'XL', 'M'), ocjena: [4.9, 67], model: mm, uz: ['s13', 's09'], sirina: 1, pod: '#141414', opis: 'Dlakava, roze i toplija nego što izgleda.', sastav: '100% poliester. Pere se na 30 stepeni, bez sušilice.' },
  { id: 's16', ime: 'Pufer Folija', vrsta: O, tip: 'Jakne', boja: 'srebrna', cijena: 139, novo: 1, vel: s('S M L XL', '', 'S'), ocjena: [4.8, 28], model: mm, uz: ['s13', 's18'], sirina: 1.05, pod: '#1f3bff', opis: 'Kratka, puna vazduha i sjajna kao folija od čokolade.', sastav: 'Najlon, punjenje od recikliranih vlakana.' },
]
