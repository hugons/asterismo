#!/usr/bin/env node
// Valida os puzzles em data/puzzles antes do build. Sai com código 1 se houver erros.
const { readdirSync, readFileSync } = require('fs')
const { join } = require('path')

const dir = join(__dirname, '..', 'data', 'puzzles')
const strip = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
let errors = 0
const fail = (file, msg) => {
  errors++
  console.error(`✗ ${file}: ${msg}`)
}

for (const file of readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
  let p
  try {
    p = JSON.parse(readFileSync(join(dir, file), 'utf8'))
  } catch (e) {
    fail(file, `JSON inválido (${e.message})`)
    continue
  }

  if (p.id !== file.replace(/\.json$/, '')) fail(file, `id "${p.id}" diferente do nome do ficheiro`)
  if (p.size !== 4) fail(file, `size ${p.size}, devia ser 4`)

  const rows = String(p.grid || '').split('\n')
  if (rows.length !== p.size || rows.some(r => r.length !== p.size)) fail(file, `grelha não é ${p.size}x${p.size}`)

  if (!Array.isArray(p.words) || p.words.length === 0) {
    fail(file, 'sem palavras')
    continue
  }

  const keys = new Set()
  for (const w of p.words) {
    const tag = w.display || w.key
    if (keys.has(w.key)) fail(file, `key repetida "${w.key}"`)
    keys.add(w.key)

    const path = w.path || []
    if (path.length !== (w.display || '').length) fail(file, `${tag}: caminho com ${path.length} casas para ${w.display.length} letras`)

    const seen = new Set()
    path.forEach(([r, c], i) => {
      if (r < 0 || c < 0 || r >= p.size || c >= p.size) fail(file, `${tag}: casa [${r},${c}] fora da grelha`)
      if (seen.has(`${r},${c}`)) fail(file, `${tag}: casa [${r},${c}] usada duas vezes`)
      seen.add(`${r},${c}`)
      if (i > 0) {
        const [pr, pc] = path[i - 1]
        if (Math.max(Math.abs(r - pr), Math.abs(c - pc)) !== 1) fail(file, `${tag}: salto de [${pr},${pc}] para [${r},${c}]`)
      }
    })

    const letters = path.map(([r, c]) => (rows[r] || '')[c]).join('')
    if (letters !== w.display) fail(file, `${tag}: o caminho soletra "${letters}"`)

    if (w.name !== undefined && strip(w.name).toUpperCase() !== w.display) fail(file, `${tag}: name "${w.name}" sem acentos não dá "${w.display}"`)
  }
}

if (errors) {
  console.error(`\n${errors} erro(s) nos puzzles.`)
  process.exit(1)
}
console.log('✓ Puzzles válidos')
