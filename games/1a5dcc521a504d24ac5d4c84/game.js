function createGame(api) {
  'use strict'
  const c = api.ctx,
    PI = Math.PI,
    TAU = PI * 2
  const omega = TAU / 3.6,
    limit = (34 * PI) / 180,
    R = 164
  const cos = Math.cos,
    sin = Math.sin
  let angle = -PI / 2,
    target = angle + omega
  let time = 0,
    hits = 0,
    misses = 0,
    dawn = 0
  let flash = 0,
    error = 0,
    finish = -1,
    ended = false
  let seed = 3187
  const particles = [],
    stars = [],
    houses = []
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (let i = 0; i < 235; i++) {
    stars.push([random() * 960, random() * 345, 0.4 + random() * 1.4, random() * TAU])
  }
  for (let row = 0; row < 3; row++) {
    let x = -30
    while (x < 980) {
      const w = 26 + row * 16 + random() * 24
      houses.push([x, 368 + row * 58 + random() * 39, w, 20 + random() * 38, row, random()])
      x += w - 3
    }
  }
  function rect(x, y, w, h, color) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  function paint(fill, stroke, width) {
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = width || 1
      c.stroke()
    }
  }
  function circle(x, y, r, fill, stroke, width) {
    c.beginPath()
    c.arc(x, y, r, 0, TAU)
    paint(fill, stroke, width)
  }
  function path(points, fill, stroke, width) {
    c.beginPath()
    c.moveTo(points[0], points[1])
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
    if (fill) c.closePath()
    paint(fill, stroke, width)
  }
  function arc(r, a, b, color, w) {
    c.beginPath()
    c.arc(0, 0, r, a, b)
    paint(null, color, w)
  }
  function shine(x, y, r, color, n = 4) {
    const p = []
    for (let i = 0; i < n * 2; i++) {
      const a = (i * PI) / n - PI / 2,
        len = i % 2 ? r * (n === 4 ? 0.26 : 0.47) : r
      p.push(x + cos(a) * len, y + sin(a) * len)
    }
    path(p, color)
  }
  function glow(x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, 'rgba(255,208,130,0)')
    rect(x - r, y - r, r * 2, r * 2, g)
  }
  function mix(a, b) {
    return 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * dawn)).join(',') + ')'
  }
  function scenery() {
    const sky = c.createLinearGradient(0, 0, 0, 430)
    sky.addColorStop(0, mix([12, 19, 59], [78, 102, 166]))
    sky.addColorStop(0.43, mix([54, 39, 107], [184, 121, 175]))
    sky.addColorStop(0.76, mix([148, 69, 124], [255, 169, 126]))
    sky.addColorStop(1, mix([255, 163, 109], [255, 231, 160]))
    rect(0, 0, 960, 540, sky)
    glow(785, 345, 250, 'rgba(255,191,105,' + (0.18 + 0.65 * dawn) + ')')
    for (const [x, y, r, phase] of stars) {
      c.globalAlpha = (0.62 + 0.32 * sin(time * 1.8 + phase)) * (1 - 0.58 * dawn)
      if (r > 1.6) shine(x, y, r * 3, '#fff1bf')
      else circle(x, y, r * 0.76, '#fff4db')
    }
    c.globalAlpha = 1
    glow(807, 115, 100, '#ffe19a66')
    c.save()
    c.translate(807, 115)
    c.rotate(-0.42)
    c.beginPath()
    c.arc(0, 0, 35, -1.1, 1.1, true)
    c.bezierCurveTo(-20, 21, -20, -21, 16, -31)
    paint('#fff2c0', '#fff6da', 1.5)
    c.restore()
    shine(832, 100, 8, '#fff9ce')
    const flight = (time + 1.1) % 6
    if (flight < 2.4) {
      const x = 265 - flight * 120,
        y = 55 + flight * 59
      const tail = c.createLinearGradient(x, y, x + 100, y - 49)
      tail.addColorStop(0, '#fff5bf')
      tail.addColorStop(1, '#fff4f000')
      path([x, y, x + 105, y - 53, x + 20, y - 8], tail)
      shine(x, y, 5, '#fffde1')
    }
    for (let k = 0; k < 3; k++) {
      const p = [0, 540]
      for (let x = 0; x <= 980; x += 14) {
        const y =
          321 +
          k * 32 +
          22 * sin(x * 0.021 + k * 5) +
          13 * sin(x * 0.048 + k) +
          6 * sin(x * 0.12 + k)
        p.push(x, y)
      }
      p.push(980, 540)
      path(p, ['#735183', '#503e73', '#332e58'][k])
    }
    for (const [x, y, w, h, row, f] of houses) {
      const wall = ['#524068', '#3c3155', '#262442'][row]
      const roof = ['#382e57', '#282345', '#191b38'][row]
      rect(x, y, w, 540 - y, wall)
      rect(x + w * 0.69, y - h * 0.78, w * 0.12, h, roof)
      rect(x + w * 0.66, y - h * 0.8, w * 0.18, 4, '#977182')
      path([x - 4, y + 2, x + w * 0.5, y - h, x + w + 4, y + 2], roof, '#ba7980', 1)
      path([x + w * 0.5, y - h, x + w + 4, y + 2, x + w * 0.68, y + 2], '#ffffff0e')
      circle(x + w * 0.5, y - h * 0.35, 3 + row, f > 0.26 ? '#ffcd78' : '#573e5b')
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 3; k++) {
          const wx = x + w * (0.13 + j * 0.31),
            wy = y + 9 + k * 23
          if (wy > 540) continue
          const lit = sin(f * 75 + j * 9 + k * 3) > -0.3
          if (lit && row > 0) glow(wx + 3, wy + 5, 14, '#ff9c3940')
          rect(wx, wy, 5 + row * 2, 10 + row * 2, lit ? '#ffcf82' : '#211f3e')
          if (lit) {
            rect(wx + 2 + row, wy, 1, 10 + row * 2, '#b76c54')
            rect(wx, wy + 4, 5 + row * 2, 1, '#b76c54')
          }
        }
    }
    path([302, 540, 328, 334, 632, 334, 658, 540], '#1c1d37', '#b17a43', 5)
    for (let i = 0; i < 9; i++) rect(341 + i * 34, 446, 7, 94, '#775137')
  }
  function gear(x, y, teeth, rotation) {
    const r = teeth * 2
    c.save()
    c.translate(x, y)
    c.rotate(rotation)
    const p = []
    for (let i = 0; i < teeth; i++) {
      for (const [offset, size] of [
        [0, -2],
        [0.16, 3],
        [0.54, 3],
        [0.7, -2],
      ]) {
        const a = ((i + offset) * TAU) / teeth
        p.push(cos(a) * (r + size), sin(a) * (r + size))
      }
    }
    path(p, '#bc8743', '#ffdb89', 1)
    circle(0, 0, r - 6, '#16233e', '#75492b', 2)
    for (let i = 0; i < 6; i++) {
      c.rotate(PI / 3)
      rect(-2, 0, 4, r - 5, '#d59d50')
    }
    circle(0, 0, 9, '#f0bb62', '#78452b', 2)
    circle(0, 0, 4, '#805132', '#ffda8e', 1)
    c.restore()
  }
  function clock() {
    c.save()
    c.translate(480, 270)
    const brass = c.createLinearGradient(-140, -210, 125, 205)
    ;['#fff0a9', '#b97835', '#f4ca72', '#80502d', '#ffe7a0', '#a86636'].forEach((v, i) =>
      brass.addColorStop(i / 5, v),
    )
    c.shadowColor = '#0a0829'
    c.shadowBlur = 24
    c.shadowOffsetY = 9
    circle(0, 0, 226, '#513326')
    c.shadowBlur = 0
    c.shadowOffsetY = 0
    circle(0, 0, 224, brass, '#ffe3a1', 2)
    circle(0, 0, 216, '#473039', '#82552b', 3)
    circle(0, 0, 205, '#1a203d', brass, 6)
    for (let i = 0; i < 24; i++) {
      const a = (i * TAU) / 24,
        x = 211 * cos(a),
        y = 211 * sin(a)
      circle(x, y, 3.7, '#a26937', '#ffdb8c', 1)
      circle(x - 1, y - 1, 1.5, '#ffedb1')
    }
    const face = c.createRadialGradient(-35, -46, 8, 0, 0, 194)
    face.addColorStop(0, '#334676')
    face.addColorStop(0.65, '#192d54')
    face.addColorStop(1, '#10172f')
    circle(0, 0, 199, face, '#e8b86c', 1.5)
    for (let i = 0; i < 120; i++) {
      const a = (i * TAU) / 120,
        r = i % 10 === 0 ? 179 : i % 2 === 0 ? 186 : 191
      path(
        [cos(a) * r, sin(a) * r, cos(a) * 196, sin(a) * 196],
        null,
        i % 10 === 0 ? '#ffdf98' : '#b68d5c',
        i % 10 === 0 ? 3 : 1,
      )
    }
    circle(0, 0, 179, null, '#c69956', 1)
    circle(0, 0, 148, null, '#bc8c55', 1)
    circle(0, 0, 142, null, '#ba9a694d', 1)
    for (let i = 0; i < 95; i++) {
      const a = i * 2.399,
        r = 20 + ((i * 47) % 118)
      circle(r * cos(a), r * sin(a), i % 7 === 0 ? 1.3 : 0.65, '#bddafa99')
    }
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6
      shine(134 * cos(a), 134 * sin(a), i % 3 === 0 ? 8 : 4, '#efd394')
    }
    const constellation = [
      -110, -25, -86, -71, -55, -62, -29, -98, 16, -86, 57, -109, 91, -64, 74, -36, 104, -16,
    ]
    path(constellation, null, '#a8dfff70', 1.2)
    for (let i = 0; i < constellation.length; i += 2)
      shine(constellation[i], constellation[i + 1], i % 4 ? 3 : 5, '#c9ebff')
    gear(-58, 46, 20, time * 0.21)
    gear(14, 46, 16, (-time * 0.21 * 20) / 16 + 0.06)
    gear(70, 46, 12, (time * 0.21 * 20) / 12)
    c.lineCap = 'butt'
    arc(R, 0, TAU, '#070e2380', 25)
    c.shadowColor = '#43ffd1'
    c.shadowBlur = 13
    arc(R, target - limit, target + limit, '#65efcc', 27)
    c.shadowBlur = 0
    arc(R, target - limit, target + limit, '#acffe4', 19)
    arc(R - 11, target - limit, target + limit, '#effff4', 1.5)
    arc(R + 11, target - limit, target + limit, '#effff4', 1.5)
    for (const a of [target - limit, target + limit]) {
      path([151 * cos(a), 151 * sin(a), 177 * cos(a), 177 * sin(a)], null, '#f6fff1', 2)
    }
    c.save()
    c.rotate(target)
    path([R - 9, 0, R, -6, R + 9, 0, R, 6], '#278e83', '#faffde', 1.5)
    c.restore()
    for (let i = 1; i <= 18; i++) {
      const a = angle - i * 0.033
      c.globalAlpha = (1 - i / 19) * 0.65
      circle(R * cos(a), R * sin(a), 4 - i * 0.18, '#ffe599')
    }
    c.globalAlpha = 1
    c.save()
    c.rotate(angle)
    path(
      [-42, 0, -25, -8, -12, -4, 0, -7, 141, -3, R, 0, 141, 3, 0, 7, -12, 4, -25, 8],
      '#d79337',
      '#6e3e25',
      2,
    )
    path([-39, 0, -25, -6, 0, -5, R, 0], '#ffeb91')
    path([0, 0, R, 0], null, '#fff3bb', 2)
    c.restore()
    circle(0, 0, 15, brass, '#673b2a', 2)
    circle(0, 0, 9, '#17344c', '#fff0a9', 1.5)
    shine(0, 0, 7, '#ffe9a4')
    const x = R * cos(angle),
      y = R * sin(angle)
    glow(x, y, 33, '#ffdb70cf')
    c.shadowBlur = 13
    c.shadowColor = '#fff6b0'
    shine(x, y, 21 + sin(time * 7) * 1.5, '#fff')
    c.shadowBlur = 0
    if (flash > 0) circle(0, 0, 180 + 25 * (1 - flash), null, 'rgba(255,241,164,' + flash + ')', 3)
    if (error > 0) circle(0, 0, 201, null, 'rgba(255,92,112,' + error + ')', 7)
    c.restore()
  }
  function hud() {
    for (let i = 0; i < 8; i++) {
      const x = 29 + i * 31
      if (i < hits) glow(x, 30, 23, '#ffc83b88')
      shine(x, 30, 15, i < hits ? '#fff0a2' : '#e6be85', 5)
      shine(x, 30, 12, i < hits ? '#ffbf43' : '#29284e', 5)
      if (i < hits) shine(x - 2, 27, 4, '#fffde0')
    }
    for (let i = 0; i < 3 - misses; i++) {
      c.save()
      c.translate(928 - i * 37, 30)
      c.beginPath()
      c.moveTo(0, 14)
      c.bezierCurveTo(-29, -4, -9, -22, 0, -10)
      c.bezierCurveTo(9, -22, 29, -4, 0, 14)
      paint('#ef6178', '#ffd0ac', 1.8)
      circle(-6, -7, 2.7, '#ffe5d1')
      c.restore()
    }
  }
  function attempt() {
    const difference = Math.abs(Math.atan2(sin(angle - target), cos(angle - target)))
    const good = difference <= limit + 1e-10
    if (good) {
      hits++
      api.score(hits * 100)
      api.sound(784 * Math.pow(2, hits / 12), 0.13)
      api.sound(1174 * Math.pow(2, hits / 12), 0.09)
      target = (target + PI) % TAU
      flash = 1
    } else {
      misses++
      error = 1
      api.sound(164, 0.16)
    }
    for (let i = 0; i < (good ? 34 : 16); i++) {
      const a = random() * TAU,
        speed = 40 + random() * 150
      particles.push({
        x: 480 + R * cos(angle),
        y: 270 + R * sin(angle),
        vx: speed * cos(a),
        vy: speed * sin(a),
        life: 0.4 + random() * 0.5,
        color: good ? (i % 2 ? '#fff5ba' : '#8fffe1') : '#ff91a3',
      })
    }
    if (hits === 8 || misses === 3) finish = 0.85
  }
  return function tick(dt) {
    time += dt
    flash = Math.max(0, flash - dt * 2.5)
    error = Math.max(0, error - dt * 3)
    if (finish < 0) {
      angle = (angle + omega * (1 + hits * 0.08) * dt) % TAU
      if (api.input.tap || (api.input.pressed && api.input.pressed.Space)) attempt()
    } else if (!ended) {
      finish = Math.max(0, finish - dt)
      if (finish === 0) {
        ended = true
        api.end(hits === 8)
      }
    }
    dawn += (hits / 8 - dawn) * (1 - Math.exp(-dt * 5))
    c.save()
    c.lineJoin = 'round'
    scenery()
    clock()
    hud()
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]
      p.life -= dt
      if (p.life <= 0) {
        particles.splice(i, 1)
        continue
      }
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 160 * dt
      c.globalAlpha = Math.min(1, p.life * 3)
      shine(p.x, p.y, p.life * 7, p.color)
    }
    c.restore()
  }
}
