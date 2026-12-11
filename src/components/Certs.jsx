import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { CERTS } from '../data.js'
import { useLite, useReveal, clamp } from '../hooks.js'
import { drawCertPrint } from '../cardArt.js'

const N = CERTS.length
const pad = (n) => String(n).padStart(2, '0')

export function CertModal({ id, onClose }) {
  const c = CERTS.find((x) => x.id === id)
  useEffect(() => {
    if (!id) return
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.documentElement.style.overflow = prev }
  }, [id])
  if (!c) return null
  return (
    <div className="cert-modal" role="dialog" aria-modal="true" aria-label={c.title} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="cert-box">
        <div className="img"><img src={`./${c.img}`} alt={`${c.title} certificate`} /></div>
        <div className="info">
          <span className="iss">{c.issuer}</span>
          <h3>{c.title}</h3>
          <p>{c.full}</p>
          <p style={{ color: 'var(--mute)' }}>{c.date}</p>
          <div className="acts">
            {c.verify && <a className="btn solid" href={c.verify} target="_blank" rel="noreferrer">Verify ↗</a>}
            <button className="btn ghost" onClick={onClose}>Close</button>
          </div>
        </div>
      </div>
    </div>
  )
}

function SwipeCerts({ onOpen }) {
  return (
    <>
      <div className="swipe" role="list">
        {CERTS.map((c) => (
          <article className="scard" role="listitem" key={c.id}>
            <button className="shot" style={{ border: 0, padding: 0, cursor: 'pointer' }} onClick={() => onOpen(c.id)} aria-label={`Open ${c.title}`}>
              <img src={`./${c.img}`} alt="" loading="lazy" />
            </button>
            <div className="body">
              <span className="pill" style={{ alignSelf: 'start' }}>{c.issuer}</span>
              <h3>{c.title}</h3>
              <p>{c.date}</p>
              <div className="acts"><button className="btn ghost" onClick={() => onOpen(c.id)}>View certificate</button></div>
            </div>
          </article>
        ))}
      </div>
      <div className="swipe-hint">Swipe to see more →</div>
    </>
  )
}

function Ring({ onOpen }) {
  const host = useRef(null)
  const [cur, setCur] = useState(0)
  const ctl = useRef({})

  useEffect(() => {
    const el = host.current
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    el.prepend(renderer.domElement)
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60)
    camera.position.set(0, 0.2, 9.5)
    const R = 3.5, W = 1.5, H = 2.25
    const group = new THREE.Group()
    scene.add(group)

    const items = CERTS.map((c, i) => {
      const cv = document.createElement('canvas')
      cv.width = 600; cv.height = 900
      const tex = new THREE.CanvasTexture(cv)
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = 8
      drawCertPrint(cv, c, null); tex.needsUpdate = true
      const img = new Image()
      img.onload = () => { drawCertPrint(cv, c, img); tex.needsUpdate = true }
      img.src = `./${c.img}`
      const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true })
      const geo = new THREE.PlaneGeometry(W, H, 12, 1)
      const mesh = new THREE.Mesh(geo, mat)
      const a = (i / N) * Math.PI * 2
      mesh.userData = { i, a, sway: Math.random() * 6 }
      group.add(mesh)
      // hanging line
      const line = new THREE.Mesh(new THREE.PlaneGeometry(0.01, 1.4), new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.35 }))
      mesh.add(line); line.position.y = H / 2 + 0.7
      return { c, cv, tex, mat, geo, mesh }
    })
    Promise.all([document.fonts.load('700 40px "Space Grotesk"'), document.fonts.load('600 20px "Space Grotesk"')]).then(() => {
      items.forEach((it) => { drawCertPrint(it.cv, it.c, null); it.tex.needsUpdate = true })
      items.forEach((it) => { const im = new Image(); im.onload = () => { drawCertPrint(it.cv, it.c, im); it.tex.needsUpdate = true }; im.src = `./${it.c.img}` })
    }).catch(() => {})

    const S = { rot: 0, target: 0, vel: 0, drag: null, moved: false, visible: false, auto: true, cur: -1, hov: -1 }
    const step = (Math.PI * 2) / N
    const snap = () => { S.target = Math.round(S.target / step) * step }
    ctl.current = { go: (d) => { S.target = Math.round(S.target / step) * step + d * step } }

    const resize = () => {
      const r = el.getBoundingClientRect()
      renderer.setSize(r.width, r.height, false)
      renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%'
      camera.aspect = r.width / r.height
      camera.fov = r.width / r.height < 0.9 ? 60 : 38
      camera.position.z = r.width / r.height < 0.9 ? 8 : 9.5
      camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(resize); ro.observe(el); resize()
    const io = new IntersectionObserver(([e]) => { S.visible = e.isIntersecting }); io.observe(el)

    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2()
    const pick = (cx, cy) => {
      const r = el.getBoundingClientRect()
      ndc.set(((cx - r.left) / r.width) * 2 - 1, -(((cy - r.top) / r.height) * 2 - 1))
      ray.setFromCamera(ndc, camera)
      const hit = ray.intersectObjects(items.map((x) => x.mesh), false)[0]
      return hit ? hit.object.userData.i : -1
    }
    const cv = renderer.domElement
    const down = (e) => { S.drag = { x: e.clientX, sx: e.clientX, rot: S.target }; S.moved = false; S.auto = false; cv.setPointerCapture(e.pointerId) }
    const move = (e) => {
      if (S.drag) {
        const dx = e.clientX - S.drag.x
        if (Math.abs(e.clientX - S.drag.sx) > 6) S.moved = true
        S.target -= dx * 0.006
        S.drag.x = e.clientX
      } else if (e.pointerType === 'mouse') {
        S.hov = pick(e.clientX, e.clientY)
        cv.style.cursor = S.hov >= 0 ? 'pointer' : 'grab'
      }
    }
    const up = (e) => {
      if (!S.drag) return
      const wasMoved = S.moved
      S.drag = null
      if (!wasMoved) {
        const i = pick(e.clientX, e.clientY)
        if (i >= 0) { onOpen(CERTS[i].id); return }
      }
      snap()
    }
    cv.addEventListener('pointerdown', down)
    cv.addEventListener('pointermove', move)
    cv.addEventListener('pointerup', up)
    cv.addEventListener('pointercancel', up)
    const key = (e) => {
      if (e.key === 'ArrowRight') { ctl.current.go(1) } else if (e.key === 'ArrowLeft') { ctl.current.go(-1) }
    }
    el.addEventListener('keydown', key)

    const clock = new THREE.Clock()
    let raf
    const frame = () => {
      raf = requestAnimationFrame(frame)
      if (!S.visible) { clock.getDelta(); return }
      const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime
      if (S.auto && !S.drag) S.target += dt * 0.12
      S.rot += (S.target - S.rot) * (1 - Math.exp(-6 * dt))
      group.rotation.y = -S.rot
      const idx = ((Math.round(S.rot / step) % N) + N) % N
      if (idx !== S.cur) { S.cur = idx; setCur(idx) }
      items.forEach((it, k) => {
        const m = it.mesh, a = m.userData.a
        m.position.set(Math.sin(a) * R, Math.sin(t * 0.8 + m.userData.sway) * 0.05, Math.cos(a) * R)
        m.rotation.set(0, a, Math.sin(t * 0.6 + m.userData.sway) * 0.015)
        const wa = a - S.rot
        const front = Math.cos(wa)
        const base = clamp(0.1 + (front + 1) * 0.47, 0.1, 1)
        const hov = S.hov === k ? 1.04 : 1
        m.scale.setScalar(hov)
        it.mat.opacity = base
        const sh = 0.55 + 0.45 * Math.max(0, front)
        it.mat.color.setScalar(sh)
        m.children[0].visible = front > -0.2
      })
      renderer.render(scene, camera)
    }
    frame()
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect()
      cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move)
      cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up)
      el.removeEventListener('keydown', key)
      items.forEach((it) => { it.tex.dispose(); it.mat.dispose(); it.geo.dispose() })
      renderer.dispose(); renderer.domElement.remove()
    }
  }, [])

  const c = CERTS[cur]
  return (
    <div className="ring" ref={host} tabIndex={0} aria-label="Certificates ring. Drag or use the arrow keys to turn it, click a certificate to open it.">
      <div className="ring-ui">
        <div className="cap"><span>{pad(cur + 1)} / {pad(N)}</span>{c.title}</div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', pointerEvents: 'auto' }}>
          <span className="tip">Drag to rotate · click to open</span>
          <button className="round" aria-label="Previous" onClick={() => ctl.current.go(-1)}>‹</button>
          <button className="round" aria-label="Next" onClick={() => ctl.current.go(1)}>›</button>
        </div>
      </div>
    </div>
  )
}

export default function Certs({ onOpen }) {
  const lite = useLite()
  const ref = useReveal()
  return (
    <section id="certificates">
      <div className="section" ref={ref} style={{ paddingBottom: 0 }}>
        <div className="eyebrow" data-reveal>Certificates</div>
        <h2 className="h2" data-reveal style={{ '--d': '.06s' }}>Proof of <em>practice.</em></h2>
      </div>
      {lite ? <SwipeCerts onOpen={onOpen} /> : <Ring onOpen={onOpen} />}
    </section>
  )
}
