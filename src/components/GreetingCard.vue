<script setup>
import { ref, computed } from 'vue'
import { Sparkles, Copy, Check, MessageCircle, Download } from 'lucide-vue-next'

const senderName = ref('')
const recipientName = ref('')
const message = ref('')
const selectedTemplate = ref('royal-gold')
const generated = ref(false)
const copied = ref(false)
const downloading = ref(false)
const cardJustGenerated = ref(false)
const previewRef = ref(null)

const templateColors = {
  'royal-gold': { start: '#0d261d', mid: '#091a14', end: '#060f1e', border: '#d4af37', accent: '#f3d98b' },
  'crimson-velvet': { start: '#4d0f18', mid: '#2b0910', end: '#12060c', border: '#ff6b7a', accent: '#ffd0d6' },
  'midnight-snow': { start: '#0b1f3f', mid: '#07152b', end: '#040a16', border: '#9cc5ff', accent: '#cfe3ff' },
  'emerald-pine': { start: '#0b3d2b', mid: '#07261b', end: '#041410', border: '#6ee7b7', accent: '#a7f3d0' }
}

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(/\s+/)
  let line = ''
  const lines = []
  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = testLine
    }
  }
  if (line) lines.push(line)
  const startY = y - ((lines.length - 1) * lineHeight) / 2
  lines.forEach((l, i) => ctx.fillText(l, x, startY + i * lineHeight))
}

function downloadCardImage() {
  downloading.value = true
  try {
    const w = 1200
    const h = 800
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    const pal = templateColors[selectedTemplate.value] || templateColors['royal-gold']

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, w, h)
    grad.addColorStop(0, pal.start)
    grad.addColorStop(0.5, pal.mid)
    grad.addColorStop(1, pal.end)
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)

    // Soft glow orbs
    const orb1 = ctx.createRadialGradient(w - 140, 120, 10, w - 140, 120, 280)
    orb1.addColorStop(0, 'rgba(212, 175, 55, 0.28)')
    orb1.addColorStop(1, 'rgba(212, 175, 55, 0)')
    ctx.fillStyle = orb1
    ctx.fillRect(0, 0, w, h)

    const orb2 = ctx.createRadialGradient(140, h - 120, 10, 140, h - 120, 260)
    orb2.addColorStop(0, 'rgba(217, 38, 56, 0.24)')
    orb2.addColorStop(1, 'rgba(217, 38, 56, 0)')
    ctx.fillStyle = orb2
    ctx.fillRect(0, 0, w, h)

    // Subtle snowflakes
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)'
    for (let i = 0; i < 65; i++) {
      const sx = (i * 197) % w
      const sy = (i * 131) % h
      const r = 1.5 + (i % 4)
      ctx.beginPath()
      ctx.arc(sx, sy, r, 0, Math.PI * 2)
      ctx.fill()
    }

    // Elegant double frame
    ctx.strokeStyle = pal.border
    ctx.lineWidth = 4
    ctx.strokeRect(42, 42, w - 84, h - 84)
    ctx.lineWidth = 1.5
    ctx.globalAlpha = 0.55
    ctx.strokeRect(58, 58, w - 116, h - 116)
    ctx.globalAlpha = 1

    // Text styling
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    ctx.fillStyle = pal.accent
    ctx.font = '600 20px Inter, system-ui, sans-serif'
    ctx.fillText("SEASON'S GREETINGS", w / 2, 150)

    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 68px "Cormorant Garamond", Georgia, serif'
    ctx.fillText('Merry Christmas 2026', w / 2, 232)

    ctx.fillStyle = pal.accent
    ctx.font = '500 24px Inter, system-ui, sans-serif'
    ctx.fillText('& HAPPY NEW YEAR 2027', w / 2, 290)

    // Divider line
    const divGrad = ctx.createLinearGradient(w / 2 - 140, 0, w / 2 + 140, 0)
    divGrad.addColorStop(0, 'rgba(212, 175, 55, 0)')
    divGrad.addColorStop(0.5, pal.border)
    divGrad.addColorStop(1, 'rgba(212, 175, 55, 0)')
    ctx.fillStyle = divGrad
    ctx.fillRect(w / 2 - 140, 332, 280, 2)

    ctx.fillStyle = '#e2e8f0'
    ctx.font = '500 24px Inter, system-ui, sans-serif'
    ctx.fillText(`Untuk: ${recipientName.value.trim() || 'Sahabat'}`, w / 2, 386)

    ctx.fillStyle = '#f8fafc'
    ctx.font = 'italic 34px "Cormorant Garamond", Georgia, serif'
    wrapCanvasText(
      ctx,
      `“${message.value.trim() || 'Semoga damai dan kebahagiaan Natal selalu menyertai kita semua.'}”`,
      w / 2,
      495,
      w - 240,
      48
    )

    ctx.fillStyle = '#cbd5e1'
    ctx.font = '500 18px Inter, system-ui, sans-serif'
    ctx.fillText('SALAM HANGAT,', w / 2, 622)

    ctx.fillStyle = pal.accent
    ctx.font = 'bold 42px "Cormorant Garamond", Georgia, serif'
    ctx.fillText(senderName.value.trim() || 'Pengirim', w / 2, 672)

    const link = document.createElement('a')
    link.download = 'christmas-card-2026.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
  } finally {
    downloading.value = false
  }
}

const templates = [
  {
    id: 'royal-gold',
    name: 'Royal Gold',
    bg: 'from-[#0d261d] via-[#091a14] to-[#060f1e]',
    border: 'border-[#d4af37]/60',
    accent: 'text-[#f3d98b]',
    badge: 'bg-[#d4af37]/15 text-[#f3d98b]'
  },
  {
    id: 'crimson-velvet',
    name: 'Crimson Velvet',
    bg: 'from-[#4d0f18] via-[#2b0910] to-[#12060c]',
    border: 'border-[#ff6b7a]/50',
    accent: 'text-[#ffd0d6]',
    badge: 'bg-[#d92638]/25 text-[#ffd0d6]'
  },
  {
    id: 'midnight-snow',
    name: 'Midnight Snow',
    bg: 'from-[#0b1f3f] via-[#07152b] to-[#040a16]',
    border: 'border-[#9cc5ff]/50',
    accent: 'text-[#cfe3ff]',
    badge: 'bg-[#4da6ff]/20 text-[#cfe3ff]'
  },
  {
    id: 'emerald-pine',
    name: 'Emerald Pine',
    bg: 'from-[#0b3d2b] via-[#07261b] to-[#041410]',
    border: 'border-emerald-300/45',
    accent: 'text-emerald-200',
    badge: 'bg-emerald-400/20 text-emerald-200'
  }
]

const currentTemplate = computed(
  () => templates.find((t) => t.id === selectedTemplate.value) || templates[0]
)

const formattedWish = computed(() => {
  const to = recipientName.value.trim() || 'Sahabat'
  const from = senderName.value.trim() || 'Pengirim'
  const body = message.value.trim() || 'Merry Christmas 2026 & Happy New Year 2027!'
  return `🎄 Merry Christmas 2026 & Happy New Year 2027 ✨\n\nUntuk: ${to}\n\n"${body}"\n\nSalam hangat,\n${from}`
})

const whatsappUrl = computed(
  () => `https://wa.me/?text=${encodeURIComponent(formattedWish.value)}`
)

function generateCard() {
  generated.value = true
  cardJustGenerated.value = true
  previewRef.value?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  window.setTimeout(() => {
    cardJustGenerated.value = false
  }, 1400)
}

async function copyWish() {
  try {
    await navigator.clipboard.writeText(formattedWish.value)
    copied.value = true
    window.setTimeout(() => {
      copied.value = false
    }, 2200)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = formattedWish.value
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    ta.remove()
    copied.value = true
    window.setTimeout(() => {
      copied.value = false
    }, 2200)
  }
}
</script>

<template>
  <div class="grid gap-8 lg:grid-cols-2 lg:items-start">
    <!-- Form -->
    <form @submit.prevent="generateCard" class="glass space-y-5 rounded-3xl p-6 sm:p-8">
      <div>
        <label class="mb-2 block text-xs font-medium tracking-wider text-[#f0d78c] uppercase">
          Nama Penerima
        </label>
        <input
          v-model="recipientName"
          type="text"
          placeholder="Contoh: Keluarga & Sahabat"
          class="w-full rounded-xl border border-white/10 bg-[#061020]/75 px-4 py-3 text-sm text-white placeholder-slate-400 focus:border-[#d4af37]/60 focus:outline-none"
        />
      </div>

      <div>
        <label class="mb-2 block text-xs font-medium tracking-wider text-[#f0d78c] uppercase">
          Nama Pengirim
        </label>
        <input
          v-model="senderName"
          type="text"
          placeholder="Contoh: Nama Anda"
          class="w-full rounded-xl border border-white/10 bg-[#061020]/75 px-4 py-3 text-sm text-white placeholder-slate-400 focus:border-[#d4af37]/60 focus:outline-none"
        />
      </div>

      <div>
        <label class="mb-2 block text-xs font-medium tracking-wider text-[#f0d78c] uppercase">
          Pesan Ucapan Natal
        </label>
        <textarea
          v-model="message"
          rows="4"
          placeholder="Tulis ucapan Natal terbaikmu di sini..."
          class="w-full resize-none rounded-xl border border-white/10 bg-[#061020]/75 px-4 py-3 text-sm text-white placeholder-slate-400 focus:border-[#d4af37]/60 focus:outline-none"
        />
      </div>

      <div>
        <p class="mb-2.5 text-xs font-medium tracking-wider text-[#f0d78c] uppercase">
          Pilih Desain Kartu
        </p>
        <div class="grid grid-cols-2 gap-2.5">
          <button
            v-for="tpl in templates"
            :key="tpl.id"
            type="button"
            @click="selectedTemplate = tpl.id"
            class="rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition"
            :class="
              selectedTemplate === tpl.id
                ? 'border-[#d4af37] bg-[#d4af37]/15 text-white'
                : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/10'
            "
          >
            {{ tpl.name }}
          </button>
        </div>
      </div>

      <button type="submit" class="btn-gold inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm">
        <Sparkles class="h-4 w-4" />
        {{ cardJustGenerated ? 'Kartu Berhasil Dibuat!' : 'Generate Christmas Card' }}
      </button>
    </form>

    <!-- Live Card Preview -->
    <div ref="previewRef" class="space-y-4">
      <div
        v-if="!generated"
        class="flex min-h-[360px] flex-col items-center justify-center rounded-3xl border border-dashed border-[#d4af37]/30 bg-white/[0.02] p-8 text-center"
      >
        <span class="mb-3 text-4xl" aria-hidden="true">🎄</span>
        <h3 class="font-display text-2xl font-bold text-white">Kartu Ucapan Masih Kosong</h3>
        <p class="mt-2 max-w-sm text-sm text-slate-300">
          Isi nama penerima, nama pengirim, dan pesan ucapan Natal di samping lalu klik
          <strong class="text-[#f0d78c]">Generate Christmas Card</strong>.
        </p>
      </div>

      <template v-else>
        <div
          class="relative overflow-hidden rounded-3xl border bg-gradient-to-br p-8 shadow-2xl transition-all duration-300 sm:p-10"
          :class="[
            currentTemplate.bg,
            currentTemplate.border,
            cardJustGenerated ? 'scale-[1.02] ring-2 ring-[#f0d78c]' : ''
          ]"
        >
          <div class="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-[#d4af37]/15 blur-3xl" />
          <div class="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-[#d92638]/15 blur-3xl" />

          <div class="relative space-y-5 text-center">
            <span
              class="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium tracking-widest uppercase"
              :class="currentTemplate.badge"
            >
              🎄 Season's Greetings
            </span>

            <h3 class="font-display text-3xl font-bold text-white sm:text-4xl">
              Merry Christmas 2026
            </h3>
            <p class="text-xs tracking-[0.22em] uppercase" :class="currentTemplate.accent">
              &amp; Happy New Year 2027
            </p>

            <div class="mx-auto h-px w-24 bg-gradient-to-r from-transparent via-[#d4af37]/80 to-transparent" />

            <p class="text-sm text-slate-200">
              Untuk: <strong class="text-white">{{ recipientName || '...' }}</strong>
            </p>

            <p class="font-display text-xl leading-relaxed italic text-slate-100 sm:text-2xl">
              “{{ message || '...' }}”
            </p>

            <div class="pt-3">
              <p class="text-xs text-slate-300 uppercase tracking-widest">Salam hangat,</p>
              <p class="font-display mt-1 text-2xl font-semibold" :class="currentTemplate.accent">
                {{ senderName || '...' }}
              </p>
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex flex-wrap gap-3">
          <button
            type="button"
            @click="downloadCardImage"
            :disabled="downloading"
            class="btn-gold inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-50"
          >
            <Download class="h-4 w-4" />
            {{ downloading ? 'Menyimpan...' : 'Download PNG' }}
          </button>

          <button
            type="button"
            @click="copyWish"
            class="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10"
          >
            <Check v-if="copied" class="h-4 w-4 text-emerald-400" />
            <Copy v-else class="h-4 w-4 text-[#f0d78c]" />
            {{ copied ? 'Ucapan Tersalin!' : 'Salin Ucapan' }}
          </button>

          <a
            :href="whatsappUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
          >
            <MessageCircle class="h-4 w-4" />
            Share WhatsApp
          </a>
        </div>
      </template>
    </div>
  </div>
</template>
