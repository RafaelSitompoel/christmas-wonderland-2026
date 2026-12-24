<script setup>
import { ref, nextTick, onMounted, onUnmounted } from 'vue'
import { X, Send, Trash2, Sparkles, Mic, MicOff, Volume2, VolumeX } from 'lucide-vue-next'

const isOpen = ref(false)
const input = ref('')
const loading = ref(false)
const listRef = ref(null)

// Voice chat state (Web Speech API)
const isListening = ref(false)
const voiceReplyEnabled = ref(true)
const speechSupported = ref(false)
const voiceError = ref('')
let recognition = null

const initialGreeting = {
  role: 'model',
  text: 'Ho ho ho! 🎅 Aku **Santa Gemini AI**. Kamu bisa mengetik atau tekan tombol mikrofon untuk berbicara langsung denganku seputar Natal 2026 & Tahun Baru 2027!'
}

const messages = ref([{ ...initialGreeting }])

const quickPrompts = [
  'Buatkan ucapan Merry Christmas 2026 yang elegan',
  'Rekomendasi lagu Natal terbaik',
  'Buatkan puisi pendek tentang malam Natal',
  'Ide dekorasi pohon Natal warna emas & merah'
]

function stopSpeaking() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
}

function speakText(text) {
  if (!voiceReplyEnabled.value || !('speechSynthesis' in window)) return
  stopSpeaking()
  const clean = text.replace(/[*_#`~]+/g, '').trim()
  if (!clean) return
  const utter = new SpeechSynthesisUtterance(clean)
  utter.lang = 'id-ID'
  utter.rate = 1.0
  utter.pitch = 0.95
  window.speechSynthesis.speak(utter)
}

function initRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!SpeechRecognition) {
    speechSupported.value = false
    return
  }
  speechSupported.value = true
  recognition = new SpeechRecognition()
  recognition.lang = 'id-ID'
  recognition.interimResults = false
  recognition.maxAlternatives = 1

  recognition.onstart = () => {
    isListening.value = true
    voiceError.value = ''
    stopSpeaking()
  }

  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript?.trim()
    if (transcript) {
      input.value = transcript
      sendMessage(transcript)
    }
  }

  recognition.onerror = (event) => {
    isListening.value = false
    if (event.error === 'not-allowed') {
      voiceError.value = 'Izin mikrofon ditolak. Aktifkan izin mikrofon di browser kamu.'
    } else if (event.error !== 'no-speech') {
      voiceError.value = `Gagal mengenali suara: ${event.error}`
    }
  }

  recognition.onend = () => {
    isListening.value = false
  }
}

function toggleListening() {
  if (!speechSupported.value || !recognition) {
    voiceError.value = 'Browser ini belum mendukung voice chat. Gunakan Chrome atau Edge.'
    return
  }
  if (isListening.value) {
    recognition.stop()
  } else {
    try {
      recognition.start()
    } catch {
      recognition.stop()
    }
  }
}

function toggleVoiceReply() {
  voiceReplyEnabled.value = !voiceReplyEnabled.value
  if (!voiceReplyEnabled.value) stopSpeaking()
}

async function scrollToBottom() {
  await nextTick()
  if (listRef.value) {
    listRef.value.scrollTop = listRef.value.scrollHeight
  }
}

function toggleChat() {
  isOpen.value = !isOpen.value
  if (isOpen.value) scrollToBottom()
  else {
    stopSpeaking()
    if (isListening.value && recognition) recognition.stop()
  }
}

function clearChat() {
  stopSpeaking()
  messages.value = [{ ...initialGreeting }]
}

async function sendMessage(presetText) {
  const text = (presetText ?? input.value).trim()
  if (!text || loading.value) return

  const historyPayload = messages.value
    .slice(1)
    .map((m) => ({ role: m.role, text: m.text }))

  messages.value.push({ role: 'user', text })
  input.value = ''
  voiceError.value = ''
  loading.value = true
  await scrollToBottom()

  try {
    const res = await fetch('/api/gemini/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: text,
        history: historyPayload
      })
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(data.error || `Gagal terhubung ke server (${res.status})`)
    }

    messages.value.push({
      role: 'model',
      text: data.reply
    })
    speakText(data.reply)
  } catch (err) {
    messages.value.push({
      role: 'model',
      text: `⚠️ Maaf, Santa Gemini AI sedang mengalami kendala: ${err.message}`,
      isError: true
    })
  } finally {
    loading.value = false
    await scrollToBottom()
  }
}

onMounted(() => {
  initRecognition()
  scrollToBottom()
})

onUnmounted(() => {
  stopSpeaking()
  if (recognition) {
    recognition.stop()
  }
})
</script>

<template>
  <!-- Floating AI Button -->
  <div class="fixed right-4 bottom-4 z-[60] sm:right-6 sm:bottom-6">
    <button
      type="button"
      @click="toggleChat"
      class="group relative flex h-14 w-14 items-center justify-center rounded-full border border-[#f0d78c]/60 bg-gradient-to-br from-[#c92537] to-[#7d111e] text-white shadow-[0_0_30px_rgba(212,175,55,0.45)] transition duration-300 hover:scale-105 focus:outline-none sm:h-16 sm:w-16"
      :aria-label="isOpen ? 'Tutup Santa Gemini AI' : 'Buka Santa Gemini AI'"
    >
      <span
        v-if="!isOpen"
        class="pointer-events-none absolute -inset-1 animate-ping rounded-full bg-[#d4af37]/30"
        style="animation-duration: 2.6s"
      />
      <X v-if="isOpen" class="relative h-6 w-6" />
      <span v-else class="relative text-2xl sm:text-3xl" aria-hidden="true">🎅</span>
    </button>
  </div>

  <!-- Chat Window -->
  <Transition
    enter-active-class="transition duration-250 ease-out"
    enter-from-class="opacity-0 translate-y-4 scale-95"
    enter-to-class="opacity-100 translate-y-0 scale-100"
    leave-active-class="transition duration-200 ease-in"
    leave-from-class="opacity-100 translate-y-0 scale-100"
    leave-to-class="opacity-0 translate-y-4 scale-95"
  >
    <section
      v-if="isOpen"
      class="fixed right-3 bottom-22 z-[60] flex h-[72vh] max-h-[580px] w-[calc(100vw-1.5rem)] max-w-sm flex-col overflow-hidden rounded-3xl glass-strong sm:right-6 sm:bottom-26 sm:max-w-md"
      role="dialog"
      aria-label="Santa Gemini AI Chat"
    >
      <!-- Header -->
      <div class="flex items-center justify-between border-b border-[#d4af37]/25 bg-[#0a2a1f]/80 px-4 py-3.5">
        <div class="flex items-center gap-2.5">
          <span class="flex h-10 w-10 items-center justify-center rounded-full border border-[#d4af37]/40 bg-[#a81c2c] text-xl">
            🎅
          </span>
          <div>
            <h3 class="font-display flex items-center gap-1.5 text-lg font-bold leading-none text-gold-gradient">
              Santa Gemini AI
              <Sparkles class="h-3.5 w-3.5 text-[#f0d78c]" />
            </h3>
            <p class="mt-0.5 text-[11px] text-emerald-300/90">
              {{ isListening ? 'Mendengarkan suaramu...' : 'Voice & Text Assistant' }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-1">
          <button
            type="button"
            @click="toggleVoiceReply"
            class="rounded-full p-2 transition hover:bg-white/10"
            :class="voiceReplyEnabled ? 'text-[#f0d78c]' : 'text-slate-400'"
            :title="voiceReplyEnabled ? 'Suara balasan aktif' : 'Suara balasan mati'"
            :aria-label="voiceReplyEnabled ? 'Matikan suara Santa' : 'Aktifkan suara Santa'"
          >
            <Volume2 v-if="voiceReplyEnabled" class="h-4 w-4" />
            <VolumeX v-else class="h-4 w-4" />
          </button>
          <button
            type="button"
            @click="clearChat"
            class="rounded-full p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
            title="Hapus percakapan"
            aria-label="Hapus percakapan"
          >
            <Trash2 class="h-4 w-4" />
          </button>
          <button
            type="button"
            @click="toggleChat"
            class="rounded-full p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
            aria-label="Tutup chat"
          >
            <X class="h-4 w-4" />
          </button>
        </div>
      </div>

      <!-- Messages -->
      <div ref="listRef" class="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        <div
          v-for="(msg, idx) in messages"
          :key="idx"
          class="flex"
          :class="msg.role === 'user' ? 'justify-end' : 'justify-start'"
        >
          <div
            class="max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap"
            :class="
              msg.role === 'user'
                ? 'rounded-br-sm bg-gradient-to-br from-[#c92537] to-[#9b1826] text-white'
                : msg.isError
                  ? 'rounded-bl-sm border border-amber-400/30 bg-amber-500/15 text-amber-100'
                  : 'rounded-bl-sm border border-white/10 bg-white/[0.07] text-slate-100'
            "
          >
            {{ msg.text }}
          </div>
        </div>

        <!-- Typing Indicator -->
        <div v-if="loading" class="flex justify-start">
          <div class="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-white/10 bg-white/[0.07] px-4 py-3">
            <span class="h-2 w-2 animate-bounce rounded-full bg-[#f0d78c]" style="animation-delay: 0ms" />
            <span class="h-2 w-2 animate-bounce rounded-full bg-[#f0d78c]" style="animation-delay: 150ms" />
            <span class="h-2 w-2 animate-bounce rounded-full bg-[#f0d78c]" style="animation-delay: 300ms" />
          </div>
        </div>

        <!-- Quick Prompts -->
        <div v-if="messages.length === 1 && !loading" class="flex flex-wrap gap-1.5 pt-2">
          <button
            v-for="q in quickPrompts"
            :key="q"
            type="button"
            @click="sendMessage(q)"
            class="rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 px-3 py-1.5 text-left text-[11px] text-[#f5df96] transition hover:bg-[#d4af37]/20"
          >
            {{ q }}
          </button>
        </div>
      </div>

      <!-- Voice error hint -->
      <p v-if="voiceError" class="border-t border-amber-400/20 bg-amber-500/10 px-4 py-2 text-[11px] text-amber-200">
        {{ voiceError }}
      </p>

      <!-- Input + Voice Button -->
      <form @submit.prevent="sendMessage()" class="border-t border-white/10 bg-[#060f1e]/85 p-3">
        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="toggleListening"
            :disabled="loading"
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition disabled:opacity-40"
            :class="
              isListening
                ? 'animate-pulse border-red-400 bg-red-600 text-white shadow-[0_0_20px_rgba(239,68,68,0.65)]'
                : 'border-white/15 bg-white/5 text-[#f0d78c] hover:bg-white/10'
            "
            :title="isListening ? 'Berhenti merekam' : 'Bicara ke Santa Gemini AI'"
            :aria-label="isListening ? 'Berhenti merekam suara' : 'Mulai bicara'"
          >
            <MicOff v-if="isListening" class="h-4 w-4" />
            <Mic v-else class="h-4 w-4" />
          </button>

          <input
            v-model="input"
            type="text"
            :disabled="loading"
            :placeholder="isListening ? 'Mendengarkan...' : 'Ketik atau bicara ke Santa...'"
            class="flex-1 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-[#d4af37]/60 focus:outline-none disabled:opacity-60"
          />

          <button
            type="submit"
            :disabled="loading || !input.trim()"
            class="btn-gold flex h-10 w-10 shrink-0 items-center justify-center rounded-xl disabled:opacity-40"
            aria-label="Kirim pesan"
          >
            <Send class="h-4 w-4" />
          </button>
        </div>
      </form>
    </section>
  </Transition>
</template>
