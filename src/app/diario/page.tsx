import { redirect } from 'next/navigation'
import { readdirSync } from 'fs'
import { join } from 'path'

// Calcular a cada pedido; sem isto a página fica estática e o puzzle seria o do dia do build.
export const dynamic = 'force-dynamic'

// Dias desde 1970-01-01 na hora de Lisboa, para o puzzle mudar à meia-noite portuguesa.
function diaLisboa(now = new Date()) {
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon' }).format(now)
  return Math.floor(Date.parse(`${ymd}T00:00:00Z`) / 86_400_000)
}

export default function Diario() {
  const puzzlesDir = join(process.cwd(), 'data', 'puzzles')
  const puzzleIds = readdirSync(puzzlesDir)
    .filter(file => file.endsWith('.json'))
    .map(file => file.replace('.json', ''))
    .sort()

  if (puzzleIds.length === 0) redirect('/catalogo')

  redirect(`/jogo/${puzzleIds[diaLisboa() % puzzleIds.length]}`)
}
