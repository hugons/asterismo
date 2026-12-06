import { redirect } from 'next/navigation'
import { hojeLisboa, publicados } from '@/lib/puzzles'

// Calcular a cada pedido; sem isto a página fica estática e o puzzle seria o do dia do build.
export const dynamic = 'force-dynamic'

export default function Diario() {
  const hoje = hojeLisboa()
  const lista = publicados(hoje)
  if (lista.length === 0) redirect('/catalogo')

  const doDia = lista.find(p => p.date === hoje)
  // Sem puzzle marcado para hoje: o último publicado, com aviso.
  if (!doDia) redirect(`/jogo/${lista[lista.length - 1].id}?ultimo=1`)
  redirect(`/jogo/${doDia.id}`)
}
