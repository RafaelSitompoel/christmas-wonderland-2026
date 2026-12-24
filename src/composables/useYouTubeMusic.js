import { ref } from 'vue'

export const curatedChristmasTracks = [
  {
    id: 'aAkMkVFwAoo',
    title: 'All I Want for Christmas Is You',
    channel: 'Mariah Carey',
    duration: '4:02',
    thumbnail: 'https://i.ytimg.com/vi/aAkMkVFwAoo/hqdefault.jpg'
  },
  {
    id: 'E8gmARGvPlI',
    title: 'Last Christmas',
    channel: 'Wham!',
    duration: '4:39',
    thumbnail: 'https://i.ytimg.com/vi/E8gmARGvPlI/hqdefault.jpg'
  },
  {
    id: 'yXQViqx6GMY',
    title: 'All I Want For Christmas Is You (Official Video)',
    channel: 'Mariah Carey',
    duration: '3:55',
    thumbnail: 'https://i.ytimg.com/vi/yXQViqx6GMY/hqdefault.jpg'
  },
  {
    id: 'N8NcQzMQN_U',
    title: 'Feliz Navidad',
    channel: 'José Feliciano',
    duration: '3:02',
    thumbnail: 'https://i.ytimg.com/vi/N8NcQzMQN_U/hqdefault.jpg'
  },
  {
    id: 'gFtb3EtjEic',
    title: 'It\'s Beginning to Look a Lot Like Christmas',
    channel: 'Michael Bublé',
    duration: '3:27',
    thumbnail: 'https://i.ytimg.com/vi/gFtb3EtjEic/hqdefault.jpg'
  },
  {
    id: 'Rnil5LyK_B0',
    title: 'Jingle Bell Rock',
    channel: 'Bobby Helms',
    duration: '2:11',
    thumbnail: 'https://i.ytimg.com/vi/Rnil5LyK_B0/hqdefault.jpg'
  },
  {
    id: '9un7yFpFuV8',
    title: 'Silent Night (Christmas Instrumental)',
    channel: 'Peder B. Helland',
    duration: '5:10',
    thumbnail: 'https://i.ytimg.com/vi/9un7yFpFuV8/hqdefault.jpg'
  },
  {
    id: 'nlR0MkrRklg',
    title: 'Santa Tell Me',
    channel: 'Ariana Grande',
    duration: '3:24',
    thumbnail: 'https://i.ytimg.com/vi/nlR0MkrRklg/hqdefault.jpg'
  }
]

export function extractYouTubeId(input = '') {
  const value = input.trim()
  if (!value) return null
  if (/^[a-zA-Z0-9_-]{11}$/.test(value)) return value

  try {
    const url = new URL(value.startsWith('http') ? value : `https://${value}`)
    if (url.hostname.includes('youtu.be')) {
      const id = url.pathname.replace('/', '').slice(0, 11)
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null
    }
    const v = url.searchParams.get('v')
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v

    const match = url.pathname.match(/\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/)
    if (match) return match[1]
  } catch {
    return null
  }
  return null
}

export function useYouTubeMusic() {
  const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY || ''
  const hasApiKey = ref(Boolean(apiKey && !apiKey.includes('your_youtube')))
  const loading = ref(false)
  const error = ref('')
  const tracks = ref([...curatedChristmasTracks])
  const lastQuery = ref('')

  async function searchSongs(query) {
    const clean = (query || '').trim()
    lastQuery.value = clean
    error.value = ''

    if (!clean) {
      tracks.value = [...curatedChristmasTracks]
      return null
    }

    // If user pasted a direct YouTube link or video ID, play it immediately without any API key
    const directId = extractYouTubeId(clean)
    if (directId) {
      const customTrack = {
        id: directId,
        title: `Video YouTube (${directId})`,
        channel: 'Diputar langsung dari link YouTube',
        duration: '',
        thumbnail: `https://i.ytimg.com/vi/${directId}/hqdefault.jpg`
      }
      if (!tracks.value.some((t) => t.id === directId)) {
        tracks.value = [customTrack, ...tracks.value]
      }
      return customTrack
    }

    if (!hasApiKey.value) {
      const q = clean.toLowerCase()
      const filtered = curatedChristmasTracks.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.channel.toLowerCase().includes(q)
      )
      tracks.value = filtered.length ? filtered : [...curatedChristmasTracks]
      return null
    }

    loading.value = true
    try {
      const searchUrl = new URL('https://www.googleapis.com/youtube/v3/search')
      searchUrl.searchParams.set('part', 'snippet')
      searchUrl.searchParams.set('type', 'video')
      searchUrl.searchParams.set('maxResults', '9')
      searchUrl.searchParams.set('videoEmbeddable', 'true')
      searchUrl.searchParams.set('q', `${clean} christmas song`)
      searchUrl.searchParams.set('key', apiKey)

      const res = await fetch(searchUrl.toString())
      if (!res.ok) {
        throw new Error(`YouTube API error (${res.status})`)
      }
      const data = await res.json()
      const items = (data.items || []).filter((item) => item.id?.videoId)

      tracks.value = items.map((item) => ({
        id: item.id.videoId,
        title: item.snippet.title,
        channel: item.snippet.channelTitle,
        duration: '',
        thumbnail:
          item.snippet.thumbnails?.high?.url ||
          item.snippet.thumbnails?.medium?.url ||
          item.snippet.thumbnails?.default?.url
      }))

      if (!tracks.value.length) {
        error.value = 'Tidak ada video ditemukan untuk kata kunci tersebut.'
      }
    } catch (err) {
      error.value = `Gagal memuat dari YouTube API: ${err.message}. Menampilkan playlist kurasi sebagai cadangan.`
      tracks.value = [...curatedChristmasTracks]
    } finally {
      loading.value = false
    }
  }

  function youtubeSearchUrl(query) {
    const q = (query || lastQuery.value || 'christmas songs playlist').trim()
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`
  }

  return {
    hasApiKey,
    loading,
    error,
    tracks,
    lastQuery,
    searchSongs,
    youtubeSearchUrl
  }
}
