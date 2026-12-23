// Ono što vlasnik promijeni u administraciji. Čuva se samo u pregledaču: podaci u localStorage,
// fotografije u IndexedDB. Roba iz podaci.js ostaje netaknuta, ovdje su samo razlike u odnosu na nju.
import { strane } from './pomoc.js'

const PRAZNO = { izmjene: {}, novi: [], obrisani: {}, podesavanja: {}, statusi: {}, rb: 101 }
export const kljucBaze = (k) => `demo-admin-${k}`
export const citaj = (k) => { try { return { ...structuredClone(PRAZNO), ...JSON.parse(localStorage.getItem(kljucBaze(k))) } } catch { return structuredClone(PRAZNO) } }
export const pisi = (k, b) => localStorage.setItem(kljucBaze(k), JSON.stringify(b))
/** Uvijek pročitaj pa upiši: prodavnica i administracija mogu biti otvorene u isto vrijeme. */
export const mijenjaj = (k, f) => { const b = citaj(k); const r = f(b); pisi(k, b); return r }

/* ---------- fotografije ---------- */
const otvori = () => new Promise((da, ne) => {
  const z = indexedDB.open('demo-prodavnice-slike', 1)
  z.onupgradeneeded = () => z.result.createObjectStore('slike'); z.onsuccess = () => da(z.result); z.onerror = () => ne(z.error)
})
let veza
const radi = async (nacin, f) => {
  const db = await (veza ??= otvori())
  return new Promise((da, ne) => { const t = db.transaction('slike', nacin), z = f(t.objectStore('slike')); t.oncomplete = () => da(z?.result); t.onerror = t.onabort = () => ne(t.error) })
}
export const slikaUpisi = (k, blob) => radi('readwrite', (s) => s.put(blob, k))
export const slikaUzmi = (k) => radi('readonly', (s) => s.get(k))
export const slikaObrisi = (k) => radi('readwrite', (s) => s.delete(k))
export const slikaKljucevi = () => radi('readonly', (s) => s.getAllKeys())

const URLI = new Map()
export const urlSlike = (k) => URLI.get(k)
export async function ucitajSlike(kljucevi) {
  await Promise.all([...new Set(kljucevi)].filter((k) => !URLI.has(k)).map(async (k) => { try { const b = await slikaUzmi(k); if (b) URLI.set(k, URL.createObjectURL(b)) } catch { /* bez IndexedDB ostaje prazna slika */ } }))
}

/* ---------- spajanje sa robom iz podaci.js ---------- */
const spoji = (p, iz) => { const n = { ...p, ...iz }; for (const k in n) if (n[k] === null) delete n[k]; return n }
export const PRAZNA_SLIKA = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 768 1024"><path fill="#e9e9ea" d="M0 0h768v1024H0z"/><g fill="none" stroke="#a6a6ab" stroke-width="10"><rect x="284" y="432" width="200" height="160" rx="12"/><circle cx="346" cy="486" r="18"/><path d="m290 576 70-58 44 34 36-28 40 40"/></g></svg>')}`
export const slikeOd = (p) => p.slikeRed ?? Array.from({ length: p.slike ?? 2 }, (_, i) => `f${i + 1}`)

export function primijeni(kljuc, radnja0, proizvodi0) {
  const b = citaj(kljuc)
  const svi = [...b.novi.map((p) => ({ ...p, unesen: 1 })).reverse(), ...proizvodi0].map((p) => (b.izmjene[p.id] ? spoji(p, b.izmjene[p.id]) : p))
  const P = b.podesavanja, stara = radnja0.besplatnaOd
  let radnja = radnja0
  if (Object.keys(P).length) {
    radnja = { ...radnja0, ...P, boje: { ...radnja0.boje, ...P.boje } }
    if (radnja.adresa !== radnja0.adresa && radnja.tacno) radnja.tacno = radnja.adresa
    radnja.strane = { ...radnja0.strane, ...strane(radnja) }
    radnja.obecanja = radnja0.obecanja.map((r) => r.map((x) => x.replace(`preko ${stara} €`, `preko ${radnja.besplatnaOd} €`)))
  }
  return { radnja, svi, proizvodi: svi.filter((p) => !b.obrisani[p.id] && !p.skriven), baza: b }
}
export const kljuceviSlika = (l) => l.flatMap((p) => p.slikeRed ?? []).filter((x) => !/^f\d+$/.test(x))

/** Porudžbina skida komade sa stanja, a otkazana ih vraća. */
export const zalihe = (kljuc, stavke, znak, svi) => mijenjaj(kljuc, (b) => {
  for (const s of stavke) {
    const p = svi.find((x) => x.id === s.id), v = s.vel.split(' · ')[0]; if (!p || !(v in p.vel)) continue
    p.vel = { ...p.vel, [v]: Math.max(0, p.vel[v] + znak * s.kol) }; (b.izmjene[s.id] ??= {}).vel = p.vel
  }
})
