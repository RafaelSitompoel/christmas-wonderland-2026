<script setup>
import Wishlist from '@/components/Wishlist.vue'
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 pt-28 pb-16 sm:px-6 lg:px-8">
    <div class="mb-10 text-center">
      <p class="text-xs font-medium tracking-[0.22em] text-[#f0d78c] uppercase">Christmas Gift List</p>
      <h1 class="font-display mt-2 text-4xl font-bold text-gold-gradient sm:text-6xl">
        My Christmas Wishlist
      </h1>
      <p class="mx-auto mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
        Catat daftar hadiah Natal impianmu, atur estimasi anggaran dalam Rupiah, dan tandai
        hadiah yang sudah berhasil dibeli.
      </p>
    </div>

    <Wishlist />
  </div>
</template>
