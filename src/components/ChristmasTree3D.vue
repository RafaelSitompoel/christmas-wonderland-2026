<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as THREE from 'three'
import { Sparkles, RotateCw, Lightbulb, Volume2, VolumeX, Music } from 'lucide-vue-next'
import { useChristmasAudio } from '@/composables/useChristmasAudio'

const {
  isPlaying: treeMusicPlaying,
  beatEnergy,
  togglePlay: toggleTreeMusic,
  openPlayer,
  playBellChime,
  playSparkleChime
} = useChristmasAudio()

const props = defineProps({
  heightClass: { type: String, default: 'h-[480px] sm:h-[580px]' }
})

const containerRef = ref(null)
const lightMode = ref('twinkle') // twinkle | rgb | gold | sequential
const autoRotate = ref(true)
const soundEnabled = ref(true)
const selectedOrnament = ref(null)

function triggerChime(baseFreq = 587.33) {
  if (!soundEnabled.value) return
  playBellChime(baseFreq)
}

function selectLightMode(id) {
  lightMode.value = id
  triggerChime(783.99)
}

const ornamentMessages = [
  'Damai Natal menyertai rumah dan keluargamu.',
  'Semoga setiap langkah di 2027 dipenuhi cahaya dan keberuntungan.',
  'Cinta, kehangatan, dan tawa menjadi hadiah terindah tahun ini.',
  'Keajaiban selalu hadir bagi hati yang penuh syukur.',
  'Selamat Natal 2026 & Tahun Baru 2027 yang penuh berkah!'
]

const modes = [
  { id: 'twinkle', label: 'Twinkle' },
  { id: 'gold', label: 'Warm Gold' },
  { id: 'rgb', label: 'RGB' },
  { id: 'sequential', label: 'Sequential' }
]

let renderer = null
let scene = null
let camera = null
let treeGroup = null
let ornaments = []
let bulbs = []
let snowPoints = null
let starMesh = null
let starLight = null
let rafId = null
let isDragging = false
let prevX = 0
let targetRotY = 0
let currentRotY = 0
let pointer = new THREE.Vector2()
let raycaster = new THREE.Raycaster()
let clock = new THREE.Clock()

function buildTree() {
  treeGroup = new THREE.Group()

  // Trunk
  const trunkGeo = new THREE.CylinderGeometry(0.32, 0.48, 1.5, 16)
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b2e1d, roughness: 0.9 })
  const trunk = new THREE.Mesh(trunkGeo, trunkMat)
  trunk.position.y = -2.2
  treeGroup.add(trunk)

  // Snow-dusted base mound
  const baseGeo = new THREE.CylinderGeometry(2.6, 3.1, 0.35, 32)
  const baseMat = new THREE.MeshStandardMaterial({ color: 0xeaf1ff, roughness: 0.85, metalness: 0.05 })
  const base = new THREE.Mesh(baseGeo, baseMat)
  base.position.y = -3.05
  treeGroup.add(base)

  // Layered pine cones
  const layers = [
    { r: 2.35, h: 2.1, y: -0.95, color: 0x0b3b27 },
    { r: 1.95, h: 1.95, y: 0.15, color: 0x0d462e },
    { r: 1.55, h: 1.75, y: 1.2, color: 0x0f5135 },
    { r: 1.12, h: 1.55, y: 2.15, color: 0x125e3e },
    { r: 0.72, h: 1.25, y: 2.95, color: 0x156a45 }
  ]

  layers.forEach((l) => {
    const geo = new THREE.ConeGeometry(l.r, l.h, 24)
    const mat = new THREE.MeshStandardMaterial({
      color: l.color,
      roughness: 0.78,
      metalness: 0.06
    })
    const cone = new THREE.Mesh(geo, mat)
    cone.position.y = l.y
    treeGroup.add(cone)
  })

  // Glowing topper star
  const starGeo = new THREE.OctahedronGeometry(0.42, 0)
  const starMat = new THREE.MeshStandardMaterial({
    color: 0xffe484,
    emissive: 0xffc83b,
    emissiveIntensity: 2.2,
    roughness: 0.15,
    metalness: 0.9
  })
  starMesh = new THREE.Mesh(starGeo, starMat)
  starMesh.position.y = 3.78
  treeGroup.add(starMesh)

  starLight = new THREE.PointLight(0xffd76a, 4.5, 10)
  starLight.position.set(0, 3.85, 0)
  treeGroup.add(starLight)

  // Ornaments (Red, Gold, Silver)
  const ornColors = [
    { name: 'Ornamen Merah', hex: 0xc92537 },
    { name: 'Ornamen Emas', hex: 0xd4af37 },
    { name: 'Ornamen Perak', hex: 0xdde5f0 }
  ]
  ornaments = []
  const ornGeo = new THREE.SphereGeometry(0.145, 20, 20)

  const ornCount = 34
  for (let i = 0; i < ornCount; i++) {
    const t = i / ornCount
    const y = -1.6 + t * 4.5
    const radiusAtY = (1 - t * 0.84) * 2.12 + 0.08
    const angle = i * 2.39996 // golden angle spiral
    const meta = ornColors[i % ornColors.length]
    const mat = new THREE.MeshStandardMaterial({
      color: meta.hex,
      roughness: 0.18,
      metalness: 0.85,
      emissive: meta.hex,
      emissiveIntensity: 0.12
    })
    const ball = new THREE.Mesh(ornGeo, mat)
    ball.position.set(Math.cos(angle) * radiusAtY, y, Math.sin(angle) * radiusAtY)
    ball.userData = {
      title: `${meta.name} #${i + 1}`,
      message: ornamentMessages[i % ornamentMessages.length],
      baseEmissive: 0.12
    }
    treeGroup.add(ball)
    ornaments.push(ball)
  }

  // Fairy lights spiral
  bulbs = []
  const bulbGeo = new THREE.SphereGeometry(0.055, 10, 10)
  const bulbPalette = [0xff4d5a, 0xffd166, 0x44e08a, 0x74c0fc, 0xfff3bf]
  const bulbCount = 85

  for (let i = 0; i < bulbCount; i++) {
    const t = i / bulbCount
    const y = -1.75 + t * 5.05
    const r = (1 - t * 0.88) * 2.25 + 0.06
    const angle = t * Math.PI * 16
    const baseHex = bulbPalette[i % bulbPalette.length]
    const mat = new THREE.MeshBasicMaterial({ color: baseHex })
    const bulb = new THREE.Mesh(bulbGeo, mat)
    bulb.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r)
    bulb.userData = {
      index: i,
      baseColor: new THREE.Color(baseHex),
      phase: Math.random() * Math.PI * 2
    }
    treeGroup.add(bulb)
    bulbs.push(bulb)
  }

  scene.add(treeGroup)
}

function buildSnow() {
  const isMobile = window.innerWidth < 768
  const count = isMobile ? 260 : 520
  const positions = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 14
    positions[i * 3 + 1] = Math.random() * 10 - 3
    positions[i * 3 + 2] = (Math.random() - 0.5) * 12
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const mat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.075,
    transparent: true,
    opacity: 0.8
  })
  snowPoints = new THREE.Points(geo, mat)
  scene.add(snowPoints)
}

function updateLights(elapsed) {
  const gold = new THREE.Color(0xffe082)
  const dim = new THREE.Color(0x1f2733)
  const rgbHueOffset = elapsed * 0.25
  const beatBoost = treeMusicPlaying.value ? beatEnergy.value : 0

  bulbs.forEach((b) => {
    const { index, baseColor, phase } = b.userData
    if (lightMode.value === 'gold') {
      const pulse = Math.min(1, 0.5 + 0.45 * Math.sin(elapsed * 2.4 + phase) + beatBoost * 0.65)
      b.material.color.copy(dim).lerp(gold, pulse)
    } else if (lightMode.value === 'rgb') {
      const hue = (rgbHueOffset + index / bulbs.length) % 1
      b.material.color.setHSL(hue, 0.95, 0.52 + beatBoost * 0.22)
    } else if (lightMode.value === 'sequential') {
      const wave = (elapsed * (16 + beatBoost * 10)) % bulbs.length
      const dist = Math.abs(index - wave)
      const glow = dist < 8 ? 1 - dist / 8 : 0.18 + beatBoost * 0.4
      b.material.color.copy(dim).lerp(baseColor, Math.min(1, glow))
    } else {
      const tw = Math.min(1, 0.3 + 0.6 * Math.abs(Math.sin(elapsed * 2.8 + phase)) + beatBoost * 0.6)
      b.material.color.copy(dim).lerp(baseColor, tw)
    }
  })

  if (treeMusicPlaying.value) {
    ornaments.forEach((o) => {
      if (o.userData.title.includes('Emas')) {
        o.material.emissiveIntensity = 0.2 + beatBoost * 0.95
      }
    })
  }

  if (starMesh && starLight) {
    starMesh.rotation.y = elapsed * (0.9 + beatBoost * 1.4)
    const s = 1 + beatBoost * 0.28
    starMesh.scale.set(s, s, s)
    starLight.intensity = 3.8 + Math.sin(elapsed * 3.5) * 1.1 + beatBoost * 4.2
  }
}

function animate() {
  rafId = requestAnimationFrame(animate)
  const elapsed = clock.getElapsedTime()

  if (autoRotate.value && !isDragging) {
    targetRotY += 0.0045
  }
  currentRotY += (targetRotY - currentRotY) * 0.08
  if (treeGroup) treeGroup.rotation.y = currentRotY

  updateLights(elapsed)

  if (snowPoints) {
    const pos = snowPoints.geometry.attributes.position
    for (let i = 0; i < pos.count; i++) {
      let y = pos.getY(i) - 0.018
      if (y < -3.2) y = 7
      pos.setY(i, y)
    }
    pos.needsUpdate = true
    snowPoints.rotation.y = elapsed * 0.04
  }

  renderer.render(scene, camera)
}

function resize() {
  if (!containerRef.value || !renderer || !camera) return
  const w = containerRef.value.clientWidth
  const h = containerRef.value.clientHeight
  camera.aspect = w / h
  camera.updateProjectionMatrix()
  renderer.setSize(w, h)
}

function onPointerDown(e) {
  isDragging = true
  prevX = e.clientX ?? e.touches?.[0]?.clientX ?? 0
}

function onPointerMove(e) {
  if (!isDragging) return
  const x = e.clientX ?? e.touches?.[0]?.clientX ?? 0
  const dx = x - prevX
  prevX = x
  targetRotY += dx * 0.01
}

function onPointerUp() {
  isDragging = false
}

function onCanvasClick(e) {
  if (!containerRef.value || !camera) return
  const rect = containerRef.value.getBoundingClientRect()
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
  raycaster.setFromCamera(pointer, camera)
  // Check topper star click first (Play / Pause Christmas music)
  if (starMesh) {
    const starHits = raycaster.intersectObject(starMesh)
    if (starHits.length > 0) {
      if (soundEnabled.value) playSparkleChime()
      toggleTreeMusic()
      selectedOrnament.value = {
        title: 'Bintang Puncak Pohon',
        message: treeMusicPlaying.value
          ? 'Musik Natal diputar! Lampu pohon kini berkedip mengikuti beat.'
          : 'Musik Natal dijeda. Klik bintang lagi untuk melanjutkan.'
      }
      return
    }
  }

  const hits = raycaster.intersectObjects(ornaments)

  ornaments.forEach((o) => {
    o.material.emissiveIntensity = o.userData.baseEmissive
  })

  if (hits.length > 0) {
    const hit = hits[0].object
    hit.material.emissiveIntensity = 1.25
    selectedOrnament.value = hit.userData
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0]
    const idx = ornaments.indexOf(hit)
    triggerChime(scale[idx % scale.length])
  }
}

watch(lightMode, () => {
  // immediate visual feedback on next animation frame
})

onMounted(() => {
  if (!containerRef.value) return
  const w = containerRef.value.clientWidth
  const h = containerRef.value.clientHeight

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100)
  camera.position.set(0, 0.8, 9.6)

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(w, h)
  containerRef.value.appendChild(renderer.domElement)

  const ambient = new THREE.AmbientLight(0xdbe8ff, 0.75)
  scene.add(ambient)

  const keyLight = new THREE.DirectionalLight(0xfff1cc, 1.35)
  keyLight.position.set(5, 8, 6)
  scene.add(keyLight)

  const rimLight = new THREE.DirectionalLight(0x4da6ff, 0.55)
  rimLight.position.set(-6, 3, -5)
  scene.add(rimLight)

  buildTree()
  buildSnow()
  animate()

  window.addEventListener('resize', resize, { passive: true })
})

onUnmounted(() => {
  if (rafId != null) cancelAnimationFrame(rafId)
  window.removeEventListener('resize', resize)
  if (scene) {
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose()
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose())
        else obj.material.dispose()
      }
    })
  }
  if (renderer) {
    renderer.dispose()
    renderer.domElement?.remove()
  }
})
</script>

<template>
  <div class="relative overflow-hidden rounded-3xl glass">
    <!-- Top bar controls -->
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
      <div class="flex items-center gap-2 text-xs font-medium text-[#f0d78c]">
        <Lightbulb class="h-4 w-4" />
        <span>Mode Lampu:</span>
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="m in modes"
            :key="m.id"
            type="button"
            @click="selectLightMode(m.id)"
            class="rounded-full px-3 py-1 text-xs transition"
            :class="
              lightMode === m.id
                ? 'bg-[#d4af37] font-semibold text-[#08121f]'
                : 'bg-white/5 text-slate-200 hover:bg-white/10'
            "
          >
            {{ m.label }}
          </button>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          @click="openPlayer"
          class="btn-gold inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
        >
          <Music class="h-3.5 w-3.5" />
          {{ treeMusicPlaying ? 'Musik Playing' : 'Musik Pohon' }}
        </button>

        <button
          type="button"
          @click="soundEnabled = !soundEnabled"
          class="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs transition hover:bg-white/10"
          :class="soundEnabled ? 'text-[#f0d78c]' : 'text-slate-400'"
          :title="soundEnabled ? 'Matikan suara lonceng' : 'Aktifkan suara lonceng'"
        >
          <Volume2 v-if="soundEnabled" class="h-3.5 w-3.5" />
          <VolumeX v-else class="h-3.5 w-3.5" />
          {{ soundEnabled ? 'Suara On' : 'Suara Off' }}
        </button>

        <button
          type="button"
          @click="autoRotate = !autoRotate"
          class="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-200 transition hover:bg-white/10"
        >
          <RotateCw class="h-3.5 w-3.5" :class="autoRotate ? 'animate-spin' : ''" style="animation-duration: 6s" />
          {{ autoRotate ? 'Auto Rotate: On' : 'Auto Rotate: Off' }}
        </button>
      </div>
    </div>

    <!-- Three.js Canvas Container -->
    <div
      ref="containerRef"
      :class="heightClass"
      class="relative w-full cursor-grab touch-none active:cursor-grabbing"
      @mousedown="onPointerDown"
      @mousemove="onPointerMove"
      @mouseup="onPointerUp"
      @mouseleave="onPointerUp"
      @touchstart.passive="onPointerDown"
      @touchmove.passive="onPointerMove"
      @touchend="onPointerUp"
      @click="onCanvasClick"
    />

    <!-- Bottom hint / ornament message -->
    <div class="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#060f1e]/60 px-4 py-3 sm:px-6">
      <div v-if="selectedOrnament" class="flex items-start gap-2.5">
        <Sparkles class="mt-0.5 h-4 w-4 shrink-0 text-[#f0d78c]" />
        <p class="text-sm text-slate-100">
          <strong class="text-[#f0d78c]">{{ selectedOrnament.title }}:</strong>
          {{ selectedOrnament.message }}
        </p>
      </div>
      <p v-else class="text-xs text-slate-300 sm:text-sm">
        Seret untuk memutar pohon 3D • Klik ornamen merah, emas, atau perak untuk membuka pesan Natal.
      </p>
    </div>
  </div>
</template>
