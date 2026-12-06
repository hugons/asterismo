import Game from '@/components/Game'
import { notFound } from 'next/navigation'
import { hojeLisboa, porId } from '@/lib/puzzles'

// A data decide se o puzzle já pode ser jogado, por isso não pode ficar estático.
export const dynamic = 'force-dynamic'

interface PageProps {
  params: { id: string }
  searchParams: { ultimo?: string }
}

export default function Jogo({ params, searchParams }: PageProps) {
  const puzzle = porId(params.id)
  // Puzzles de dias que ainda não chegaram não se jogam, nem por link direto.
  if (!puzzle || puzzle.date > hojeLisboa()) notFound()
  return <Game puzzle={puzzle} aviso={searchParams.ultimo === '1'} />
}
