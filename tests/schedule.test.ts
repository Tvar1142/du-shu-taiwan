import { describe, expect, it } from 'vitest'
import { addDays, dailyQueue, localDay, schedule, streak } from '../src/schedule'
import { initialProgress, markReview, parseBackup } from '../src/store'

const now = new Date(2026, 11, 9, 12).getTime()

describe('SM-2 practice', () => {
  it('schedules the first successful reviews at one and six days', () => {
    const first = schedule('學', 4, now)
    const second = schedule('學', 4, first.due, first)
    const third = schedule('學', 4, second.due, second)
    expect(first.due).toBe(addDays(now, 1))
    expect(second.interval).toBe(6)
    expect(third.interval).toBe(15)
    expect(third.repetitions).toBe(3)
  })

  it('retries a miss in ten minutes and clamps ease', () => {
    const first = schedule('學', 4, now)
    const missed = schedule('學', 0, first.due, first)
    expect(missed).toMatchObject({ repetitions: 0, interval: 0, due: first.due + 600_000, seen: 2, ease: 1.7 })
    expect(schedule('學', 0, missed.due, missed).ease).toBe(1.3)
  })

  it('sorts due cards, excludes unopened cards past the limit and keeps retries eligible', () => {
    const due = schedule('書', 0, now - 720_000)
    const later = schedule('人', 4, now)
    const past = schedule('學', 4, addDays(now, -2))
    expect(dailyQueue({ 書: due, 人: later, 學: past }, ['書', '人', '學', '學校', '學生'], 4, 3, now))
      .toEqual({ due: ['學', '書'], fresh: ['學校'], terms: ['學', '書', '學校'] })
  })

  it('applies the new-card cap atomically and avoids duplicate scoring before a card is due', () => {
    const start = { ...initialProgress, preferences: { ...initialProgress.preferences, newLimit: 1 } }
    const reviewed = markReview(start, '學', 0, now)
    expect(markReview(reviewed, '生', 4, now)).toBe(reviewed)
    expect(markReview(reviewed, '學', 4, now)).toBe(reviewed)
    const retried = markReview(reviewed, '學', 4, now + 600_000)
    expect(retried.days[localDay(now)]).toEqual({ reviewed: 2, newCards: 1 })
  })

  it('keeps a streak through today when yesterday was the last practice day', () => {
    const days = { [localDay(addDays(now, -1))]: { reviewed: 1 }, [localDay(addDays(now, -2))]: { reviewed: 2 } }
    expect(streak(days, now)).toBe(2)
    expect(streak(days, addDays(now, 1))).toBe(0)
  })

  it('round-trips a valid backup and rejects malformed cards', () => {
    const progress = markReview(initialProgress, '學', 4, now)
    expect(parseBackup(JSON.stringify(progress), new Set())).toEqual(progress)
    expect(() => parseBackup(JSON.stringify({ ...progress, cards: { 學: { due: 'today' } } }), new Set())).toThrow()
  })
})
