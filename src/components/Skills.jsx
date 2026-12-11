import { SKILLS } from '../data.js'
import { useReveal } from '../hooks.js'

export default function Skills() {
  const ref = useReveal()
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', e.clientX - r.left + 'px')
    e.currentTarget.style.setProperty('--my', e.clientY - r.top + 'px')
  }
  return (
    <section id="skills" className="section" ref={ref}>
      <div className="eyebrow" data-reveal>Skills</div>
      <h2 className="h2" data-reveal style={{ '--d': '.06s' }}>My <em>toolkit.</em></h2>
      <div className="skills">
        {SKILLS.map((s, i) => (
          <div className="skill" key={s.group} onMouseMove={move} data-reveal style={{ '--d': `${0.08 + i * 0.06}s` }}>
            <h4>{s.group}</h4>
            <div className="row">{s.items.map((x) => <span key={x}>{x}</span>)}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
