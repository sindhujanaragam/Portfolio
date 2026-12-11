import { useEffect, useState } from 'react'
import { PROFILE } from '../data.js'

const LINKS = [
  ['about', 'About'],
  ['projects', 'Projects'],
  ['experience', 'Experience'],
  ['skills', 'Skills'],
  ['certificates', 'Certificates'],
]

export default function Nav() {
  const [on, setOn] = useState('')
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setOn(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    )
    LINKS.forEach(([id]) => {
      const el = document.getElementById(id)
      el && io.observe(el)
    })
    return () => io.disconnect()
  }, [])
  return (
    <header className="nav">
      <a href="#top" className="logo"><i />{PROFILE.first}</a>
      <nav className="nav-links" aria-label="Sections">
        {LINKS.map(([id, label]) => (
          <a key={id} href={`#${id}`} className={on === id ? 'on' : ''}>{label}</a>
        ))}
      </nav>
      <a href="#contact" className="nav-cta">Let’s talk</a>
    </header>
  )
}
