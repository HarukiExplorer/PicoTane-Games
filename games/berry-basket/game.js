function createGame({ ctx: c, input: k, score, sound, end }) {
  let x = 480,
    t = 0,
    next = 0.18,
    total = 0,
    combo = 0,
    flash = 0
  const berries = []
  function rect(x, y, w, h, col) {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  function dot(x, y, r, col) {
    c.fillStyle = col
    c.beginPath()
    c.arc(x, y, r, 0, 2 * Math.PI)
    c.fill()
  }
  const sky = c.createLinearGradient(0, 0, 0, 540)
  sky.addColorStop(0, '#ffaf53')
  sky.addColorStop(0.69, '#fff5b8')
  sky.addColorStop(1, '#82b442')
  return function tick(dt) {
    t += dt
    next -= dt
    flash -= dt
    rect(0, 0, 960, 540, sky)
    dot(759, 125, 69, '#ffef78')
    for (let i = 0; i < 11; i++) {
      dot(i * 97, 449, 105 + (i % 3) * 23, i % 2 ? '#bace51' : '#a7c447')
      dot(i * 97, 497, 96 + (i % 3) * 18, i % 2 ? '#7ab443' : '#86bb40')
    }
    rect(0, 485, 960, 55, '#9bcb41')
    for (let i = 0; i < 55; i++)
      dot((i * 91) % 960, 489 + ((i * 153) % 53), 5, i % 2 ? '#fffbd6' : '#ffe641')
    if (k.down || k.tap) x += Math.max(-dt * 900, Math.min(dt * 900, k.x - x))
    else x += dt * 645 * (Number(!!k.keys.ArrowRight) - Number(!!k.keys.ArrowLeft))
    x = Math.min(884, Math.max(76, x))
    if (next < 0) {
      berries.push({
        x: 54 + Math.random() * 852,
        y: -36,
        v: 150 + Math.random() * 92 + t * 3,
        bad: Math.random() < 0.23,
      })
      next = 0.59 - t * 0.008
    }
    for (let i = berries.length - 1; i >= 0; i--) {
      const a = berries[i]
      a.y += a.v * dt
      const col = a.bad ? '#5654ac' : '#f63844'
      dot(a.x - 9, a.y - 7, 15, col)
      dot(a.x + 9, a.y - 7, 15, col)
      dot(a.x, a.y + 4, 19, col)
      rect(a.x - 13, a.y - 24, 26, 8, '#3f9237')
      rect(a.x - 4, a.y - 33, 9, 14, '#4ba537')
      for (const dir of [-1, 1]) dot(a.x + 8 * dir, a.y - 4, 3, '#321b38')
      for (let j = 0; j < 3; j++) dot(a.x + 7 * j - 7, a.y + 10, 2, '#ffdb68')
      if (a.y >= 417 && a.y < 447 && Math.abs(a.x - x) < 85) {
        if (!a.bad) {
          total += 10 + Math.min(20, combo++ * 2)
          sound(560 + combo * 25)
        } else {
          total = Math.max(0, total - 25)
          combo = 0
          sound(175)
        }
        score(total)
        flash = 0.13
        berries.splice(i, 1)
      } else if (a.y > 566) {
        if (!a.bad) combo = 0
        berries.splice(i, 1)
      }
    }
    rect(x - 66, 433, 132, 51, '#935127')
    rect(x - 59, 441, 118, 35, '#d38732')
    for (let i = -54; i < 57; i += 16) rect(x + i, 441, 6, 35, '#ffbc4a')
    rect(x - 78, 421, 156, 17, flash > 0 ? '#ffffaa' : '#a95620')
    rect(x - 78, 421, 156, 6, '#ffbe51')
    c.font = 'bold 29px monospace'
    c.fillStyle = '#553130'
    c.fillText('TIME  ' + Math.max(0, Math.ceil(30 - t)), 31, 51)
    c.fillText('COMBO  ' + combo, 753, 51)
    if (t >= 30) end(true)
  }
}
