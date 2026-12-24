<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useSnow } from '@/composables/useSnow'

const canvasRef = ref(null)
const { snowEnabled } = useSnow()

let ctx = null
let rafId = null
let flakes = []
let width = 0
let height = 0

function createFlakes() {
  const isMobile = window.innerWidth < 768
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const count = reduced ? 20 : isMobile ? 55 : 130
  flakes = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: 1 + Math.random() * 3.2,
    speedY: 0.4 + Math.random() * 1.4,
    drift: (Math.random() - 0.5) * 0.55,
    angle: Math.random() * Math.PI * 2,
    opacity: 0.25 + Math.random() * 0.65,
    depth: 0.5 + Math.random() * 0.9
  }))
}

function resize() {
  if (!canvasRef.value) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  width = window.innerWidth
  height = window.innerHeight
  canvasRef.value.width = Math.floor(width * dpr)
  canvasRef.value.height = Math.floor(height * dpr)
  canvasRef.value.style.width = `${width}px`
  canvasRef.value.style.height = `${height}px`
  ctx = canvasRef.value.getContext('2d')
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  createFlakes()
}

function draw() {
  if (!ctx) return
  ctx.clearRect(0, 0, width, height)

  if (!snowEnabled.value) {
    rafId = null
    return
  }

  for (const f of flakes) {
    f.angle += 0.01 * f.depth
    f.y += f.speedY * f.depth
    f.x += Math.sin(f.angle) * 0.45 + f.drift

    if (f.y > height + 10) {
      f.y = -10
      f.x = Math.random() * width
    }
    if (f.x > width + 10) f.x = -10
    if (f.x < -10) f.x = width + 10

    ctx.beginPath()
    ctx.arc(f.x, f.y, f.r * f.depth, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(245, 248, 255, ${f.opacity})`
    ctx.fill()
  }

  rafId = requestAnimationFrame(draw)
}

function start() {
  if (rafId == null && snowEnabled.value) {
    rafId = requestAnimationFrame(draw)
  }
}

watch(snowEnabled, (enabled) => {
  if (enabled) {
    start()
  } else if (ctx) {
    ctx.clearRect(0, 0, width, height)
  }
})

onMounted(() => {
  resize()
  start()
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
    aria-hidden="true"
    class="pointer-events-none fixed inset-0 z-30 transition-opacity duration-500"
    :class="snowEnabled ? 'opacity-100' : 'opacity-0'"
  />
</template>
