function createGame(api) {
  const c = api.ctx,
    pi = Math.PI,
    tau = pi * 2,
    sin = Math.sin,
    cos = Math.cos
  let time = 0,
    clock = -0.8,
    side = 0,
    answered = false,
    correct = false,
    chosen = 0
  let rescued = 0,
    misses = 0,
    points = 0,
    reward = 0,
    feedback = 0,
    ending = 0,
    done = false
  let seed = 319
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const bubbles = Array.from({ length: 62 }, () => [
    random() * 960,
    random() * 560,
    1 + random() * 4,
    8 + random() * 22,
  ])
  const rocks = Array.from({ length: 45 }, () => [random() * 960, random() * 50, 7 + random() * 32])
  function ellipse(x, y, w, h, color) {
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, tau)
    c.fillStyle = color
    c.fill()
  }
  function line(x, y, u, v, color, width) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
  function label(str, x, y, size, color) {
    c.font = 'bold ' + size + 'px sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = color
    c.fillText(str, x, y)
  }
  function box(x, y, w, h, r, color) {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fillStyle = color
    c.fill()
  }
  function glow(x, y, r, color) {
    let g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, 'rgba(48,224,255,0)')
    ellipse(x, y, r, r, g)
  }
  function ring(x, y, r, color, w) {
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    c.strokeStyle = color
    c.lineWidth = w
    c.stroke()
  }
  function coral(x, y, size, color, depth, angle) {
    const u = x + sin(angle) * size,
      v = y - cos(angle) * size
    line(x, y, u, v, color, depth * 1.8 + 1)
    if (depth > 0) {
      coral(u, v, size * 0.73, color, depth - 1, angle - 0.49)
      coral(u, v, size * 0.76, color, depth - 1, angle + 0.47)
    } else ellipse(u, v, 2, 2, '#ffbc9f')
  }
  function sea() {
    let g = c.createLinearGradient(0, 0, 0, 540)
    g.addColorStop(0, '#149eab')
    g.addColorStop(0.34, '#075e80')
    g.addColorStop(0.72, '#12365e')
    g.addColorStop(1, '#0b153b')
    c.fillStyle = g
    c.fillRect(0, 0, 960, 540)
    for (let i = 0; i < 10; i++) {
      let x = i * 125 - 65 + sin(time * 0.24 + i) * 20
      let ray = c.createLinearGradient(0, 0, 0, 420)
      ray.addColorStop(0, 'rgba(163,255,229,.19)')
      ray.addColorStop(1, 'rgba(96,243,255,0)')
      c.fillStyle = ray
      c.beginPath()
      c.moveTo(x, 0)
      c.lineTo(x + 35, 0)
      c.lineTo(x - 55, 420)
      c.lineTo(x - 190, 420)
      c.fill()
    }
    for (let i = 0; i < 36; i++) {
      let x = ((i * 137 + time * 10) % 1050) - 50,
        y = 4 + ((i * 23) % 39) + sin(time + i) * 3
      ellipse(x, y, 16 + (i % 6) * 5, 1.4, 'rgba(191,255,242,.23)')
    }
    for (let layer = 0; layer < 3; layer++) {
      c.beginPath()
      c.moveTo(0, 540)
      for (let x = 0; x <= 970; x += 10) {
        let y =
          355 +
          layer * 57 +
          sin(x * 0.012 + layer * 3) * 28 +
          sin(x * 0.033 + layer) * 12 -
          50 * Math.pow(Math.abs(x - 480) / 480, 2)
        c.lineTo(x, y)
      }
      c.lineTo(970, 540)
      c.fillStyle = ['#11516c', '#0c3856', '#102344'][layer]
      c.fill()
    }
    for (let i = 0; i < 16; i++) {
      let direction = i < 8 ? 1 : -1,
        x = ((time * 15 + i * 49) % 1200) - 100
      if (direction < 0) x = 960 - x
      let y = 127 + (i % 4) * 17 + sin(time * 0.8 + i) * 8 + (i < 8 ? 0 : 194)
      c.save()
      c.translate(x, y)
      c.scale(direction * (0.6 + (i % 3) * 0.18), 0.8)
      ellipse(0, 0, 12, 5, '#0a4665')
      c.fillStyle = '#0a4665'
      c.beginPath()
      c.moveTo(-8, 0)
      c.lineTo(-19, -6)
      c.lineTo(-18, 6)
      c.fill()
      ellipse(6, -1, 1.3, 1.3, '#71b9b6')
      c.restore()
    }
    for (let i = 0; i < 28; i++) {
      let x = (i * 157) % 966,
        h = 38 + (i % 6) * 12,
        y = 485 + sin(x * 0.03) * 16
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(x - 20, y - h * 0.5, x + sin(time + i) * 11, y - h)
      c.quadraticCurveTo(x + 10, y - h * 0.55, x + 6, y)
      c.fillStyle = i % 2 ? '#14716f' : '#12576b'
      c.fill()
    }
    for (const [x, y, r] of rocks) {
      ellipse(x, 475 + y, r * 1.5, r, '#122d4b')
      ellipse(x - 3, 471 + y, r * 1.35, r * 0.78, '#19415a')
      ellipse(x - 5, 467 + y, r * 0.75, r * 0.22, '#246073')
    }
    coral(39, 469, 38, '#e36b80', 3, -0.1)
    coral(118, 493, 29, '#f39c7c', 3, 0.3)
    coral(899, 477, 37, '#f17c83', 3, 0.12)
    coral(951, 452, 26, '#b670a7', 3, -0.3)
    for (const [bx, by, r, s] of bubbles) {
      let y = 550 - ((by + time * s) % 565),
        x = bx + sin(time * 0.7 + by) * 8
      ring(x, y, r, 'rgba(161,244,250,.25)', 1)
      ellipse(x - r * 0.25, y - r * 0.4, r * 0.3, r * 0.26, 'rgba(210,255,255,.57)')
    }
  }
  function jelly(x, y, scale, phase) {
    c.save()
    c.translate(x, y)
    c.scale(scale, scale)
    glow(0, 0, 110, 'rgba(97,255,242,.58)')
    for (let j = -2; j <= 2; j++) {
      c.beginPath()
      c.moveTo(j * 13, 5)
      for (let n = 1; n <= 24; n++) {
        let v = n * 2.6
        c.lineTo(j * 13 + sin(v * 0.11 + phase + j) * 6, 5 + v * (1 - Math.abs(j) * 0.09))
      }
      c.strokeStyle = j % 2 ? '#7bf5ed' : '#b7fff4'
      c.lineWidth = 4
      c.stroke()
    }
    let g = c.createLinearGradient(0, -53, 0, 22)
    g.addColorStop(0, '#f5fff8')
    g.addColorStop(0.44, '#8afbee')
    g.addColorStop(1, '#35c8d7')
    c.beginPath()
    c.moveTo(-51, 9)
    c.bezierCurveTo(-49, -72, 49, -72, 51, 9)
    for (let i = 0; i < 6; i++) c.quadraticCurveTo(42 - i * 17, 23, 34 - i * 17, 9)
    c.closePath()
    c.fillStyle = g
    c.fill()
    c.strokeStyle = '#d3fff6'
    c.lineWidth = 2
    c.stroke()
    ellipse(-18, -28, 12, 5, '#eeffff')
    ellipse(13, -34, 5, 4, '#cefff7')
    for (let d of [-1, 1]) {
      ellipse(d * 16, -5, 4, 6, '#174763')
      ellipse(d * 16 - 1, -7, 1.5, 2, 'white')
      ellipse(d * 27, 3, 7, 3, '#ff9eba')
    }
    c.beginPath()
    c.arc(0, -3, 6, 0.18, pi - 0.18)
    c.strokeStyle = '#16617b'
    c.lineWidth = 2.5
    c.stroke()
    c.restore()
  }
  function submarine(x, y) {
    c.save()
    c.translate(x, y)
    c.rotate(sin(time * 1.7) * 0.035)
    glow(0, 0, 112, 'rgba(120,231,224,.19)')
    box(-12, -69, 17, 36, 7, '#d88725')
    box(-12, -70, 35, 15, 6, '#ffd454')
    ellipse(22, -62, 6, 8, '#8d5933')
    ellipse(24, -62, 3, 5, '#a8f6ed')
    box(-80, -12, 28, 25, 6, '#ee922a')
    ellipse(-82, 0, 6, 25 * Math.abs(sin(time * 10)) + 5, '#83c9c6')
    ellipse(0, 5, 73, 52, '#a5562c')
    let gold = c.createLinearGradient(0, -50, 0, 52)
    gold.addColorStop(0, '#fff29a')
    gold.addColorStop(0.42, '#ffd143')
    gold.addColorStop(1, '#f49427')
    ellipse(0, 0, 72, 51, gold)
    ellipse(-22, -34, 21, 5, '#fff7bd')
    box(-35, 45, 72, 9, 5, '#ca792c')
    ellipse(8, -1, 43, 42, '#a96b34')
    ellipse(8, -3, 41, 40, '#ffe99c')
    ellipse(8, -3, 35, 35, '#1b5573')
    ellipse(8, -6, 31, 30, '#21859b')
    ellipse(1, -20, 17, 7, 'rgba(187,255,249,.48)')
    for (let d of [-1, 1]) {
      ellipse(8 + d * 13, -1, 4, 6, '#082f4a')
      ellipse(7 + d * 13, -3, 1.5, 2, 'white')
      ellipse(8 + d * 22, 8, 6, 3, '#ee9991')
    }
    c.beginPath()
    c.arc(8, 3, 7, 0.13, pi - 0.13)
    c.lineWidth = 3
    c.strokeStyle = '#10384e'
    c.stroke()
    for (let i = 0; i < 8; i++)
      ellipse(8 + cos((i * pi) / 4) * 38, -3 + sin((i * pi) / 4) * 37, 2, 2, '#ba904b')
    ellipse(66, 4, 9, 14, '#e29832')
    ellipse(70, 3, 6, 11, '#fff5b1')
    glow(73, 3, 27, 'rgba(255,237,129,.48)')
    c.restore()
  }
  function heart(x, y, alive) {
    c.beginPath()
    c.moveTo(x, y + 13)
    c.bezierCurveTo(x - 34, y - 8, x - 11, y - 25, x, y - 12)
    c.bezierCurveTo(x + 11, y - 25, x + 34, y - 8, x, y + 13)
    c.fillStyle = alive ? '#ff7188' : '#34566d'
    c.fill()
    if (alive) ellipse(x - 8, y - 9, 4, 2, '#ffd0cf')
  }
  function answer(pick) {
    answered = true
    chosen = pick
    correct = pick === side
    feedback = 0.7
    if (correct) {
      reward = clock < 0.9 ? 150 : 100
      points += reward
      rescued++
      api.score(points)
      api.sfx('collect', side < 0 ? 230 : 730, 265)
    } else {
      misses++
      api.sfx('hit', pick === 0 ? 480 : pick < 0 ? 230 : 730, 270)
    }
    if (rescued >= 8 || misses >= 3) ending = 0.85
  }
  api.score(0)
  return function tick(dt) {
    if (done) return
    time += dt
    clock += dt
    feedback = Math.max(0, feedback - dt)
    if (ending > 0) {
      ending -= dt
      if (ending <= 0) {
        done = true
        api.end(rescued >= 8)
        return
      }
    } else {
      if (clock >= 2.5) {
        clock -= 2.5
        answered = false
        side = 0
        feedback = 0
      }
      if (clock >= 0 && !side) {
        side = Math.random() < 0.5 ? -1 : 1
        api.sfx('action', side < 0 ? 55 : 905, 270)
      }
      if (side && !answered) {
        const input = api.input
        let pick = input.tap
          ? input.x < 480
            ? -1
            : 1
          : input.pressed.ArrowLeft
            ? -1
            : input.pressed.ArrowRight
              ? 1
              : 0
        if (clock >= 2.3) answer(0)
        else if (pick) answer(pick)
      }
    }
    c.lineCap = 'round'
    c.lineJoin = 'round'
    sea()
    let target = side < 0 ? 230 : 730
    if (answered && feedback > 0) {
      let x = chosen === 0 ? 480 : chosen < 0 ? 240 : 720
      glow(x, 270, 260, correct ? 'rgba(92,255,192,.27)' : 'rgba(255,81,107,.32)')
    }
    if (side && ((clock >= 0.9 && !answered) || (answered && feedback > 0))) {
      let p = answered ? 1 - feedback / 0.7 : 0
      let x = target + (480 - target) * (correct && answered ? p * p : 0),
        y = 250 + sin(time * 3) * 7 - (answered && correct ? p * 89 : 0)
      for (let j = 0; j < 3; j++) {
        let f = (time * 1.05 + j / 3) % 1
        ring(target, 254, 68 + f * 110, 'rgba(132,255,239,' + (1 - f) * 0.7 + ')', 3)
      }
      jelly(x, y, answered && correct ? 1.15 - p * 0.7 : 1.18 + sin(time * 5) * 0.045, time * 4)
    }
    for (let d of [-1, 1]) {
      let x = 480 + d * 382,
        y = 261
      c.save()
      c.globalAlpha = 0.55
      line(x - d * 12, y - 15, x + d * 4, y, '#c0f7f2', 5)
      line(x + d * 4, y, x - d * 12, y + 15, '#c0f7f2', 5)
      c.restore()
    }
    let bob = sin(time * 2.5) * 5
    submarine(480 + (answered && !correct ? sin(feedback * 60) * feedback * 8 : 0), 251 + bob)
    for (let i = 0; i < rescued; i++) {
      let a = (i - 3.5) * 0.28
      jelly(480 + sin(a) * 142, 343 + cos(a) * 25 + sin(time * 3 + i) * 3, 0.22, time * 4 + i)
    }
    box(18, 16, 242, 64, 22, 'rgba(4,28,57,.83)')
    label('救出', 69, 48, 21, '#8ce8df')
    label(rescued + ' / 8', 170, 48, 31, '#f2ffff')
    box(337, 16, 286, 64, 22, 'rgba(4,28,57,.83)')
    label('スコア', 405, 48, 19, '#92e4e0')
    label(String(points), 532, 48, 32, '#ffe388')
    box(700, 16, 242, 64, 22, 'rgba(4,28,57,.83)')
    label('ライフ', 756, 48, 19, '#a3eeee')
    for (let i = 0; i < 3; i++) heart(813 + i * 43, 49, i < 3 - misses)
    if (answered) {
      let msg = correct
        ? reward === 150
          ? '早押し！ +150'
          : '救出！ +100'
        : chosen === 0
          ? '時間切れ'
          : '反対の海だよ'
      box(323, 107, 314, 51, 24, 'rgba(5,29,55,.84)')
      label(msg, 480, 133, 26, correct ? '#ffea88' : '#ffacb5')
    } else if (clock < 0) {
      label('耳をすませて…', 480, 132, 25, '#e2ffff')
    }
    box(163, 421, 634, 92, 25, 'rgba(5,24,52,.89)')
    let remain = Math.max(0, 2.3 - Math.max(0, clock))
    label(
      answered
        ? correct
          ? '救出成功'
          : 'ミス'
        : clock < 0
          ? 'まもなく開始'
          : clock < 0.9
            ? '音を聴こう'
            : '光を見つけよう',
      320,
      450,
      22,
      '#e1ffff',
    )
    label(
      answered ? '次のソナーまで' : clock < 0.9 ? '早押し 150点' : '救出 100点',
      528,
      450,
      19,
      '#ffe394',
    )
    label(
      (answered ? Math.max(0, 2.5 - clock) : remain).toFixed(1) + ' 秒',
      706,
      450,
      25,
      '#ffffff',
    )
    box(194, 477, 572, 13, 7, '#244964')
    let fraction = answered ? Math.max(0, 2.5 - clock) / 2.5 : remain / 2.3
    if (fraction > 0)
      box(
        194,
        477,
        572 * fraction,
        13,
        6,
        answered ? '#8ba9bd' : clock < 0.9 ? '#ffe37e' : '#62eddb',
      )
    if (!answered) line(194 + (572 * 1.4) / 2.3, 474, 194 + (572 * 1.4) / 2.3, 493, '#efffff', 2)
    if (ending > 0) {
      box(240, 182, 480, 145, 30, 'rgba(5,24,52,.94)')
      label(rescued >= 8 ? 'みんな、おかえり！' : 'また海で会おう', 480, 233, 34, '#ffea98')
      label(rescued + '匹 救出　' + points + '点', 480, 282, 25, '#b2fff1')
    }
  }
}
