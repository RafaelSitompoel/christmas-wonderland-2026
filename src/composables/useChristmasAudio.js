import { ref, computed } from 'vue'

// Note frequency helpers
const N = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77
}

export const CHRISTMAS_TRACKS = [
  {
    id: 'jingle-bells',
    title: 'Jingle Bells',
    subtitle: 'Christmas Piano & Sleigh Bells',
    tempo: 132,
    notes: [
      [N.E4, 1], [N.E4, 1], [N.E4, 2],
      [N.E4, 1], [N.E4, 1], [N.E4, 2],
      [N.E4, 1], [N.G4, 1], [N.C4, 1.5], [N.D4, 0.5], [N.E4, 4],
      [N.F4, 1], [N.F4, 1], [N.F4, 1.5], [N.F4, 0.5],
      [N.F4, 1], [N.E4, 1], [N.E4, 1], [N.E4, 0.5], [N.E4, 0.5],
      [N.E4, 1], [N.D4, 1], [N.D4, 1], [N.E4, 1], [N.D4, 2], [N.G4, 2]
    ]
  },
  {
    id: 'silent-night',
    title: 'Silent Night',
    subtitle: 'Warm Christmas Piano',
    tempo: 88,
    notes: [
      [N.G4, 1.5], [N.A4, 0.5], [N.G4, 1], [N.E4, 3],
      [N.G4, 1.5], [N.A4, 0.5], [N.G4, 1], [N.E4, 3],
      [N.D5, 2], [N.D5, 1], [N.B4, 3],
      [N.C5, 2], [N.C5, 1], [N.G4, 3],
      [N.A4, 2], [N.A4, 1], [N.C5, 1.5], [N.B4, 0.5], [N.A4, 1],
      [N.G4, 1.5], [N.A4, 0.5], [N.G4, 1], [N.E4, 3]
    ]
  },
  {
    id: 'we-wish-you',
    title: 'We Wish You a Merry Christmas',
    subtitle: 'Christmas Bells & Chimes',
    tempo: 136,
    notes: [
      [N.C4, 1], [N.F4, 1], [N.F4, 0.5], [N.G4, 0.5], [N.F4, 0.5], [N.E4, 0.5],
      [N.D4, 1], [N.D4, 1], [N.D4, 1],
      [N.G4, 1], [N.G4, 0.5], [N.A4, 0.5], [N.G4, 0.5], [N.F4, 0.5],
      [N.E4, 1], [N.C4, 1], [N.C4, 1],
      [N.A4, 1], [N.A4, 0.5], [N.B4, 0.5], [N.A4, 0.5], [N.G4, 0.5],
      [N.F4, 1], [N.D4, 1], [N.C4, 0.5], [N.C4, 0.5], [N.D4, 1], [N.G4, 1], [N.E4, 1], [N.F4, 2]
    ]
  }
]

// Singleton shared state across routes/components
const isPlaying = ref(false)
const isLoading = ref(false)
const isMuted = ref(false)
const volume = ref(70)
const trackIndex = ref(0)
const progress = ref(0) // 0..100
const beatEnergy = ref(0) // 0..1 live audio energy
const eqBars = ref([18, 32, 22, 40, 26, 36, 20, 30])
const playerVisible = ref(false)

let audioCtx = null
let masterGain = null
let analyser = null
let freqData = null
let stepTimer = null
let eqRaf = null
let currentStep = 0

function ensureAudio() {
  if (!audioCtx && typeof window !== 'undefined') {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (AudioCtx) {
      audioCtx = new AudioCtx()
      masterGain = audioCtx.createGain()
      analyser = audioCtx.createAnalyser()
      analyser.fftSize = 64
      freqData = new Uint8Array(analyser.frequencyBinCount)
      masterGain.gain.value = isMuted.value ? 0 : volume.value / 100
      masterGain.connect(analyser)
      analyser.connect(audioCtx.destination)
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
}

function updateGain() {
  if (masterGain && audioCtx) {
    const target = isMuted.value ? 0 : (volume.value / 100) * 0.65
    masterGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.04)
  }
}

function playNote(freq, durationSec, style = 'piano') {
  if (!audioCtx || !masterGain || audioCtx.state !== 'running') return
  const now = audioCtx.currentTime

  const osc = audioCtx.createOscillator()
  const gain = audioCtx.createGain()
  osc.type = style === 'bell' ? 'sine' : 'triangle'
  osc.frequency.setValueAtTime(freq, now)

  gain.gain.setValueAtTime(0.001, now)
  gain.gain.linearRampToValueAtTime(style === 'bell' ? 0.22 : 0.26, now + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(durationSec * 1.15, 0.35))

  osc.connect(gain)
  gain.connect(masterGain)
  osc.start(now)
  osc.stop(now + Math.max(durationSec * 1.2, 0.4))

  // Soft harmonic overtone for warm Christmas chime
  const over = audioCtx.createOscillator()
  const overGain = audioCtx.createGain()
  over.type = 'sine'
  over.frequency.setValueAtTime(freq * 2, now)
  overGain.gain.setValueAtTime(0.001, now)
  overGain.gain.linearRampToValueAtTime(0.06, now + 0.015)
  overGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.45)
  over.connect(overGain)
  overGain.connect(masterGain)
  over.start(now)
  over.stop(now + 0.48)
}

function playSleighTick() {
  if (!audioCtx || !masterGain || audioCtx.state !== 'running') return
  const now = audioCtx.currentTime
  const len = Math.floor(audioCtx.sampleRate * 0.06)
  const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / len)
  }
  const src = audioCtx.createBufferSource()
  src.buffer = buf
  const hp = audioCtx.createBiquadFilter()
  hp.type = 'highpass'
  hp.frequency.value = 5200
  const g = audioCtx.createGain()
  g.gain.setValueAtTime(0.08, now)
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.06)
  src.connect(hp)
  hp.connect(g)
  g.connect(masterGain)
  src.start(now)
}

function startEqLoop() {
  if (eqRaf != null) return
  const tick = () => {
    if (!isPlaying.value) {
      beatEnergy.value *= 0.85
      eqBars.value = eqBars.value.map((v) => Math.max(12, v * 0.85))
      if (beatEnergy.value < 0.02) {
        beatEnergy.value = 0
        eqRaf = null
        return
      }
      eqRaf = requestAnimationFrame(tick)
      return
    }
    if (analyser && freqData) {
      analyser.getByteFrequencyData(freqData)
      let sum = 0
      for (let i = 0; i < 16; i++) sum += freqData[i]
      beatEnergy.value = Math.min(1, sum / (16 * 120))
      eqBars.value = Array.from({ length: 8 }, (_, idx) => {
        const val = freqData[idx * 2] || 0
        return Math.max(14, Math.min(100, (val / 180) * 100))
      })
    }
    eqRaf = requestAnimationFrame(tick)
  }
  eqRaf = requestAnimationFrame(tick)
}

function clearStepTimer() {
  if (stepTimer != null) {
    window.clearTimeout(stepTimer)
    stepTimer = null
  }
}

function scheduleNext() {
  if (!isPlaying.value) return
  const track = CHRISTMAS_TRACKS[trackIndex.value]
  if (!track) return

  const [freq, beats] = track.notes[currentStep]
  const beatSec = 60 / track.tempo
  const durSec = beatSec * beats

  const style = track.id === 'we-wish-you' ? 'bell' : 'piano'
  playNote(freq, durSec, style)
  if (track.id === 'jingle-bells' && currentStep % 2 === 0) {
    playSleighTick()
  }

  progress.value = Math.round(((currentStep + 1) / track.notes.length) * 100)
  currentStep = (currentStep + 1) % track.notes.length

  stepTimer = window.setTimeout(scheduleNext, durSec * 1000)
}

export function playBellChime(baseFreq = 587.33) {
  ensureAudio()
  if (!audioCtx || audioCtx.state !== 'running') return
  const now = audioCtx.currentTime
  ;[baseFreq, baseFreq * 1.25, baseFreq * 1.5].forEach((freq, idx) => {
    const osc = audioCtx.createOscillator()
    const g = audioCtx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now + idx * 0.06)
    g.gain.setValueAtTime(0.001, now + idx * 0.06)
    g.gain.linearRampToValueAtTime(0.14, now + idx * 0.06 + 0.015)
    g.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.06 + 0.85)
    osc.connect(g)
    g.connect(masterGain || audioCtx.destination)
    osc.start(now + idx * 0.06)
    osc.stop(now + idx * 0.06 + 0.9)
  })
}

export function playSparkleChime() {
  playBellChime(880)
}

export function useChristmasAudio() {
  const currentTrack = computed(() => CHRISTMAS_TRACKS[trackIndex.value])

  function play() {
    isLoading.value = true
    ensureAudio()
    updateGain()
    clearStepTimer()
    playerVisible.value = true
    isPlaying.value = true
    isLoading.value = false
    startEqLoop()
    scheduleNext()
  }

  function pause() {
    isPlaying.value = false
    clearStepTimer()
  }

  function stop() {
    isPlaying.value = false
    clearStepTimer()
    currentStep = 0
    progress.value = 0
  }

  function togglePlay() {
    if (isPlaying.value) pause()
    else play()
  }

  function nextTrack() {
    trackIndex.value = (trackIndex.value + 1) % CHRISTMAS_TRACKS.length
    currentStep = 0
    progress.value = 0
    if (isPlaying.value) {
      clearStepTimer()
      scheduleNext()
    }
  }

  function prevTrack() {
    trackIndex.value = (trackIndex.value - 1 + CHRISTMAS_TRACKS.length) % CHRISTMAS_TRACKS.length
    currentStep = 0
    progress.value = 0
    if (isPlaying.value) {
      clearStepTimer()
      scheduleNext()
    }
  }

  function setVolume(val) {
    volume.value = Math.max(0, Math.min(100, Number(val)))
    if (volume.value > 0 && isMuted.value) isMuted.value = false
    updateGain()
  }

  function toggleMute() {
    isMuted.value = !isMuted.value
    updateGain()
  }

  function openPlayer() {
    playerVisible.value = true
    playSparkleChime()
  }

  function closePlayer() {
    playerVisible.value = false
  }

  return {
    tracks: CHRISTMAS_TRACKS,
    currentTrack,
    trackIndex,
    isPlaying,
    isLoading,
    isMuted,
    volume,
    progress,
    beatEnergy,
    eqBars,
    playerVisible,
    play,
    pause,
    stop,
    togglePlay,
    nextTrack,
    prevTrack,
    setVolume,
    toggleMute,
    openPlayer,
    closePlayer,
    playBellChime,
    playSparkleChime
  }
}
