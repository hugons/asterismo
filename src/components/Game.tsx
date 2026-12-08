'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { Puzzle, Word } from '@/types/puzzle'

interface GameProps {
  puzzle: Puzzle
  /** Não há puzzle marcado para hoje; este é o último publicado. */
  aviso?: boolean
}

type Cell = [number, number]

// Nome para mostrar: com acentos se existir, senão as letras da grelha.
const shown = (w: Word) => (w.name ?? w.display).normalize('NFC')

const fmt = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`
const same = (a: Cell, b: Cell) => a[0] === b[0] && a[1] === b[1]
const adjacent = (a: Cell, b: Cell) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) === 1

function BackIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M15 5l-7 7 7 7" />
    </svg>
  )
}

export default function Game({ puzzle, aviso = false }: GameProps) {
  const grid = useMemo(() => puzzle.grid.split('\n').map(row => row.split('')), [puzzle.grid])
  const size = puzzle.size
  // Slots por ordem alfabética da palavra, sem mexer nos dados recebidos.
  const words = useMemo(
    () => [...puzzle.words].sort((a, b) => a.display.localeCompare(b.display, 'pt')),
    [puzzle.words]
  )
  const storageKey = `newsalad-${puzzle.id}`

  const [found, setFound] = useState<Set<string>>(new Set())
  const [path, setPath] = useState<Cell[]>([])
  const [bad, setBad] = useState(false)
  const [time, setTime] = useState(0)
  const [won, setWon] = useState(false)
  const [best, setBest] = useState<number | null>(null)
  const [record, setRecord] = useState<'novo' | 'primeiro' | null>(null)
  // Dica por palavra: stage 1 = 1.ª letra no slot, 2 = pista (se houver), depois uma letra do caminho por toque.
  const [hint, setHint] = useState<{ key: string; stage: number } | null>(null)
  const [toast, setToast] = useState('')

  const boardRef = useRef<HTMLDivElement>(null)
  const slotsRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ moved: boolean; last: Cell; confirm: boolean } | null>(null)
  // Caminho atual e submit mais recente, para os temporizadores não lerem valores antigos.
  const pathRef = useRef<Cell[]>([])
  const submitRef = useRef<(p: Cell[]) => void>(() => {})
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null)

  const setSel = (p: Cell[]) => {
    pathRef.current = p
    setPath(p)
  }
  const clearPending = () => {
    if (pending.current) clearTimeout(pending.current)
    pending.current = null
  }
  // Espera antes de validar: 1 s se já é uma palavra certa (toque), 3 s se não é, para dar tempo de explorar.
  const schedule = (ms: number) => {
    clearPending()
    pending.current = setTimeout(() => {
      pending.current = null
      const p = pathRef.current
      if (p.length < 2) setSel([])
      else submitRef.current(p)
    }, ms)
  }
  useEffect(() => clearPending, [])

  useEffect(() => {
    const stored = localStorage.getItem(storageKey)
    if (stored) setBest(parseInt(stored))
  }, [storageKey])

  // O cronómetro para na vitória e enquanto a app ou o separador não estão visíveis.
  useEffect(() => {
    if (won) return
    const id = setInterval(() => {
      if (!document.hidden) setTime(t => t + 1)
    }, 1000)
    return () => clearInterval(id)
  }, [won])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 1800)
    return () => clearTimeout(id)
  }, [toast])

  // Uma casa só fica visível enquanto alguma palavra por encontrar ainda passa por ela.
  const visible = (r: number, c: number) =>
    puzzle.words.some(w => !found.has(w.key) && w.path.some(([pr, pc]) => pr === r && pc === c))

  const inPath = (r: number, c: number) => path.some(p => p[0] === r && p[1] === c)
  const letters = path.map(([r, c]) => grid[r][c]).join('')

  // Aceita qualquer caminho válido que soletre uma palavra por encontrar, não só o do JSON.
  const match = (p: Cell[]): Word | undefined => {
    const w = p.map(([r, c]) => grid[r][c]).join('')
    return puzzle.words.find(x => !found.has(x.key) && x.display === w)
  }

  const cellFromPoint = (x: number, y: number): Cell | null => {
    const el = boardRef.current
    if (!el) return null
    const rect = el.getBoundingClientRect()
    const pitch = rect.width / size
    const c = Math.floor((x - rect.left) / pitch)
    const r = Math.floor((y - rect.top) / pitch)
    if (r < 0 || c < 0 || r >= size || c >= size) return null
    // Só conta perto do centro, para as diagonais não apanharem a casa ao lado.
    const cx = rect.left + (c + 0.5) * pitch
    const cy = rect.top + (r + 0.5) * pitch
    if (Math.hypot(x - cx, y - cy) > pitch * 0.38) return null
    return visible(r, c) ? [r, c] : null
  }

  const extend = (cell: Cell, current: Cell[]): Cell[] => {
    if (current.length > 1 && same(cell, current[current.length - 2])) return current.slice(0, -1)
    if (current.some(p => same(p, cell))) return current
    if (current.length && !adjacent(cell, current[current.length - 1])) return current
    return [...current, cell]
  }

  // Cada letra desfaz-se em partículas que voam para o seu ponto no slot.
  const burst = (cells: Cell[], word: Word) => {
    const board = boardRef.current
    const slot = slotsRef.current?.querySelector(`[data-key="${word.key}"]`)
    if (!board || !slot) return
    const rect = board.getBoundingClientRect()
    const pitch = rect.width / size
    const dots = Array.from(slot.children) as HTMLElement[]
    cells.forEach(([r, c], k) => {
      const sx = rect.left + (c + 0.5) * pitch
      const sy = rect.top + (r + 0.5) * pitch
      const t = dots[k]?.getBoundingClientRect()
      if (!t) return
      const tx = t.left + t.width / 2
      const ty = t.top + t.height / 2
      for (let n = 0; n < 14; n++) {
        const p = document.createElement('div')
        p.className = 'particle'
        document.body.appendChild(p)
        const a = Math.random() * Math.PI * 2
        const d = 10 + Math.random() * 26
        const s = 0.6 + Math.random() * 1.2
        p.animate(
          [
            { transform: `translate(${sx}px,${sy}px) scale(${s})`, opacity: 0 },
            { transform: `translate(${sx + Math.cos(a) * d}px,${sy + Math.sin(a) * d}px) scale(${s})`, opacity: 1, offset: 0.25 },
            { transform: `translate(${tx}px,${ty}px) scale(.4)`, opacity: 0.9 },
          ],
          { duration: 900 + Math.random() * 300, delay: k * 60 + n * 8, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' }
        ).finished.then(() => p.remove(), () => p.remove())
      }
    })
  }

  const submit = (p: Cell[]) => {
    clearPending()
    if (p.length < 2) {
      setSel([])
      return
    }
    const word = match(p)
    if (!word) {
      setBad(true)
      if (navigator.vibrate) navigator.vibrate(60)
      setTimeout(() => {
        setBad(false)
        setSel([])
      }, 900)
      return
    }
    burst(p, word)
    setSel([])
    setHint(h => (h?.key === word.key ? null : h))
    const next = new Set(found).add(word.key)
    setFound(next)
    if (next.size === puzzle.words.length) {
      setTimeout(() => {
        setWon(true)
        if (best === null || time < best) {
          setRecord(best === null ? 'primeiro' : 'novo')
          localStorage.setItem(storageKey, time.toString())
        }
      }, 1400)
    }
  }

  submitRef.current = submit

  const onPointerDown = (e: React.PointerEvent) => {
    if (bad) return
    const cell = cellFromPoint(e.clientX, e.clientY)
    if (!cell) return
    clearPending()
    boardRef.current?.setPointerCapture(e.pointerId)
    const cur = pathRef.current
    // Começar na última letra deixa continuar a seleção (por arrasto) ou confirmá-la (por toque).
    if (cur.length && same(cell, cur[cur.length - 1])) {
      drag.current = { moved: false, last: cell, confirm: true }
      return
    }
    // Tocar numa letra longe da seleção recomeça.
    const start = cur.length && !adjacent(cell, cur[cur.length - 1]) && !inPath(cell[0], cell[1]) ? [] : cur
    drag.current = { moved: false, last: cell, confirm: false }
    setSel(extend(cell, start))
  }

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const cell = cellFromPoint(e.clientX, e.clientY)
    if (!cell || same(cell, d.last)) return
    d.moved = true
    d.last = cell
    setSel(extend(cell, pathRef.current))
  }

  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    if (!d) return
    const p = pathRef.current
    if (d.confirm && !d.moved) return submit(p)
    if (match(p)) {
      // Arrasto: aceita logo. Toque: aceita sozinho ao fim de 1 s, se não vier outra letra.
      if (d.moved) submit(p)
      else schedule(1000)
      return
    }
    // Ainda não é palavra: pode estar a explorar. Só dá erro ao fim de 3 s sem mexer.
    schedule(3000)
  }

  // Quantas letras do caminho a dica já acendeu na grelha.
  const litCount = (w: Word, stage: number) => Math.max(0, stage - (w.clue ? 2 : 1))

  // Dica progressiva na 1.ª palavra por encontrar da lista, 10 segundos cada toque:
  // 1.ª letra no slot, depois a pista (se houver), depois as letras do caminho, uma por toque.
  const onHint = () => {
    const word = words.find(w => !found.has(w.key))
    if (!word) return
    const prev = hint?.key === word.key ? hint.stage : 0
    const max = (word.clue ? 2 : 1) + word.path.length
    if (prev >= max) return setToast('Não há mais dicas')
    const stage = prev + 1
    setHint({ key: word.key, stage })
    setTime(t => t + 10)
    setToast(stage === 1 ? 'Primeira letra · +10 segundos' : stage === 2 && word.clue ? 'Pista · +10 segundos' : 'Dica · +10 segundos')
  }

  const hintWord = hint && !found.has(hint.key) ? puzzle.words.find(x => x.key === hint.key) : undefined
  const clue = hintWord && hint && hint.stage >= 2 ? hintWord.clue : undefined

  const hinted = (r: number, c: number) =>
    !!hintWord && !!hint && hintWord.path.slice(0, litCount(hintWord, hint.stage)).some(([pr, pc]) => pr === r && pc === c)

  const share = async () => {
    const text = `Asterismo Nº ${puzzle.number} · ${puzzle.title}\n✦ ${fmt(time)} ✦\n${'●'.repeat(puzzle.words.length)}`
    try {
      if (navigator.share) await navigator.share({ title: 'Asterismo', text })
      else {
        await navigator.clipboard.writeText(text)
        setToast('Copiado')
      }
    } catch {}
  }

  const pct = (i: number) => `${((i + 0.5) / size) * 100}%`
  const points = path.map(([r, c]) => `${(c + 0.5) * 100},${(r + 0.5) * 100}`).join(' ')

  if (won) {
    return (
      <main className="screen">
        <div className="top">
          <Link href="/" className="icon-btn" aria-label="Voltar ao início"><BackIcon /></Link>
        </div>
        <div className="spacer" />
        <p className="meta center">Constelação completa</p>
        <p className="big-time">{fmt(time)}</p>
        <p className="meta center accent">
          {record === 'novo' && best !== null
            ? `Novo recorde · −${fmt(best - time)}`
            : record === 'primeiro'
            ? 'Primeiro recorde'
            : best !== null
            ? `Recorde · ${fmt(best)}`
            : ''}
        </p>
        <div className="slots slots-win">
          {words.map(w => (
            <div key={w.key} className="slot">
              {[...shown(w)].map((l, i) => <i key={i} className="lit">{l}</i>)}
            </div>
          ))}
        </div>
        <div className="spacer" />
        <button className="pill" onClick={share}>Partilhar</button>
        <Link href="/catalogo" className="pill ghost">Ir ao catálogo</Link>
        <div className={`toast ${toast ? 'show' : ''}`}>{toast}</div>
      </main>
    )
  }

  return (
    <main className="screen">
      <div className="top">
        <Link href="/" className="icon-btn" aria-label="Voltar ao início"><BackIcon /></Link>
        <span className="meta" aria-label="Tempo">{fmt(time)}</span>
        <button className="icon-btn" onClick={onHint} aria-label="Dica">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0012 3z" />
          </svg>
        </button>
      </div>

      <h1 className="theme">Nº {puzzle.number} · {puzzle.title}</h1>
      {aviso && <p className="aviso">Ainda não há puzzle para hoje. O próximo vem a caminho.</p>}
      <p className={`word ${bad ? 'bad' : ''}`} aria-live="polite">{letters}</p>
      <p className={`msg ${bad ? 'show' : ''}`}>Essa palavra não está no céu</p>
      <p className={`clue ${clue ? 'show' : ''}`} aria-live="polite">{clue && hintWord && `${hintWord.display.length} letras · ${clue}`}</p>

      <div className="spacer" />
      <div
        ref={boardRef}
        className={`board ${bad ? 'shake' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { drag.current = null; clearPending(); setSel([]) }}
      >
        <svg viewBox={`0 0 ${size * 100} ${size * 100}`} aria-hidden="true">
          <defs>
            <filter id="glow"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          </defs>
          {path.length > 1 && (
            <polyline points={points} fill="none" stroke={bad ? '#ff6b8a' : '#7fe3ff'} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" filter="url(#glow)" />
          )}
        </svg>
        {grid.map((row, r) =>
          row.map((letter, c) => {
            const on = inPath(r, c)
            return (
              <div
                key={`${r}-${c}`}
                className={`cell ${on ? (bad ? 'bad' : 'on') : ''} ${visible(r, c) ? '' : 'gone'} ${hinted(r, c) && !on ? 'hint' : ''}`}
                style={{ left: pct(c), top: pct(r) }}
              >
                {letter}
              </div>
            )
          })
        )}
      </div>
      <div className="spacer" />

      <div className="slots" ref={slotsRef}>
        {words.map(w => (
          <div key={w.key} className="slot" data-key={w.key} aria-label={found.has(w.key) ? shown(w) : `${w.display.length} letras`}>
            {[...shown(w)].map((l, i) =>
              found.has(w.key) ? <i key={i} className="lit">{l}</i>
              : i === 0 && hint?.key === w.key ? <i key={i} className="lit peek">{l}</i>
              : <i key={i} />
            )}
            {!found.has(w.key) && <span className="count" aria-hidden="true">({w.display.length})</span>}
          </div>
        ))}
      </div>
      <p className="meta center foot">{found.size} de {puzzle.words.length}{best !== null ? ` · recorde ${fmt(best)}` : ''}</p>
      <div className={`toast ${toast ? 'show' : ''}`}>{toast}</div>
    </main>
  )
}
