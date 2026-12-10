export interface Entry {
  term: string
  zhuyin: string
  pinyin: string
  meaning: string
  english?: string
  level?: number
  example?: string
  radical?: string
  components?: string
  hint?: string
  similar?: string[]
  related?: string[]
  strokes?: number
}

export const levels = [
  { name: 'First steps', band: 'A1', description: 'Start with characters and words you hear every day.' },
  { name: 'Everyday words', band: 'A2', description: 'Read words for shopping, getting around, and meeting up.' },
  { name: 'Read with confidence', band: 'B1', description: 'Read longer messages, event details, and public notices.' },
  { name: 'Read independently', band: 'B2', description: 'Practice reading community notices, transit updates, and short news items.' },
] as const
