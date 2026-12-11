import { PROFILE } from '../data.js'
import { useReveal } from '../hooks.js'

export default function About() {
  const ref = useReveal()
  return (
    <section id="about" className="section" ref={ref}>
      <div className="about">
        <div>
          <div className="eyebrow" data-reveal>About me</div>
          <h2 className="h2" data-reveal style={{ '--d': '.06s' }}>Turning raw data into <em>insight.</em></h2>
          <div className="facts" data-reveal style={{ '--d': '.12s' }}>
            <div className="fact"><b>5</b><span>deployed projects</span></div>
            <div className="fact"><b>7</b><span>certifications</span></div>
            <div className="fact"><b>2 mo</b><span>industry internship</span></div>
            <div className="fact"><b>{PROFILE.cgpa}</b><span>CGPA</span></div>
          </div>
        </div>
        <div>
          {PROFILE.about.map((t, i) => (
            <p key={i} data-reveal style={{ '--d': `${0.1 + i * 0.08}s` }}>{t}</p>
          ))}
          <div className="eyebrow" data-reveal style={{ '--d': '.36s', marginTop: 26 }}>Interests</div>
          <div className="hero-meta" data-reveal style={{ '--d': '.4s', marginBottom: 22 }}>
            {PROFILE.interests.map((r) => <span className="pill" key={r} style={{ borderColor: 'var(--accent)', color: 'var(--fg)' }}>{r}</span>)}
          </div>
          <div className="eyebrow" data-reveal style={{ '--d': '.44s' }}>Target roles</div>
          <div className="hero-meta" data-reveal style={{ '--d': '.48s' }}>
            {PROFILE.roles.map((r) => <span className="pill" key={r}>{r}</span>)}
          </div>
        </div>
      </div>
    </section>
  )
}
