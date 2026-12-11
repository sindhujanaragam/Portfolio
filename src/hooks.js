import { useEffect, useRef, useState } from 'react'

export function webglOk() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

// true when the heavy 3D scenes should be replaced by swipeable cards
export function useLite() {
  const [lite, setLite] = useState(() => {
    if (typeof window === 'undefined') return false
    const small = window.matchMedia('(max-width: 760px)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const weak = (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 2
    return small || reduce || weak || !webglOk()
  })
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)')
    const on = () => setLite(mq.matches || !webglOk())
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return lite
}

export function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const items = el.querySelectorAll('[data-reveal]')
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        })
      },
      { threshold: 0.15 }
    )
    items.forEach((i) => io.observe(i))
    return () => io.disconnect()
  }, [])
  return ref
}

export function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
