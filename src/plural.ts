/** Lithuanian plural: 1 žodis, 2 žodžiai, 10 žodžių, 21 žodis */
export function wordCountLabel(n: number): string {
  const tens = n % 100
  if (n % 10 === 0 || (tens > 10 && tens < 20)) return `${n} žodžių`
  return n % 10 === 1 ? `${n} žodis` : `${n} žodžiai`
}
