import audioIndex from './data/word-audio.json'

export type PlaybackState = 'idle' | 'loading' | 'playing' | 'error'
type UpdatePlayback = (state: PlaybackState) => void

const recordings: Readonly<Record<string, string>> = audioIndex
let stopCurrent: (() => void) | undefined

export function warmVoices() {
  window.speechSynthesis?.getVoices()
}

function preferredVoice(voices: SpeechSynthesisVoice[]) {
  const taiwan = voices.filter((voice) => /^(zh|cmn)(?:[-_]hant)?[-_]tw$/i.test(voice.lang))
  const mandarin = voices.filter((voice) =>
    /^(?:zh(?:[-_](?:cn|hans|sg))?|cmn(?:[-_](?:cn|hans|sg))?)$/i.test(voice.lang),
  )
  return taiwan.find((voice) => voice.localService) ?? taiwan[0]
    ?? mandarin.find((voice) => voice.localService) ?? mandarin[0]
}

export function playPronunciation(
  { term, zhuyin, clip }: { term: string; zhuyin?: string; clip?: string },
  update: UpdatePlayback,
) {
  stopCurrent?.()
  const recording = clip ?? (zhuyin ? recordings[term + '.' + zhuyin.replace(/\s/gu, '')] : undefined)
  let cancelPlayback: (() => void) | undefined

  function finish(state: PlaybackState) {
    if (stopCurrent !== stop) return
    stopCurrent = undefined
    window.clearTimeout(timeout)
    cancelPlayback?.()
    update(state)
  }

  function stop() { finish('idle') }

  function started() {
    if (stopCurrent !== stop) return
    window.clearTimeout(timeout)
    update('playing')
  }

  stopCurrent = stop
  update('loading')
  const timeout = window.setTimeout(() => finish('error'), 8000)

  try {
    if (recording) {
      // Start inside the tap handler so Safari can authorize playback.
      const player = new Audio(import.meta.env.BASE_URL + 'audio/' + recording)
      cancelPlayback = () => {
        player.onplaying = null
        player.onended = null
        player.onerror = null
        player.pause()
      }
      player.onplaying = started
      player.onended = () => finish('idle')
      player.onerror = () => finish('error')
      void player.play().catch(() => finish('error'))
    } else {
      const synthesis = window.speechSynthesis
      if (!synthesis || typeof SpeechSynthesisUtterance !== 'function') {
        finish('error')
        return stop
      }
      const utterance = new SpeechSynthesisUtterance(term)
      const voice = preferredVoice(synthesis.getVoices())
      if (voice) utterance.voice = voice
      utterance.lang = voice?.lang ?? 'zh-TW'
      utterance.rate = 0.88
      // Keep the utterance alive and cancel only an active request.
      cancelPlayback = () => {
        utterance.onstart = null
        utterance.onend = null
        utterance.onerror = null
        if (synthesis.speaking || synthesis.pending) synthesis.cancel()
      }
      utterance.onstart = started
      utterance.onend = () => finish('idle')
      utterance.onerror = () => finish('error')
      if (synthesis.paused) synthesis.resume()
      synthesis.speak(utterance)
    }
  } catch {
    finish('error')
  }

  return stop
}
