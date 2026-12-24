<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  active: { type: Boolean, default: true },
  soundEnabled: { type: Boolean, default: true }
})

const canvasRef = ref(null)
let ctx = null
let audioCtx = null
let rafId = null
let rockets = []
let particles = []
let confetti = []
let width = 0
let height = 0
let lastLaunch = 0

function unlockAudio() {
  if (!audioCtx && typeof window !== 'undefined') {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (AudioCtx) audioCtx = new AudioCtx()
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
}

function playExplosionSound() {
  if (!props.soundEnabled || !audioCtx || audioCtx.state !== 'running') return
  const now = audioCtx.currentTime

  // Low punch boom
  const osc = audioCtx.createOscillator()
  const boomGain = audioCtx.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(140 + Math.random() * 40, now)
  osc.frequency.exponentialRampToValueAtTime(28, now + 0.35)
  boomGain.gain.setValueAtTime(0.32, now)
  boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4)
  osc.connect(boomGain)
  boomGain.connect(audioCtx.destination)
  osc.start(now)
  osc.stop(now + 0.42)

  // Noise burst / crackle
  const bufferSize = Math.floor(audioCtx.sampleRate * 0.55)
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.8)
  }
  const noise = audioCtx.createBufferSource()
  noise.buffer = buffer

  const filter = audioCtx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(1800, now)
  filter.frequency.exponentialRampToValueAtTime(320, now + 0.5)

  const noiseGain = audioCtx.createGain()
  noiseGain.gain.setValueAtTime(0.28, now)
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55)

  noise.connect(filter)
  filter.connect(noiseGain)
  noiseGain.connect(audioCtx.destination)
  noise.start(now)
}

const colors = ['#d4af37', '#ff4d5a', '#44e08a', '#74c0fc', '#ffe066', '#f783ac', '#ffffff']

function resize() {
  if (!canvasRef.value) return
  const rect = canvasRef.value.parentElement?.getBoundingClientRect()
  width = rect?.width || window.innerWidth
  height = rect?.height || 520
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvasRef.value.width = Math.floor(width * dpr)
  canvasRef.value.height = Math.floor(height * dpr)
  ctx = canvasRef.value.getContext('2d')
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function launchRocket(x = Math.random() * width * 0.8 + width * 0.1) {
  rockets.push({
    x,
    y: height,
    vx: (Math.random() - 0.5) * 1.4,
    vy: -(7.5 + Math.random() * 3.5),
    targetY: height * (0.14 + Math.random() * 0.34),
    color: colors[Math.floor(Math.random() * colors.length)]
  })
}

function explode(x, y, color) {
  playExplosionSound()
  const count = window.innerWidth < 768 ? 38 : 68
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2
    const speed = 1.4 + Math.random() * 4.2
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: 0.012 + Math.random() * 0.014,
      color,
      size: 1.6 + Math.random() * 2.2
    })
  }
}

function burstConfetti() {
  for (let i = 0; i < 45; i++) {
    confetti.push({
      x: Math.random() * width,
      y: -10 - Math.random() * 60,
      vx: (Math.random() - 0.5) * 2.5,
      vy: 1.8 + Math.random() * 2.6,
      w: 5 + Math.random() * 5,
      h: 3 + Math.random() * 4,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.14,
      color: colors[Math.floor(Math.random() * colors.length)]
    })
  }
}

function loop(now) {
  if (!ctx) return
  ctx.fillStyle = 'rgba(4, 10, 22, 0.22)'
  ctx.fillRect(0, 0, width, height)

  if (props.active && now - lastLaunch > 2200) {
    launchRocket()
    lastLaunch = now
  }

  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i]
    r.x += r.vx
    r.y += r.vy
    r.vy += 0.08
    ctx.beginPath()
    ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2)
    ctx.fillStyle = r.color
    ctx.fill()
    if (r.y <= r.targetY || r.vy >= 0) {
      explode(r.x, r.y, r.color)
      rockets.splice(i, 1)
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]
    p.x += p.vx
    p.y += p.vy
    p.vy += 0.05
    p.vx *= 0.985
    p.alpha -= p.decay
    if (p.alpha <= 0) {
      particles.splice(i, 1)
      continue
    }
    ctx.globalAlpha = p.alpha
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
    ctx.fillStyle = p.color
    ctx.fill()
  }
  ctx.globalAlpha = 1

  for (let i = confetti.length - 1; i >= 0; i--) {
    const c = confetti[i]
    c.x += c.vx
    c.y += c.vy
    c.rot += c.vr
    if (c.y > height + 20) {
      confetti.splice(i, 1)
      continue
    }
    ctx.save()
    ctx.translate(c.x, c.y)
    ctx.rotate(c.rot)
    ctx.fillStyle = c.color
    ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h)
    ctx.restore()
  }

  rafId = requestAnimationFrame(loop)
}

function handleClick(e) {
  unlockAudio()
  const rect = canvasRef.value?.getBoundingClientRect()
  if (!rect) return
  launchRocket(e.clientX - rect.left)
  burstConfetti()
}

defineExpose({ launchRocket, burstConfetti, unlockAudio })

onMounted(() => {
  resize()
  launchRocket(width * 0.3)
  launchRocket(width * 0.7)
  burstConfetti()
  rafId = requestAnimationFrame(loop)
  window.addEventListener('resize', resize, { passive: true })
})

onUnmounted(() => {
  if (rafId != null) cancelAnimationFrame(rafId)
  window.removeEventListener('resize', resize)
})
</script>

<template>
  <canvas
    ref="canvasRef"
    @click="handleClick"
    class="h-full w-full cursor-pointer"
    title="Klik untuk meluncurkan kembang api & confetti!"
  />
</template>
