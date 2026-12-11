import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { PROJECTS, ALSO_BUILT } from '../data.js'
import { useLite, useReveal, clamp, smooth, easeOutCubic } from '../hooks.js'
import { makeCardCanvas, drawProjectCard } from '../cardArt.js'

const N = PROJECTS.length
const pad = (n) => String(n).padStart(2, '0')

/* ---------- small helpers ---------- */
function CountUp({ value, run }) {
  const m = /^([^\d.]*)([\d.]+)(.*)$/.exec(value)
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!m || !run) return
    const target = parseFloat(m[2])
    const dec = (m[2].split('.')[1] || '').length
    let raf, t0
    const delay = setTimeout(() => {
      const tick = (t) => {
        t0 = t0 || t
        const k = clamp((t - t0) / 900, 0, 1)
        setN(target * easeOutCubic(k))
        if (k < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, 420)
    return () => { clearTimeout(delay); cancelAnimationFrame(raf) }
  }, [value, run])
  if (!m) return <>{value}</>
  const dec = (m[2].split('.')[1] || '').length
  return <>{m[1]}{run ? n.toFixed(dec) : (0).toFixed(dec)}{m[3]}</>
}

function Links({ p }) {
  return (
    <>
      <a className="btn solid" href={p.live} target="_blank" rel="noreferrer">Live demo ↗</a>
      <a className="btn ghost" href={p.github} target="_blank" rel="noreferrer">GitHub ↗</a>
    </>
  )
}

function FitImg({ src, alt }) {
  const [contain, setContain] = useState(false)
  return (
    <img
      src={src} alt={alt} loading="lazy" className={contain ? 'contain' : ''}
      onLoad={(e) => { const a = e.target.naturalWidth / e.target.naturalHeight; setContain(!(a > 1.1 && a < 2.0)) }}
    />
  )
}

/* ---------- swipeable fallback (phones, reduced motion, weak devices) ---------- */
function SwipeProjects() {
  return (
    <>
      <div className="swipe" role="list">
        {PROJECTS.map((p, i) => (
          <article className="scard" role="listitem" key={p.id}>
            <div className="shot"><FitImg src={`./img/projects/${p.images[0]}.jpg`} alt={`${p.brand} screenshot`} /></div>
            <div className="body">
              <span className="pill" style={{ alignSelf: 'start' }}>{pad(i + 1)} / {pad(N)} · {p.role}</span>
              <h3>{p.brand}</h3>
              <p><b style={{ color: 'var(--fg)' }}>{p.title}.</b> {p.text}</p>
              <div className="row">{p.stack.slice(0, 6).map((s) => <span className="pill" key={s}>{s}</span>)}</div>
              <div className="acts"><Links p={p} /></div>
            </div>
          </article>
        ))}
      </div>
      <div className="swipe-hint">Swipe to see more →</div>
    </>
  )
}

/* ---------- 3D spiral ---------- */
const BG_VERT = `void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`
const BG_FRAG = `
precision highp float;
uniform vec2 uRes; uniform vec2 uCore; uniform float uSpin, uDisp, uTravel, uOpen, uTime; uniform vec3 uAccent;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 px = gl_FragCoord.xy;
  vec2 p = (px - uCore) / uRes.y; float r = length(p); float a = atan(p.y, p.x);
  vec2 uv = px / uRes;
  float vig = smoothstep(1.3, .15, length((uv - .5) * vec2(uRes.x / uRes.y, 1.)));
  float S = uSpin * 2. + uDisp * .15;
  float rays = pow((.5 + .5 * sin(9. * a + 2. * S)) * (.5 + .5 * sin(23. * a - 3. * S + 1.7)), 3.) * exp(-2.4 * r) * smoothstep(0., .14, r);
  float rings = pow(1. - abs(fract(log(r + .001) * 2.4 - uTravel) - .5) * 2., 22.) * smoothstep(.06, .35, r) * exp(-1.1 * r);
  float halo = exp(-5.2 * r); float core = exp(-260. * r * r);
  vec3 tint = mix(vec3(.82, .94, 1.), uAccent, .5);
  vec3 stage = vec3(.0196, .0314, .0510);
  vec3 col = stage * mix(.5, 1., vig) + tint * (halo * .26 + rays * .15) + vec3(1.) * rings * .04 + vec3(.92, .98, 1.) * core * .72;
  col *= 1. - uOpen * .6;
  col += (hash(px + uTime * 60.) - .5) * .04;
  gl_FragColor = vec4(col, 1.);
}`
const CARD_VERT = `
uniform float uK; varying vec2 vUv; varying vec3 vN; varying vec3 vWorld;
void main(){
  vUv = uv; vec3 p = position; vec3 n = vec3(0., 0., 1.);
  if (uK > 1e-4) { float x = p.x; p.x = sin(x * uK) / uK; p.z = (1. - cos(x * uK)) / uK; n = vec3(-sin(x * uK), 0., cos(x * uK)); }
  vec4 wp = modelMatrix * vec4(p, 1.); vWorld = wp.xyz; vN = normalize(mat3(modelMatrix) * n);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`
const CARD_FRAG = `
precision highp float;
uniform sampler2D uMap; uniform vec3 uColor; uniform vec3 uCore; uniform float uAlpha, uFog, uHover, uGlint;
varying vec2 vUv; varying vec3 vN; varying vec3 vWorld;
void main(){
  vec2 pos = (vUv - .5) * vec2(2.5, 1.5625);
  vec2 q = abs(pos) - vec2(1.25, .78125) + .085;
  float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .085;
  float aa = fwidth(d) * 1.2;
  float cov = clamp(.5 - d / max(aa, 1e-5), 0., 1.);
  if (cov < .002) discard;
  vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vWorld);
  vec3 base = texture2D(uMap, vUv).rgb;
  if (!gl_FrontFacing) { N = -N; base = uColor * .58; }
  float facing = clamp(dot(N, V), 0., 1.);
  vec3 lit = vec3(.9, .97, 1.);
  vec3 col = base * (.84 + .16 * facing);
  float lam = clamp(dot(N, normalize(uCore - vWorld)), 0., 1.);
  float edge = smoothstep(-.05, 0., d); float fres = pow(1. - facing, 3.);
  col += lit * (edge * .3 + fres * .22) * (.35 + lam);
  float g = vUv.x * .85 + vUv.y * .4 - uGlint;
  if (uGlint > -.4 && uGlint < 1.6) col += lit * .2 * exp(-60. * g * g);
  col += .035 * uHover;
  col = mix(col, vec3(.0196, .0314, .0510), uFog);
  gl_FragColor = vec4(col, cov * uAlpha);
}`

function Spiral() {
  const root = useRef(null)
  const pin = useRef(null)
  const stage = useRef(null)
  const slotRef = useRef(null)
  const pillRef = useRef(null)
  const barRef = useRef(null)
  const hintRef = useRef(null)
  const ctl = useRef({})
  const [cur, setCur] = useState(0)
  const [open, setOpen] = useState(null) // index or null
  const [shown, setShown] = useState(0)
  const [tick, setTick] = useState(0)
  const [lightbox, setLightbox] = useState(null)
  const openRef = useRef(null)
  openRef.current = open

  const maxScroll = () => root.current.offsetHeight - pin.current.offsetHeight
  const rootTop = () => root.current.getBoundingClientRect().top + window.scrollY
  const scrollToCard = (i, behavior = 'smooth') =>
    window.scrollTo({ top: rootTop() + (i / (N - 1)) * maxScroll(), behavior })

  const openCase = (i) => {
    scrollToCard(i, 'instant')
    setShown(i); setTick((t) => t + 1); setOpen(i)
  }
  const closeCase = () => setOpen(null)
  const stepCase = (d) => { const n = (openRef.current + d + N) % N; scrollToCard(n, 'instant'); setShown(n); setTick((t) => t + 1); setOpen(n) }
  ctl.current = { openCase, closeCase, stepCase, scrollToCard }

  // lock page scroll while a case is open
  useEffect(() => {
    document.documentElement.style.overflow = open !== null ? 'hidden' : ''
    return () => { document.documentElement.style.overflow = '' }
  }, [open])

  useEffect(() => {
    const onKey = (e) => {
      if (openRef.current !== null) {
        if (e.key === 'Escape') ctl.current.closeCase()
        else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') ctl.current.stepCase(1)
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ctl.current.stepCase(-1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const el = stage.current
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace
    renderer.setClearColor(0x05080d)
    el.appendChild(renderer.domElement)
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 120)
    const scene = new THREE.Scene()

    // background
    const bgGeo = new THREE.BufferGeometry()
    bgGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))
    const bgMat = new THREE.ShaderMaterial({
      vertexShader: BG_VERT, fragmentShader: BG_FRAG, depthTest: false, depthWrite: false,
      uniforms: {
        uRes: { value: new THREE.Vector2(1, 1) }, uCore: { value: new THREE.Vector2() }, uSpin: { value: 0 }, uDisp: { value: 0 },
        uTravel: { value: 0 }, uOpen: { value: 0 }, uTime: { value: 0 }, uAccent: { value: new THREE.Color('#7dd3fc') },
      },
    })
    const bg = new THREE.Mesh(bgGeo, bgMat)
    bg.frustumCulled = false
    bg.renderOrder = -10
    scene.add(bg)

    // cards
    const cards = PROJECTS.map((p, i) => {
      const cv = makeCardCanvas()
      const tex = new THREE.CanvasTexture(cv)
      tex.colorSpace = THREE.NoColorSpace
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
      tex.generateMipmaps = true
      tex.minFilter = THREE.LinearMipmapLinearFilter
      const base = new THREE.Color(p.color).multiplyScalar(0.18)
      const mat = new THREE.ShaderMaterial({
        vertexShader: CARD_VERT, fragmentShader: CARD_FRAG, transparent: true, side: THREE.DoubleSide, depthWrite: false,
        extensions: { derivatives: true },
        uniforms: {
          uMap: { value: tex }, uColor: { value: base }, uCore: { value: new THREE.Vector3() }, uAlpha: { value: 1 }, uFog: { value: 0 },
          uHover: { value: 0 }, uGlint: { value: -1 }, uK: { value: 0.42 },
        },
      })
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.5625, 40, 1), mat)
      mesh.frustumCulled = false
      scene.add(mesh)
      const st = { p, i, cv, tex, mat, mesh, img: null, hover: 0, glint: -1, op: 0, alpha: 1, flipSign: 1 }
      drawProjectCard(cv, p, i, null)
      tex.needsUpdate = true
      const img = new Image()
      img.onload = () => { st.img = img; drawProjectCard(cv, p, i, img); tex.needsUpdate = true }
      img.src = `./img/projects/${p.images[0]}.jpg`
      return st
    })
    Promise.all([document.fonts.load('700 52px "Space Grotesk"'), document.fonts.load('600 26px "Space Grotesk"')]).then(() => {
      cards.forEach((c) => { drawProjectCard(c.cv, c.p, c.i, c.img); c.tex.needsUpdate = true })
    }).catch(() => {})

    // state
    const S = { w: 1, h: 1, tall: false, rig: null, disp: -3.6, target: 0, warp: 0, spin: 0, travel: 0, openAmt: 0, prevDisp: -3.6, t: 0, look: new THREE.Vector2(), ptr: new THREE.Vector2(), hov: -1, visible: false, curIdx: -1, accent: new THREE.Color('#7dd3fc'), mouse: { x: 0, y: 0 }, pill: { x: -999, y: -999 }, hasMouse: false }
    const rigs = {
      wide: { ax: 1.6, ay: -0.45, r: 2.8, step: 1.0, dz: 1.7, z0: -5.4, tilt: 0.86, th0: 2.75, dir: -1, fov: 50 },
      tall: { ax: 0.65, ay: -0.75, r: 2.45, step: 1.02, dz: 1.8, z0: -6.4, tilt: 0.95, th0: 1.95, dir: -1, fov: 64 },
    }
    const resize = () => {
      const r = el.getBoundingClientRect()
      S.w = Math.max(1, r.width); S.h = Math.max(1, r.height)
      S.tall = S.w / S.h < 0.85
      S.rig = S.tall ? rigs.tall : rigs.wide
      camera.fov = S.rig.fov
      camera.aspect = S.w / S.h
      camera.updateProjectionMatrix()
      renderer.setSize(S.w, S.h, false)
      renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%'
      const db = renderer.getDrawingBufferSize(new THREE.Vector2())
      bgMat.uniforms.uRes.value.copy(db)
    }
    const ro = new ResizeObserver(resize); ro.observe(el); resize()

    const io = new IntersectionObserver(([e]) => { S.visible = e.isIntersecting }, { threshold: 0 })
    io.observe(root.current)

    // scroll -> target
    const readScroll = () => {
      const rect = root.current.getBoundingClientRect()
      const max = root.current.offsetHeight - pin.current.offsetHeight
      S.target = clamp(-rect.top / max, 0, 1) * (N - 1)
    }
    let snapT
    const onScroll = () => {
      readScroll()
      clearTimeout(snapT)
      snapT = setTimeout(() => {
        const rect = root.current.getBoundingClientRect()
        const pinned = rect.top <= 0 && rect.bottom >= window.innerHeight
        if (!pinned || openRef.current !== null) return
        const near = Math.round(S.target)
        if (Math.abs(S.target - near) > 0.01) ctl.current.scrollToCard(near)
      }, 170)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    readScroll()

    // one wheel gesture = exactly one card while the section is pinned
    let lockUntil = 0
    const onWheel = (e) => {
      if (openRef.current !== null || e.ctrlKey) return
      const rect = root.current.getBoundingClientRect()
      const pinned = rect.top <= 2 && rect.bottom >= window.innerHeight - 2
      if (!pinned) return
      const dir = Math.sign(e.deltaY)
      if (!dir) return
      const idx = Math.round(S.target)
      const next = idx + dir
      if (next < 0 || next > N - 1) return // let the page scroll on at either end
      e.preventDefault()
      const now = performance.now()
      if (now < lockUntil) return
      lockUntil = now + 800
      ctl.current.scrollToCard(next)
    }
    window.addEventListener('wheel', onWheel, { passive: false })

    // pointer
    const ray = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    const pick = (cx, cy) => {
      const r = el.getBoundingClientRect()
      ndc.set(((cx - r.left) / r.width) * 2 - 1, -(((cy - r.top) / r.height) * 2 - 1))
      ray.setFromCamera(ndc, camera)
      const vis = cards.filter((c) => c.alpha > 0.35).map((c) => c.mesh)
      const hit = ray.intersectObjects(vis, false)[0]
      return hit ? cards.findIndex((c) => c.mesh === hit.object) : -1
    }
    let down = null
    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      S.ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1))
      S.mouse.x = e.clientX; S.mouse.y = e.clientY
      if (e.pointerType === 'mouse') {
        S.hasMouse = true
        if (down) {
          const dx = e.clientX - down.x, dy = e.clientY - down.y
          if (Math.hypot(dx, dy) > 5) down.drag = true
          if (down.drag && openRef.current === null) {
            window.scrollBy(0, -((e.clientY - down.ly) * 2.2 + (e.clientX - down.lx) * 1.4))
          }
          down.lx = e.clientX; down.ly = e.clientY
        } else if (openRef.current === null) {
          S.hov = pick(e.clientX, e.clientY)
        }
      }
    }
    const onDown = (e) => { down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, drag: false } }
    const onUp = (e) => {
      const d = down; down = null
      if (!d || d.drag || openRef.current !== null) return
      const i = pick(e.clientX, e.clientY)
      if (i >= 0) ctl.current.openCase(i)
    }
    const onLeave = () => { S.ptr.set(0, 0); S.hov = -1; down = null }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    el.addEventListener('pointerleave', onLeave)
    const onKeyStage = (e) => {
      if (openRef.current !== null) return
      const idx = Math.round(clamp(S.disp, 0, N - 1))
      if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); ctl.current.scrollToCard(Math.min(N - 1, idx + 1)) }
      else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); ctl.current.scrollToCard(Math.max(0, idx - 1)) }
      else if (e.key === 'Home') { e.preventDefault(); ctl.current.scrollToCard(0) }
      else if (e.key === 'End') { e.preventDefault(); ctl.current.scrollToCard(N - 1) }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ctl.current.openCase(idx) }
    }
    el.addEventListener('keydown', onKeyStage)
    const vis = () => { if (document.hidden) S.visible = false }
    document.addEventListener('visibilitychange', vis)

    // loop
    const clock = new THREE.Clock()
    const v3 = new THREE.Vector3(), core = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), qC = new THREE.Quaternion(), qRoll = new THREE.Quaternion(), qTilt = new THREE.Euler()
    const mx = new THREE.Matrix4(), right = new THREE.Vector3(), up = new THREE.Vector3(), nrm = new THREE.Vector3(), worldUp = new THREE.Vector3(0, 1, 0)
    const ease3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
    const easeQ = (t) => 1 - Math.pow(1 - t, 4)
    let raf
    const frame = () => {
      raf = requestAnimationFrame(frame)
      if (!S.visible) { clock.getDelta(); return }
      const dt = Math.min(0.05, clock.getDelta())
      S.t += dt
      const R = S.rig
      const k1 = (rate) => 1 - Math.exp(-rate * dt)

      S.disp += (S.target - S.disp) * k1(6)
      const vel = (S.disp - S.prevDisp) / Math.max(dt, 1e-4)
      S.prevDisp = S.disp
      S.warp += (clamp(Math.abs(vel) * 0.32, 0, 1.3) - S.warp) * k1(5)
      const openIdx = openRef.current
      S.openAmt += ((openIdx !== null ? 1 : 0) - S.openAmt) * k1(5)
      S.spin += dt * 0.03 * (1 - S.openAmt * 0.7)
      S.travel = S.disp * 0.5 + S.t * 0.04
      S.look.x += (S.ptr.x - S.look.x) * k1(3)
      S.look.y += (S.ptr.y - S.look.y) * k1(3)
      camera.rotation.set(S.look.y * 0.035, -S.look.x * 0.05, 0)
      camera.updateMatrixWorld()

      const ci = Math.round(clamp(S.disp, 0, N - 1))
      if (ci !== S.curIdx) { S.curIdx = ci; setCur(ci) }
      const accentTarget = new THREE.Color(PROJECTS[openIdx !== null ? openIdx : ci].color)
      S.accent.lerp(accentTarget, k1(3))

      // core light
      core.set(R.ax, R.ay, R.z0 - R.dz * (N + 1))
      v3.copy(core).project(camera)
      const db = bgMat.uniforms.uRes.value
      bgMat.uniforms.uCore.value.set((v3.x * 0.5 + 0.5) * db.x, (v3.y * 0.5 + 0.5) * db.y)
      bgMat.uniforms.uSpin.value = S.spin
      bgMat.uniforms.uDisp.value = S.disp
      bgMat.uniforms.uTravel.value = S.travel
      bgMat.uniforms.uOpen.value = S.openAmt
      bgMat.uniforms.uTime.value = S.t
      bgMat.uniforms.uAccent.value.copy(S.accent)

      // open slot target
      let slotCenter = null, slotF = 100
      if (S.openAmt > 0.002 && slotRef.current) {
        const sr = slotRef.current.getBoundingClientRect(), er = el.getBoundingClientRect()
        slotCenter = { x: sr.left + sr.width / 2 - er.left, y: sr.top + sr.height / 2 - er.top }
        slotF = Math.max(40, Math.min(sr.width, sr.height * 1.6))
      }

      cards.forEach((c, j) => {
        let X = (((j - S.disp) % N) + N) % N
        if (X > N - 1.5) X -= N
        const target = openIdx === j ? 1 : 0
        const dir = Math.sign(target - c.op)
        c.op = clamp(c.op + dir * (dt / (target ? 0.95 : 0.85)), 0, 1)
        if (c.op === 1 && target === 1) c.flipSign = c.flipSign
        const ep = target ? ease3(c.op) : 1 - easeQ(1 - c.op)
        // hover
        c.hover += ((S.hov === j && openIdx === null ? 1 : 0) - c.hover) * k1(9)
        if (S.hov === j && openIdx === null) { if (c.glint < -0.4 || c.glint > 1.6) c.glint = -0.4; c.glint += dt * 2.2 } else if (c.glint > 1.6 || c.hover < 0.05) c.glint = -1

        const U = R.th0 + R.dir * X * R.step * (1 - S.warp * 0.06) + S.spin
        const z = R.z0 - X * R.dz * (1 + S.warp * 0.2)
        const pos = new THREE.Vector3(R.ax + R.r * Math.cos(U), R.ay + R.r * Math.sin(U), z)
        nrm.set(-Math.cos(U), -Math.sin(U), R.tilt * (1 + c.hover * 0.35)).normalize()
        up.copy(worldUp).addScaledVector(nrm, -nrm.y * 1).normalize()
        // up = normalize(worldUp - n*n.y) as in the brief
        up.copy(worldUp).sub(nrm.clone().multiplyScalar(nrm.y)).normalize()
        right.crossVectors(up, nrm).normalize()
        mx.makeBasis(right, up, nrm)
        const qS = new THREE.Quaternion().setFromRotationMatrix(mx)

        // hover offsets
        if (c.hover > 0.001) {
          const toAxis = new THREE.Vector3(R.ax - pos.x, R.ay - pos.y, 0).normalize()
          pos.addScaledVector(toAxis, 0.32 * c.hover)
          pos.addScaledVector(v3.copy(pos).negate().normalize(), 0.3 * c.hover)
        }

        // visibility
        const back = smooth(0.5, 3.5, X)
        const frontFade = smooth(-0.95, -0.25, X) * (1 - back * 0.45) * (1 - smooth(2.6, 3.4, X))
        const dim = 1 - S.openAmt * (1 - ep) * 0.6
        const alpha = (frontFade + (1 - frontFade) * ep) * dim
        c.alpha = alpha
        const fog = Math.min(1, back * 0.35 * (1 - ep) + S.openAmt * (1 - ep) * 0.6)

        let k = 0.42 * (1 + S.warp * 0.9) * (1 - c.hover * 0.25) * (1 - smooth(0.12, 0.85, ep))
        let scale = 1 + 0.035 * c.hover
        if (ep > 0.0005 && slotCenter) {
          const D = (2.5 * S.h) / (2 * slotF * Math.tan((camera.fov * Math.PI) / 360))
          const th = Math.tan((camera.fov * Math.PI) / 360)
          const nx = (slotCenter.x / S.w) * 2 - 1, ny = -((slotCenter.y / S.h) * 2 - 1)
          const tgt = new THREE.Vector3(nx * D * th * camera.aspect, ny * D * th, -D).applyMatrix4(camera.matrixWorld)
          pos.lerp(tgt, ep)
          pos.addScaledVector(v3.copy(pos).negate().normalize(), Math.sin(Math.PI * ep) * 0.7)
          qTilt.set(S.ptr.y * 0.1, -S.ptr.x * 0.14, 0)
          qC.copy(camera.quaternion).multiply(tmpQ.setFromEuler(qTilt))
          const q = qS.clone().slerp(qC, ep)
          qRoll.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.sin(Math.PI * ep) * 0.22 * c.flipSign)
          q.multiply(qRoll)
          c.mesh.quaternion.copy(q)
          scale = 1
        } else {
          c.mesh.quaternion.copy(qS)
        }
        c.mesh.position.copy(pos)
        c.mesh.scale.setScalar(scale)
        c.mesh.visible = alpha > 0.002
        c.mat.depthTest = ep <= 0.02
        c.mesh.renderOrder = ep > 0.02 ? 10 : 0
        const u = c.mat.uniforms
        u.uAlpha.value = alpha; u.uFog.value = fog; u.uHover.value = c.hover; u.uGlint.value = c.glint; u.uK.value = k
        u.uCore.value.copy(core)
      })

      // follow pill
      const pill = pillRef.current
      if (pill) {
        S.pill.x += (S.mouse.x - S.pill.x) * 0.22
        S.pill.y += (S.mouse.y - S.pill.y) * 0.22
        pill.style.transform = `translate3d(${S.pill.x + 18}px, ${S.pill.y + 18}px, 0)`
        const on = S.hasMouse && S.hov >= 0 && openIdx === null
        pill.classList.toggle('on', on)
        if (on && pill.dataset.i !== String(S.hov)) {
          pill.dataset.i = S.hov
          pill.querySelector('b').textContent = PROJECTS[S.hov].brand
        }
      }
      if (barRef.current) barRef.current.style.transform = `scaleY(${clamp(S.disp / (N - 1), 0, 1)})`
      if (hintRef.current) hintRef.current.style.opacity = S.target > 0.05 ? 0 : 1
      renderer.render(scene, camera)
    }
    frame()

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(snapT)
      ro.disconnect(); io.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('visibilitychange', vis)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointerleave', onLeave)
      el.removeEventListener('keydown', onKeyStage)
      cards.forEach((c) => { c.tex.dispose(); c.mat.dispose(); c.mesh.geometry.dispose() })
      bgGeo.dispose(); bgMat.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  const p = PROJECTS[shown]
  return (
    <div className={`vx ${open !== null ? 'open' : ''}`} ref={root}>
      <div className="vx-pin" ref={pin}>
        <div
          className="vx-stage" ref={stage} tabIndex={0} role="group" aria-roledescription="carousel"
          aria-label={`${N} projects. Scroll or use the arrow keys to move through them, Enter to open the one in front.`}
        />
        <div className="vx-cap">
          <div className="vx-counter">
            <div className="roll"><div style={{ transform: `translateY(${-cur * 1.3}em)` }}>{PROJECTS.map((_, i) => <span key={i}>{pad(i + 1)}</span>)}</div></div>
            <span>/ {pad(N)}</span>
          </div>
          <div className="vx-meta">
            {PROJECTS.map((x, i) => (
              <div key={x.id} className={`vx-item ${i === cur ? 'cur' : i < cur ? 'prev' : ''}`}>{x.role} · {x.stack.slice(0, 3).join(' · ')} · {x.year}</div>
            ))}
          </div>
          <div className="vx-hint" ref={hintRef}>Scroll to travel · click a card to open</div>
          <div className="vx-stack">
            {PROJECTS.map((x, i) => (
              <div key={x.id} className={`vx-item vx-title ${i === cur ? 'cur' : i < cur ? 'prev' : ''}`}><i />{x.brand}</div>
            ))}
          </div>
        </div>
        <div className="vx-meter">
          <div className="vx-ticks">
            {PROJECTS.map((x, i) => (
              <button key={x.id} className={`vx-tick ${i === cur ? 'cur' : ''}`} aria-label={`Go to ${x.brand}`} onClick={() => ctl.current.scrollToCard(i)}>
                <span className="vx-tip">{x.brand}</span>
              </button>
            ))}
          </div>
          <div className="vx-bar"><i ref={barRef} /></div>
        </div>

        <div className="case" role="dialog" aria-modal="true" aria-label={`${p.brand} case study`} onClick={(e) => e.target === e.currentTarget && closeCase()}>
          <div className="case-slot" ref={slotRef} onClick={closeCase} />
          <div className="case-panel" key={`${shown}-${tick}`}>
            <div className="case-kicker" style={{ '--i': 0 }}><i />Case {pad(shown + 1)} / {pad(N)} · {p.year}</div>
            <div className="case-brand" style={{ '--i': 1 }}>{p.brand}</div>
            <div className="case-title" style={{ '--i': 2 }}>{p.title}</div>
            <p className="case-text" style={{ '--i': 3 }}>{p.text}</p>
            <div className="case-stats" style={{ '--i': 4 }}>
              {p.stats.map(([v, l]) => (
                <div key={l}><b><CountUp value={v} run={open !== null} /></b><span>{l}</span></div>
              ))}
            </div>
            <div className="case-stack" style={{ '--i': 5 }}>{p.stack.map((s) => <span className="pill" key={s}>{s}</span>)}</div>
            <div className="case-shots" style={{ '--i': 6 }}>
              {p.images.map((im) => (
                <button key={im} onClick={() => setLightbox(im)} aria-label="View screenshot"><img src={`./img/projects/${im}.jpg`} alt="" /></button>
              ))}
            </div>
            <div className="case-actions" style={{ '--i': 7 }}>
              <Links p={p} />
              <button className="round" aria-label="Previous project" onClick={() => stepCase(-1)}>‹</button>
              <button className="round" aria-label="Next project" onClick={() => stepCase(1)}>›</button>
            </div>
          </div>
          <button className="round case-close" aria-label="Close case study" onClick={closeCase}>✕</button>
        </div>
      </div>
      <div className="vx-pill" ref={pillRef}><i /><b>Project</b><span>View</span></div>
      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(null)}>
          <img src={`./img/projects/${lightbox}.jpg`} alt="Project screenshot" />
        </div>
      )}
    </div>
  )
}

export default function Projects() {
  const lite = useLite()
  const ref = useReveal()
  return (
    <section id="projects">
      <div className="section proj-head" ref={ref} style={{ paddingBottom: lite ? 30 : 0 }}>
        <div className="eyebrow" data-reveal>Selected work</div>
        <h2 className="h2" data-reveal style={{ '--d': '.06s' }}>Five projects, <em>shipped.</em></h2>
        <p className="lead" data-reveal style={{ '--d': '.12s', marginTop: 16 }}>
          Data dashboards, machine learning apps and full-stack products. {lite ? 'Swipe through them below.' : 'Scroll to fly through the spiral and click a card to open the case study.'}
        </p>
      </div>
      {lite ? <SwipeProjects /> : <Spiral />}
      <div className="also" style={{ marginTop: lite ? 26 : 10 }}>
        <b>{ALSO_BUILT.title}</b>
        <p>{ALSO_BUILT.text}</p>
        <div className="row" style={{ display: 'flex', gap: 6 }}>{ALSO_BUILT.stack.map((s) => <span className="pill" key={s}>{s}</span>)}</div>
      </div>
    </section>
  )
}
