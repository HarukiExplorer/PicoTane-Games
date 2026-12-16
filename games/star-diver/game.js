function createGame({ ctx: c, input: k, score, sound, end }) {
  let x = 470,
    y = 275,
    time = 0,
    got = 0,
    health = 3,
    inv = 0
  const rocks = [],
    stars = []
  function star() {
    stars.push({ x: 55 + Math.random() * 850, y: 60 + Math.random() * 414 })
  }
  function dot(x, y, r, color) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }
  for (let i = 0; i < 4; i++) star()
  const bg = c.createLinearGradient(0, 0, 960, 540)
  bg.addColorStop(0, '#100d36')
  bg.addColorStop(1, '#5c287b')
  return function tick(dt) {
    time += dt
    inv -= dt
    c.fillStyle = bg
    c.fillRect(0, 0, 960, 540)
    for (let i = 0; i < 160; i++)
      dot((i * 513.71 - time * 22 + 960) % 960, (i * 147.181) % 540, i % 4 === 0 ? 1.7 : 0.8, '#ffddee')
    dot(144, 126, 86, '#f79478')
    dot(154, 138, 79, '#c04e83')
    c.beginPath()
    c.ellipse(140, 130, 139, 27, -0.36, 0, Math.PI * 2)
    c.strokeStyle = '#ffd1b9'
    c.lineWidth = 9
    c.stroke()
    let vx = Number(!!k.keys.ArrowRight) - Number(!!k.keys.ArrowLeft),
      vy = Number(!!k.keys.ArrowDown) - Number(!!k.keys.ArrowUp)
    if (k.down || k.tap) {
      vx = k.x - x
      vy = k.y - y
    }
    const d = Math.hypot(vx, vy) || 1
    const step = k.down || k.tap ? Math.min(d, dt * 410) : dt * 410
    x = Math.max(26, Math.min(934, x + (vx / d) * step))
    y = Math.max(26, Math.min(514, y + (vy / d) * step))
    for (const s of stars) {
      c.fillStyle = '#ffe04a'
      c.beginPath()
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2 + 0.12 * Math.sin(time * 3),
          r = i % 2 ? 10 : 22
        c.lineTo(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r)
      }
      c.closePath()
      c.fill()
      dot(s.x - 3, s.y - 4, 4, '#fff')
      if (Math.hypot(x - s.x, y - s.y) < 42) {
        sound(512 + (got % 5) * 90)
        score(++got * 100)
        s.x = 60 + Math.random() * 840
        s.y = 65 + Math.random() * 410
        if (got >= 15) end(true)
      }
    }
    while (rocks.length < 3 + Math.floor(time / 5)) {
      rocks.push({
        x: 1010 + Math.random() * 430,
        y: 30 + Math.random() * 480,
        r: 18 + Math.random() * 17,
        v: 130 + Math.random() * 172,
      })
    }
    for (const r of rocks) {
      r.x -= r.v * dt
      if (r.x < -40) {
        r.x = 1000
        r.y = 30 + Math.random() * 480
      }
      dot(r.x, r.y, r.r, '#b88dbb')
      dot(r.x + 2, r.y + 3, r.r - 2, '#4f426c')
      dot(r.x - 6, r.y - 6, r.r * 0.34, '#2d2550')
      if (inv <= 0 && Math.hypot(x - r.x, y - r.y) < r.r + 16) {
        health--
        inv = 1.5
        sound(128, 0.24)
        if (!health) end(false)
      }
    }
    if (inv <= 0 || Math.floor(inv * 12) % 2 === 0) {
      dot(x, y + 15, 15, '#89abde')
      dot(x - 18, y + 17, 8, '#f9edfa')
      dot(x + 18, y + 17, 8, '#f9edfa')
      dot(x, y - 5, 22, '#fff')
      dot(x + 3, y - 6, 16, '#46225f')
      dot(x + 4, y - 8, 13, '#ffa03c')
      dot(x + 8, y - 13, 4, '#fffce7')
    }
    c.font = 'bold 26px monospace'
    c.fillStyle = '#fff'
    c.fillText('★ ' + got + ' / 15', 780, 42)
    for (let i = 0; i < health; i++) {
      c.fillStyle = '#ff7193'
      c.fillText('♥', 26 + 32 * i, 42)
    }
  }
}
