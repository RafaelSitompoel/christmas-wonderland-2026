<script setup>
import { onMounted, onUnmounted } from 'vue'
import Lenis from 'lenis'
import Navbar from '@/components/Navbar.vue'
import Snowfall from '@/components/Snowfall.vue'
import Footer from '@/components/Footer.vue'
import SantaGeminiChat from '@/components/SantaGeminiChat.vue'
import TreeMusicMiniPlayer from '@/components/TreeMusicMiniPlayer.vue'

let lenis = null
let rafId = null

onMounted(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reduced) {
    lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true
    })
    const raf = (time) => {
      lenis?.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)
  }
})

onUnmounted(() => {
  if (rafId != null) cancelAnimationFrame(rafId)
  lenis?.destroy()
})
</script>

<template>
  <div class="relative min-h-screen overflow-x-hidden">
    <Snowfall />
    <Navbar />
    <main class="relative z-10">
      <RouterView v-slot="{ Component }">
        <Transition name="page-fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>
    <Footer />
    <TreeMusicMiniPlayer />
    <SantaGeminiChat />
  </div>
</template>
