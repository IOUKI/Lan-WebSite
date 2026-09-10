// KWC 2026 練習計時提示音：用 Web Audio 合成，不需額外音檔
//
// 倒數 321：3、2、1 各一下低音短音，接著「開始計時」高音長音
// 最後 5 秒：5、4、3、2、1 各一下高音短音，時間到時「結束」低音長音

'use client'

let audioCtx: AudioContext | null = null

const getCtx = (): AudioContext | null => {
  if (typeof window === 'undefined') return null
  const Ac =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ac) return null
  if (!audioCtx) audioCtx = new Ac()
  return audioCtx
}

/** 在使用者點擊等互動時呼叫，喚醒行動裝置上被瀏覽器暫停的音訊 */
export const primeAudio = () => {
  const ac = getCtx()
  if (ac && ac.state === 'suspended') void ac.resume()
}

/** 播一個純音；freq 為頻率(Hz)，durationSec 為長度(秒) */
const tone = (freq: number, durationSec: number) => {
  const ac = getCtx()
  if (!ac) return
  if (ac.state === 'suspended') void ac.resume()

  const start = ac.currentTime
  const end = start + durationSec

  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = 'sine'
  osc.frequency.value = freq
  osc.connect(gain)
  gain.connect(ac.destination)

  // 快速淡入淡出，避免爆音
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(0.35, start + 0.012)
  gain.gain.setValueAtTime(0.35, Math.max(start + 0.013, end - 0.05))
  gain.gain.exponentialRampToValueAtTime(0.0001, end)

  osc.start(start)
  osc.stop(end + 0.02)
}

/** 倒數 321 的每一下（低音短音） */
export const beepCountIn = () => tone(440, 0.13)
/** 開始計時（高音長音） */
export const beepStart = () => tone(880, 0.5)
/** 最後 5 秒的每一下（高音短音） */
export const beepTick = () => tone(880, 0.13)
/** 時間到（低音長音） */
export const beepEnd = () => tone(300, 0.6)
