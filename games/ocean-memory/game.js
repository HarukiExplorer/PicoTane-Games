function createGame({ ctx: c, input: k, score, sound, end }) {
  const cards = Array.from({ length: 16 }, (_, i) => i % 8)
  for (let i = 15; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[cards[i], cards[j]] = [cards[j], cards[i]]
  }
  const colors = ['#ff712b', '#39d991', '#ed4a8d', '#4d67eb', '#f8bd1b', '#a855df', '#62cadf', '#c74a32']
  const done = new Set()
  let first = -1,
    second = -1,
    focus = 0,
    flash = 0,
    moves = 0,
    t = 0,
    keys = false
  const bg = c.createLinearGradient(0, 0, 0, 540)
  bg.addColorStop(0, '#25c8ef')
  bg.addColorStop(1, '#124291')
  function tile(x, y, w, h, r, color) {
    c.fillStyle = color
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  function choose(i) {
    if (done.has(i) || i === first || second !== -1) return
    if (first === -1) {
      first = i
      sound(521)
      return
    }
    moves++
    second = i
    flash = 0.6
    if (cards[first] === cards[second]) {
      done.add(first)
      done.add(second)
      score(Math.max(1, done.size * 75 - moves * 3))
      sound(940, 0.25)
      if (done.size === 16) end(true)
    } else sound(228, 0.13)
  }
  return function tick(dt) {
    t += dt
    flash -= dt
    if (flash <= 0 && second !== -1) {
      first = -1
      second = -1
    }
    const d = k.pressed.ArrowLeft
      ? -1
      : k.pressed.ArrowRight
        ? 1
        : k.pressed.ArrowUp
          ? -4
          : k.pressed.ArrowDown
            ? 4
            : 0
    if (d) {
      focus = (focus + d + 16) % 16
      keys = true
    }
    if (k.pressed.Space || k.pressed.Enter) choose(focus)
    const px = Math.floor((k.x - 181) / 150),
      py = Math.floor((k.y - 28) / 122)
    if (k.tap && px >= 0 && px < 4 && py >= 0 && py < 4) {
      keys = false
      focus = py * 4 + px
      choose(focus)
    }
    tile(0, 0, 960, 540, 0, bg)
    for (let i = 0; i < 86; i++) {
      const r = 4 + (i % 8) * 2,
        x = (i * 67 + t * 9) % 960,
        y = 535 - ((i * 138 + t * 27) % 566)
      tile(x, y, r, r, r, '#e6f9ff44')
    }
    cards.forEach((n, i) => {
      const x = 187 + (i % 4) * 150,
        y = 33 + Math.floor(i / 4) * 122
      const visible = done.has(i) || first === i || second === i
      tile(x, y + 5, 135, 107, 14, '#15377988')
      tile(x, y, 135, 106, 14, keys && focus === i ? '#fff463' : done.has(i) ? '#9ffbbf' : '#fbffff')
      if (!visible) {
        tile(x + 6, y + 6, 123, 94, 9, '#1763ba')
        c.fillStyle = '#68d4ff'
        c.font = 'bold 48px monospace'
        c.fillText('?', x + 52, y + 70)
      } else {
        const color = colors[n]
        tile(x + 20, y + 38, 31, 31, 7, color)
        tile(x + 36, y + 26, 75, 57, 28, color)
        for (let j = 0; j < n % 3; j++) tile(x + 46 + j * 12, y + 27, 6, 54, 3, '#fff')
        tile(x + 85, y + 42, 9, 11, 5, '#131342')
        tile(x + 48, y + 9 + (n % 3) * 8, 22, 22, 6, color)
        c.fillStyle = '#192c64'
        c.font = 'bold 16px monospace'
        c.fillText(n + 1, x + 112, y + 94)
      }
    })
    c.fillStyle = 'white'
    c.font = 'bold 22px monospace'
    c.fillText('PAIRS', 46, 244)
    c.fillText(done.size / 2 + ' / 8', 46, 280)
    c.fillText('TURNS', 832, 244)
    c.fillText(moves, 852, 280)
  }
}
