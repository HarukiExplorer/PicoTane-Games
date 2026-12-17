function createGame(api) {
  const ctx = api.ctx,
    W = 960,
    H = 540,
    TAU = Math.PI * 2
  const S = {
    t: 0,
    score: 0,
    hits: 0,
    miss: 0,
    done: false,
    won: false,
    pulse: 0,
    flash: 0,
    stars: [],
    sparks: [],
    bg: 0,
    target: 0,
    rot: 0,
    speed: TAU / 3.6,
  }
  function rand(a, b) {
    return a + Math.random() * (b - a)
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v
  }
  function ang(a) {
    a %= TAU
    return a < 0 ? a + TAU : a
  }
  function dAng(a, b) {
    let d = ang(a) - ang(b)
    if (d > Math.PI) d -= TAU
    if (d < -Math.PI) d += TAU
    return Math.abs(d)
  }
  function spawnTarget() {
    S.target = ang(S.rot + Math.PI + rand(-0.02, 0.02))
  }
  function hit() {
    if (S.done || S.pulse > 0.12) return
    const diff = dAng(S.rot, S.target),
      ok = diff <= (Math.PI * 34) / 180
    if (ok) {
      S.hits++
      S.score += 100
      api.score(S.score)
      api.sound(980, 0.07)
      api.sound(1470, 0.05)
      S.flash = 1
      for (let i = 0; i < 28; i++)
        S.sparks.push({
          x: 480,
          y: 250,
          vx: rand(-180, 180),
          vy: rand(-180, 180),
          life: rand(0.35, 0.9),
          r: rand(1.5, 3.8),
          c: Math.random() < 0.7,
        })
      S.rot = S.target
      S.speed = (TAU / 3.6) * (1 + 0.08 * S.hits)
      spawnTarget()
      if (S.hits >= 8) {
        S.done = true
        S.won = true
        api.end(true)
      }
    } else {
      S.miss++
      api.sound(180, 0.09)
      for (let i = 0; i < 14; i++)
        S.sparks.push({
          x: 480 + rand(-14, 14),
          y: 250 + rand(-14, 14),
          vx: rand(-120, 120),
          vy: rand(-120, 120),
          life: rand(0.2, 0.55),
          r: rand(1.4, 3),
          c: false,
        })
      if (S.miss >= 3) {
        S.done = true
        S.won = false
        api.end(false)
      }
    }
    S.pulse = 0
  }
  spawnTarget()
  return function tick(dt) {
    const input = api.input || {},
      keys = input.keys || {},
      prs = input.pressed || {}
    if ((input.tap || prs.Space || prs.Enter) && !S.done) hit()
    S.t += dt
    S.pulse += dt
    S.rot = ang(S.rot + S.speed * dt * (S.done ? 0.1 : 1))
    S.bg = clamp(S.bg + dt * 0.12, 0, 1)
    if (
      !S.done &&
      S.pulse > 1 &&
      dAng(S.rot, S.target) > Math.PI * 0.75 &&
      Math.random() < dt * 0.15
    )
      spawnTarget()
    for (let i = S.sparks.length - 1; i >= 0; i--) {
      const p = S.sparks[i]
      p.life -= dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 240 * dt
      if (p.life <= 0) S.sparks.splice(i, 1)
    }
    ctx.clearRect(0, 0, W, H)
    const sky = ctx.createLinearGradient(0, 0, 0, H)
    sky.addColorStop(0, '#081226')
    sky.addColorStop(0.34, '#2c1a52')
    sky.addColorStop(0.68, '#8b3d72')
    sky.addColorStop(1, '#ffb06f')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = 'rgba(255,255,255,0.08)'
    for (let i = 0; i < 90; i++) {
      const x = (i * 97 + S.t * 18) % W,
        y = ((i * 53) % 260) + Math.sin(i * 0.7 + S.t) * 6
      ctx.fillRect(x, y, 2, 2)
    }
    ctx.fillStyle = '#f6d77a'
    ctx.beginPath()
    ctx.arc(786, 92, 20, 0, TAU)
    ctx.fill()
    ctx.fillStyle = 'rgba(255,235,170,0.5)'
    ctx.beginPath()
    ctx.arc(786, 92, 34, 0, TAU)
    ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,0.18)'
    ctx.beginPath()
    ctx.moveTo(760, 82)
    ctx.lineTo(803, 70)
    ctx.lineTo(792, 113)
    ctx.closePath()
    ctx.fill()
    ctx.save()
    ctx.translate(0, 0)
    ctx.fillStyle = '#15112b'
    ctx.beginPath()
    ctx.moveTo(0, 430)
    for (let i = 0; i <= 8; i++) {
      const x = i * 120,
        y = 430 - Math.sin(i * 0.6) * 14 - Math.cos(i * 0.9) * 8
      ctx.lineTo(x, y)
    }
    ctx.lineTo(W, 540)
    ctx.lineTo(0, 540)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#2a2340'
    for (let i = 0; i < 12; i++) {
      const x = i * 90 + (i % 2) * 18
      ctx.beginPath()
      ctx.moveTo(x, 410)
      ctx.lineTo(x + 42, 360 - (i % 3) * 10)
      ctx.lineTo(x + 84, 410)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = i % 3 === 0 ? '#ffd88b' : '#ffb56f'
      ctx.fillRect(x + 28, 384, 8, 12)
      ctx.fillStyle = '#2a2340'
    }
    for (let i = 0; i < 9; i++) {
      const x = 40 + i * 110
      ctx.fillStyle = i % 2 ? '#8f6340' : '#714d31'
      ctx.fillRect(x, 390 - (i % 3) * 10, 70, 150)
      ctx.fillStyle = '#ffdca0'
      for (let j = 0; j < 5; j++)
        if ((i + j) % 3 !== 0) ctx.fillRect(x + 10 + (j % 2) * 24, 410 + j * 18, 12, 14)
      ctx.fillStyle = '#2d2338'
      ctx.fillRect(x + 6, 530, 58, 10)
    }
    ctx.restore()
    for (let i = 0; i < 12; i++) {
      const x = 70 + i * 72 + Math.sin(S.t * 0.4 + i) * 6,
        y = 320 + Math.sin(i * 0.7) * 8
      ctx.fillStyle = i % 2 ? '#3f2b54' : '#5a3c69'
      ctx.fillRect(x, y, 18, 40)
      ctx.fillStyle = '#ffd68a'
      ctx.fillRect(x + 4, y + 14, 10, 10)
    }
    ctx.save()
    ctx.translate(480, 250)
    ctx.fillStyle = '#1a1630'
    ctx.beginPath()
    ctx.arc(0, 0, 188, 0, TAU)
    ctx.fill()
    const g = ctx.createLinearGradient(-180, -180, 180, 180)
    g.addColorStop(0, '#d8b06a')
    g.addColorStop(0.5, '#7f5a22')
    g.addColorStop(1, '#f2d58c')
    ctx.strokeStyle = g
    ctx.lineWidth = 16
    ctx.beginPath()
    ctx.arc(0, 0, 188, 0, TAU)
    ctx.stroke()
    ctx.fillStyle = '#2b213f'
    ctx.beginPath()
    ctx.arc(0, 0, 166, 0, TAU)
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,237,178,0.3)'
    ctx.lineWidth = 2
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * TAU - Math.PI / 2,
        r1 = 150,
        r2 = i % 5 === 0 ? 170 : 162
      ctx.beginPath()
      ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1)
      ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2)
      ctx.stroke()
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'
    ctx.lineWidth = 9
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU - Math.PI / 2
      ctx.beginPath()
      ctx.arc(Math.cos(a) * 92, Math.sin(a) * 92, 22, 0, TAU)
      ctx.stroke()
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU - Math.PI / 2
      ctx.fillStyle = '#f6d8aa'
      ctx.beginPath()
      ctx.arc(Math.cos(a) * 132, Math.sin(a) * 132, 4.4, 0, TAU)
      ctx.fill()
    }
    ctx.save()
    ctx.rotate(S.target - Math.PI / 2)
    ctx.strokeStyle = 'rgba(180,255,245,0.95)'
    ctx.lineWidth = 40
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(0, 0, 146, (-Math.PI * 34) / 180, (Math.PI * 34) / 180)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(180,255,245,0.22)'
    ctx.lineWidth = 58
    ctx.beginPath()
    ctx.arc(0, 0, 146, (-Math.PI * 34) / 180, (Math.PI * 34) / 180)
    ctx.stroke()
    ctx.fillStyle = 'rgba(235,255,248,0.96)'
    ctx.beginPath()
    ctx.arc(0, -146, 11, 0, TAU)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.moveTo(0, -174)
    ctx.lineTo(11, -146)
    ctx.lineTo(0, -118)
    ctx.lineTo(-11, -146)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,0.7)'
    ctx.beginPath()
    ctx.moveTo(0, -164)
    ctx.lineTo(7, -146)
    ctx.lineTo(0, -128)
    ctx.lineTo(-7, -146)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
    ctx.rotate(S.rot - Math.PI / 2)
    ctx.fillStyle = '#f8efe3'
    ctx.beginPath()
    ctx.moveTo(-8, 0)
    ctx.lineTo(8, 0)
    ctx.lineTo(0, -122)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#d8b46a'
    ctx.beginPath()
    ctx.arc(0, 0, 10, 0, TAU)
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,248,220,0.75)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(0, -146)
    ctx.stroke()
    ctx.restore()
    ctx.fillStyle = 'rgba(255,248,220,0.16)'
    ctx.fillRect(0, 0, W, H)
    ctx.save()
    ctx.translate(480, 250)
    ctx.strokeStyle = 'rgba(255,245,210,0.28)'
    ctx.lineWidth = 1.5
    for (let i = 0; i < 8; i++) {
      ctx.save()
      ctx.rotate((i * Math.PI) / 4 + S.t * 0.07)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(0, -214)
      ctx.stroke()
      ctx.restore()
    }
    ctx.restore()
    ctx.fillStyle = '#fff7dc'
    for (let i = 0; i < S.hits; i++) {
      const x = 24 + i * 26,
        y = 24,
        cy = 10
      ctx.beginPath()
      ctx.moveTo(x, y - cy)
      ctx.lineTo(x + 3, y - 3)
      ctx.lineTo(x + 12, y - 2)
      ctx.lineTo(x + 5, y + 4)
      ctx.lineTo(x + 7, y + 13)
      ctx.lineTo(x, y + 8)
      ctx.lineTo(x - 7, y + 13)
      ctx.lineTo(x - 5, y + 4)
      ctx.lineTo(x - 12, y - 2)
      ctx.lineTo(x - 3, y - 3)
      ctx.closePath()
      ctx.fill()
    }
    ctx.fillStyle = '#ff6d6d'
    for (let i = 0; i < 3; i++) {
      const x = W - 28 - i * 28,
        y = 24
      ctx.beginPath()
      ctx.arc(x, y, 8, 0, TAU)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(x - 6, y - 2, 4, 0, TAU)
      ctx.arc(x + 6, y - 2, 4, 0, TAU)
      ctx.fill()
    }
    ctx.fillStyle = '#fff7dc'
    ctx.font = '700 22px sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText('星 ' + S.hits + '/8', 20, 64)
    ctx.textAlign = 'right'
    ctx.fillText('得点 ' + S.score, 940, 64)
    ctx.font = '600 18px sans-serif'
    ctx.fillText('空振り ' + S.miss + '/3', 940, 90)
    if (!S.done) {
      ctx.textAlign = 'center'
      ctx.fillStyle = 'rgba(255,248,230,0.92)'
      ctx.font = '700 28px sans-serif'
      ctx.fillText('光る弧に重ねて、星を灯そう', 480, 102)
    }
    if (S.flash > 0) {
      S.flash = Math.max(0, S.flash - dt * 2.2)
      ctx.fillStyle = 'rgba(255,255,255,' + S.flash * 0.18 + ')'
      ctx.fillRect(0, 0, W, H)
    }
    for (const p of S.sparks) {
      ctx.fillStyle = p.c
        ? 'rgba(255,255,255,' + Math.max(0, p.life / 0.9) + ')'
        : 'rgba(140,240,255,' + Math.max(0, p.life / 0.55) + ')'
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r, 0, TAU)
      ctx.fill()
    }
    if (S.done) {
      ctx.fillStyle = 'rgba(8,10,18,0.35)'
      ctx.fillRect(0, 0, W, H)
      ctx.fillStyle = 'rgba(255,248,220,0.95)'
      ctx.font = '700 38px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(S.won ? '夜明けへ' : '星が途切れた', 480, 250)
      ctx.font = '600 22px sans-serif'
      ctx.fillText(S.won ? '8個の星が灯った' : 'また空に挑もう', 480, 286)
    }
  }
}
