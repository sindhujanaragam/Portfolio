import { PROFILE } from '../data.js'
import { useReveal } from '../hooks.js'

export default function Hero() {
  const ref = useReveal()
  return (
    <section id="top" className="hero" ref={ref}>
      <div>
        <h1 className="hero-title" data-reveal style={{ '--d': '.08s' }}>
          <span>Sindhuja</span>
          <span className="o">Naragam.</span>
        </h1>
        <p className="hero-tag" data-reveal style={{ '--d': '.16s' }}>{PROFILE.tagline}</p>
        <div className="hero-meta" data-reveal style={{ '--d': '.22s' }}>
          <span className="pill">{PROFILE.college}</span>
          <span className="pill">{PROFILE.location}</span>
          <span className="pill">Open to internships</span>
        </div>
        <div className="hero-actions" data-reveal style={{ '--d': '.3s' }}>
          <a className="btn solid" href="#projects">View projects ↓</a>
          <a className="btn ghost" href={PROFILE.resume} download>Download resume</a>
        </div>
      </div>
      <div className="hero-photo" data-reveal style={{ '--d': '.2s' }}>
        <div className="frame"><img src="./img/sindhuja.jpg" alt="Sindhuja Naragam" /></div>
        <div className="hero-badge"><b>8.37</b>CGPA · B.Tech AI &amp; ML</div>
      </div>
      <div className="hero-scroll"><i />Scroll</div>
    </section>
  )
}
