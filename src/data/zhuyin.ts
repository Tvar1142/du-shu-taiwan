export interface ZhuyinSound {
  symbol: string
  spelling: string
  character: string
  example: string
}

export const soundGroups = [
  {
    name: 'Initials',
    sounds: [
      { symbol: 'ㄅ', spelling: 'b', character: '八', example: 'bā' },
      { symbol: 'ㄆ', spelling: 'p', character: '爬', example: 'pá' },
      { symbol: 'ㄇ', spelling: 'm', character: '媽', example: 'mā' },
      { symbol: 'ㄈ', spelling: 'f', character: '發', example: 'fā' },
      { symbol: 'ㄉ', spelling: 'd', character: '搭', example: 'dā' },
      { symbol: 'ㄊ', spelling: 't', character: '他', example: 'tā' },
      { symbol: 'ㄋ', spelling: 'n', character: '拿', example: 'ná' },
      { symbol: 'ㄌ', spelling: 'l', character: '拉', example: 'lā' },
      { symbol: 'ㄍ', spelling: 'g', character: '哥', example: 'gē' },
      { symbol: 'ㄎ', spelling: 'k', character: '科', example: 'kē' },
      { symbol: 'ㄏ', spelling: 'h', character: '喝', example: 'hē' },
      { symbol: 'ㄐ', spelling: 'j', character: '雞', example: 'jī' },
      { symbol: 'ㄑ', spelling: 'q', character: '七', example: 'qī' },
      { symbol: 'ㄒ', spelling: 'x', character: '西', example: 'xī' },
      { symbol: 'ㄓ', spelling: 'zh', character: '知', example: 'zhī' },
      { symbol: 'ㄔ', spelling: 'ch', character: '吃', example: 'chī' },
      { symbol: 'ㄕ', spelling: 'sh', character: '詩', example: 'shī' },
      { symbol: 'ㄖ', spelling: 'r', character: '日', example: 'rì' },
      { symbol: 'ㄗ', spelling: 'z', character: '字', example: 'zì' },
      { symbol: 'ㄘ', spelling: 'c', character: '次', example: 'cì' },
      { symbol: 'ㄙ', spelling: 's', character: '四', example: 'sì' },
    ],
  },
  {
    name: 'Medials',
    sounds: [
      { symbol: 'ㄧ', spelling: 'i / y', character: '衣', example: 'yī' },
      { symbol: 'ㄨ', spelling: 'u / w', character: '烏', example: 'wū' },
      { symbol: 'ㄩ', spelling: 'ü / yu', character: '魚', example: 'yú' },
    ],
  },
  {
    name: 'Finals',
    sounds: [
      { symbol: 'ㄚ', spelling: 'a', character: '阿', example: 'ā' },
      { symbol: 'ㄛ', spelling: 'o', character: '喔', example: 'ō' },
      { symbol: 'ㄜ', spelling: 'e', character: '鵝', example: 'é' },
      { symbol: 'ㄝ', spelling: 'ê', character: '也', example: 'yě' },
      { symbol: 'ㄞ', spelling: 'ai', character: '哀', example: 'āi' },
      { symbol: 'ㄟ', spelling: 'ei', character: '杯', example: 'bēi' },
      { symbol: 'ㄠ', spelling: 'ao', character: '高', example: 'gāo' },
      { symbol: 'ㄡ', spelling: 'ou', character: '歐', example: 'ōu' },
      { symbol: 'ㄢ', spelling: 'an', character: '安', example: 'ān' },
      { symbol: 'ㄣ', spelling: 'en', character: '恩', example: 'ēn' },
      { symbol: 'ㄤ', spelling: 'ang', character: '昂', example: 'áng' },
      { symbol: 'ㄥ', spelling: 'eng', character: '燈', example: 'dēng' },
      { symbol: 'ㄦ', spelling: 'er', character: '兒', example: 'ér' },
    ],
  },
] satisfies { name: string; sounds: ZhuyinSound[] }[]

export const tones = [
  { label: 'First · high and level', zhuyin: 'ㄇㄚ', pinyin: 'mā', sample: '媽' },
  { label: 'Second · rising', zhuyin: 'ㄇㄚˊ', pinyin: 'má', sample: '麻' },
  { label: 'Third · low or dipping', zhuyin: 'ㄇㄚˇ', pinyin: 'mǎ', sample: '馬' },
  { label: 'Fourth · falling', zhuyin: 'ㄇㄚˋ', pinyin: 'mà', sample: '罵' },
  { label: 'Neutral · light and short', zhuyin: '˙ㄇㄚ', pinyin: 'ma', sample: '好嗎？' },
]
