import { brojevi as b, jedna, slova as s, strane } from '../zajednicko/pomoc.js'

const osnovno = { ime: 'OBRIS', telefon: '020 000 400', adresa: 'Hercegovačka 18, Podgorica', vrijeme: 'Od ponedjeljka do subote, 10 do 21.', mejl: 'info@obris.primjer', dostava: 3.95, besplatnaOd: 100,
  prica: '<p>OBRIS se bavi siluetom. Ramena, dužina, težina tkanine. Boja dolazi na kraju, ako dođe.</p><p>Svake sedmice izlazi nekoliko novih komada. Kad se rasprodaju, ne ponavljamo ih.</p>' }

const Z = ['zene', 'z-gore', 'z-haljine', 'z-kosulje', 'z-dolje', 'z-obuca'], MM = ['muskarci', 'm-gore', 'm-kosulje', 'm-dolje', 'm-obuca']
const z = (p) => p.pol === 'Žensko', m = (p) => p.pol === 'Muško', jak = (p) => ['Sakoi i jakne', 'Kaputi'].includes(p.tip), ob = (p) => ['Obuća', 'Torbe'].includes(p.vrsta)
export const radnja = {
  ...osnovno, kljuc: 'obris', slogan: 'žensko i muško', pocniOd: '#/k/novo',
  kuponi: { OBRIS10: 10 }, cesto: ['kaput', 'sako', 'pantalone', 'koža', 'cipele'],
  boje: { crna: '#111', ekru: '#e8e1d3', 'tamnobraon': '#38241d', siva: '#6d6e70', srebrna: '#c4c6c9', 'svijetloplava': '#c1d2e2', bijela: '#fff', antracit: '#3b3c3f' },
  filteri: [{ id: 'tip', ime: 'Vrsta' }, { id: 'vel', ime: 'Veličina' }, { id: 'boja', ime: 'Boja' }],
  obecanja: [], strane: strane(osnovno),
  kategorije: [
    { id: 'zene', ime: 'Žensko', kratko: 'Sve', uslov: z, pod: Z, slika: 'o01-1' },
    { id: 'z-gore', ime: 'Sakoi i kaputi', uslov: (p) => z(p) && jak(p), pod: Z, glavna: false, slika: 'o03-2' },
    { id: 'z-haljine', ime: 'Haljine i suknje', uslov: (p) => z(p) && ['Haljine', 'Suknje'].includes(p.tip), pod: Z, glavna: false, slika: 'o04-1' },
    { id: 'z-kosulje', ime: 'Košulje i trikotaža', uslov: (p) => z(p) && p.tip === 'Košulje i trikotaža', pod: Z, glavna: false, slika: 'o14-2' },
    { id: 'z-dolje', ime: 'Pantalone', uslov: (p) => z(p) && p.tip === 'Pantalone', pod: Z, glavna: false, slika: 'o02-2' },
    { id: 'z-obuca', ime: 'Cipele i torbe', uslov: (p) => z(p) && ob(p), pod: Z, glavna: false, slika: 'o05-1' },
    { id: 'muskarci', ime: 'Muško', kratko: 'Sve', uslov: m, pod: MM, slika: 'o07-1' },
    { id: 'm-gore', ime: 'Kaputi, jakne, sakoi', uslov: (p) => m(p) && jak(p), pod: MM, glavna: false, slika: 'o10-1' },
    { id: 'm-kosulje', ime: 'Košulje i trikotaža', uslov: (p) => m(p) && p.tip === 'Košulje i trikotaža', pod: MM, glavna: false, slika: 'o08-1' },
    { id: 'm-dolje', ime: 'Pantalone', uslov: (p) => m(p) && p.tip === 'Pantalone', pod: MM, glavna: false, slika: 'o09-1' },
    { id: 'm-obuca', ime: 'Cipele', uslov: (p) => m(p) && ob(p), pod: MM, glavna: false, slika: 'o11-1' },
    { id: 'novo', ime: 'Novo', uslov: (p) => !!p.novo, glavna: false, pod: ['novo', 'zene', 'muskarci', 'snizeno'], slika: 'o13-1' },
    { id: 'snizeno', ime: 'Sniženo', uslov: (p) => !!p.stara, glavna: false, pod: ['novo', 'zene', 'muskarci', 'snizeno'], slika: 'o08-1' },
  ],
}

const O = 'Odjeća', N = 'Hemijsko čišćenje.', oc = [4.6, 24]
const mz = 'Model je visoka 179 cm i nosi veličinu S.', mm = 'Model je visok 189 cm i nosi veličinu M.'
export const proizvodi = [
  { id: 'o01', ime: 'Široki sako', vrsta: O, tip: 'Sakoi i jakne', pol: 'Žensko', boja: 'crna', cijena: 89.95, novo: 1, vel: s('XS S M L', '', 'S'), ocjena: oc, model: mz, uz: ['o02', 'o05'], opis: 'Sako širokih ramena i ravnog pada. Špicasti rever, jedan red dugmadi, džepovi sa preklopom.', sastav: '64% poliester, 32% viskoza, 4% elastan. ' + N },
  { id: 'o07', ime: 'Dugi kaput od vune', vrsta: O, tip: 'Kaputi', pol: 'Muško', boja: 'crna', cijena: 169, novo: 1, vel: s('S M L XL', '', 'M'), ocjena: oc, model: mm, uz: ['o09', 'o11'], opis: 'Četvrtast kaput do pola lista. Skriveno kopčanje, bez vidljivih šavova na ramenima.', sastav: '72% vuna, 28% poliamid. ' + N },
  { id: 'o03', ime: 'Kožni mantil', vrsta: O, tip: 'Kaputi', pol: 'Žensko', boja: 'tamnobraon', cijena: 299, novo: 1, vel: s('XS S M L', 'XS', 'M'), ocjena: oc, model: mz, uz: ['o05', 'o13'], opis: 'Dugi mantil od prave kože sa pojasom. Limitirana serija.', sastav: '100% ovčja koža, postava viskoza. Čisti se kod stručnjaka.' },
  { id: 'o09', ime: 'Široke pantalone sa faltama', vrsta: O, tip: 'Pantalone', pol: 'Muško', boja: 'siva', cijena: 59.95, vel: { 38: 5, 40: 8, 42: 8, 44: 4, 46: 0 }, ocjena: oc, model: 'Model je visok 189 cm i nosi veličinu 40.', uz: ['o12', 'o11'], opis: 'Dvostruke falte, visok struk, nogavica koja pokriva cipelu.', sastav: '55% vuna, 45% poliester. ' + N },
  { id: 'o02', ime: 'Široke pantalone', vrsta: O, tip: 'Pantalone', pol: 'Žensko', boja: 'ekru', cijena: 49.95, novo: 1, vel: s('XS S M L XL'), ocjena: oc, model: mz, uz: ['o06', 'o05'], opis: 'Visok struk, falte naprijed, ravna široka nogavica.', sastav: '78% viskoza, 22% lan. Pere se na 30 stepeni.' },
  { id: 'o10', ime: 'Kožna jakna', vrsta: O, tip: 'Sakoi i jakne', pol: 'Muško', boja: 'crna', cijena: 229, vel: s('S M L XL', '', 'L'), ocjena: oc, model: mm, uz: ['o08', 'o09'], opis: 'Čiste linije, bez zakovica i natpisa. Rajsferšlus u boji kože.', sastav: '100% ovčja koža. Čisti se kod stručnjaka.' },
  { id: 'o04', ime: 'Duga rebrasta haljina', vrsta: O, tip: 'Haljine', pol: 'Žensko', boja: 'siva', cijena: 45.95, stara: 59.95, vel: s('S M L', '', 'S'), ocjena: oc, model: mz, uz: ['o03', 'o13'], opis: 'Trikotaža uz tijelo, dugi rukavi, dužina do članka.', sastav: '80% viskoza, 20% poliamid. Pere se ručno.' },
  { id: 'o12', ime: 'Pletena polo majica', vrsta: O, tip: 'Košulje i trikotaža', pol: 'Muško', boja: 'ekru', cijena: 39.95, novo: 1, vel: s('S M L XL', 'S'), ocjena: oc, model: mm, uz: ['o09', 'o11'], opis: 'Dugi rukavi, otvoren okovratnik bez dugmadi, gusto pletivo.', sastav: '100% pamuk. Pere se na 30 stepeni.' },
  { id: 'o06', ime: 'Kratka jakna sa metalnom dugmadi', vrsta: O, tip: 'Sakoi i jakne', pol: 'Žensko', boja: 'ekru', cijena: 79.95, vel: s('XS S M L', 'L'), ocjena: oc, model: mz, uz: ['o02', 'o05'], opis: 'Struktuirana jakna do struka, džepovi sa preklopom.', sastav: '58% vuna, 42% poliester. ' + N },
  { id: 'o08', ime: 'Komotna košulja', vrsta: O, tip: 'Košulje i trikotaža', pol: 'Muško', boja: 'svijetloplava', cijena: 35.95, stara: 45.95, vel: s('S M L XL'), ocjena: oc, model: mm, uz: ['o09', 'o10'], opis: 'Spuštena ramena, džep na grudima, popelin. Nosi se zakopčana ili otvorena preko majice.', sastav: '100% pamuk. Pere se na 40 stepeni.' },
  { id: 'o05', ime: 'Cipele sa otvorenom petom', vrsta: 'Obuća', tip: 'Cipele', pol: 'Žensko', boja: 'crna', cijena: 69.95, vel: b(36, 41, [41], [38]), ocjena: oc, uz: ['o01', 'o13'], opis: 'Špicast vrh, kaiš oko pete, potpetica od 5,5 cm.', sastav: 'Goveđa koža.' },
  { id: 'o11', ime: 'Masivne mokasine', vrsta: 'Obuća', tip: 'Cipele', pol: 'Muško', boja: 'crna', cijena: 89.95, novo: 1, vel: b(40, 45, [], [42]), ocjena: oc, uz: ['o09', 'o07'], opis: 'Polirana koža i debeo rebrast đon.', sastav: 'Goveđa koža, gumeni đon.' },
  { id: 'o13', ime: 'Torba na rame, metalik', vrsta: 'Torbe', tip: 'Torbe', pol: 'Žensko', boja: 'srebrna', cijena: 49.95, novo: 1, vel: jedna(6), ocjena: oc, uz: ['o04', 'o05'], opis: 'Mekana torba sa naborima i magnetnim zatvaranjem.', sastav: 'Poliuretan, postava poliester.' },
  { id: 'o14', ime: 'Široka košulja od popelina', vrsta: O, tip: 'Košulje i trikotaža', pol: 'Žensko', boja: 'bijela', cijena: 39.95, novo: 1, vel: s('XS S M L XL', '', 'M'), ocjena: oc, model: mz, uz: ['o15', 'o05'], opis: 'Spušteno rame, duge manžetne, skriveno kopčanje.', sastav: '100% pamuk. Pere se na 30 stepeni.' },
  { id: 'o15', ime: 'Duga suknja sa prorezom', vrsta: O, tip: 'Suknje', pol: 'Žensko', boja: 'crna', cijena: 45.95, novo: 1, vel: s('XS S M L', '', 'XS'), ocjena: oc, model: mz, uz: ['o17', 'o18'], opis: 'Ravna do poda, prorez do koljena, bez šava u struku.', sastav: '72% viskoza, 24% poliamid, 4% elastan.' },
  { id: 'o20', ime: 'Velika kožna torba', vrsta: 'Torbe', tip: 'Torbe', pol: 'Žensko', boja: 'crna', cijena: 119, vel: jedna(5), ocjena: oc, uz: ['o01', 'o16'], opis: 'Kruta konstrukcija, jedan unutrašnji džep, bez logotipa.', sastav: 'Goveđa koža.' },
  { id: 'o21', ime: 'Dvoredni sako', vrsta: O, tip: 'Sakoi i jakne', pol: 'Muško', boja: 'siva', cijena: 129, novo: 1, vel: s('S M L XL', '', 'M'), ocjena: oc, model: mm, uz: ['o09', 'o24'], opis: 'Široko rame, šest dugmadi, dužina do kuka.', sastav: '55% vuna, 45% poliester. ' + N },
  { id: 'o22', ime: 'Široke farmerke', vrsta: O, tip: 'Pantalone', pol: 'Muško', boja: 'crna', cijena: 49.95, novo: 1, vel: s('S M L XL'), ocjena: oc, model: mm, uz: ['o24', 'o11'], opis: 'Kruti teksas, ravno do poda, bez ispiranja.', sastav: '100% pamuk. Pere se naopako.' },
  { id: 'o16', ime: 'Dvoredni kaput', vrsta: O, tip: 'Kaputi', pol: 'Žensko', boja: 'siva', cijena: 179, novo: 1, vel: s('XS S M L', '', 'S'), ocjena: oc, model: mz, uz: ['o17', 'o18'], opis: 'Blijedosiva vuna, pad do članka, široki reveri.', sastav: '80% vuna, 20% poliamid. ' + N },
  { id: 'o17', ime: 'Majica visokog okovratnika', vrsta: O, tip: 'Košulje i trikotaža', pol: 'Žensko', boja: 'crna', cijena: 25.95, vel: s('XS S M L XL'), ocjena: oc, model: mz, uz: ['o15', 'o02'], opis: 'Uz tijelo, dugi rukav, tanko rebro.', sastav: '95% viskoza, 5% elastan. Pere se na 30 stepeni.' },
  { id: 'o18', ime: 'Visoke kožne čizme', vrsta: 'Obuća', tip: 'Cipele', pol: 'Žensko', boja: 'crna', cijena: 159, novo: 1, vel: b(36, 41, [], [38]), ocjena: oc, uz: ['o04', 'o15'], opis: 'Ravna sara do koljena, potpetica 3 cm.', sastav: 'Goveđa koža, kožna postava.' },
  { id: 'o19', ime: 'Duga satenska haljina', vrsta: O, tip: 'Haljine', pol: 'Žensko', boja: 'crna', cijena: 69.95, stara: 89.95, vel: s('XS S M L', '', 'L'), ocjena: oc, model: mz, uz: ['o05', 'o13'], opis: 'Visok okovratnik, dugi rukavi, otvorena leđa na kap.', sastav: '100% viskoza. Pere se ručno.' },
  { id: 'o23', ime: 'Džemper krupnog pletiva', vrsta: O, tip: 'Košulje i trikotaža', pol: 'Muško', boja: 'ekru', cijena: 65.95, stara: 79.95, vel: s('S M L XL', 'S', 'XL'), ocjena: oc, model: mm, uz: ['o22', 'o25'], opis: 'Teško pletivo, spušteno rame, okrugli izrez.', sastav: '60% vuna, 40% akril. Pere se ručno.' },
  { id: 'o24', ime: 'Teška majica ravnog kroja', vrsta: O, tip: 'Košulje i trikotaža', pol: 'Muško', boja: 'bijela', cijena: 22.95, vel: s('S M L XL'), ocjena: oc, model: mm, uz: ['o22', 'o10'], opis: 'Kratka i široka, uzak okovratnik.', sastav: '100% pamuk, 280 g. Pere se na 30 stepeni.' },
  { id: 'o25', ime: 'Kožne čelsi čizme', vrsta: 'Obuća', tip: 'Cipele', pol: 'Muško', boja: 'crna', cijena: 129, vel: b(40, 46, [], [42]), ocjena: oc, uz: ['o22', 'o07'], opis: 'Debeo đon, četvrtast vrh, lastiš iste boje.', sastav: 'Goveđa koža, gumeni đon.' },
  { id: 'o26', ime: 'Dugi trenč', vrsta: O, tip: 'Kaputi', pol: 'Muško', boja: 'antracit', cijena: 149, novo: 1, vel: s('S M L XL', '', 'L'), ocjena: oc, model: mm, uz: ['o23', 'o25'], opis: 'Suvi pamuk, pojas, pad do pola lista.', sastav: '100% pamuk. ' + N },
]
