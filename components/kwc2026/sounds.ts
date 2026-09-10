// KWC 2026 練習計時提示音：用 Web Audio 合成，不需額外音檔
//
// 倒數 321：3、2、1 各一下低音短音，接著「開始計時」高音長音
// 最後 5 秒：5、4、3、2、1 各一下高音短音，時間到時「結束」低音長音

'use client'

let audioCtx: AudioContext | null = null
let unlocked = false

const getCtx = (): AudioContext | null => {
  if (typeof window === 'undefined') return null
  const Ac =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ac) return null
  if (!audioCtx) audioCtx = new Ac()
  return audioCtx
}

/** iOS 16.4+：把音訊工作階段設為 playback，讓提示音能穿透手機的靜音開關 */
const setPlaybackSession = () => {
  try {
    const nav = navigator as Navigator & { audioSession?: { type: string } }
    if (nav.audioSession) nav.audioSession.type = 'playback'
  } catch {
    // 不支援就略過
  }
}

/**
 * 在使用者互動（點擊、觸控）當下呼叫，喚醒並解鎖行動瀏覽器的音訊。
 * iOS / 部分 Android 要求 AudioContext 必須在手勢中 resume，且需先播一次
 * 無聲音源才算完整解鎖，之後用 setTimeout 排程的提示音才會有聲音。
 */
export const primeAudio = () => {
  const ac = getCtx()
  if (!ac) return
  setPlaybackSession()
  if (ac.state !== 'running') void ac.resume()
  if (!unlocked) {
    try {
      const src = ac.createBufferSource()
      src.buffer = ac.createBuffer(1, 1, 22050)
      src.connect(ac.destination)
      src.start(0)
      unlocked = true
    } catch {
      // 忽略
    }
  }
}

/** 播一個純音；freq 為頻率(Hz)，durationSec 為長度(秒) */
const tone = (freq: number, durationSec: number) => {
  const ac = getCtx()
  if (!ac) return
  if (ac.state !== 'running') void ac.resume()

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
