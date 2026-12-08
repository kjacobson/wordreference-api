/**
 * WordReference bilingual dictionaries, as `${from}${to}` codes.
 * WordReference uses `cz` for Czech and `gr` for Greek.
 */
export const DICTIONARIES: ReadonlySet<string> = new Set([
  // English <-> X
  'enes', 'esen',
  'enfr', 'fren',
  'enit', 'iten',
  'ende', 'deen',
  'enpt', 'pten',
  'ennl', 'nlen',
  'ensv', 'sven',
  'enru', 'ruen',
  'enpl', 'plen',
  'enro', 'roen',
  'encz', 'czen',
  'engr', 'gren',
  'entr', 'tren',
  'enzh', 'zhen',
  'enja', 'jaen',
  'enko', 'koen',
  'enar', 'aren',
  // Spanish <-> X
  'esfr', 'fres',
  'espt', 'ptes',
  'esit', 'ites',
  'esde', 'dees'
]);
