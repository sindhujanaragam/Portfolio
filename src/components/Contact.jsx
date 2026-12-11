import { useState } from 'react'
import { PROFILE } from '../data.js'
import { useReveal } from '../hooks.js'

export default function Contact() {
  const ref = useReveal()
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const f = e.currentTarget
    const data = new FormData(f)
    if (PROFILE.formEndpoint) {
      setBusy(true)
      try {
        const r = await fetch(PROFILE.formEndpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        if (!r.ok) throw new Error()
        setStatus('Thanks! Your message is on its way.')
        f.reset()
      } catch {
        setStatus('Something went wrong. Please email me directly.')
      }
      setBusy(false)
    } else {
      // no endpoint configured: open the visitor's mail app with the message filled in
      const body = `${data.get('message')}\n\n— ${data.get('name')} (${data.get('email')})`
      window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent('Portfolio message from ' + data.get('name'))}&body=${encodeURIComponent(body)}`
      setStatus('Opening your email app…')
    }
  }

  return (
    <section id="contact" className="section" ref={ref}>
      <div className="contact">
        <div>
          <div className="eyebrow" data-reveal>Contact</div>
          <h2 className="h2" data-reveal style={{ '--d': '.06s' }}>Let’s build something <em>useful.</em></h2>
          <p className="lead" data-reveal style={{ '--d': '.12s', marginTop: 18 }}>
            I’m looking for data science, analytics and ML internships. Send a note, I usually reply within a day.
          </p>
          <div className="links" data-reveal style={{ '--d': '.18s' }}>
            <a className="clink" href={`mailto:${PROFILE.email}`}><div><small>Email</small>{PROFILE.email}</div>↗</a>
            <a className="clink" href={PROFILE.linkedin} target="_blank" rel="noreferrer"><div><small>LinkedIn</small>sindhuja-naragam</div>↗</a>
            <a className="clink" href={PROFILE.github} target="_blank" rel="noreferrer"><div><small>GitHub</small>sindhujanaragam</div>↗</a>
            <a className="clink" href={PROFILE.resume} download><div><small>Resume</small>Download PDF</div>↓</a>
          </div>
        </div>
        <form className="form" onSubmit={submit} data-reveal style={{ '--d': '.14s' }}>
          <label>Name<input name="name" required placeholder="Your name" autoComplete="name" /></label>
          <label>Email<input name="email" type="email" required placeholder="you@company.com" autoComplete="email" /></label>
          <label>Message<textarea name="message" required placeholder="Tell me about the role or project…" /></label>
          <button className="btn solid" type="submit" disabled={busy} style={{ justifySelf: 'start' }}>{busy ? 'Sending…' : 'Send message →'}</button>
          <div className="status" role="status" aria-live="polite">{status}</div>
        </form>
      </div>
    </section>
  )
}
