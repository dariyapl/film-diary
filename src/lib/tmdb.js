import { TMDB_GENRES } from '../constants'

const KEY = import.meta.env.VITE_TMDB_API_KEY
const IMG = 'https://image.tmdb.org/t/p/w500'

export const tmdbEnabled = Boolean(KEY)

// Ищет фильмы и сериалы по названию. Бросает ошибку, если TMDB недоступен.
export async function searchTmdb(query) {
  if (!KEY) throw new Error('no key')
  const url = `https://api.themoviedb.org/3/search/multi?api_key=${KEY}&language=ru-RU&include_adult=false&query=${encodeURIComponent(query)}`
  const res = await fetch(url)
  if (!res.ok) throw new Error('tmdb ' + res.status)
  const data = await res.json()
  return (data.results || [])
    .filter((r) => r.media_type === 'movie' || r.media_type === 'tv')
    .slice(0, 8)
    .map((r) => {
      const ids = r.genre_ids || []
      let type = r.media_type === 'tv' ? 'Сериал' : 'Фильм'
      if (ids.includes(16)) type = r.original_language === 'ja' ? 'Аниме' : 'Мультфильм'
      const date = r.release_date || r.first_air_date || ''
      return {
        id: r.id,
        title: r.title || r.name,
        year: date ? Number(date.slice(0, 4)) : '',
        poster: r.poster_path ? IMG + r.poster_path : '',
        type,
        genres: [...new Set(ids.map((i) => TMDB_GENRES[i]).filter(Boolean))],
        overview: r.overview || '',
      }
    })
}
