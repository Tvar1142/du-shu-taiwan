export const DAY = 86_400_000
const MINUTE = 60_000

export type Grade = 0 | 3 | 4 | 5
export interface Card {
  term: string
  due: number
  ease: number
  interval: number
  repetitions: number
  seen: number
  lastReview: number
}

export function localDay(time: number) {
  const date = new Date(time)
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0')).join('-')
}

export function addDays(time: number, days: number) {
  const date = new Date(time)
  date.setDate(date.getDate() + days)
  return date.getTime()
}

export function schedule(term: string, grade: Grade, now: number, previous?: Card): Card {
  const oldEase = previous?.ease ?? 2.5
  const error = 5 - grade
  const ease = Math.max(1.3, Number((oldEase + 0.1 - error * (0.08 + error * 0.02)).toFixed(2)))
  const repetitions = grade < 3 ? 0 : (previous?.repetitions ?? 0) + 1
  const interval = repetitions === 0 ? 0 : repetitions === 1 ? 1 : repetitions === 2 ? 6
    : Math.min(36_500, Math.round((previous?.interval ?? 6) * oldEase))
  return { term, due: interval === 0 ? now + 10 * MINUTE : addDays(now, interval), ease,
    interval, repetitions, seen: (previous?.seen ?? 0) + 1, lastReview: now }
}

export function dailyQueue(
  cards: Record<string, Card>, order: string[], newLimit: number, newToday: number, now: number,
) {
  const allowed = new Set(order)
  const due = Object.values(cards).filter((card) => allowed.has(card.term) && card.due <= now)
    .sort((a, b) => a.due - b.due).map((card) => card.term)
  const fresh = order.filter((term) => !Object.hasOwn(cards, term))
    .slice(0, Math.max(0, newLimit - newToday))
  return { due, fresh, terms: [...due, ...fresh] }
}

export function streak(days: Record<string, { reviewed: number }>, now: number) {
  let count = 0
  let date = days[localDay(now)]?.reviewed ? now : addDays(now, -1)
  while (days[localDay(date)]?.reviewed) {
    count += 1
    date = addDays(date, -1)
  }
  return count
}
