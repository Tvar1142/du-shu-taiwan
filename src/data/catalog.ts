import type { Entry } from './types'

export interface CourseData {
  entries: Entry[]
  weights: Record<string, number>
  totalWeight: number
  dictionaryChunks: number
  simplified: number[]
}

export async function dataFile<T>(name: string): Promise<T> {
  const response = await fetch(import.meta.env.BASE_URL + 'data/' + name + '.json')
  if (!response.ok) throw new Error('無法載入學習資料。')
  return response.json() as Promise<T>
}

let coursePromise: Promise<CourseData> | undefined
export function loadCourse() {
  return coursePromise ??= dataFile<CourseData>('course').catch((error: unknown) => {
    coursePromise = undefined
    throw error
  })
}

let dictionaryPromise: Promise<Entry[]> | undefined
export function loadDictionary(chunks: number) {
  return dictionaryPromise ??= Promise.all(
    Array.from({ length: chunks }, (_, index) => dataFile<Entry[]>('dictionary-' + index)),
  ).then((results) => results.flat()).catch((error: unknown) => {
    dictionaryPromise = undefined
    throw error
  })
}

export function makeLexicon(course: Entry[], dictionary: Entry[], custom: Entry[]) {
  return new Map([...dictionary, ...course, ...custom].map((entry) => [entry.term, entry]))
}

export function normalizeSearch(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/u(?=[\p{M}]*\u0308)/gu, 'v')
    .replace(/[\p{M}\sˊˇˋ˙1-5'’-]/gu, '')
}

const searchable = new WeakMap<Entry, string[]>()

export function searchEntries(entries: Iterable<Entry>, input: string, limit = 45) {
  const query = normalizeSearch(input.trim())
  if (!query) return []
  const exact: Entry[] = []
  const prefix: Entry[] = []
  const partial: Entry[] = []
  for (const entry of entries) {
    let fields = searchable.get(entry)
    if (!fields) {
      fields = [entry.term, entry.zhuyin, entry.pinyin, entry.english ?? '', entry.meaning].map(normalizeSearch)
      searchable.set(entry, fields)
    }
    if (fields.includes(query)) exact.push(entry)
    else if (fields.some((field) => field.startsWith(query)) && prefix.length < limit) prefix.push(entry)
    else if (fields.some((field) => field.includes(query)) && partial.length < limit) partial.push(entry)
  }
  return [...exact, ...prefix, ...partial].slice(0, limit)
}
