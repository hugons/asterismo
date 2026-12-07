# Asterismo · contexto do código

Jogo de palavras em Next.js 14 (App Router), React 18 e TypeScript. Produção em https://asterismo.vercel.app; a Vercel publica cada push para `main`.

## Estrutura

```
asterismo/
├── data/puzzles/*.json          # um ficheiro por puzzle; o nome do ficheiro é o id
├── public/
│   ├── manifest.json            # PWA
│   ├── service-worker.js        # cache: rede primeiro nas páginas, cache primeiro nos estáticos
│   ├── register-sw.js
│   └── icon*.png, icon.svg, apple-touch-icon.png
├── scripts/validate-puzzles.js  # corre no prebuild
└── src/
    ├── app/
    │   ├── page.tsx             # home: logo, frase, Puzzle do dia, Catálogo
    │   ├── diario/page.tsx      # redireciona para o puzzle do dia (force-dynamic)
    │   ├── catalogo/page.tsx    # lista de puzzles com título e nº de palavras
    │   ├── jogo/[id]/page.tsx   # lê o JSON e passa ao Game
    │   ├── layout.tsx           # metadata, fonte Inter, fundo de estrelas
    │   └── globals.css          # todo o visual (classes CSS simples, direção "Noite")
    ├── components/Game.tsx      # jogo, erro, partículas, dica, vitória
    └── types/puzzle.ts
```

## Formato de um puzzle

```json
{
  "id": "terras-001",
  "title": "Terras de Portugal",
  "theme": "Terras",
  "size": 4,
  "grid": "DAOA\nPORP\nIENI\nUASV",
  "words": [
    { "key": "piodao", "display": "PIODAO", "name": "PIODÃO", "path": [[1,0],[2,0],[1,1],[0,0],[0,1],[0,2]] }
  ]
}
```

- `id` igual ao nome do ficheiro.
- `grid`: 4 linhas de 4 letras, sem acentos.
- `display`: a palavra com as letras da grelha.
- `name` (opcional): a palavra com acentos, só para mostrar. Sem acentos tem de dar o `display`.
- `path`: casas `[linha, coluna]` por ordem. Vizinhas, diagonais incluídas, sem repetir casas.

`npm run validate` verifica tudo isto. Também corre sozinho antes de `npm run build`.

## Regras do jogo (no código)

- **Casas partilhadas:** uma casa pode pertencer a várias palavras.
- **Fade:** uma casa fica visível enquanto o `path` de alguma palavra por encontrar passar por ela. Só as visíveis são selecionáveis.
- **Validação:** aceita qualquer caminho válido que soletre uma palavra por encontrar, não só o `path` do JSON.
- **Dica:** acende progressivamente o `path` da primeira palavra por encontrar. Soma 10 s.
- **Puzzle do dia:** dias desde 1970 na hora de Lisboa, módulo do número de puzzles (ordenados por id).
- **Cronómetro:** para na vitória e enquanto a app ou o separador não estão visíveis (`document.hidden`).
- **Recordes:** `localStorage` com a chave `newsalad-<id>`. Ficou o nome antigo para não se perderem os tempos já guardados.

## Comandos

```bash
npm run dev        # desenvolvimento
npm run validate   # valida os puzzles
npm run build      # valida e faz o build
```

## Por fazer

- Acessibilidade: jogar com teclado, `aria` nas casas, anunciar palavras encontradas.
- Service worker: garantir que guarda os ficheiros do Next para jogar offline sem depender da cache do browser.
- Puzzle do dia sem rede: hoje cai para a home.
