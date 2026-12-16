function createGame({ ctx: c, input: k, score, end, sound }) {
  const rand = (lo, hi) => lo + Math.random() * (hi - lo)
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color
    c.fillRect(Math.round(x), Math.round(y), w, h)
  }
  const sprite = [
    '  oo     oo  ',
    '  oaoooooao  ',
    '  oaayaaayo  ',
    ' oaaaaaaaao  ',
    ' oaaoaaoaao  ',
    ' oaawwwwwwo  ',
    '  owwwoowo   ',
    'o rrrrrrrr   ',
    ' oroaaaawo   ',
    ' ooaawaawo   ',
    '  ooooooo    ',
  ]
  const colors = { o: '#512742', a: '#ff9f29', w: '#fff9df', r: '#ff3653', y: '#c46526' }
  let time = 0,
    y = 392,
    v = 0,
    jumps = 2,
    coins = 0,
    meters = 0,
    grace = 0.12,
    buffer = 0
  const platforms = [{ x: -70, y: 392, w: 630 }]
  const stars = [],
    particles = []
  const sky = c.createLinearGradient(0, 0, 0, 540)
  sky.addColorStop(0, '#2880ee')
  sky.addColorStop(0.7, '#83e5ff')
  sky.addColorStop(1, '#d8fcff')
  function add() {
    const a = platforms.at(-1)
    const p = {
      x: a.x + a.w + rand(95, 170),
      w: rand(205, 360),
      y: Math.max(265, Math.min(434, a.y + rand(-88, 90))),
    }
    platforms.push(p)
    for (let i = 0; i < 3; i++)
      stars.push({ x: p.x + (p.w * (i + 1)) / 4, y: p.y - 84 - (i === 1 ? 28 : 0) })
  }
  return function tick(dt) {
    time += dt
    const dx = Math.min(455, 222 + time * 6) * dt
    meters += dx
    rect(0, 0, 960, 540, sky)
    rect(778, 69, 76, 76, '#ffea75')
    rect(790, 57, 52, 100, '#fff29b')
    for (let i = 0; i < 10; i++) {
      const x = ((((i * 137 - meters * 0.14) % 1230) + 1230) % 1230) - 185,
        cy = 66 + ((i * 147) % 256)
      rect(x, cy, 160, 20, '#ffffffc9')
      rect(x + 27, cy - 20, 71, 27, '#ffffffca')
      rect(x + 52, cy - 35, 38, 26, '#fff')
    }
    for (let i = 0; i < 12; i++) {
      const x = ((((i * 142 - meters * 0.28) % 1704) + 1704) % 1704) - 300
      for (let j = 0; j < 12; j++)
        rect(x + j * 11, 481 - j * 14 + (i % 3) * 19, 266 - j * 22, 180, '#75c2d8')
    }
    if (k.tap || k.pressed.Space || k.pressed.ArrowUp) buffer = 0.14
    grace -= dt
    buffer -= dt
    if (grace <= 0 && jumps === 2) jumps = 1
    if (buffer > 0 && jumps) {
      v = -628
      jumps--
      buffer = 0
      grace = 0
      sound(jumps ? 570 : 830)
    }
    const last = y
    v += 1740 * dt
    y += v * dt
    while (platforms.at(-1).x + platforms.at(-1).w < 1100) add()
    for (const p of platforms) {
      p.x -= dx
      if (p.x < 211 && p.x + p.w > 166 && last <= p.y && y >= p.y && v >= 0) {
        y = p.y
        v = 0
        jumps = 2
        grace = 0.12
      }
      rect(p.x, p.y, p.w, 554 - p.y, '#8a4c36')
      rect(p.x, p.y + 12, p.w, 55, '#c67b42')
      for (let j = 3; j < p.w - 14; j += 24) {
        rect(p.x + j, p.y + 20 + (Math.floor(j / 24) % 3) * 18, 13, 12, '#995538')
        rect(p.x + j, p.y + 9, 15, 11 + (Math.floor(j / 24) % 2) * 6, '#56a341')
      }
      rect(p.x, p.y, p.w, 13, '#68c33f')
      rect(p.x, p.y, p.w, 6, '#c8f854')
      rect(p.x + 34, p.y - 12, 4, 12, '#66b63c')
      rect(p.x + 30, p.y - 17, 12, 9, '#fff8dc')
      rect(p.x + 34, p.y - 15, 4, 5, '#ff9b12')
    }
    if (platforms[0].x + platforms[0].w < 0) platforms.shift()
    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i]
      s.x -= dx
      if (Math.abs(s.x - 190) < 40 && Math.abs(s.y - y + 35) < 49) {
        coins++
        sound(780 + (coins % 3) * 110)
        for (let j = 0; j < 8; j++)
          particles.push({ x: s.x, y: s.y, vx: rand(-95, 95), vy: rand(-190, 0), t: 0.38 })
        stars.splice(i, 1)
        continue
      }
      if (s.x < -30) {
        stars.splice(i, 1)
        continue
      }
      const w = 6 + Math.abs(Math.cos(time * 4 + s.x / 140)) * 8
      rect(s.x - w, s.y - 14, w * 2, 28, '#ed8c05')
      rect(s.x - w + 2, s.y - 17, w * 2 - 4, 30, '#ffdf2a')
      rect(s.x - 3, s.y - 11, 5, 19, '#fff6ab')
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]
      p.t -= dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 450 * dt
      rect(p.x, p.y, 6, 6, '#fff993')
      if (p.t < 0) particles.splice(i, 1)
    }
    const bob = v === 0 ? Math.sin(time * 24) * 2 : 0
    for (let i = 0; i < 5; i++)
      rect(137 + i * 7, y - 25 + Math.sin(time * 20 + i * 0.7) * 6, 9, 9, '#fc243c')
    sprite.forEach((row, j) =>
      [...row].forEach((ch, i) => {
        if (colors[ch]) rect(151 + i * 6, y - 70 + j * 6 + bob, 6, 6, colors[ch])
      }),
    )
    for (let i = 0; i < 2; i++)
      rect(172 + i * 25, y - 7 + (v === 0 ? Math.sin(time * 24 + i * 3) * 4 : 0), 13, 8, '#fff9df')
    rect(26, 24, 143, 50, '#11366cab')
    rect(48, 38, 17, 23, '#ffcc20')
    rect(51, 38, 6, 18, '#fff9a9')
    c.font = 'bold 26px monospace'
    c.fillStyle = '#fff'
    c.fillText(String(coins).padStart(3, '0'), 83, 58)
    score(Math.floor(meters / 12) + coins * 30)
    if (y > 616) end(false)
  }
}
