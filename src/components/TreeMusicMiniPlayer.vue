<script setup>
import { Play, Pause, Square, SkipBack, SkipForward, Volume2, VolumeX, X, Music2 } from 'lucide-vue-next'
import { useChristmasAudio } from '@/composables/useChristmasAudio'

const {
  currentTrack,
  isPlaying,
  isLoading,
  isMuted,
  volume,
  progress,
  eqBars,
  playerVisible,
  togglePlay,
  stop,
  nextTrack,
  prevTrack,
  setVolume,
  toggleMute,
  closePlayer
} = useChristmasAudio()
</script>

<template>
  <Transition
    enter-active-class="transition duration-300 ease-out"
    enter-from-class="opacity-0 translate-y-6"
    enter-to-class="opacity-100 translate-y-0"
    leave-active-class="transition duration-200 ease-in"
    leave-from-class="opacity-100 translate-y-0"
    leave-to-class="opacity-0 translate-y-6"
  >
    <div
      v-if="playerVisible"
      class="fixed bottom-4 left-4 z-50 w-[calc(100vw-5.5rem)] max-w-sm rounded-2xl glass-strong p-3.5 sm:bottom-6 sm:left-6 sm:max-w-md"
      role="region"
      aria-label="Christmas Tree Mini Music Player"
    >
      <div class="flex items-center justify-between gap-3">
        <!-- Track Info & Equalizer -->
        <div class="flex min-w-0 items-center gap-3">
          <div class="flex h-10 w-10 shrink-0 items-end justify-center gap-0.5 rounded-xl border border-[#d4af37]/30 bg-[#0a2a1f] p-2">
            <span
              v-for="(bar, idx) in eqBars.slice(0, 4)"
              :key="idx"
              class="w-1 rounded-full bg-[#f0d78c] transition-all duration-100"
              :style="{ height: `${Math.max(18, bar)}%` }"
            />
          </div>
          <div class="min-w-0">
            <p class="truncate text-xs font-semibold text-white sm:text-sm">
              {{ isLoading ? 'Memuat...' : currentTrack.title }}
            </p>
            <p class="flex items-center gap-1 truncate text-[11px] text-[#f0d78c]/90">
              <Music2 class="h-3 w-3 shrink-0" />
              {{ currentTrack.subtitle }}
            </p>
          </div>
        </div>

        <button
          type="button"
          @click="closePlayer"
          class="rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          aria-label="Tutup mini player"
        >
          <X class="h-4 w-4" />
        </button>
      </div>

      <!-- Progress Bar -->
      <div class="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/10">
        <div
          class="h-full rounded-full bg-gradient-to-r from-[#d4af37] to-[#f5df96] transition-all duration-300"
          :style="{ width: `${progress}%` }"
        />
      </div>

      <!-- Controls -->
      <div class="mt-3 flex items-center justify-between gap-2">
        <div class="flex items-center gap-1.5">
          <button
            type="button"
            @click="prevTrack"
            class="rounded-full p-2 text-slate-200 transition hover:bg-white/10 hover:text-[#f0d78c]"
            aria-label="Lagu sebelumnya"
          >
            <SkipBack class="h-4 w-4" />
          </button>

          <button
            type="button"
            @click="togglePlay"
            class="btn-gold flex h-9 w-9 items-center justify-center rounded-full"
            :aria-label="isPlaying ? 'Pause' : 'Play'"
          >
            <Pause v-if="isPlaying" class="h-4 w-4" />
            <Play v-else class="h-4 w-4 translate-x-0.5" />
          </button>

          <button
            type="button"
            @click="stop"
            class="rounded-full p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
            aria-label="Stop"
          >
            <Square class="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            @click="nextTrack"
            class="rounded-full p-2 text-slate-200 transition hover:bg-white/10 hover:text-[#f0d78c]"
            aria-label="Lagu berikutnya"
          >
            <SkipForward class="h-4 w-4" />
          </button>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="toggleMute"
            class="rounded-full p-1.5 text-[#f0d78c] transition hover:bg-white/10"
            :aria-label="isMuted ? 'Unmute' : 'Mute'"
          >
            <VolumeX v-if="isMuted || volume === 0" class="h-4 w-4" />
            <Volume2 v-else class="h-4 w-4" />
          </button>
          <input
            :value="volume"
            type="range"
            min="0"
            max="100"
            @input="setVolume($event.target.value)"
            class="h-1.5 w-20 cursor-pointer accent-[#d4af37]"
            aria-label="Volume"
          />
        </div>
      </div>
    </div>
  </Transition>
</template>
