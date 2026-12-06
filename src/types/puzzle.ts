export interface Puzzle {
  id: string;
  /** Número na sequência diária (#1, #2, …). */
  number: number;
  /** Dia em que é publicado como puzzle do dia, AAAA-MM-DD (hora de Lisboa). */
  date: string;
  title: string;
  theme: string;
  size: number;
  grid: string;
  words: Word[];
}

export interface Word {
  key: string;
  display: string;
  /** Nome com acentos para mostrar (ex. PIODÃO). Sem acentos tem de ser igual a `display`. */
  name?: string;
  /** Pista mostrada pela primeira dica desta palavra. */
  clue?: string;
  path: number[][];
}
