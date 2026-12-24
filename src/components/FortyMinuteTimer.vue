<script setup>
import { ref, computed, onUnmounted } from 'vue'
import { Play, Pause, RotateCcw, Bell } from 'lucide-vue-next'
import { playBellChime } from '@/composables/useChristmasAudio'

const DURATION_MS = 40 * 60 * 1000 // 40 menit

const status = ref('idle') // idle | running | paused | finished
const remainingMs = ref(DURATION_MS)
const endTimestamp = ref(0)
let timer = null

function clearTimer() {
  if (timer !== null) {
    window.clearInterval(timer)
    timer = null
  }
}

function tick() {
  const diff = Math.max(0, endTimestamp.value - Date.now())
  remainingMs.value = diff

  if (diff === 0) {
    clearTimer()
    status.value = 'finished'
    playBellChime(659.25)
  }
}

function startTimer() {
  clearTimer()
  remainingMs.value = DURATION_MS
  endTimestamp.value = Date.now() + DURATION_MS
  status.value = 'running'
  // Unlock Web Audio context on user click so end-chime can play
  playBellChime(523.25)
  tick()
  timer = window.setInterval(tick, 1000)
}

function pauseTimer() {
  if (status.value !== 'running') return
  remainingMs.value = Math.max(0, endTimestamp.value - Date.now())
  clearTimer()
  status.value = 'paused'
}

function resumeTimer() {
  if (status.value !== 'paused') return
  clearTimer()
  endTimestamp.value = Date.now() + remainingMs.value
  status.value = 'running'
  tick()
  timer = window.setInterval(tick, 1000)
}

function resetTimer() {
  clearTimer()
  remainingMs.value = DURATION_MS
  endTimestamp.value = 0
  status.value = 'idle'
}

const totalSeconds = computed(() => Math.ceil(remainingMs.value / 1000))
const minutes = computed(() => Math.floor(totalSeconds.value / 60))
const seconds = computed(() => totalSeconds.value % 60)
const formattedMMSS = computed(
  () => `${String(minutes.value).padStart(2, '0')}:${String(seconds.value).padStart(2, '0')}`
)

onUnmounted(() => {
  clearTimer()
})
</script>

<template>
  <section
    class="glass-strong relative z-20 mx-auto w-full max-w-xl overflow-hidden rounded-3xl border border-[#d4af37]/30 p-6 text-center sm:p-8"
    aria-label="Christmas 40-Minute Countdown Timer"
  >
    <div class="pointer-events-none absolute -top-16 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-[#d4af37]/15 blur-3xl" />

    <div class="relative space-y-5">
      <span
        class="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/35 bg-[#0a2a1f]/70 px-3.5 py-1 text-[11px] font-medium tracking-[0.2em] text-[#f3d98b] uppercase"
      >
        <Bell class="h-3.5 w-3.5" />
        40-Minute Christmas Timer
      </span>

      <div
        class="font-display glow-gold text-6xl font-bold tracking-wider text-gold-gradient transition-opacity duration-300 sm:text-7xl"
      >
        {{ formattedMMSS }}
      </div>

      <p
        v-if="status === 'finished'"
        class="font-display text-2xl font-bold text-[#f5df96] sm:text-3xl"
      >
        Time's Up! 🎄
      </p>
      <p v-else class="text-xs text-slate-300 sm:text-sm">
        Timer terpisah 40 menit berbasis timestamp nyata (MM:SS)
      </p>

      <!-- Controls -->
      <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          v-if="status === 'idle' || status === 'finished'"
          type="button"
          @click="startTimer"
          class="btn-gold inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
        >
          <Play class="h-4 w-4" />
          Start
        </button>

        <button
          v-if="status === 'running'"
          type="button"
          @click="pauseTimer"
          class="btn-crimson inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
        >
          <Pause class="h-4 w-4" />
          Pause
        </button>

        <button
          v-if="status === 'paused'"
          type="button"
          @click="resumeTimer"
          class="btn-gold inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
        >
          <Play class="h-4 w-4" />
          Resume
        </button>

        <button
          type="button"
          @click="resetTimer"
          class="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
        >
          <RotateCcw class="h-4 w-4 text-[#f0d78c]" />
          Reset
        </button>
      </div>
    </div>
  </section>
</template>
