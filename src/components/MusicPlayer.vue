<script setup>
import { ref, computed } from 'vue'
import { Search, Play, Pause, Volume2, ExternalLink, Music2, AlertCircle } from 'lucide-vue-next'
import { useYouTubeMusic } from '@/composables/useYouTubeMusic'

const { hasApiKey, loading, error, tracks, lastQuery, searchSongs, youtubeSearchUrl } = useYouTubeMusic()

const searchInput = ref('')
const activeTrack = ref(null)
const isPlaying = ref(false)
const volume = ref(75)
const iframeRef = ref(null)

const embedSrc = computed(() => {
  if (!activeTrack.value) return ''
  return `https://www.youtube-nocookie.com/embed/${activeTrack.value.id}?autoplay=1&enablejsapi=1&rel=0`
})

function sendPlayerCommand(func, args = []) {
  const win = iframeRef.value?.contentWindow
  if (!win) return
  win.postMessage(JSON.stringify({ event: 'command', func, args }), '*')
}

function selectTrack(track) {
  activeTrack.value = track
  isPlaying.value = true
}

function togglePlayPause() {
  if (!activeTrack.value) return
  if (isPlaying.value) {
    sendPlayerCommand('pauseVideo')
    isPlaying.value = false
  } else {
    sendPlayerCommand('playVideo')
    isPlaying.value = true
  }
}

function onVolumeChange() {
  sendPlayerCommand('setVolume', [Number(volume.value)])
}

async function handleSearch() {
  const directTrack = await searchSongs(searchInput.value)
  if (directTrack) {
    selectTrack(directTrack)
  }
}
</script>

<template>
  <div class="space-y-8">
    <!-- Search bar -->
    <form @submit.prevent="handleSearch" class="glass flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
      <div class="relative flex-1">
        <Search class="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          v-model="searchInput"
          type="text"
          placeholder="Tempel link YouTube (youtu.be / youtube.com/watch?v=...) atau cari judul lagu..."
          class="w-full rounded-xl border border-white/10 bg-[#061020]/70 py-3 pr-4 pl-11 text-sm text-white placeholder-slate-400 focus:border-[#d4af37]/60 focus:outline-none"
        />
      </div>
      <div class="flex gap-2">
        <button type="submit" :disabled="loading" class="btn-gold inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm disabled:opacity-60">
          <Search class="h-4 w-4" />
          {{ loading ? 'Mencari...' : 'Cari Lagu' }}
        </button>
        <a
          :href="youtubeSearchUrl(searchInput || lastQuery)"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-slate-200 transition hover:bg-white/10"
          title="Buka pencarian langsung di YouTube"
        >
          <ExternalLink class="h-4 w-4" />
          <span class="hidden sm:inline">YouTube</span>
        </a>
      </div>
    </form>

    <!-- Error notice (only when API call fails) -->
    <div
      v-if="error"
      class="flex items-start gap-3 rounded-2xl border border-[#d4af37]/25 bg-[#d4af37]/10 p-4 text-xs text-[#f5e3ab] sm:text-sm"
    >
      <AlertCircle class="mt-0.5 h-4 w-4 shrink-0" />
      <div class="space-y-1">
        <p>{{ error }}</p>
        <a
          :href="youtubeSearchUrl(searchInput)"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1 font-medium underline decoration-[#d4af37]/60 underline-offset-4 hover:text-white"
        >
          Cari langsung di YouTube <ExternalLink class="h-3.5 w-3.5" />
        </a>
      </div>
    </div>

    <!-- Active Player -->
    <div class="glass-strong overflow-hidden rounded-3xl">
      <div v-if="activeTrack" class="aspect-video w-full bg-black">
        <iframe
          ref="iframeRef"
          :src="embedSrc"
          :title="activeTrack.title"
          class="h-full w-full"
          frameborder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
        />
      </div>
      <div v-else class="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
        <div class="flex h-16 w-16 items-center justify-center rounded-full border border-[#d4af37]/30 bg-[#0a2a1f] text-[#f0d78c]">
          <Music2 class="h-8 w-8" />
        </div>
        <h3 class="font-display text-2xl font-semibold text-white">Pilih Lagu Natal untuk Mulai Memutar</h3>
        <p class="max-w-md text-sm text-slate-300">
          Musik tidak diputar otomatis. Klik salah satu lagu dari daftar di bawah untuk memutarnya lewat YouTube player.
        </p>
      </div>

      <!-- Player Controls Bar -->
      <div class="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 bg-[#060f1e]/80 px-5 py-4">
        <div class="min-w-0">
          <p class="truncate text-sm font-semibold text-white">
            {{ activeTrack ? activeTrack.title : 'Belum ada lagu dipilih' }}
          </p>
          <p class="truncate text-xs text-slate-400">
            {{ activeTrack ? activeTrack.channel : 'Playlist Natal 2026' }}
          </p>
        </div>

        <div class="flex items-center gap-4">
          <button
            type="button"
            :disabled="!activeTrack"
            @click="togglePlayPause"
            class="flex h-10 w-10 items-center justify-center rounded-full bg-[#d4af37] text-[#08121f] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            :aria-label="isPlaying ? 'Pause' : 'Play'"
          >
            <Pause v-if="isPlaying" class="h-4 w-4" />
            <Play v-else class="h-4 w-4 translate-x-0.5" />
          </button>

          <label class="flex items-center gap-2 text-xs text-slate-300">
            <Volume2 class="h-4 w-4 text-[#f0d78c]" />
            <input
              v-model="volume"
              type="range"
              min="0"
              max="100"
              @input="onVolumeChange"
              class="h-1.5 w-24 cursor-pointer accent-[#d4af37]"
              aria-label="Volume"
            />
          </label>
        </div>
      </div>
    </div>

    <!-- Playlist Grid -->
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <button
        v-for="track in tracks"
        :key="track.id"
        type="button"
        @click="selectTrack(track)"
        class="group glass flex flex-col overflow-hidden rounded-2xl text-left transition hover:-translate-y-1 hover:border-[#d4af37]/50"
        :class="activeTrack?.id === track.id ? 'ring-2 ring-[#d4af37]' : ''"
      >
        <div class="relative aspect-video w-full overflow-hidden bg-[#081426]">
          <img
            :src="track.thumbnail"
            :alt="track.title"
            loading="lazy"
            class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <span
            class="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition group-hover:opacity-100"
          >
            <span class="flex h-11 w-11 items-center justify-center rounded-full bg-[#d4af37] text-[#08121f]">
              <Play class="h-5 w-5 translate-x-0.5" />
            </span>
          </span>
          <span
            v-if="track.duration"
            class="absolute right-2 bottom-2 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-medium text-white"
          >
            {{ track.duration }}
          </span>
        </div>
        <div class="flex flex-1 flex-col gap-1 p-3.5">
          <h4 class="line-clamp-2 text-sm font-semibold text-white group-hover:text-[#f0d78c]">
            {{ track.title }}
          </h4>
          <p class="mt-auto text-xs text-slate-400">{{ track.channel }}</p>
        </div>
      </button>
    </div>
  </div>
</template>
