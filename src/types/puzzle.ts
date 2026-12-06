export interface Puzzle {
  id: string;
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
  path: number[][];
}
