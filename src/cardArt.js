const W = 1024, H = 640

function rr(c, x, y, w, h, r) {
  c.beginPath()
  c.moveTo(x + r, y)
  c.arcTo(x + w, y, x + w, y + h, r)
  c.arcTo(x + w, y + h, x, y + h, r)
  c.arcTo(x, y + h, x, y, r)
  c.arcTo(x, y, x + w, y, r)
  c.closePath()
}
const hexA = (hex, a) => {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`
}

export function makeCardCanvas() {
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  return cv
}

// Draws a project card: headline + brand pill on top, screenshot below.
export function drawProjectCard(cv, p, index, img) {
  const c = cv.getContext('2d')
  c.clearRect(0, 0, W, H)
  const g = c.createLinearGradient(0, 0, W, H)
  g.addColorStop(0, '#0f1d30')
  g.addColorStop(1, '#070d15')
  c.fillStyle = g
  c.fillRect(0, 0, W, H)
  const rg = c.createRadialGradient(140, 40, 10, 140, 40, 560)
  rg.addColorStop(0, hexA(p.color, 0.3))
  rg.addColorStop(1, 'rgba(0,0,0,0)')
  c.fillStyle = rg
  c.fillRect(0, 0, W, H)

  // left column: index, headline, brand pill
  const L = 44, colW = 316
  c.textBaseline = 'alphabetic'
  if ('letterSpacing' in c) c.letterSpacing = '2px'
  c.font = '600 20px "Space Grotesk", Inter, sans-serif'
  c.fillStyle = 'rgba(238,244,251,0.5)'
  c.fillText(`0${index + 1} / 05`, L, 66)

  c.fillStyle = '#eef4fb'
  let size = 50
  const font = (s) => `700 ${s}px "Space Grotesk", Inter, sans-serif`
  if ('letterSpacing' in c) c.letterSpacing = '-1.6px'
  do { c.font = font(size); size -= 2 } while (size > 24 && Math.max(...p.headline.map((l) => c.measureText(l).width)) > colW)
  c.fillText(p.headline[0], L, 150)
  c.fillText(p.headline[1], L, 150 + size * 1.18 + 4)

  if ('letterSpacing' in c) c.letterSpacing = '-0.5px'
  c.font = '600 24px "Space Grotesk", Inter, sans-serif'
  const tw = c.measureText(p.brand).width
  const pw = Math.min(colW, tw + 70), ph = 50, px = L, py = H - 28 - ph - 8
  rr(c, px, py, pw, ph, 25)
  c.fillStyle = 'rgba(125,211,252,0.1)'
  c.fill()
  c.strokeStyle = hexA(p.color, 0.55)
  c.lineWidth = 1.5
  c.stroke()
  c.fillStyle = p.color
  c.beginPath(); c.arc(px + 25, py + 25, 7, 0, 7); c.fill()
  c.fillStyle = '#eef4fb'
  c.fillText(p.brand, px + 43, py + 33)
  if ('letterSpacing' in c) c.letterSpacing = '0px'

  // screenshot: square-ish frame on the right, fitted without distortion
  const x = 396, y = 28, w = W - 396 - 28, h = H - 56
  c.save()
  rr(c, x, y, w, h, 22)
  c.clip()
  c.fillStyle = '#0a1522'
  c.fillRect(x, y, w, h)
  if (img && img.complete && img.naturalWidth) {
    const iw = img.naturalWidth, ih = img.naturalHeight, ia = iw / ih
    if (ia > 0.85 && ia < 1.25) {
      const s = Math.max(w / iw, h / ih)
      c.drawImage(img, x + (w - iw * s) / 2, y, iw * s, ih * s)
    } else {
      // blurred backdrop + whole screenshot, so nothing is cut off
      const bs = Math.max(w / iw, h / ih)
      if ('filter' in c) c.filter = 'blur(22px) brightness(0.55)'
      c.drawImage(img, x + (w - iw * bs) / 2, y + (h - ih * bs) / 2, iw * bs, ih * bs)
      c.filter = 'none'
      const pad = 18
      const s = Math.min((w - pad * 2) / iw, (h - pad * 2) / ih)
      const dw = iw * s, dh = ih * s, dx = x + (w - dw) / 2, dy = y + (h - dh) / 2
      c.save()
      c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 24
      rr(c, dx, dy, dw, dh, 10); c.fillStyle = '#fff'; c.fill()
      c.restore()
      c.save(); rr(c, dx, dy, dw, dh, 10); c.clip(); c.drawImage(img, dx, dy, dw, dh); c.restore()
    }
  }
  c.restore()
  rr(c, x, y, w, h, 22)
  c.strokeStyle = 'rgba(125,211,252,0.22)'
  c.lineWidth = 2
  c.stroke()
}

// Certificate "print": thumbnail on top, issuer + title + date below (portrait 2:3)
export function drawCertPrint(cv, cert, img) {
  const w = cv.width, h = cv.height
  const c = cv.getContext('2d')
  c.clearRect(0, 0, w, h)
  const g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#13233a')
  g.addColorStop(1, '#0a121d')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  const m = w * 0.07
  // thumbnail area
  const th = h * 0.5
  c.save()
  rr(c, m, m, w - 2 * m, th, 18)
  c.clip()
  c.fillStyle = '#e9eef5'
  c.fillRect(m, m, w - 2 * m, th)
  if (img && img.complete && img.naturalWidth) {
    const s = Math.max((w - 2 * m) / img.naturalWidth, th / img.naturalHeight)
    const dw = img.naturalWidth * s, dh = img.naturalHeight * s
    c.drawImage(img, m + (w - 2 * m - dw) / 2, m, dw, dh)
  }
  c.restore()
  rr(c, m, m, w - 2 * m, th, 18)
  c.strokeStyle = 'rgba(125,211,252,0.3)'
  c.lineWidth = 2
  c.stroke()

  let y = m + th + h * 0.075
  c.fillStyle = '#7dd3fc'
  c.font = `600 ${w * 0.036}px "Space Grotesk", Inter, sans-serif`
  if ('letterSpacing' in c) c.letterSpacing = '2px'
  c.fillText(cert.issuer.toUpperCase().slice(0, 30), m, y)
  if ('letterSpacing' in c) c.letterSpacing = '-1px'
  c.fillStyle = '#eef4fb'
  let fs = w * 0.092
  do { c.font = `700 ${fs}px "Space Grotesk", Inter, sans-serif`; fs -= 2 } while (fs > 18 && c.measureText(cert.title).width > w - 2 * m)
  const words = cert.title.split(' ')
  const lines = []
  let cur = ''
  c.font = `700 ${w * 0.085}px "Space Grotesk", Inter, sans-serif`
  words.forEach((wd) => {
    const t = cur ? cur + ' ' + wd : wd
    if (c.measureText(t).width > w - 2 * m && cur) { lines.push(cur); cur = wd } else cur = t
  })
  lines.push(cur)
  y += w * 0.1
  lines.slice(0, 3).forEach((l, i) => c.fillText(l, m, y + i * w * 0.095))
  if ('letterSpacing' in c) c.letterSpacing = '1px'
  c.fillStyle = 'rgba(238,244,251,0.55)'
  c.font = `500 ${w * 0.04}px "Space Grotesk", Inter, sans-serif`
  c.fillText(cert.date, m, h - m)
  if ('letterSpacing' in c) c.letterSpacing = '0px'
}
