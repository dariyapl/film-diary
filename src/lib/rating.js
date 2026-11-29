import { CRITERIA } from '../constants'

// Общий рейтинг = среднее по критериям, округление до 1 знака. Вручную не вводится.
export function calcRating(e) {
  const v = CRITERIA.map((c) => Number(e[c.key]) || 0)
  return Math.round((v.reduce((a, b) => a + b, 0) / CRITERIA.length) * 10) / 10
}
export const fmt = (n) => Number(n).toFixed(1)
