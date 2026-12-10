import { openDB, type DBSchema } from 'idb'
import type { Entry } from './data/types'
import { localDay, schedule, type Card, type Grade } from './schedule'

export interface Preferences {
  notation: 'zhuyin' | 'pinyin'
  reading: 'always' | 'unknown' | 'never'
  theme: 'system' | 'light' | 'dark'
  newLimit: number
  level: number
}

interface PracticeDay { reviewed: number; newCards: number }

export interface Progress {
  version: 1
  preferences: Preferences
  cards: Record<string, Card>
  custom: Entry[]
  saved: string[]
  days: Record<string, PracticeDay>
  passages: string[]
}

export const initialProgress: Progress = {
  version: 1,
  preferences: { notation: 'zhuyin', reading: 'unknown', theme: 'system', newLimit: 8, level: 1 },
  cards: {}, custom: [], saved: [], days: {}, passages: [],
}

interface ReadingDB extends DBSchema {
  state: { key: 'progress'; value: Progress }
}
let database: ReturnType<typeof openDB<ReadingDB>> | undefined

function db() {
  return database ??= openDB<ReadingDB>('dushu-taiwan', 1, {
    upgrade(connection) { connection.createObjectStore('state') },
  }).catch((error: unknown) => {
    database = undefined
    throw error
  })
}

export async function loadProgress() {
  return (await (await db()).get('state', 'progress')) ?? initialProgress
}

export async function updateProgress(change: (current: Progress) => Progress) {
  const transaction = (await db()).transaction('state', 'readwrite')
  const next = change((await transaction.store.get('progress')) ?? initialProgress)
  await transaction.store.put(next, 'progress')
  await transaction.done
  return next
}

export function markReview(state: Progress, term: string, grade: Grade, now: number) {
  const previous = Object.hasOwn(state.cards, term) ? state.cards[term] : undefined
  if (previous && previous.due > now) return state
  const day = localDay(now)
  const daily = state.days[day] ?? { reviewed: 0, newCards: 0 }
  if (!previous && daily.newCards >= state.preferences.newLimit) return state
  return {
    ...state,
    cards: { ...state.cards, [term]: schedule(term, grade, now, previous) },
    days: { ...state.days, [day]: { reviewed: daily.reviewed + 1, newCards: daily.newCards + Number(!previous) } },
  }
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function integer(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max
}

export function traditionalGuard(blocked: Set<number>, value: string) {
  return [...value].every((char) => !blocked.has(char.codePointAt(0)!))
}

export function validTerm(value: unknown, blocked: Set<number>): value is string {
  return typeof value === 'string' && /^\p{Script=Han}{1,32}$/u.test(value) && traditionalGuard(blocked, value)
}

export function parseBackup(source: string, blocked: Set<number>): Progress {
  const data: unknown = JSON.parse(source)
  if (!record(data) || data.version !== 1) throw new Error('This backup format or version is not supported.')
  const { preferences, cards, custom, saved, days, passages } = data
  if (!record(preferences) || !record(cards) || !record(days) || !Array.isArray(custom)
    || !Array.isArray(saved) || !Array.isArray(passages)
    || typeof preferences.notation !== 'string' || !['zhuyin', 'pinyin'].includes(preferences.notation)
    || typeof preferences.reading !== 'string' || !['always', 'unknown', 'never'].includes(preferences.reading)
    || typeof preferences.theme !== 'string' || !['system', 'light', 'dark'].includes(preferences.theme)
    || !integer(preferences.newLimit, 0, 30) || !integer(preferences.level, 1, 4)) {
    throw new Error('This backup is missing valid settings.')
  }
  for (const [term, card] of Object.entries(cards)) {
    if (!validTerm(term, blocked) || !record(card) || card.term !== term
      || !integer(card.due, 0, 8.64e15) || !integer(card.lastReview, 0, 8.64e15)
      || typeof card.ease !== 'number' || !Number.isFinite(card.ease) || card.ease < 1.3 || card.ease > 100
      || !integer(card.interval, 0, 36_500) || !integer(card.repetitions, 0, 1e6)
      || !integer(card.seen, 1, 1e6) || card.repetitions > card.seen || card.due < card.lastReview) {
      throw new Error('This backup contains invalid review records.')
    }
  }
  for (const [date, activity] of Object.entries(days)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !record(activity) || !integer(activity.reviewed, 0, 1e6)
      || !integer(activity.newCards, 0, 30) || activity.newCards > activity.reviewed) {
      throw new Error('This backup contains invalid dates.')
    }
  }
  const cleanCustom: Entry[] = []
  for (const entry of custom) {
    if (!record(entry) || !validTerm(entry.term, blocked) || !validCustomFields(entry, blocked)) {
      throw new Error('This backup contains invalid custom words.')
    }
    cleanCustom.push({ term: entry.term, zhuyin: entry.zhuyin as string, pinyin: entry.pinyin as string,
      meaning: entry.meaning as string })
  }
  if (!saved.every((term) => validTerm(term, blocked))
    || !passages.every((id) => typeof id === 'string' && /^[a-z0-9-]{1,48}$/.test(id))) {
    throw new Error('This backup contains invalid saved words or reading records.')
  }
  const verified = data as unknown as Progress
  return { ...verified, custom: [...new Map(cleanCustom.map((entry) => [entry.term, entry])).values()],
    saved: [...new Set(saved)], passages: [...new Set(passages)] }
}

export function validCustomFields(entry: Record<string, unknown>, blocked: Set<number>) {
  return typeof entry.zhuyin === 'string' && /^[ㄅ-ㄩˊˇˋ˙ ]{1,160}$/.test(entry.zhuyin)
    && typeof entry.pinyin === 'string' && /^[\p{Script=Latin}\p{M} '’\-0-5]{1,160}$/u.test(entry.pinyin)
    && typeof entry.meaning === 'string' && entry.meaning.trim().length > 0
    && entry.meaning.length <= 280 && traditionalGuard(blocked, entry.meaning)
}

export function exportBackup(progress: Progress) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' }))
  const download = document.createElement('a')
  download.href = url
  download.download = 'du-shu-' + localDay(Date.now()) + '.json'
  document.body.append(download)
  download.click()
  download.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
}
