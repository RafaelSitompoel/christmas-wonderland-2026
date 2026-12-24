import { ref, onMounted, onUnmounted } from 'vue'

export function useCountdown() {
  const days = ref(0)
  const hours = ref(0)
  const minutes = ref(0)
  const seconds = ref(0)
  const isNewYear = ref(false)

  // Target: 1 Januari 2027 pukul 00:00:00 waktu lokal pengguna
  const targetTimestamp = new Date(2027, 0, 1, 0, 0, 0, 0).getTime()
  let timer = null

  function update() {
    const diff = targetTimestamp - Date.now()

    if (diff <= 0) {
      days.value = 0
      hours.value = 0
      minutes.value = 0
      seconds.value = 0
      isNewYear.value = true
      return
    }

    isNewYear.value = false
    const totalSeconds = Math.floor(diff / 1000)
    days.value = Math.floor(totalSeconds / 86400)
    hours.value = Math.floor((totalSeconds % 86400) / 3600)
    minutes.value = Math.floor((totalSeconds % 3600) / 60)
    seconds.value = totalSeconds % 60
  }

  function handleVisibilityChange() {
    if (!document.hidden) {
      update()
    }
  }

  onMounted(() => {
    if (timer !== null) {
      window.clearInterval(timer)
      timer = null
    }
    update()
    timer = window.setInterval(update, 1000)
    document.addEventListener('visibilitychange', handleVisibilityChange)
  })

  onUnmounted(() => {
    if (timer !== null) {
      window.clearInterval(timer)
      timer = null
    }
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  })

  return { days, hours, minutes, seconds, isNewYear }
}
