<script setup>
import { ref, computed } from 'vue'
import { X, Maximize2 } from 'lucide-vue-next'

const props = defineProps({
  limit: { type: Number, default: 0 }
})

const categories = ['Semua', 'Pohon Natal', 'Dekorasi', 'Musim Dingin', 'Lampu Natal', 'Kembang Api']
const activeCategory = ref('Semua')
const lightboxItem = ref(null)

const photos = [
  {
    id: 1,
    title: 'Pohon Natal Bercahaya Emas',
    category: 'Pohon Natal',
    tall: true,
    src: 'https://images.unsplash.com/photo-1543589077-47d81606c1bf?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 2,
    title: 'Dekorasi Ornamen Merah & Emas',
    category: 'Dekorasi',
    tall: false,
    src: 'https://images.unsplash.com/photo-1512389142860-9c449e58a543?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 3,
    title: 'Hutan Pinus Bersalju',
    category: 'Musim Dingin',
    tall: true,
    src: 'https://images.unsplash.com/photo-1482517967863-00e15c9b44be?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 4,
    title: 'Kilau Lampu Natal Malam',
    category: 'Lampu Natal',
    tall: false,
    src: 'https://images.unsplash.com/photo-1513297887119-d46091b24bfa?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 5,
    title: 'Kembang Api Tahun Baru',
    category: 'Kembang Api',
    tall: false,
    src: 'https://images.unsplash.com/photo-1467810563316-b5476525c0f9?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 6,
    title: 'Suasana Hangat Rumah Natal',
    category: 'Dekorasi',
    tall: true,
    src: 'https://images.unsplash.com/photo-1544273677-c433136021d4?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 7,
    title: 'Bola Natal & Lampu Bokeh',
    category: 'Lampu Natal',
    tall: false,
    src: 'https://images.unsplash.com/photo-1576919228236-a097c32a5cd4?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 8,
    title: 'Pemandangan Desa Salju',
    category: 'Musim Dingin',
    tall: false,
    src: 'https://images.unsplash.com/photo-1418985991508-e47386d96a71?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 9,
    title: 'Perayaan Kembang Api Malam',
    category: 'Kembang Api',
    tall: true,
    src: 'https://images.unsplash.com/photo-1498931299472-f7a63a5a1cfa?auto=format&fit=crop&w=900&q=80'
  }
]

const filteredPhotos = computed(() => {
  const list =
    activeCategory.value === 'Semua'
      ? photos
      : photos.filter((p) => p.category === activeCategory.value)
  return props.limit > 0 ? list.slice(0, props.limit) : list
})
</script>

<template>
  <div class="space-y-6">
    <!-- Category Filter -->
    <div v-if="!limit" class="flex flex-wrap justify-center gap-2">
      <button
        v-for="cat in categories"
        :key="cat"
        type="button"
        @click="activeCategory = cat"
        class="rounded-full px-4 py-2 text-xs font-medium transition sm:text-sm"
        :class="
          activeCategory === cat
            ? 'btn-gold'
            : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
        "
      >
        {{ cat }}
      </button>
    </div>

    <!-- Masonry Columns -->
    <div class="columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3">
      <button
        v-for="item in filteredPhotos"
        :key="item.id"
        type="button"
        @click="lightboxItem = item"
        class="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl border border-white/10 bg-[#081426] text-left focus:outline-none"
      >
        <img
          :src="item.src"
          :alt="item.title"
          loading="lazy"
          class="w-full object-cover transition duration-700 group-hover:scale-105"
          :class="item.tall ? 'h-80 sm:h-96' : 'h-56 sm:h-64'"
        />
        <div
          class="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#050d1b]/90 via-[#050d1b]/20 to-transparent p-4 opacity-95 transition group-hover:opacity-100"
        >
          <span class="text-[11px] font-medium tracking-wider text-[#f0d78c] uppercase">
            {{ item.category }}
          </span>
          <div class="flex items-center justify-between gap-2">
            <h4 class="font-display text-xl font-semibold text-white">{{ item.title }}</h4>
            <Maximize2 class="h-4 w-4 shrink-0 text-white/80 opacity-0 transition group-hover:opacity-100" />
          </div>
        </div>
      </button>
    </div>

    <!-- Lightbox -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="lightboxItem"
          class="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          @click.self="lightboxItem = null"
        >
          <button
            type="button"
            @click="lightboxItem = null"
            class="absolute top-5 right-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
            aria-label="Tutup preview"
          >
            <X class="h-5 w-5" />
          </button>
          <figure class="max-h-[88vh] max-w-4xl overflow-hidden rounded-2xl border border-[#d4af37]/30 bg-[#071122]">
            <img
              :src="lightboxItem.src"
              :alt="lightboxItem.title"
              class="max-h-[76vh] w-full object-contain"
            />
            <figcaption class="flex items-center justify-between px-5 py-3.5">
              <div>
                <p class="font-display text-xl font-semibold text-white">{{ lightboxItem.title }}</p>
                <p class="text-xs text-[#f0d78c]">{{ lightboxItem.category }}</p>
              </div>
            </figcaption>
          </figure>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
