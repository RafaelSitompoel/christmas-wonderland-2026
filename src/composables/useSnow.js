import { ref } from 'vue'

const snowEnabled = ref(true)

export function useSnow() {
  function toggleSnow() {
    snowEnabled.value = !snowEnabled.value
  }

  return {
    snowEnabled,
    toggleSnow
  }
}
