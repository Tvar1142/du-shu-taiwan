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
  { name: '生活起步', band: '入門 A1', description: '從每天都會說的字開始。' },
  { name: '生活常用', band: '基礎 A2', description: '讀懂出門、購物和約見面的實用詞。' },
  { name: '自在閱讀', band: '進階 B1', description: '讀懂較完整的訊息、活動與公告。' },
  { name: '閱讀日常', band: '高階 B2', description: '練習社區公告、交通資訊與新聞短文。' },
] as const
