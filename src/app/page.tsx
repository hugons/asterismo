import Link from 'next/link'

export default function Home() {
  return (
    <main className="screen home">
      <div className="spacer" />
      <svg width="132" height="96" viewBox="0 0 132 96" fill="none" aria-hidden="true">
        <defs>
          <filter id="lg"><feGaussianBlur stdDeviation="2" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <polyline points="10,74 38,30 66,58 94,14 122,46" stroke="#7fe3ff" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" filter="url(#lg)" opacity=".85" />
        <g fill="#7fe3ff" filter="url(#lg)">
          <circle cx="10" cy="74" r="3" /><circle cx="38" cy="30" r="4" /><circle cx="66" cy="58" r="3" /><circle cx="94" cy="14" r="4.5" /><circle cx="122" cy="46" r="3" />
        </g>
      </svg>
      <h1 className="wordmark">ASTERISMO</h1>
      <p className="lead">Liga letras como quem liga estrelas e descobre as palavras escondidas no céu.</p>
      <div className="spacer" />
      <Link href="/diario" className="pill">Puzzle do dia</Link>
      <Link href="/catalogo" className="pill ghost">Catálogo</Link>
    </main>
  )
}
