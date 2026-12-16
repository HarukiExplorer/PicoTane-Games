function createGame({ ctx: c, input: k, score, sound, end }) {
  const cols = 10,
    rows = 6,
    size = 75
  const colors = ['#00cce7', '#ff428d', '#ffb82b', '#73dc43', '#af77ff']
  let board = Array.from({ length: cols * rows }, () => Math.floor(Math.random() * 5))
  let focus = 23,
    keys = false,
    turns = 15,
    total = 0,
    flash = 0,
    bonus = 0,
    settle = 0
  board[24] = board[23]
  function group(start) {
    const found = new Set([start])
    for (const i of found) {
      for (const j of [i - cols, i + cols, i % cols ? i - 1 : -1, i % cols !== cols - 1 ? i + 1 : -1]) {
        if (board[j] === board[i]) found.add(j)
      }
    }
    return found
  }
  function pop(i) {
    if (i < 0 || i >= board.length || settle > 0) return
    const g = group(i)
    if (g.size < 2) {
      sound(145)
      return
    }
    bonus = g.size * g.size * 10
    total += bonus
    turns--
    score(total)
    flash = 0.7
    settle = 0.18
    sound(415 + Math.min(1100, g.size * 77))
    for (let x = 0; x < cols; x++) {
      const col = []
      for (let y = rows - 1; y >= 0; y--) if (!g.has(y * cols + x)) col.push(board[y * cols + x])
      for (let y = rows - 1; y >= 0; y--)
        board[y * cols + x] = col[rows - 1 - y] ?? Math.floor(Math.random() * 5)
    }
    if (!board.some((_, i) => group(i).size > 1)) board[0] = board[1]
    if (turns <= 0) end(true)
  }
  function tile(x, y, w, h, r, color) {
    c.fillStyle = color
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  const bg = c.createLinearGradient(0, 0, 820, 540)
  bg.addColorStop(0, '#14456e')
  bg.addColorStop(1, '#30124e')
  return function tick(dt) {
    flash -= dt
    settle -= dt
    const input = k.pressed
    const d = input.ArrowLeft
      ? -1
      : input.ArrowRight
        ? 1
        : input.ArrowUp
          ? -cols
          : input.ArrowDown
            ? cols
            : 0
    if (d) {
      focus = (focus + d + board.length) % board.length
      keys = true
    }
    const px = Math.floor((k.x - 105) / size),
      py = Math.floor((k.y - 70) / size)
    if (k.tap && px >= 0 && px < cols && py >= 0 && py < rows) {
      focus = py * cols + px
      keys = false
      pop(focus)
    }
    if (input.Space || input.Enter) pop(focus)
    c.fillStyle = bg
    c.fillRect(0, 0, 960, 540)
    c.font = 'bold 26px monospace'
    c.fillStyle = '#f0fffc'
    c.fillText('MOVES  ' + String(turns).padStart(2, '0'), 110, 46)
    c.fillText('SCORE  ' + String(total).padStart(5, '0'), 650, 46)
    if (flash > 0) {
      c.fillStyle = '#fff98a'
      c.fillText('+' + bonus, 430, 46)
    }
    board.forEach((n, i) => {
      const x = 105 + (i % cols) * size + 3,
        y = 73 + Math.floor(i / cols) * size - Math.max(settle, 0) * 63
      tile(x, y, 68, 69, 13, '#0e2035')
      tile(x, y, 68, 63, 13, colors[n])
      tile(x + 6, y + 5, 56, 21, 9, '#ffffff42')
      tile(x + 11, y + 9, 14, 8, 3, '#ffffffbb')
      tile(x + 15, y + 31, 7, 12, 4, '#27304d')
      tile(x + 45, y + 31, 7, 12, 4, '#27304d')
      c.strokeStyle = '#282143'
      c.lineWidth = 3
      c.beginPath()
      c.arc(x + 34, y + 40, 6, 0, Math.PI)
      c.stroke()
      if (keys && focus === i) {
        c.strokeStyle = '#fff'
        c.lineWidth = 5
        c.strokeRect(x - 2, y - 2, 72, 71)
      }
    })
  }
}
