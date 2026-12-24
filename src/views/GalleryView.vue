<script setup>
import ChristmasGallery from '@/components/ChristmasGallery.vue'
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 pt-28 pb-16 sm:px-6 lg:px-8">
    <div class="mb-10 text-center">
      <p class="text-xs font-medium tracking-[0.22em] text-[#f0d78c] uppercase">Photo Collection</p>
      <h1 class="font-display mt-2 text-4xl font-bold text-gold-gradient sm:text-6xl">
        Christmas &amp; Winter Gallery
      </h1>
      <p class="mx-auto mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
        Koleksi foto asli pohon Natal, dekorasi, pemandangan musim dingin, lampu Natal, dan
        kembang api Tahun Baru. Klik foto mana saja untuk melihat pratinjau penuh.
      </p>
    </div>

    <ChristmasGallery />
  </div>
</template>
