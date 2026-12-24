<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import {
  Gift,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  RotateCcw,
  Search,
  ArrowUpDown,
  Image as ImageIcon,
  Upload,
  Sparkles,
  X
} from 'lucide-vue-next'

const STORAGE_KEY = 'christmas_wonderland_wishlist_2026'

const items = ref([])
const searchQuery = ref('')
const statusFilter = ref('all') // all | pending | purchased
const sortBy = ref('newest') // newest | price-asc | price-desc

// Form state
const editingId = ref(null)
const formName = ref('')
const formDesc = ref('')
const formPrice = ref('')
const formImage = ref('')
const formErrors = ref({})

// Delete confirmation modal state
const deleteTarget = ref(null)

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        items.value = parsed
      }
    }
  } catch {
    items.value = []
  }
}

watch(
  items,
  (val) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
    } catch {
      // Ignore storage quota errors gracefully
    }
  },
  { deep: true }
)

onMounted(() => {
  loadFromStorage()
})

function formatIDR(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(amount) || 0)
}

function handleImageUpload(event) {
  const file = event.target?.files?.[0]
  if (!file) return
  if (!file.type.startsWith('image/')) {
    formErrors.value.image = 'File harus berupa gambar (PNG, JPG, WebP).'
    return
  }
  if (file.size > 2 * 1024 * 1024) {
    formErrors.value.image = 'Ukuran gambar maksimal 2 MB.'
    return
  }
  formErrors.value.image = ''
  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      formImage.value = reader.result
    }
  }
  reader.readAsDataURL(file)
}

function validateForm() {
  const errors = {}
  if (!formName.value.trim()) {
    errors.name = 'Nama barang atau hadiah wajib diisi.'
  }
  if (!formDesc.value.trim()) {
    errors.desc = 'Deskripsi singkat wajib diisi.'
  }
  const numericPrice = Number(formPrice.value)
  if (formPrice.value === '' || Number.isNaN(numericPrice) || numericPrice < 0) {
    errors.price = 'Masukkan estimasi harga yang valid (minimal Rp 0).'
  }
  if (formImage.value.trim() && !formImage.value.startsWith('data:image/') && !/^https?:\/\//i.test(formImage.value.trim())) {
    errors.image = 'URL gambar harus diawali http:// atau https://, atau unggah file gambar.'
  }
  formErrors.value = errors
  return Object.keys(errors).length === 0
}

function resetForm() {
  editingId.value = null
  formName.value = ''
  formDesc.value = ''
  formPrice.value = ''
  formImage.value = ''
  formErrors.value = {}
}

function submitForm() {
  if (!validateForm()) return

  const payload = {
    name: formName.value.trim(),
    description: formDesc.value.trim(),
    price: Math.round(Number(formPrice.value)),
    image: formImage.value.trim()
  }

  if (editingId.value) {
    const idx = items.value.findIndex((i) => i.id === editingId.value)
    if (idx !== -1) {
      items.value[idx] = {
        ...items.value[idx],
        ...payload,
        updatedAt: Date.now()
      }
    }
  } else {
    items.value.unshift({
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
      ...payload,
      purchased: false,
      createdAt: Date.now()
    })
  }

  resetForm()
}

function startEdit(item) {
  editingId.value = item.id
  formName.value = item.name
  formDesc.value = item.description
  formPrice.value = String(item.price)
  formImage.value = item.image || ''
  formErrors.value = {}
}

function togglePurchased(id) {
  const item = items.value.find((i) => i.id === id)
  if (item) {
    item.purchased = !item.purchased
  }
}

function confirmDelete(item) {
  deleteTarget.value = item
}

function executeDelete() {
  if (!deleteTarget.value) return
  items.value = items.value.filter((i) => i.id !== deleteTarget.value.id)
  if (editingId.value === deleteTarget.value.id) {
    resetForm()
  }
  deleteTarget.value = null
}

const totalCount = computed(() => items.value.length)
const purchasedCount = computed(() => items.value.filter((i) => i.purchased).length)
const totalEstimatedPrice = computed(() =>
  items.value.reduce((sum, i) => sum + (Number(i.price) || 0), 0)
)

const filteredItems = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  let list = items.value.filter((item) => {
    if (statusFilter.value === 'pending' && item.purchased) return false
    if (statusFilter.value === 'purchased' && !item.purchased) return false
    if (q) {
      const matchName = item.name.toLowerCase().includes(q)
      const matchDesc = item.description.toLowerCase().includes(q)
      return matchName || matchDesc
    }
    return true
  })

  if (sortBy.value === 'price-asc') {
    list = [...list].sort((a, b) => a.price - b.price)
  } else if (sortBy.value === 'price-desc') {
    list = [...list].sort((a, b) => b.price - a.price)
  }
  return list
})
</script>

<template>
  <div class="relative space-y-8">
    <!-- Festive Header + Summary Stats -->
    <div class="grid gap-4 sm:grid-cols-3">
      <div class="glass relative overflow-hidden rounded-2xl border border-[#d4af37]/30 p-5">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium tracking-wider text-[#f0d78c] uppercase">Total Wishlist</span>
          <Gift class="h-5 w-5 text-[#f0d78c]" />
        </div>
        <p class="font-display mt-2 text-3xl font-bold text-white">{{ totalCount }} Hadiah</p>
        <p class="mt-1 text-xs text-slate-300">{{ purchasedCount }} sudah dibeli</p>
      </div>

      <div class="glass relative overflow-hidden rounded-2xl border border-emerald-400/25 p-5 sm:col-span-2">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium tracking-wider text-emerald-300 uppercase">
            Total Estimasi Harga Seluruh Hadiah
          </span>
          <Sparkles class="h-5 w-5 text-[#f0d78c]" />
        </div>
        <p class="font-display mt-2 text-3xl font-bold text-gold-gradient sm:text-4xl">
          {{ formatIDR(totalEstimatedPrice) }}
        </p>
        <p class="mt-1 text-xs text-slate-300">Tersimpan otomatis di perangkat Anda</p>
      </div>
    </div>

    <!-- Main Layout: Form + List -->
    <div class="grid gap-8 lg:grid-cols-12 lg:items-start">
      <!-- Add / Edit Form -->
      <form
        @submit.prevent="submitForm"
        class="glass space-y-4 rounded-3xl border border-[#d4af37]/30 p-6 lg:col-span-4"
      >
        <div class="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 class="font-display flex items-center gap-2 text-2xl font-bold text-[#f3d98b]">
            <Gift class="h-5 w-5 text-[#ff6b7a]" />
            {{ editingId ? 'Edit Wishlist' : 'Tambah Hadiah' }}
          </h3>
          <button
            v-if="editingId"
            type="button"
            @click="resetForm"
            class="text-xs text-slate-300 underline hover:text-white"
          >
            Batal Edit
          </button>
        </div>

        <div>
          <label class="mb-1.5 block text-xs font-medium tracking-wider text-[#f0d78c] uppercase">
            Nama Barang / Hadiah *
          </label>
          <input
            v-model="formName"
            type="text"
            placeholder="Contoh: Sweater Rajut Natal"
            class="w-full rounded-xl border border-white/10 bg-[#061020]/75 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-[#d4af37]/60 focus:outline-none"
          />
          <p v-if="formErrors.name" class="mt-1 text-xs text-rose-400">{{ formErrors.name }}</p>
        </div>

        <div>
          <label class="mb-1.5 block text-xs font-medium tracking-wider text-[#f0d78c] uppercase">
            Deskripsi *
          </label>
          <textarea
            v-model="formDesc"
            rows="3"
            placeholder="Tulis catatan warna, ukuran, atau alasan ingin hadiah ini..."
            class="w-full resize-none rounded-xl border border-white/10 bg-[#061020]/75 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-[#d4af37]/60 focus:outline-none"
          />
          <p v-if="formErrors.desc" class="mt-1 text-xs text-rose-400">{{ formErrors.desc }}</p>
        </div>

        <div>
          <label class="mb-1.5 block text-xs font-medium tracking-wider text-[#f0d78c] uppercase">
            Estimasi Harga (IDR) *
          </label>
          <input
            v-model="formPrice"
            type="number"
            min="0"
            step="1000"
            placeholder="Contoh: 350000"
            class="w-full rounded-xl border border-white/10 bg-[#061020]/75 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-[#d4af37]/60 focus:outline-none"
          />
          <p v-if="formErrors.price" class="mt-1 text-xs text-rose-400">{{ formErrors.price }}</p>
        </div>

        <div>
          <label class="mb-1.5 block text-xs font-medium tracking-wider text-[#f0d78c] uppercase">
            Gambar Hadiah (URL atau Upload)
          </label>
          <div class="space-y-2">
            <input
              v-model="formImage"
              type="text"
              placeholder="Tempel URL gambar (https://...)"
              class="w-full rounded-xl border border-white/10 bg-[#061020]/75 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-[#d4af37]/60 focus:outline-none"
            />
            <label
              class="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#d4af37]/40 bg-[#0a2a1f]/40 px-3 py-2 text-xs font-medium text-[#f0d78c] transition hover:bg-[#0a2a1f]/70"
            >
              <Upload class="h-3.5 w-3.5" />
              Unggah Gambar dari Perangkat (Maks 2MB)
              <input type="file" accept="image/*" class="hidden" @change="handleImageUpload" />
            </label>
          </div>
          <p v-if="formErrors.image" class="mt-1 text-xs text-rose-400">{{ formErrors.image }}</p>
        </div>

        <button
          type="submit"
          class="btn-gold inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm"
        >
          <Plus class="h-4 w-4" />
          {{ editingId ? 'Simpan Perubahan' : 'Tambahkan ke Wishlist' }}
        </button>
      </form>

      <!-- Wishlist Controls & Cards -->
      <div class="space-y-5 lg:col-span-8">
        <!-- Search, Filter, Sort Bar -->
        <div class="glass flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
          <div class="relative flex-1">
            <Search class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Cari hadiah di wishlist..."
              class="w-full rounded-xl border border-white/10 bg-[#061020]/75 py-2.5 pr-4 pl-10 text-sm text-white placeholder-slate-400 focus:border-[#d4af37]/60 focus:outline-none"
            />
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <div class="flex rounded-xl border border-white/10 bg-[#061020]/60 p-1">
              <button
                v-for="tab in [
                  { id: 'all', label: 'All' },
                  { id: 'pending', label: 'Pending' },
                  { id: 'purchased', label: 'Purchased' }
                ]"
                :key="tab.id"
                type="button"
                @click="statusFilter = tab.id"
                class="rounded-lg px-3 py-1.5 text-xs font-medium transition"
                :class="
                  statusFilter === tab.id
                    ? 'bg-[#d4af37] text-[#08121f]'
                    : 'text-slate-300 hover:text-white'
                "
              >
                {{ tab.label }}
              </button>
            </div>

            <div class="relative flex items-center">
              <ArrowUpDown class="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#f0d78c]" />
              <select
                v-model="sortBy"
                aria-label="Urutkan berdasarkan harga"
                class="rounded-xl border border-white/10 bg-[#061020]/85 py-2 pr-3 pl-8 text-xs text-slate-100 focus:border-[#d4af37]/60 focus:outline-none"
              >
                <option value="newest">Terbaru</option>
                <option value="price-asc">Harga Termurah</option>
                <option value="price-desc">Harga Termahal</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div
          v-if="filteredItems.length === 0"
          class="glass flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#d4af37]/30 px-6 py-16 text-center"
        >
          <div
            class="mb-4 flex h-20 w-20 items-center justify-center rounded-full border border-[#d4af37]/40 bg-gradient-to-br from-[#a81c2c]/30 to-[#0a2a1f]/70 text-4xl shadow-[0_0_30px_rgba(212,175,55,0.2)]"
            aria-hidden="true"
          >
            🎁
          </div>
          <h4 class="font-display text-2xl font-bold text-white">
            {{ items.length === 0 ? 'Wishlist Natal Masih Kosong' : 'Hadiah Tidak Ditemukan' }}
          </h4>
          <p class="mt-2 max-w-md text-sm text-slate-300">
            {{
              items.length === 0
                ? 'Mulai tambahkan daftar hadiah impianmu untuk Natal 2026 melalui formulir di samping.'
                : 'Coba ubah kata kunci pencarian atau filter status di atas.'
            }}
          </p>
        </div>

        <!-- Wishlist Cards Grid -->
        <div v-else class="grid gap-4 sm:grid-cols-2">
          <article
            v-for="item in filteredItems"
            :key="item.id"
            class="glass group flex flex-col overflow-hidden rounded-2xl border transition duration-300 hover:-translate-y-0.5"
            :class="item.purchased ? 'border-emerald-400/35 bg-emerald-950/20' : 'border-[#d4af37]/25'"
          >
            <!-- Gift Image -->
            <div class="relative aspect-video w-full overflow-hidden bg-[#061020]">
              <img
                v-if="item.image"
                :src="item.image"
                :alt="item.name"
                loading="lazy"
                class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                :class="item.purchased ? 'opacity-75' : ''"
              />
              <div
                v-else
                class="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-[#0a2a1f] via-[#071628] to-[#3b0c14] text-slate-300"
              >
                <ImageIcon class="h-8 w-8 text-[#d4af37]/70" />
                <span class="text-[11px] text-slate-400">Tanpa Foto</span>
              </div>

              <span
                class="absolute top-3 right-3 rounded-full px-3 py-1 text-[11px] font-semibold backdrop-blur-md"
                :class="
                  item.purchased
                    ? 'bg-emerald-500/90 text-white'
                    : 'bg-[#a81c2c]/90 text-[#fff5d6]'
                "
              >
                {{ item.purchased ? 'Purchased' : 'Pending' }}
              </span>
            </div>

            <!-- Content -->
            <div class="flex flex-1 flex-col p-4">
              <h4
                class="font-display text-2xl font-bold text-white"
                :class="item.purchased ? 'line-through decoration-emerald-400/70 opacity-80' : ''"
              >
                {{ item.name }}
              </h4>
              <p class="mt-1 line-clamp-3 flex-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
                {{ item.description }}
              </p>

              <p class="mt-3 text-base font-bold text-[#f3d98b]">
                {{ formatIDR(item.price) }}
              </p>

              <!-- Card Actions -->
              <div class="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                <button
                  type="button"
                  @click="togglePurchased(item.id)"
                  class="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition"
                  :class="
                    item.purchased
                      ? 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                      : 'bg-emerald-600 text-white hover:bg-emerald-500'
                  "
                >
                  <RotateCcw v-if="item.purchased" class="h-3.5 w-3.5" />
                  <CheckCircle2 v-else class="h-3.5 w-3.5" />
                  {{ item.purchased ? 'Batalkan Purchased' : 'Mark as Purchased' }}
                </button>

                <button
                  type="button"
                  @click="startEdit(item)"
                  class="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/10 px-3 py-2 text-xs font-medium text-[#f3d98b] transition hover:bg-[#d4af37]/20"
                  title="Edit hadiah"
                >
                  <Pencil class="h-3.5 w-3.5" />
                  Edit
                </button>

                <button
                  type="button"
                  @click="confirmDelete(item)"
                  class="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
                  title="Hapus hadiah"
                >
                  <Trash2 class="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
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
          v-if="deleteTarget"
          class="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          @click.self="deleteTarget = null"
        >
          <div class="glass-strong w-full max-w-md rounded-3xl border border-rose-400/30 p-6">
            <div class="flex items-start justify-between gap-3">
              <h4 class="font-display text-2xl font-bold text-white">Hapus Wishlist?</h4>
              <button
                type="button"
                @click="deleteTarget = null"
                class="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X class="h-4 w-4" />
              </button>
            </div>
            <p class="mt-2 text-sm text-slate-300">
              Apakah kamu yakin ingin menghapus <strong class="text-white">{{ deleteTarget.name }}</strong> dari
              Christmas Wishlist?
            </p>
            <div class="mt-6 flex justify-end gap-3">
              <button
                type="button"
                @click="deleteTarget = null"
                class="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10"
              >
                Batal
              </button>
              <button
                type="button"
                @click="executeDelete"
                class="btn-crimson rounded-xl px-4 py-2 text-sm"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
