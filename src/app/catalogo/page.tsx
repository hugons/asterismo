import { readdirSync, readFileSync } from 'fs'
import { join } from 'path'
import Link from 'next/link'
import { Puzzle } from '@/types/puzzle'

export default function Catalogo() {
  const puzzlesDir = join(process.cwd(), 'data', 'puzzles')
  const puzzles = readdirSync(puzzlesDir)
    .filter(file => file.endsWith('.json'))
    .sort()
    .map(file => {
      const p: Puzzle = JSON.parse(readFileSync(join(puzzlesDir, file), 'utf8'))
      return { id: file.replace('.json', ''), title: p.title, words: p.words.length }
    })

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
              <span>{p.title}</span>
              <span className="meta">{p.words} palavras</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
