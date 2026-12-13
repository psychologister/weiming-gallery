'use strict'

// Keep every generated file under output/. A redraw never edits the live site.
const path = require('node:path')
const fs = require('node:fs')
const { spawnSync } = require('node:child_process')
const shots = require('./shots.cjs')
const [action, ...ids] = process.argv.slice(2)
const root = path.join(__dirname, 'output')
const gallery = path.join(root, 'gallery')

function run(...args) {
  const proc = spawnSync(process.execPath, args, {cwd: __dirname, stdio: 'inherit'})
  if (proc.error) throw proc.error
  if (proc.status !== 0) process.exit(proc.status || 1)
}

if (action === 'scene') {
  const wanted = (ids.length ? ids : ['E02']).map(id => id.toUpperCase())
  const selected = [...new Set(wanted)].map(id => {
    const scene = shots.find(row => row.id === id)
    if (!scene) throw Error('找不到镜头 ' + id + '，请检查 shots.cjs 中的编号。')
    return scene
  })
  const dir = path.join(root, 'preview')
  require('./paint.cjs').run(dir, selected, true, 1.5)
  const rows = selected.map(({id}) =>
    JSON.parse(fs.readFileSync(path.join(dir, '分层', id, 'shot.json'), 'utf8')))
  console.log(require('./gallery.cjs')(dir, rows))
} else if (action === 'build') {
  // Release native canvas memory between families. Keep the same seed for each shot.
  for (const prefix of 'ABCDE') run('paint.cjs', gallery, '^' + prefix, '1', '1.5')
  run('finish.cjs', gallery)
  run('review.cjs', gallery)
  console.log(path.join(gallery, '打开图库.html'))
} else {
  throw Error('可用命令为 scene 或 build。')
}
