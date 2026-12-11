import { EXPERIENCE, ACHIEVEMENTS } from '../data.js'
import { useReveal } from '../hooks.js'

export default function Experience({ onOpenCert }) {
  const ref = useReveal()
  const e = EXPERIENCE
  return (
    <section id="experience" className="section" ref={ref}>
      <div className="eyebrow" data-reveal>Experience &amp; achievements</div>
      <h2 className="h2" data-reveal style={{ '--d': '.06s' }}>Where I’ve <em>learned</em> by doing.</h2>
      <div className="exp">
        <article className="exp-card" data-reveal style={{ '--d': '.1s' }}>
          <div className="exp-period">{e.period} · {e.place}</div>
          <h3>{e.role}</h3>
          <p className="exp-topic">{e.company}, training topic: “{e.topic}”</p>
          <ul>{e.points.map((p) => <li key={p}>{p}</li>)}</ul>
          <button className="exp-cert" onClick={() => onOpenCert('ongc')}>
            <img src={`./${e.certificate}`} alt="" />
            <span><b>Internship certificate</b>View certificate</span>
          </button>
        </article>
        <div className="ach">
          {ACHIEVEMENTS.map((a, i) => (
            <div className="ach-item" key={a.title} data-reveal style={{ '--d': `${0.16 + i * 0.08}s` }}>
              <small>{a.when}</small>
              <h4>{a.title}</h4>
              <p>{a.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
