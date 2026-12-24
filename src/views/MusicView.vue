<script setup>
import MusicPlayer from '@/components/MusicPlayer.vue'
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 pt-28 pb-16 sm:px-6 lg:px-8">
    <div class="mb-10 text-center">
      <p class="text-xs font-medium tracking-[0.22em] text-[#f0d78c] uppercase">YouTube Integration</p>
      <h1 class="font-display mt-2 text-4xl font-bold text-gold-gradient sm:text-6xl">
        Christmas Music Lounge
      </h1>
      <p class="mx-auto mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
        Cari dan putar lagu Natal favoritmu melalui YouTube. Musik hanya diputar saat kamu menekan
        tombol play.
      </p>
    </div>

    <MusicPlayer />
  </div>
</template>
