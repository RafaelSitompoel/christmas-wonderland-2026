<script setup>
import { ArrowUp, Music, Sparkles, Mail, MessageCircle, Instagram, Youtube } from 'lucide-vue-next'
import ChristmasLights from '@/components/ChristmasLights.vue'

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <footer id="contact" class="relative mt-16 border-t border-[#d4af37]/20 bg-[#040a14]">
    <ChristmasLights :count="28" mode="classic" />

    <div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div class="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <!-- Brand -->
        <div class="space-y-4">
          <div class="flex items-center gap-2.5">
            <span
              class="flex h-10 w-10 items-center justify-center rounded-full border border-[#d4af37]/40 bg-[#0a2a1f] text-[#f0d78c]"
            >
              <Sparkles class="h-5 w-5" />
            </span>
            <div>
              <p class="font-display text-xl font-bold text-gold-gradient">Noël Wonderland</p>
              <p class="text-[11px] tracking-[0.2em] text-slate-400 uppercase">Christmas 2026</p>
            </div>
          </div>
          <p class="text-sm leading-relaxed text-slate-300/85">
            Semoga kehangatan Natal 2026 membawa damai, cinta, dan cahaya bagi keluarga Anda, serta
            membuka langkah penuh harapan menuju Tahun Baru 2027.
          </p>
          <div class="flex items-center gap-2 text-2xl" aria-hidden="true">
            <span>🎄</span><span>✨</span><span>🎁</span>
          </div>
        </div>

        <!-- Navigation -->
        <div>
          <h3 class="font-display mb-4 text-xl font-semibold text-[#f0d78c]">Navigasi</h3>
          <ul class="space-y-2.5 text-sm text-slate-300">
            <li><RouterLink to="/" class="transition hover:text-[#f0d78c]">Home</RouterLink></li>
            <li><RouterLink to="/christmas-tree" class="transition hover:text-[#f0d78c]">Christmas Tree 3D</RouterLink></li>
            <li><RouterLink to="/music" class="transition hover:text-[#f0d78c]">Christmas Music</RouterLink></li>
            <li><RouterLink to="/gallery" class="transition hover:text-[#f0d78c]">Gallery</RouterLink></li>
            <li><RouterLink to="/#wishes" class="transition hover:text-[#f0d78c]">Christmas Wishes</RouterLink></li>
            <li><RouterLink to="/new-year" class="transition hover:text-[#f0d78c]">New Year 2027</RouterLink></li>
          </ul>
        </div>

        <!-- Music & Social -->
        <div>
          <h3 class="font-display mb-4 text-xl font-semibold text-[#f0d78c]">Musik &amp; Sosial</h3>
          <ul class="space-y-2.5 text-sm text-slate-300">
            <li>
              <a
                href="https://www.youtube.com/results?search_query=christmas+songs+playlist+2026"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 transition hover:text-[#f0d78c]"
              >
                <Youtube class="h-4 w-4 text-[#ff4d5a]" />
                YouTube Christmas Music
              </a>
            </li>
            <li>
              <a
                href="https://music.youtube.com/search?q=christmas+playlist"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 transition hover:text-[#f0d78c]"
              >
                <Music class="h-4 w-4 text-[#f0d78c]" />
                YouTube Music Playlist
              </a>
            </li>
            <li>
              <a
                href="https://www.instagram.com/explore/tags/christmas2026/"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 transition hover:text-[#f0d78c]"
              >
                <Instagram class="h-4 w-4 text-[#f5b4c2]" />
                #Christmas2026
              </a>
            </li>
            <li>
              <a
                href="https://wa.me/?text=Merry%20Christmas%202026%20%26%20Happy%20New%20Year%202027!"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 transition hover:text-[#f0d78c]"
              >
                <MessageCircle class="h-4 w-4 text-emerald-400" />
                Bagikan ke WhatsApp
              </a>
            </li>
          </ul>
        </div>

        <!-- Contact & Back to top -->
        <div class="space-y-4">
          <h3 class="font-display text-xl font-semibold text-[#f0d78c]">Kontak Ucapan</h3>
          <p class="text-sm text-slate-300/85">
            Ingin mengirim ucapan atau kolaborasi? Hubungi kami kapan saja.
          </p>
          <a
            href="mailto:hello@christmaswonderland2026.example?subject=Merry%20Christmas%202026"
            class="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/30 bg-white/5 px-4 py-2 text-sm text-[#f0d78c] transition hover:bg-[#d4af37]/15"
          >
            <Mail class="h-4 w-4" />
            Kirim Email Natal
          </a>
          <div class="pt-2">
            <button
              type="button"
              @click="scrollToTop"
              class="inline-flex items-center gap-2 rounded-full btn-gold px-5 py-2.5 text-sm"
            >
              <ArrowUp class="h-4 w-4" />
              Kembali ke Atas
            </button>
          </div>
        </div>
      </div>

      <div
        class="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row"
      >
        <p>© 2026 Noël Wonderland. All rights reserved.</p>
        <p>Merry Christmas 2026 &amp; Happy New Year 2027</p>
      </div>
    </div>
  </footer>
</template>
