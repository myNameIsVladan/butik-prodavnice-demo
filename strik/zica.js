/* Žica sa odjećom: svaki komad je klatno, žica se ugiba pod težinom i rukom.
   Miš pored komada pravi vjetar; povlačenje ga rasteže; dovoljno jako povlačenje ga skida. */
const G = 26, TRENJE = 1.500, PUCA = 150
const gasi = []
export const ugasiSve = () => { while (gasi.length) gasi.pop()() }
export const mirno = () => document.body.classList.contains('mirno') || matchMedia('(prefers-reduced-motion: reduce)').matches

export function zica(k, { skini } = {}) {
  const put = k.querySelector('path'), svg = put.ownerSVGElement
  const S = [...k.querySelectorAll('.kom')].map((e, i) => ({ e, n: e.querySelector('.kom-n'), a: (i % 2 ? .22 : -.26), v: 0, x: 0, y: 0, vy: 0, vx: 0, L: 300 }))
  let W = 0, H = 0, sag = 0, vidi = true, id = 0, prije = 0, drzi = null, wind = 0
  const mjere = () => { W = k.scrollWidth; H = k.clientHeight; sag = Math.min(54, W * .034); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.width = W + 'px'; for (const s of S) { s.t = (s.e.offsetLeft + s.e.offsetWidth / 2) / W; s.L = s.n.offsetHeight || 300 } }
  const osn = (t) => 26 + 4 * sag * t * (1 - t)
  const crtaj = () => {
    const T = [[-20, 20], ...S.map((s) => [s.t * W + s.x * .3, osn(s.t) + s.y]), [W + 20, 20]]
    let d = `M${T[0]}`
    for (let i = 0; i < T.length - 1; i++) { const p0 = T[i - 1] || T[i], p1 = T[i], p2 = T[i + 1], p3 = T[i + 2] || p2, u = 7; d += `C${p1[0] + (p2[0] - p0[0]) / u},${p1[1] + (p2[1] - p0[1]) / u} ${p2[0] - (p3[0] - p1[0]) / u},${p2[1] - (p3[1] - p1[1]) / u} ${p2}` }
    put.setAttribute('d', d)
    for (const s of S) s.n.style.transform = `translate3d(${s.x * .3}px,${osn(s.t) + s.y - 14}px,0) rotate(${s.a}rad)`
  }
  const korak = (sad) => {
    const dt = Math.min(.032, (sad - prije) / 1000 || .016); prije = sad; let zivo = false
    for (const s of S) {
      if (drzi?.s !== s) {
        s.v += (-G * Math.sin(s.a) - TRENJE * s.v + wind) * dt; s.a += s.v * dt
        s.vy += (-190 * s.y - 9 * s.vy) * dt; s.y += s.vy * dt
        s.vx += (-120 * s.x - 10 * s.vx) * dt; s.x += s.vx * dt
      }
      if (Math.abs(s.a) + Math.abs(s.v) + Math.abs(s.y) * .02 > .003) zivo = true
    }
    wind *= .9; crtaj()
    id = vidi && k.isConnected && (zivo || drzi) ? requestAnimationFrame(korak) : 0
  }
  const budi = () => { if (!id && vidi && !mirno()) { prije = performance.now(); id = requestAnimationFrame(korak) } }

  let px = 0, pt = 0
  const pomjeri = (e) => {
    if (e.pointerType !== 'mouse') return
    const sad = performance.now(), br = Math.max(-2.600, Math.min(2.600, (e.clientX - px) / Math.max(8, sad - pt))); px = e.clientX; pt = sad
    if (drzi) {
      const { s } = drzi, dx = e.clientX - drzi.x, dy = Math.max(-30, e.clientY - drzi.y)
      if (Math.hypot(dx, dy) > 6) drzi.pomjereno = true
      s.a = -Math.atan2(dx, s.L * .8) * .8; s.v = 0; s.x = dx * .8; s.y = dy * .62; budi()
      if (Math.hypot(dx, dy) > PUCA) { const o = drzi; pusti(); o.s.e.dataset.povuceno = '1'; pada(o.s) }
      return
    }
    for (const s of S) { const r = s.e.getBoundingClientRect(), d = Math.abs(e.clientX - (r.left + r.width / 2)); if (d < r.width * .7) { s.v -= br * .34 * (1 - d / (r.width * .7)); budi() } }
  }
  const uhvati = (e) => { if (e.pointerType !== 'mouse' || e.button || mirno() || e.target.closest('button')) return; const el = e.target.closest('.kom'); if (el) { drzi = { s: S.find((s) => s.e === el), x: e.clientX, y: e.clientY }; k.classList.add('drzi'); budi() } }
  const pusti = () => { if (!drzi) return; if (drzi.pomjereno) { const s = drzi.s; s.e.dataset.povuceno = '1'; setTimeout(() => delete s.e.dataset.povuceno, 80) } drzi = null; k.classList.remove('drzi'); budi() }
  const pada = (s) => {
    const el = s.n.querySelector('.kom-t'), a = el.animate([{ transform: 'none' }, { transform: `translate(${s.x * .4}px,${innerHeight}px) rotate(${s.a * -60}deg)` }], { duration: 620, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' })
    s.vy = -520; for (const o of S) if (o !== s) o.vy -= 150 * (1 - Math.min(1, Math.abs(o.t - s.t) * 3)); budi()
    skini?.(s.e)
    a.finished.then(() => setTimeout(() => { a.cancel(); s.a = -.5; s.vy = 200; el.animate([{ transform: 'translateY(-40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); budi() }, 700)).catch(() => {})
  }
  const klik = (e) => { const el = e.target.closest('.kom'); if (el?.dataset.povuceno && !e.target.closest('button')) { e.preventDefault(); e.stopPropagation() } }

  let sy = scrollY
  const skrol = () => { const d = scrollY - sy; sy = scrollY; if (!vidi) return; for (const [i, s] of S.entries()) s.v += Math.max(-.5, Math.min(.5, d * .006)) * (i % 2 ? 1 : -1); budi() }
  const vod = () => { const d = k.scrollLeft - (k._sl || 0); k._sl = k.scrollLeft; for (const s of S) s.v += Math.max(-.6, Math.min(.6, d * .02)); budi() }
  const io = new IntersectionObserver(([x]) => { vidi = x.isIntersecting; budi() })
  const ro = new ResizeObserver(() => { mjere(); crtaj() })
  k.addEventListener('pointermove', pomjeri); k.addEventListener('pointerdown', uhvati); addEventListener('pointermove', pomjeriVan); addEventListener('pointerup', pusti); k.addEventListener('click', klik, true); addEventListener('scroll', skrol, { passive: true }); k.addEventListener('scroll', vod, { passive: true }); io.observe(k); ro.observe(k)
  function pomjeriVan(e) { if (drzi && !k.contains(e.target)) pomjeri(e) }
  gasi.push(() => { cancelAnimationFrame(id); io.disconnect(); ro.disconnect(); removeEventListener('pointermove', pomjeriVan); removeEventListener('pointerup', pusti); removeEventListener('scroll', skrol) })
  mjere(); if (mirno()) for (const s of S) s.a = 0
  crtaj(); budi()
  return { protresi: (j = 5) => { for (const s of S) { s.v += (Math.random() - .5) * j * 2; s.vy += 260 + Math.random() * 200 } budi() } }
}

/* Napredak skrola kroz visoku sekciju, 0 do 1. */
export function naSkrol(el, f) {
  let id = 0; const r = () => { id = 0; const b = el.getBoundingClientRect(); f(Math.max(0, Math.min(1, -b.top / Math.max(1, b.height - innerHeight))), b) }, s = () => { id ||= requestAnimationFrame(r) }
  addEventListener('scroll', s, { passive: true }); addEventListener('resize', s); gasi.push(() => { removeEventListener('scroll', s); removeEventListener('resize', s); cancelAnimationFrame(id) }); r()
}
export const naKraju = (f) => gasi.push(f)
