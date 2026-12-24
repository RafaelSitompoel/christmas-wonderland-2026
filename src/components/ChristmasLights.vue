<script setup>
import { computed } from 'vue'

const props = defineProps({
  count: { type: Number, default: 26 },
  mode: { type: String, default: 'classic' } // classic | rgb | gold
})

const palette = computed(() => {
  if (props.mode === 'gold') return ['#f6e095', '#d4af37', '#fff2c2', '#e8b949']
  if (props.mode === 'rgb') return ['#ff4d5a', '#44e08a', '#4da6ff', '#ffd166', '#d88cff']
  return ['#ff4d5a', '#f5d276', '#3ed589', '#ff9b54', '#f8f9ff']
})

const bulbs = computed(() =>
  Array.from({ length: props.count }, (_, i) => ({
    id: i,
    color: palette.value[i % palette.value.length],
    delay: `${(i * 0.14).toFixed(2)}s`,
    duration: `${(1.5 + (i % 4) * 0.38).toFixed(2)}s`,
    drop: i % 2 === 0 ? 'translate-y-0' : 'translate-y-1.5'
  }))
)
</script>

<template>
  <div class="relative w-full overflow-hidden py-3 select-none" aria-hidden="true">
    <div class="absolute inset-x-0 top-3 h-px bg-gradient-to-r from-transparent via-[#2c4a3e] to-transparent" />
    <div class="mx-auto flex max-w-7xl items-center justify-between px-3 sm:px-6">
      <div
        v-for="bulb in bulbs"
        :key="bulb.id"
        class="flex flex-col items-center"
        :class="bulb.drop"
      >
        <span class="h-1.5 w-1 rounded-t-sm bg-[#2a3b34]" />
        <span
          class="bulb-twinkle h-2.5 w-2.5 rounded-full sm:h-3 sm:w-3"
          :style="{
            backgroundColor: bulb.color,
            boxShadow: `0 0 10px ${bulb.color}, 0 0 22px ${bulb.color}99`,
            '--bulb-delay': bulb.delay,
            '--bulb-duration': bulb.duration
          }"
        />
      </div>
    </div>
  </div>
</template>
