import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import ChristmasView from '@/views/ChristmasView.vue'
import MusicView from '@/views/MusicView.vue'
import GalleryView from '@/views/GalleryView.vue'
import NewYearView from '@/views/NewYearView.vue'
import WishlistView from '@/views/WishlistView.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: { title: 'Christmas Wonderland 2026 — Merry Christmas & Happy New Year 2027' }
  },
  {
    path: '/christmas-tree',
    name: 'christmas',
    component: ChristmasView,
    meta: { title: 'Pohon Natal 3D — Christmas Wonderland 2026' }
  },
  {
    path: '/music',
    name: 'music',
    component: MusicView,
    meta: { title: 'Musik Natal YouTube — Christmas Wonderland 2026' }
  },
  {
    path: '/gallery',
    name: 'gallery',
    component: GalleryView,
    meta: { title: 'Galeri Natal & Musim Dingin — Christmas Wonderland 2026' }
  },
  {
    path: '/new-year',
    name: 'new-year',
    component: NewYearView,
    meta: { title: 'Happy New Year 2027 Countdown — Christmas Wonderland' }
  },
  {
    path: '/wishlist',
    name: 'wishlist',
    component: WishlistView,
    meta: { title: 'My Christmas Wishlist — Christmas Wonderland 2026' }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to) {
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth', top: 80 }
    }
    return { top: 0, behavior: 'smooth' }
  }
})

router.afterEach((to) => {
  if (to.meta?.title) {
    document.title = to.meta.title
  }
})

export default router
