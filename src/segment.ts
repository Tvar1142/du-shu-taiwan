import type { Entry } from './data/types'

const han = /^\p{Script=Han}$/u

export interface Token {
  text: string
  entry?: Entry
  isHan: boolean
}

export function segment(text: string, dictionary: Map<string, Entry>, weights: Record<string, number> = {}): Token[] {
  const tokens: Token[] = []
  for (const run of text.match(/\p{Script=Han}+|[^\p{Script=Han}]+/gu) ?? []) {
    const chars = Array.from(run)
    if (!han.test(chars[0])) {
      tokens.push({ text: run, isHan: false })
      continue
    }
    const costs = new Float64Array(chars.length + 1)
    const choices: Token[] = new Array(chars.length)
    const lengths = new Uint8Array(chars.length)
    for (let index = chars.length - 1; index >= 0; index -= 1) {
      let best = Infinity
      for (let length = 1; length <= Math.min(12, chars.length - index); length += 1) {
        const text = chars.slice(index, index + length).join('')
        const entry = dictionary.get(text)
        if (!entry && length > 1) continue
        const frequency = chars.slice(index, index + length).reduce((sum, char) => sum + (weights[char] ?? 0), 0)
        const cost = costs[index + length] + (entry ? 12 - Math.min(5, Math.log10(1 + frequency)) : 24)
        if (cost >= best) continue
        best = cost
        choices[index] = { text, entry, isHan: true }
        lengths[index] = length
      }
      costs[index] = best
    }
    for (let index = 0; index < chars.length; index += lengths[index]) tokens.push(choices[index])
  }
  return tokens
}
