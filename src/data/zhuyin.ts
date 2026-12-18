export interface ZhuyinSound {
  symbol: string
  spelling: string
  character: string
  example: string
  exampleZhuyin: string
}

export const soundGroups = [
  {
    name: 'Initials',
    sounds: [
      { symbol: 'ㄅ', spelling: 'b', character: '八', example: 'bā', exampleZhuyin: 'ㄅㄚ' },
      { symbol: 'ㄆ', spelling: 'p', character: '爬', example: 'pá', exampleZhuyin: 'ㄆㄚˊ' },
      { symbol: 'ㄇ', spelling: 'm', character: '媽', example: 'mā', exampleZhuyin: 'ㄇㄚ' },
      { symbol: 'ㄈ', spelling: 'f', character: '發', example: 'fā', exampleZhuyin: 'ㄈㄚ' },
      { symbol: 'ㄉ', spelling: 'd', character: '搭', example: 'dā', exampleZhuyin: 'ㄉㄚ' },
      { symbol: 'ㄊ', spelling: 't', character: '他', example: 'tā', exampleZhuyin: 'ㄊㄚ' },
      { symbol: 'ㄋ', spelling: 'n', character: '拿', example: 'ná', exampleZhuyin: 'ㄋㄚˊ' },
      { symbol: 'ㄌ', spelling: 'l', character: '拉', example: 'lā', exampleZhuyin: 'ㄌㄚ' },
      { symbol: 'ㄍ', spelling: 'g', character: '哥', example: 'gē', exampleZhuyin: 'ㄍㄜ' },
      { symbol: 'ㄎ', spelling: 'k', character: '科', example: 'kē', exampleZhuyin: 'ㄎㄜ' },
      { symbol: 'ㄏ', spelling: 'h', character: '喝', example: 'hē', exampleZhuyin: 'ㄏㄜ' },
      { symbol: 'ㄐ', spelling: 'j', character: '雞', example: 'jī', exampleZhuyin: 'ㄐㄧ' },
      { symbol: 'ㄑ', spelling: 'q', character: '七', example: 'qī', exampleZhuyin: 'ㄑㄧ' },
      { symbol: 'ㄒ', spelling: 'x', character: '西', example: 'xī', exampleZhuyin: 'ㄒㄧ' },
      { symbol: 'ㄓ', spelling: 'zh', character: '知', example: 'zhī', exampleZhuyin: 'ㄓ' },
      { symbol: 'ㄔ', spelling: 'ch', character: '吃', example: 'chī', exampleZhuyin: 'ㄔ' },
      { symbol: 'ㄕ', spelling: 'sh', character: '詩', example: 'shī', exampleZhuyin: 'ㄕ' },
      { symbol: 'ㄖ', spelling: 'r', character: '日', example: 'rì', exampleZhuyin: 'ㄖˋ' },
      { symbol: 'ㄗ', spelling: 'z', character: '字', example: 'zì', exampleZhuyin: 'ㄗˋ' },
      { symbol: 'ㄘ', spelling: 'c', character: '次', example: 'cì', exampleZhuyin: 'ㄘˋ' },
      { symbol: 'ㄙ', spelling: 's', character: '四', example: 'sì', exampleZhuyin: 'ㄙˋ' },
    ],
  },
  {
    name: 'Medials',
    sounds: [
      { symbol: 'ㄧ', spelling: 'i / yi', character: '衣', example: 'yī', exampleZhuyin: 'ㄧ' },
      { symbol: 'ㄨ', spelling: 'u / wu', character: '烏', example: 'wū', exampleZhuyin: 'ㄨ' },
      { symbol: 'ㄩ', spelling: 'ü / yu', character: '魚', example: 'yú', exampleZhuyin: 'ㄩˊ' },
    ],
  },
  {
    name: 'Finals',
    sounds: [
      { symbol: 'ㄚ', spelling: 'a', character: '阿', example: 'ā', exampleZhuyin: 'ㄚ' },
      { symbol: 'ㄛ', spelling: 'o', character: '喔', example: 'ō', exampleZhuyin: 'ㄛ' },
      { symbol: 'ㄜ', spelling: 'e', character: '鵝', example: 'é', exampleZhuyin: 'ㄜˊ' },
      { symbol: 'ㄝ', spelling: 'ê', character: '也', example: 'yě', exampleZhuyin: 'ㄧㄝˇ' },
      { symbol: 'ㄞ', spelling: 'ai', character: '哀', example: 'āi', exampleZhuyin: 'ㄞ' },
      { symbol: 'ㄟ', spelling: 'ei', character: '杯', example: 'bēi', exampleZhuyin: 'ㄅㄟ' },
      { symbol: 'ㄠ', spelling: 'ao', character: '高', example: 'gāo', exampleZhuyin: 'ㄍㄠ' },
      { symbol: 'ㄡ', spelling: 'ou', character: '歐', example: 'ōu', exampleZhuyin: 'ㄡ' },
      { symbol: 'ㄢ', spelling: 'an', character: '安', example: 'ān', exampleZhuyin: 'ㄢ' },
      { symbol: 'ㄣ', spelling: 'en', character: '恩', example: 'ēn', exampleZhuyin: 'ㄣ' },
      { symbol: 'ㄤ', spelling: 'ang', character: '昂', example: 'áng', exampleZhuyin: 'ㄤˊ' },
      { symbol: 'ㄥ', spelling: 'eng', character: '燈', example: 'dēng', exampleZhuyin: 'ㄉㄥ' },
      { symbol: 'ㄦ', spelling: 'er', character: '兒', example: 'ér', exampleZhuyin: 'ㄦˊ' },
    ],
  },
] satisfies { name: string; sounds: ZhuyinSound[] }[]

export const tones = [
  { label: 'First · high and level', zhuyin: 'ㄅㄚ', pinyin: 'bā', sample: '八' },
  { label: 'Second · rising', zhuyin: 'ㄇㄚˊ', pinyin: 'má', sample: '麻' },
  { label: 'Third · low or dipping', zhuyin: 'ㄇㄚˇ', pinyin: 'mǎ', sample: '馬' },
  { label: 'Fourth · falling', zhuyin: 'ㄇㄚˋ', pinyin: 'mà', sample: '罵' },
  { label: 'Neutral · light and short', zhuyin: '˙ㄇㄚ', pinyin: 'ma', sample: '嗎' },
]
