# Asterismo

Liga letras como quem liga estrelas e descobre as palavras escondidas no céu.

👉 **Jogar:** [asterismo.vercel.app](https://asterismo.vercel.app)

## Como se joga

Cada puzzle tem um tema e uma grelha de 4×4 letras. Arrasta o dedo pelas letras vizinhas, incluindo na diagonal, para formar as palavras escondidas. Também dá para tocar letra a letra e tocar de novo na última para confirmar.

As casas são partilhadas entre palavras. Uma letra só se apaga quando já nenhuma palavra por descobrir passa por ela. Os pontos em baixo mostram quantas palavras faltam e o tamanho de cada uma.

A dica acende uma letra do caminho de cada vez e custa 10 segundos. O melhor tempo fica guardado no dispositivo.

## Correr localmente

```bash
git clone git@github.com:hugons/asterismo.git
cd asterismo
npm install
npm run dev
```

Abre em http://localhost:3000.

## Puzzles

Os puzzles vivem em `data/puzzles/*.json` e o puzzle do dia roda por eles, mudando à meia-noite de Lisboa. O formato está em [`codebase-context.md`](codebase-context.md).

Antes de cada build, `npm run validate` confirma que todos os puzzles estão certos. Se algum tiver erro, o build para.

---

Feito por [Hugo Neves da Silva](https://linkedin.com/in/hugons).
