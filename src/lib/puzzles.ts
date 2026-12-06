import { readdirSync, readFileSync } from 'fs'
import { join } from 'path'
import { Puzzle } from '@/types/puzzle'

const dir = join(process.cwd(), 'data', 'puzzles')

// Data de hoje (AAAA-MM-DD) na hora de Lisboa, para o puzzle mudar à meia-noite portuguesa.
export function hojeLisboa(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon' }).format(now)
}

export function todos(): Puzzle[] {
  return readdirSync(dir)
    .filter(f => f.endsWith('.json'))
    .map(f => JSON.parse(readFileSync(join(dir, f), 'utf8')) as Puzzle)
    .sort((a, b) => a.number - b.number)
}

// Só os puzzles cujo dia já chegou.
export function publicados(hoje = hojeLisboa()) {
  return todos().filter(p => p.date <= hoje)
}

export function porId(id: string): Puzzle | null {
  if (!/^[a-z0-9-]+$/.test(id)) return null
  try {
    return JSON.parse(readFileSync(join(dir, `${id}.json`), 'utf8')) as Puzzle
  } catch {
    return null
  }
}
