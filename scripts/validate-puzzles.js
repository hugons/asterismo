#!/usr/bin/env node
// Valida os puzzles em data/puzzles antes do build. Sai com código 1 se houver erros.
const { readdirSync, readFileSync } = require('fs')
const { join } = require('path')

const dir = join(__dirname, '..', 'data', 'puzzles')
const strip = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
let errors = 0
const numbers = new Map()
const dates = new Map()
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

  if (!Number.isInteger(p.number) || p.number < 1) fail(file, `number inválido (${p.number})`)
  else if (numbers.has(p.number)) fail(file, `number ${p.number} repetido (${numbers.get(p.number)})`)
  else numbers.set(p.number, file)

  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date || '') || isNaN(Date.parse(p.date))) fail(file, `date inválida (${p.date}), usar AAAA-MM-DD`)
  else if (dates.has(p.date)) fail(file, `date ${p.date} repetida (${dates.get(p.date)})`)
  else dates.set(p.date, file)

  const rows = String(p.grid || '').split('\n')
  if (rows.length !== p.size || rows.some(r => r.length !== p.size)) fail(file, `grelha não é ${p.size}x${p.size}`)

  if (!Array.isArray(p.words) || p.words.length === 0) {
    fail(file, 'sem palavras')
    continue
  }

  const keys = new Set()
  const used = new Set()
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
      used.add(`${r},${c}`)
      if (i > 0) {
        const [pr, pc] = path[i - 1]
        if (Math.max(Math.abs(r - pr), Math.abs(c - pc)) !== 1) fail(file, `${tag}: salto de [${pr},${pc}] para [${r},${c}]`)
      }
    })

    const letters = path.map(([r, c]) => (rows[r] || '')[c]).join('')
    if (letters !== w.display) fail(file, `${tag}: o caminho soletra "${letters}"`)

    if (w.clue !== undefined && (typeof w.clue !== 'string' || !w.clue.trim())) fail(file, `${tag}: clue vazia`)
    if (w.name !== undefined && strip(w.name).toUpperCase() !== w.display) fail(file, `${tag}: name "${w.name}" sem acentos não dá "${w.display}"`)
  }

  // Todas as casas têm de ser precisas: nenhuma letra só para despistar.
  const spare = []
  for (let r = 0; r < p.size; r++) for (let c = 0; c < p.size; c++) if (!used.has(`${r},${c}`)) spare.push(`[${r},${c}] ${(rows[r] || '')[c]}`)
  if (spare.length) fail(file, `casas que nenhuma palavra usa: ${spare.join(', ')}`)
}

if (errors) {
  console.error(`\n${errors} erro(s) nos puzzles.`)
  process.exit(1)
}
console.log('✓ Puzzles válidos')
