<script setup>
import ChristmasTree3D from '@/components/ChristmasTree3D.vue'
import ChristmasLights from '@/components/ChristmasLights.vue'
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 pt-28 pb-16 sm:px-6 lg:px-8">
    <div class="mb-8 text-center">
      <p class="text-xs font-medium tracking-[0.22em] text-[#f0d78c] uppercase">Three.js Experience</p>
      <h1 class="font-display mt-2 text-4xl font-bold text-gold-gradient sm:text-6xl">
        Interactive 3D Christmas Tree
      </h1>
      <p class="mx-auto mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
        Putar pohon Natal menggunakan mouse atau sentuhan jari, ganti mode lampu Natal, dan klik
        ornamen bola merah, emas, atau perak untuk menemukan pesan spesial Natal.
      </p>
    </div>

    <ChristmasTree3D height-class="h-[520px] sm:h-[640px]" />

    <div class="mt-8">
      <ChristmasLights :count="24" mode="rgb" />
    </div>
  </div>
</template>
