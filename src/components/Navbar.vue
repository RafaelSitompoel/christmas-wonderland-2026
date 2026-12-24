<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Menu, X, Snowflake, Sparkles } from 'lucide-vue-next'
import { useSnow } from '@/composables/useSnow'

const route = useRoute()
const { snowEnabled, toggleSnow } = useSnow()

const isScrolled = ref(false)
const menuOpen = ref(false)

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Christmas Tree', to: '/christmas-tree' },
  { label: 'Christmas Music', to: '/music' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Christmas Wishes', to: '/#wishes' },
  { label: 'New Year', to: '/new-year' },
  { label: 'Contact', to: '/#contact' }
]

function handleScroll() {
  isScrolled.value = window.scrollY > 36
}

function closeMenu() {
  menuOpen.value = false
}

watch(
  () => route.fullPath,
  () => {
    closeMenu()
  }
)

watch(menuOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  document.body.style.overflow = ''
})
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-50 transition-all duration-300"
    :class="
      isScrolled
        ? 'bg-[#061020]/88 backdrop-blur-xl border-b border-[#d4af37]/20 shadow-[0_10px_40px_rgba(0,0,0,0.45)]'
        : 'bg-gradient-to-b from-[#060f1e]/80 to-transparent'
    "
  >
    <nav class="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
      <!-- Logo -->
      <RouterLink
        to="/"
        class="group flex items-center gap-2.5 text-white focus:outline-none"
        aria-label="Christmas Wonderland Home"
      >
        <span
          class="flex h-10 w-10 items-center justify-center rounded-full border border-[#d4af37]/40 bg-[#0a2a1f]/80 text-[#f0d78c] shadow-[0_0_20px_rgba(212,175,55,0.25)] transition group-hover:scale-105"
        >
          <Sparkles class="h-5 w-5" />
        </span>
        <div class="leading-tight">
          <span class="font-display block text-lg font-bold tracking-wide text-gold-gradient sm:text-xl">
            Noël Wonderland
          </span>
          <span class="block text-[10px] tracking-[0.22em] text-slate-300/80 uppercase">
            2026 • 2027
          </span>
        </div>
      </RouterLink>

      <!-- Desktop Nav -->
      <ul class="hidden items-center gap-1 lg:flex">
        <li v-for="item in navItems" :key="item.label">
          <RouterLink
            :to="item.to"
            class="rounded-full px-3.5 py-2 text-sm font-medium transition-colors"
            :class="
              route.path === item.to && !item.to.includes('#')
                ? 'bg-[#d4af37]/15 text-[#f0d78c]'
                : 'text-slate-200/90 hover:bg-white/5 hover:text-[#f0d78c]'
            "
          >
            {{ item.label }}
          </RouterLink>
        </li>
      </ul>

      <!-- Controls -->
      <div class="flex items-center gap-2">
        <button
          type="button"
          @click="toggleSnow"
          class="flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-medium transition"
          :class="
            snowEnabled
              ? 'border-[#d4af37]/40 bg-[#d4af37]/15 text-[#f5df96]'
              : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
          "
          :title="snowEnabled ? 'Matikan salju' : 'Aktifkan salju'"
          :aria-pressed="snowEnabled"
        >
          <Snowflake class="h-4 w-4" :class="snowEnabled ? 'animate-spin' : ''" style="animation-duration: 9s" />
          <span class="hidden sm:inline">{{ snowEnabled ? 'Salju On' : 'Salju Off' }}</span>
        </button>

        <!-- Mobile Hamburger -->
        <button
          type="button"
          class="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-white/10 lg:hidden"
          @click="menuOpen = !menuOpen"
          :aria-label="menuOpen ? 'Tutup menu' : 'Buka menu'"
          :aria-expanded="menuOpen"
        >
          <X v-if="menuOpen" class="h-5 w-5" />
          <Menu v-else class="h-5 w-5" />
        </button>
      </div>
    </nav>

    <!-- Mobile Fullscreen Overlay -->
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div
        v-if="menuOpen"
        class="fixed inset-0 top-0 z-40 flex h-dvh flex-col justify-between bg-[#050d1b]/98 px-6 py-8 backdrop-blur-2xl lg:hidden"
      >
        <div class="flex items-center justify-between">
          <span class="font-display text-2xl font-bold text-gold-gradient">Noël Wonderland</span>
          <button
            type="button"
            class="flex h-10 w-10 items-center justify-center rounded-full border border-[#d4af37]/30 bg-white/5 text-[#f0d78c]"
            @click="closeMenu"
            aria-label="Tutup navigasi"
          >
            <X class="h-5 w-5" />
          </button>
        </div>

        <ul class="flex flex-col gap-3">
          <li v-for="item in navItems" :key="item.label">
            <RouterLink
              :to="item.to"
              @click="closeMenu"
              class="font-display block rounded-2xl border border-white/5 bg-white/[0.03] px-5 py-3.5 text-2xl font-semibold text-slate-100 transition hover:border-[#d4af37]/40 hover:bg-[#d4af37]/10 hover:text-[#f0d78c]"
            >
              {{ item.label }}
            </RouterLink>
          </li>
        </ul>

        <p class="text-center text-xs tracking-widest text-slate-400 uppercase">
          Merry Christmas 2026 &amp; Happy New Year 2027
        </p>
      </div>
    </Transition>
  </header>
</template>
