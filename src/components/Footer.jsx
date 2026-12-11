import { useRef, useState } from 'react'
import { PROFILE } from '../data.js'

export default function Footer() {
  const ref = useRef(null)
  const [done, setDone] = useState(false)
  const [go, setGo] = useState(false)

  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    ref.current.style.setProperty('--mx', e.clientX - r.left + 'px')
    ref.current.style.setProperty('--my', e.clientY - r.top + 'px')
    const g = ref.current.querySelector('.giant').getBoundingClientRect()
    ref.current.style.setProperty('--gx', e.clientX - g.left + 'px')
    ref.current.style.setProperty('--gy', e.clientY - g.top + 'px')
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(PROFILE.email) } catch {
      const t = document.createElement('textarea'); t.value = PROFILE.email; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove()
    }
    setDone(true); setTimeout(() => setDone(false), 1800)
  }
  const top = () => {
    setGo(true)
    setTimeout(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => setGo(false), 900) }, 350)
  }
  const roles = [...PROFILE.roles, ...PROFILE.roles]

  return (
    <footer className="footer" ref={ref} onMouseMove={move}>
      <div className="marquee" aria-hidden="true">
        <div>{roles.concat(roles).map((r, i) => <span key={i}>{r}</span>)}</div>
      </div>
      <div className="foot-top">
        <h3>Have a data problem? <em>Let’s solve it.</em></h3>
        <div className="foot-actions">
          <button className={`btn solid copy ${done ? 'done' : ''}`} onClick={copy} aria-label="Copy email address">
            <span className="ico">
              <svg className="cp" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="6.5" y="6.5" width="10" height="10" rx="2.2" /><path d="M13.5 6.5v-1a2 2 0 0 0-2-2h-6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h1" /></svg>
              <svg className="chk" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 10.5l4 4 8-9" /></svg>
            </span>
            {done ? 'Email copied' : PROFILE.email}
          </button>
          <a className="btn ghost" href={PROFILE.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
        </div>
      </div>
      <div className="giant" data-t="SINDHUJA" aria-hidden="true">SINDHUJA</div>
      <div className="foot-bot">
        <span>© 2026 Sindhuja Naragam · Kakinada, India</span>
        <div className="soc">
          <a href={PROFILE.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href={`mailto:${PROFILE.email}`}>Email</a>
        </div>
        <button className={`totop ${go ? 'go' : ''}`} onClick={top}>
          <span className="orb"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 13V3M3.5 7.5L8 3l4.5 4.5" /></svg></span>
          Back to top
        </button>
      </div>
    </footer>
  )
}
