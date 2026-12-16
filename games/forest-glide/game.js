function createGame({ ctx: c, input: k, score, sound, end }) {
  let y = 260,
    v = 0,
    t = 0,
    total = 0,
    started = false
  const gates = [
    { x: 700, y: 265 },
    { x: 1110, y: 211 },
    { x: 1520, y: 331 },
  ]
  function box(x, y, w, h, color) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  function leaf(x, y, w, h, color) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, w, h, -0.12, 0, Math.PI * 2)
    c.fill()
  }
  const background = c.createLinearGradient(0, 0, 0, 540)
  background.addColorStop(0, '#10665d')
  background.addColorStop(0.45, '#80e4b4')
  background.addColorStop(1, '#3a9373')
  return function tick(dt) {
    t += dt
    if (k.tap || k.pressed.Space || k.pressed.ArrowUp) {
      v = -302
      started = true
      sound(440, 0.07)
    }
    if (started) {
      v += 865 * dt
      y += v * dt
    } else y = 262 + Math.sin(t * 3) * 12
    box(0, 0, 960, 540, background)
    for (let i = 0; i < 16; i++) {
      const x = ((i * 128 - t * 26 + 2048) % 2048) - 160
      box(x, 0, 37 + (i % 3) * 18, 540, '#1e827a55')
      leaf(x + 25, 26, 93, 61 + (i % 4) * 18, '#145f50')
      leaf(x + 25, 553, 105, 79 + (i % 5) * 11, '#137963')
      leaf(x + 83, 536, 85, 49 + (i % 6) * 9, '#105544')
    }
    for (let i = 0; i < 63; i++)
      leaf((i * 183 + t * 23) % 960, 190 + Math.sin(t * 1.3 + i) * 148 + i * 3, 2 + (i % 3), 3, '#fff69a')
    for (const g of gates) {
      if (started) g.x -= dt * (205 + Math.min(t * 3, 104))
      if (g.x < -90) {
        g.x += 1230
        g.y = 154 + Math.random() * 225
        g.passed = false
      }
      for (const d of [-1, 1]) {
        const edge = g.y + d * 115
        box(g.x - 38, d < 0 ? 0 : edge, 76, d < 0 ? edge : 540 - edge, '#5e3936')
        box(g.x - 33, d < 0 ? 0 : edge, 12, d < 0 ? edge : 540 - edge, '#935537')
        box(g.x + 9, d < 0 ? 0 : edge, 20, d < 0 ? edge : 540 - edge, '#744238')
        leaf(g.x, edge + d * 9, 57, 23, '#136044')
        for (let i = 0; i < 5; i++)
          leaf(g.x - 40 + i * 20, edge + d * (i % 2) * 8, 17, 15, i % 2 ? '#b7da37' : '#66c139')
      }
      if (!g.passed) {
        c.strokeStyle = '#ffe73a'
        c.lineWidth = 7
        c.beginPath()
        c.ellipse(g.x, g.y, 19, 42, 0, 0, Math.PI * 2)
        c.stroke()
        if (g.x < 220) {
          g.passed = true
          const bonus = Math.abs(y - g.y) < 50
          total += bonus ? 30 : 10
          sound(bonus ? 980 : 630)
          score(total)
        }
      }
      if (Math.abs(g.x - 220) < 65 && Math.abs(y - g.y) > 82) end(false)
    }
    c.save()
    c.translate(220, y)
    c.rotate(v * 0.00085)
    leaf(0, 12, 51, 14, '#ffb623')
    leaf(0, 7, 48, 9, '#ffef67')
    box(-13, -19, 28, 24, '#b33420')
    box(-20, -33, 39, 30, '#ed4426')
    box(-7, -29, 26, 21, '#ffdb9d')
    box(7, -23, 5, 6, '#411d30')
    box(-35, -22, 20, 8, '#f44031')
    box(-44, -15, 13, 7, '#e53925')
    c.restore()
    if (!started) {
      c.font = 'bold 23px monospace'
      c.fillStyle = '#153c39'
      c.fillText('TAP / SPACE', 141, 340)
    }
    if (y < 10 || y > 531) end(false)
  }
}
