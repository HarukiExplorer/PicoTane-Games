import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { lstatSync, readFileSync, readdirSync } from 'node:fs'
import { Script } from 'node:vm'
import { isAudioPlan } from './audio.ts'

const files = ['cover.webp', 'game.js', 'game.json']
const genres = ['action', 'puzzle', 'arcade', 'race', 'rhythm', 'casual']
const ids = readdirSync('games')
const branch = process.env.HEAD_BRANCH ?? ''
if (branch.startsWith('games/')) {
  assert.match(branch, /^games\/[0-9a-f]{24}$/)
  const base = process.env.BASE_COMMIT
  assert.match(base, /^(?:[a-f0-9]{40}|origin\/main)$/)
  // A pull_request checkout is a synthetic merge. Its first parent can be
  // newer than the event's base SHA. Only the submitted head owns the diff.
  const submitted = process.env.PR_HEAD
  if (submitted) assert.match(submitted, /^[a-f0-9]{40}$/)
  const range = base + '...' + (submitted || 'HEAD')
  const changed = execFileSync('git', ['diff', '--no-renames', '--name-only', '-z', range], {
    encoding: 'utf8',
  })
  const paths = changed.split('\0').filter(Boolean).sort()
  assert.deepEqual(
    paths,
    files.map((name) => branch + '/' + name),
    'A generated PR must contain one complete game and no unrelated changes',
  )
}
function line(text, max) {
  assert.ok(
    typeof text === 'string' &&
      text.trim().length > 0 &&
      text.length <= max &&
      !/[\p{Cc}\p{Cf}]/u.test(text),
    'Invalid metadata',
  )
}
for (const id of ids) {
  assert.match(id, /^[a-z0-9][a-z0-9-]{1,46}[a-z0-9]$/)
  const dir = 'games/' + id + '/'
  assert.ok(lstatSync('games/' + id).isDirectory())
  assert.deepEqual(readdirSync(dir).sort(), files)
  function read(name, max) {
    const file = dir + name
    const info = lstatSync(file)
    assert.ok(info.isFile() && info.size > 0 && info.size <= max, 'Invalid ' + file)
    return readFileSync(file)
  }
  const meta = JSON.parse(read('game.json', 4096))
  if (Object.hasOwn(meta, 'audio')) assert.ok(isAudioPlan(meta.audio), 'Invalid audio plan for ' + id)
  assert.deepEqual(Object.keys(meta).sort(), [
    ...(Object.hasOwn(meta, 'audio') ? ['audio'] : []),
    'author',
    'controls',
    'createdAt',
    'description',
    'genre',
    'title',
  ])
  line(meta.title, 40)
  line(meta.controls, 120)
  line(meta.description, 180)
  assert.ok(genres.includes(meta.genre))
  assert.equal(new Date(meta.createdAt).toISOString(), meta.createdAt)
  assert.deepEqual(Object.keys(meta.author).sort(), ['avatar', 'name'])
  line(meta.author.name, 20)
  assert.ok(Number.isInteger(meta.author.avatar) && meta.author.avatar >= 0 && meta.author.avatar <= 7)
  const cover = read('cover.webp', 192 * 1024)
  assert.equal(cover.toString('ascii', 0, 4), 'RIFF')
  assert.equal(cover.toString('ascii', 8, 12), 'WEBP')
  assert.equal(cover.readUInt32LE(4) + 8, cover.length)
  const program = read('game.js', 48 * 1024).toString('utf8')
  assert.match(program, /^\s*function\s+createGame\s*\(/)
  // Compile for syntax diagnostics only. Never import or execute a submitted file.
  new Script('"use strict";\n' + program, { filename: dir + 'game.js', displayErrors: false })
}
console.log('Verified %d games.', ids.length)
