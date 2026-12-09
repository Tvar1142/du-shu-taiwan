export function warmVoices() {
  window.speechSynthesis?.getVoices()
}

export function speak(term: string, onError: () => void) {
  if (!('speechSynthesis' in window)) {
    onError()
    return
  }
  const synthesis = window.speechSynthesis
  const voices = synthesis.getVoices()
  const taiwan = voices.find((voice) => /^zh[-_]tw$/i.test(voice.lang) && voice.localService)
    ?? voices.find((voice) => /^zh[-_]tw$/i.test(voice.lang))
  const fallback = voices.find((voice) => /^zh([-_](cn|hans|sg))?$/i.test(voice.lang) || /^cmn/i.test(voice.lang))
  const utterance = new SpeechSynthesisUtterance(term)
  if (taiwan ?? fallback) utterance.voice = (taiwan ?? fallback)!
  utterance.lang = utterance.voice?.lang ?? 'zh-TW'
  utterance.rate = 0.88
  utterance.onerror = (event) => {
    if (event.error !== 'interrupted' && event.error !== 'canceled') onError()
  }
  synthesis.cancel()
  synthesis.speak(utterance)
}
