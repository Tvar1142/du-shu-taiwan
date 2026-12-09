import { describe, expect, it } from 'vitest'
import { segment } from '../src/segment'
import type { Entry } from '../src/data/types'
import { normalizeSearch, searchEntries } from '../src/data/catalog'

const entries = ['我', '去', '便利商店', '便利', '商店', '買', '豆漿', '花生', '生米', '飯', '今天', '㐀']
const dictionary = new Map<string, Entry>(entries.map((term) => [term, { term, meaning: term, zhuyin: '', pinyin: '' }]))

describe('Traditional text segmentation', () => {
  it('prefers dictionary words while preserving formatting and punctuation', () => {
    const text = '我去便利商店買豆漿，\nLINE 2！'
    const tokens = segment(text, dictionary)
    expect(tokens.map((token) => token.text)).toEqual(['我', '去', '便利商店', '買', '豆漿', '，\nLINE 2！'])
    expect(tokens.map((token) => token.text).join('')).toBe(text)
    expect(tokens.at(-1)?.isHan).toBe(false)
  })
  it('keeps unknown characters tappable, including supplementary ideographs', () => {
    const tokens = segment('𠮷㐀', dictionary)
    expect(tokens.map((token) => [token.text, token.isHan, Boolean(token.entry)]))
      .toEqual([['𠮷', true, false], ['㐀', true, true]])
  })
  it('supports empty input and known custom words', () => {
    expect(segment('', dictionary)).toEqual([])
    const custom: Entry = { term: '社區圖書館', meaning: '社區裡的圖書館', pinyin: '', zhuyin: '' }
    const lexicon = new Map([...dictionary, [custom.term, custom]])
    expect(segment('社區圖書館', lexicon)[0].entry).toBe(custom)
  })
  it('normalizes tone marks, accents, case and spacing for lookup', () => {
    expect(normalizeSearch('ㄉㄡˋ ㄐㄧㄤ')).toBe('ㄉㄡㄐㄧㄤ')
    expect(normalizeSearch('Dòu Jiāng')).toBe('doujiang')
    const entry = { term: '豆漿', meaning: '黃豆飲品', pinyin: 'dòu jiāng', zhuyin: 'ㄉㄡˋ ㄐㄧㄤ', english: 'soy milk' }
    for (const query of ['豆漿', 'dou4 jiang1', 'soy milk', 'ㄉㄡㄐㄧㄤ']) expect(searchEntries([entry], query)).toEqual([entry])
  })
})

describe('graded passage boundaries', () => {
  it('keeps each tappable headword separate from punctuation', async () => {
    const { passages } = await import('../src/data/passages')
    for (const passage of passages) {
      for (const line of passage.lines) {
        const tokens = line.split('|')
        expect(tokens).not.toContain('')
        for (const token of tokens) {
          if (/\p{Script=Han}/u.test(token)) expect(token).toMatch(/^\p{Script=Han}+$/u)
        }
      }
    }
  })
})
