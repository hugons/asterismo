import Link from 'next/link'
import { publicados } from '@/lib/puzzles'

// Cada puzzle só aparece no catálogo a partir do seu dia.
export const dynamic = 'force-dynamic'

export default function Catalogo() {
  const puzzles = publicados().reverse()

  return (
    <main className="screen">
      <div className="top">
        <Link href="/" className="icon-btn" aria-label="Voltar ao início">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M15 5l-7 7 7 7" /></svg>
        </Link>
        <span className="meta">Catálogo</span>
        <span className="icon-btn placeholder" />
      </div>
      <ul className="catalog">
        {puzzles.map(p => (
          <li key={p.id}>
            <Link href={`/jogo/${p.id}`}>
              <span><span className="num">Nº {p.number}</span>{p.title}</span>
              <span className="meta">{p.words.length} palavras</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
