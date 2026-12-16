function createGame({ ctx: c, input: k, score, end, sound }) {
  const palette = ['#6af6ff', '#f574ff', '#fff570', '#94ff92']
  const melody = [392, 493.88, 587.33, 739.99]
  const sequence = [0, 1, 2, 1, 3, 1, 2, 0, 2, 3, 1, 0, 1, 2, 3, 2]
  const letters = ['D', 'F', 'J', 'K']
  const notes = Array.from({ length: 48 }, (_, i) => ({ lane: sequence[i % 16], time: 2 + i * 0.48 }))
  const light = [0, 0, 0, 0]
  let t = 0,
    total = 0,
    combo = 0,
    message = '',
    feedback = 0,
    beat = -1
  function box(x, y, w, h, color) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  function label(text, x, y, size, color) {
    c.fillStyle = color
    c.font = 'bold ' + size + 'px monospace'
    c.fillText(text, x, y)
  }
  const bg = c.createLinearGradient(0, 0, 0, 540)
  bg.addColorStop(0, '#201049')
  bg.addColorStop(1, '#680e64')
  c.textAlign = 'center'
  return function tick(dt) {
    t += dt
    feedback -= dt
    const phase = (t + 0.4) / 0.48
    if (beat !== Math.floor(phase)) {
      beat = Math.floor(phase)
      sound(beat % 4 === 0 ? 220 : 146, 0.06)
    }
    box(0, 0, 960, 540, bg)
    for (let i = 0; i < 60; i++) {
      const h = 70 + Math.sin(phase * 3 + i) * 58
      box(i * 16, 540 - h, 10, h, '#ff4f985c')
    }
    for (let i = 0; i < 4; i++) {
      const x = 160 + i * 160
      if (k.pressed['Key' + letters[i]] || (k.tap && k.x >= x && k.x < x + 160)) {
        const hit = notes.find((n) => !n.done && n.lane === i && Math.abs(n.time - t) < 0.19)
        light[i] = 0.15
        if (hit) {
          const perfect = Math.abs(hit.time - t) < 0.09
          hit.done = true
          combo++
          total += (perfect ? 100 : 60) + combo * 5
          score(total)
          message = perfect ? 'PERFECT' : 'GOOD'
          feedback = 0.32
          sound(melody[i], 0.19)
        } else {
          combo = 0
          sound(130, 0.09)
        }
      }
      light[i] -= dt
      box(x + 2, 0, 156, 540, light[i] > 0 ? palette[i] + '66' : '#170f36ad')
      box(x + 7, 413, 146, 13, palette[i])
      box(x + 7, 437, 146, 78, palette[i] + '38')
      label(letters[i], x + 80, 490, 36, palette[i])
    }
    for (const n of notes) {
      if (n.done || n.time - t > 1.58) continue
      const y = 419 + (t - n.time) * 282,
        x = 168 + 160 * n.lane
      if (n.time < t - 0.19) {
        n.done = true
        message = 'MISS'
        feedback = 0.24
        combo = 0
        continue
      }
      box(x, y - 15, 144, 30, palette[n.lane])
      box(x + 5, y - 11, 134, 6, '#ffffffc7')
    }
    label('COMBO', 81, 273, 22, '#ff99e9')
    label(combo, 81, 316, 38, '#fff')
    if (feedback > 0) label(message, 480, 282, 34, '#fff')
    const y = 265 + Math.sin(phase * Math.PI * 2) * 9
    box(847, y - 73, 16, 55, '#fff')
    box(895, y - 73, 16, 55, '#fff')
    box(835, y - 32, 88, 68, '#fff')
    box(825, y - 13, 16, 32, '#47f8ff')
    box(917, y - 13, 16, 32, '#47f8ff')
    box(853, y - 6, 8, 13, '#52124a')
    box(896, y - 6, 8, 13, '#52124a')
    box(874, y + 6, 10, 8, '#ff67a5')
    if (t > notes.at(-1).time + 0.55) end(true)
  }
}
