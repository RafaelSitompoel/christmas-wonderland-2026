<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { TreePine, Music, Sparkles, ArrowRight, Gift, Images } from 'lucide-vue-next'
import ChristmasLights from '@/components/ChristmasLights.vue'
import ChristmasTree3D from '@/components/ChristmasTree3D.vue'
import ChristmasGallery from '@/components/ChristmasGallery.vue'
import GreetingCard from '@/components/GreetingCard.vue'
import Wishlist from '@/components/Wishlist.vue'
import { useCountdown } from '@/composables/useCountdown'

gsap.registerPlugin(ScrollTrigger)

const heroRef = ref(null)
const { days, hours, minutes, seconds } = useCountdown('2027-01-01T00:00:00')
let ctx = null

onMounted(() => {
  ctx = gsap.context(() => {
    gsap.from('.hero-stagger', {
      y: 28,
      opacity: 0,
      duration: 0.9,
      stagger: 0.12,
      ease: 'power3.out'
    })

    gsap.to('.parallax-bg', {
      yPercent: 22,
      ease: 'none',
      scrollTrigger: {
        trigger: heroRef.value,
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    })

    gsap.to('.parallax-mountains', {
      yPercent: 12,
      ease: 'none',
      scrollTrigger: {
        trigger: heroRef.value,
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    })
  }, heroRef.value)
})

onUnmounted(() => {
  if (ctx) ctx.revert()
})
</script>

<template>
  <div>
    <!-- Hero Section with Parallax -->
    <section
      ref="heroRef"
      class="relative flex min-h-screen items-center justify-center overflow-hidden pt-20 pb-16"
    >
      <!-- Parallax Background Layers -->
      <div
        class="parallax-bg pointer-events-none absolute inset-0 bg-cover bg-center opacity-35"
        style="background-image: url('https://images.unsplash.com/photo-1482517967863-00e15c9b44be?auto=format&fit=crop&w=1800&q=80')"
      />
      <div
        class="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060f1e]/80 via-[#071628]/70 to-[#060f1e]"
      />
      <!-- Distant mountains SVG silhouette -->
      <svg
        class="parallax-mountains pointer-events-none absolute inset-x-0 bottom-0 w-full text-[#061220]"
        viewBox="0 0 1440 220"
        fill="currentColor"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0,160 L180,85 L340,140 L520,55 L740,130 L960,40 L1180,125 L1340,75 L1440,110 L1440,220 L0,220 Z" opacity="0.6" />
        <path d="M0,190 L220,120 L420,170 L660,105 L880,165 L1120,95 L1440,155 L1440,220 L0,220 Z" />
      </svg>

      <!-- Hero Content -->
      <div class="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6">
        <div
          class="hero-stagger mb-6 inline-flex items-center gap-2 rounded-full border border-[#d4af37]/35 bg-[#0a2a1f]/75 px-4 py-1.5 text-xs font-medium tracking-[0.2em] text-[#f3d98b] uppercase backdrop-blur-md"
        >
          <Sparkles class="h-3.5 w-3.5" />
          Magical Winter Night • 2026
        </div>

        <h1 class="hero-stagger font-display text-5xl font-bold leading-[1.06] tracking-tight text-white sm:text-6xl lg:text-8xl">
          <span class="text-gold-gradient glow-gold">Merry Christmas</span>
          <span class="mt-1 block text-3xl font-medium text-slate-100 sm:text-5xl">
            &amp; Happy New Year 2027
          </span>
        </h1>

        <p class="hero-stagger mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-200/90 sm:text-lg">
          Selamat datang di Christmas Wonderland — jelajahi pohon Natal 3D interaktif, dengarkan
          lagu Natal favorit dari YouTube, nikmati galeri musim dingin, dan rayakan hitung mundur
          menuju 2027.
        </p>

        <div class="hero-stagger mt-9 flex flex-wrap items-center justify-center gap-3.5">
          <RouterLink to="/christmas-tree" class="btn-gold inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm">
            <TreePine class="h-4 w-4" />
            Jelajahi Pohon 3D
          </RouterLink>
          <RouterLink to="/music" class="btn-crimson inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm">
            <Music class="h-4 w-4" />
            Putar Musik Natal
          </RouterLink>
          <a
            href="#wishes"
            class="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/10"
          >
            <Gift class="h-4 w-4 text-[#f0d78c]" />
            Kirim Ucapan
          </a>
        </div>

        <!-- Mini New Year Countdown -->
        <div class="hero-stagger mx-auto mt-12 grid max-w-xl grid-cols-4 gap-3 sm:gap-4">
          <div
            v-for="unit in [
              { label: 'Hari', val: days },
              { label: 'Jam', val: hours },
              { label: 'Menit', val: minutes },
              { label: 'Detik', val: seconds }
            ]"
            :key="unit.label"
            class="glass rounded-2xl px-2 py-3.5 sm:py-4"
          >
            <span class="font-display block text-3xl font-bold text-[#f3d98b] sm:text-4xl">
              {{ String(unit.val).padStart(2, '0') }}
            </span>
            <span class="mt-0.5 block text-[10px] tracking-[0.2em] text-slate-300 uppercase">
              {{ unit.label }}
            </span>
          </div>
        </div>
      </div>
    </section>

    <ChristmasLights :count="26" mode="gold" />

    <!-- Interactive 3D Tree Section -->
    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p class="text-xs font-medium tracking-[0.22em] text-[#f0d78c] uppercase">Interactive 3D</p>
          <h2 class="font-display mt-2 text-4xl font-bold text-white sm:text-5xl">
            Pohon Natal 3D Ajaib
          </h2>
        </div>
        <RouterLink
          to="/christmas-tree"
          class="inline-flex items-center gap-1.5 text-sm font-medium text-[#f0d78c] transition hover:text-white"
        >
          Buka Halaman Penuh <ArrowRight class="h-4 w-4" />
        </RouterLink>
      </div>
      <ChristmasTree3D height-class="h-[460px] sm:h-[560px]" />
    </section>

    <!-- Gallery Preview -->
    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p class="text-xs font-medium tracking-[0.22em] text-[#f0d78c] uppercase">Christmas Gallery</p>
          <h2 class="font-display mt-2 text-4xl font-bold text-white sm:text-5xl">
            Keindahan Musim Dingin
          </h2>
        </div>
        <RouterLink
          to="/gallery"
          class="inline-flex items-center gap-1.5 text-sm font-medium text-[#f0d78c] transition hover:text-white"
        >
          <Images class="h-4 w-4" />
          Lihat Semua Foto <ArrowRight class="h-4 w-4" />
        </RouterLink>
      </div>
      <ChristmasGallery :limit="6" />
    </section>

    <!-- Christmas Wishes / Greeting Card Section -->
    <section id="wishes" class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="mb-10 text-center">
        <p class="text-xs font-medium tracking-[0.22em] text-[#f0d78c] uppercase">Christmas Wishes</p>
        <h2 class="font-display mt-2 text-4xl font-bold text-white sm:text-5xl">
          Buat Kartu Ucapan Natal
        </h2>
        <p class="mx-auto mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
          Tulis nama dan pesan spesialmu, pilih desain kartu, lalu salin atau bagikan langsung ke
          WhatsApp keluarga dan sahabat.
        </p>
      </div>
      <GreetingCard />
    </section>

    <!-- My Christmas Wishlist Section -->
    <section id="wishlist" class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p class="text-xs font-medium tracking-[0.22em] text-[#f0d78c] uppercase">Gift Planner 2026</p>
          <h2 class="font-display mt-2 text-4xl font-bold text-white sm:text-5xl">
            My Christmas Wishlist
          </h2>
        </div>
        <RouterLink
          to="/wishlist"
          class="inline-flex items-center gap-1.5 text-sm font-medium text-[#f0d78c] transition hover:text-white"
        >
          Buka Halaman Wishlist <ArrowRight class="h-4 w-4" />
        </RouterLink>
      </div>
      <Wishlist />
    </section>

    <!-- New Year CTA -->
    <section class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="glass-strong relative overflow-hidden rounded-3xl p-8 text-center sm:p-14">
        <div class="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[#d4af37]/20 blur-3xl" />
        <p class="relative text-xs font-medium tracking-[0.24em] text-[#f0d78c] uppercase">
          Menuju Tahun Baru
        </p>
        <h2 class="font-display relative mt-3 text-4xl font-bold text-gold-gradient sm:text-6xl">
          Rayakan Countdown 2027
        </h2>
        <p class="relative mx-auto mt-4 max-w-xl text-sm text-slate-200 sm:text-base">
          Saksikan pertunjukan kembang api interaktif, confetti, dan hitung mundur waktu nyata
          menuju 1 Januari 2027.
        </p>
        <RouterLink
          to="/new-year"
          class="btn-gold relative mt-8 inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm"
        >
          <Sparkles class="h-4 w-4" />
          Buka Perayaan Tahun Baru 2027
        </RouterLink>
      </div>
    </section>
  </div>
</template>
