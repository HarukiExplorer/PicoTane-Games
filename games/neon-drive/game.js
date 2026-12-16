function createGame({ ctx: c, input: k, score, sound, end }) {
  let lane = 0,
    player = 0,
    distance = 0,
    time = 0,
    next = 0.6,
    passed = 0
  const rivals = []
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const sky = c.createLinearGradient(0, 0, 0, 216)
  sky.addColorStop(0, '#170e46')
  sky.addColorStop(0.68, '#ab3187')
  sky.addColorStop(1, '#ff845f')
  function car(x, y, s, color) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    rect(-73, -11, 146, 15, '#eb40c180')
    rect(-66, -38, 132, 38, '#100f29')
    rect(-61, -53, 122, 44, color)
    rect(-47, -76, 94, 30, color)
    rect(-41, -71, 82, 21, '#241d49')
    rect(-39, -70, 78, 4, '#8495fd')
    rect(-66, -49, 132, 8, '#ec6f9a')
    rect(-66, -39, 132, 20, '#1d1038')
    rect(-18, -32, 36, 14, '#ffe6ae')
    for (const i of [-1, 1]) {
      rect(i * 67 - 8, -58, 16, 8, color)
      rect(i * 44 - 15, -36, 30, 12, '#ff0751')
      rect(i * 44 - 10, -34, 20, 6, '#fff89b')
    }
    rect(-59, -14, 118, 5, color)
    c.restore()
  }
  return function tick(dt) {
    time += dt
    const dir = k.tap
      ? k.x < 480
        ? -1
        : 1
      : Number(!!k.pressed.ArrowRight) - Number(!!k.pressed.ArrowLeft)
    lane = Math.max(-1, Math.min(1, lane + dir))
    player += (lane - player) * Math.min(1, dt * 15)
    const speed = Math.min(0.72, 0.35 + time * 0.009)
    distance += dt * speed
    next -= dt
    if (next <= 0) {
      const col = Math.floor(Math.random() * 3) - 1
      rivals.push({ x: col, z: 0 })
      if (time > 13 && Math.random() < 0.36) rivals.push({ x: col === 1 ? -1 : col + 1, z: 0 })
      next = 0.56 / speed
    }
    rect(0, 0, 960, 540, sky)
    for (let i = 0; i < 100; i++) rect((i * 1713) % 960, (i * 197) % 142, 2, 2, '#f9efdb')
    for (let i = -90; i < 90; i += 3) {
      if (i > 0 && i % 12 === 0) continue
      const w = Math.sqrt(8100 - i * i)
      rect(480 - w, 138 + i, 2 * w, 3, i < 0 ? '#ffbb58' : '#ff607c')
    }
    for (let i = 0; i < 57; i++) {
      const x = i * 18,
        h = (((i * 237) % 95) + 30) * (Math.abs(x - 480) > 105 ? 1 : 0.39)
      rect(x, 213 - h, 24, h, '#29154e')
      for (let j = 0; j < h / 10 - 1; j++)
        rect(x + 4, 216 - h + j * 10, 7, 3, i % 2 ? '#ec39c0' : '#3be8fc')
    }
    rect(0, 212, 960, 330, '#1a1333')
    const bend = Math.sin(time * 0.6) * 63
    for (let j = 0; j < 164; j++) {
      const u = j / 164,
        y = 212 + j * 2,
        w = 49 + u * 446,
        mid = 480 + bend * (1 - u)
      const stripe = Math.floor(12 * Math.sqrt(u) - distance * 10) % 2 === 0
      rect(mid - w, y, w * 2, 2, stripe ? '#332652' : '#30224c')
      for (const sign of [-1, 1]) {
        rect(mid + sign * w, y, 6 + u * 16, 2, stripe ? '#fa379b' : '#6731b4')
        if (stripe) rect(mid + (sign * w) / 3, y, 2 + u * 8, 2, '#4ad9f0')
      }
    }
    rivals.forEach((a) => {
      a.z += dt * speed
      const u = a.z * a.z
      car(480 + bend * (1 - u) + a.x * (39 + u * 284), 213 + u * 309, 0.13 + u * 0.83, '#2189da')
      if (a.z > 0.88 && a.z < 1.06 && Math.abs(player - a.x) < 0.48) {
        sound(122, 0.25)
        end(false)
      }
    })
    while (rivals.length && rivals[0].z > 1.16) {
      rivals.shift()
      passed++
      sound(766)
    }
    car(480 + player * 286, 512, 1.15, '#ed163e')
    rect(31, 27, 242, 53, '#18103bbe')
    c.font = 'bold italic 28px monospace'
    c.fillStyle = '#6bfffc'
    c.fillText(Math.round(speed * 376) + ' KM/H', 48, 63)
    rect(55, 87, 836, 5, '#26164d')
    rect(55, 87, Math.min(836, (time / 40) * 836), 5, '#ff50aa')
    score(Math.floor(distance * 100) + passed * 88)
    if (time >= 40) end(true)
  }
}
