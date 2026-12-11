import { useState } from 'react'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import About from './components/About.jsx'
import Projects from './components/Projects.jsx'
import Experience from './components/Experience.jsx'
import Skills from './components/Skills.jsx'
import Certs, { CertModal } from './components/Certs.jsx'
import Contact from './components/Contact.jsx'
import Footer from './components/Footer.jsx'

export default function App() {
  const [cert, setCert] = useState(null)
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <About />
        <Projects />
        <Experience onOpenCert={setCert} />
        <Skills />
        <Certs onOpen={setCert} />
        <Contact />
      </main>
      <Footer />
      <CertModal id={cert} onClose={() => setCert(null)} />
    </>
  )
}
