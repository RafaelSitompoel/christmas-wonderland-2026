<script setup>
import { ref } from 'vue'
import { Sparkles, PartyPopper } from 'lucide-vue-next'
import Fireworks from '@/components/Fireworks.vue'
import FortyMinuteTimer from '@/components/FortyMinuteTimer.vue'
import { useCountdown } from '@/composables/useCountdown'

const { days, hours, minutes, seconds, isNewYear } = useCountdown('2027-01-01T00:00:00')
const fireworksRef = ref(null)
const launched = ref(false)

function celebrate() {
  const fw = fireworksRef.value
  if (fw) {
    fw.unlockAudio?.()
    fw.launchRocket()
    window.setTimeout(() => fw.launchRocket(), 150)
    window.setTimeout(() => fw.launchRocket(), 300)
    window.setTimeout(() => fw.launchRocket(), 450)
    fw.burstConfetti()
  }
  launched.value = true
  window.setTimeout(() => {
    launched.value = false
  }, 1200)
}
</script>

<template>
  <div class="relative min-h-screen overflow-hidden pt-24 pb-16">
    <!-- Full Fireworks Canvas Background -->
    <div class="absolute inset-0">
      <Fireworks ref="fireworksRef" :active="true" />
    </div>

    <!-- Foreground Content -->
    <div class="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-4 py-12 text-center sm:px-6">
      <span
        class="mb-5 inline-flex items-center gap-2 rounded-full border border-[#d4af37]/40 bg-[#071122]/75 px-4 py-1.5 text-xs font-medium tracking-[0.22em] text-[#f3d98b] uppercase backdrop-blur-md"
      >
        <Sparkles class="h-3.5 w-3.5" />
        1 Januari 2027 • Waktu Lokal Anda
      </span>

      <h1 class="font-display text-5xl font-bold leading-tight text-gold-gradient glow-gold sm:text-7xl lg:text-8xl">
        {{ isNewYear ? 'Happy New Year 2027!' : 'New Year 2027' }}
      </h1>

      <p class="mt-4 max-w-2xl text-base text-slate-200/90 sm:text-lg">
        {{
          isNewYear
            ? 'Selamat Tahun Baru 2027! Semoga tahun ini membawa kesehatan, kebahagiaan, dan kesuksesan yang melimpah.'
            : 'Menghitung mundur detik demi detik menuju pergantian tahun 2027. Klik area langit untuk meluncurkan kembang api!'
        }}
      </p>

      <!-- Real-time Countdown -->
      <div class="mt-10 grid w-full max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
        <div
          v-for="item in [
            { label: 'Hari', value: days },
            { label: 'Jam', value: hours },
            { label: 'Menit', value: minutes },
            { label: 'Detik', value: seconds }
          ]"
          :key="item.label"
          class="glass-strong rounded-3xl px-4 py-6 sm:py-8"
        >
          <span class="font-display glow-gold block text-5xl font-bold text-[#f5df96] sm:text-6xl">
            {{ String(item.value).padStart(2, '0') }}
          </span>
          <span class="mt-2 block text-xs tracking-[0.24em] text-slate-300 uppercase">
            {{ item.label }}
          </span>
        </div>
      </div>

      <button
        type="button"
        @click="celebrate"
        class="btn-gold pointer-events-auto relative z-20 mt-10 inline-flex cursor-pointer items-center gap-2 rounded-full px-8 py-4 text-sm font-semibold active:scale-95"
      >
        <PartyPopper class="h-5 w-5" />
        {{ launched ? 'Boom! Kembang Api Diluncurkan!' : 'Luncurkan Kembang Api & Confetti!' }}
      </button>

      <!-- Separate 40-Minute Countdown Timer -->
      <div class="mt-12 w-full">
        <FortyMinuteTimer />
      </div>
    </div>
  </div>
</template>
