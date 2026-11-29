import { useState } from 'react'
import ChipSelect from './ChipSelect'
import TagInput from './TagInput'
import PosterField from './PosterField'
import { CRITERIA, TYPES, STATUSES, DEFAULT_GENRES, DEFAULT_TAGS } from '../constants'
import { calcRating, fmt } from '../lib/rating'
import { searchTmdb, tmdbEnabled } from '../lib/tmdb'

const blank = () => ({
  title: '', poster_url: '', year: '', type: 'Фильм', genres: [], tags: [],
  watched_at: new Date().toISOString().slice(0, 10), season: '',
  r_story: 5, r_actors: 5, r_visual: 5, r_sound: 5, r_atmosphere: 5,
  favorite: false, notes: '', overview: '', status: 'Просмотрено',
})

export default function EntryForm({ initial, entries, user, onSave, onCancel }) {
  const [f, setF] = useState(() => ({ ...blank(), ...initial, year: initial?.year ?? '', season: initial?.season ?? '' }))
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [msg, setMsg] = useState('')
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }))

  const usedGenres = entries.flatMap((e) => e.genres || [])
  const genreOptions = [...new Set([...DEFAULT_GENRES, ...usedGenres, ...f.genres])]
  const tagSuggestions = [...new Set([...DEFAULT_TAGS, ...entries.flatMap((e) => e.tags || [])])]

  async function find() {
    if (!f.title.trim()) { setMsg('Сначала введите название'); return }
    setSearching(true); setMsg(''); setResults([])
    try {
      const r = await searchTmdb(f.title.trim())
      setResults(r)
      if (!r.length) setMsg('Ничего не найдено — заполните поля вручную.')
    } catch {
      setMsg(tmdbEnabled ? 'Поиск сейчас недоступен — заполните поля вручную.' : 'Ключ TMDB не задан — заполните поля вручную.')
    }
    setSearching(false)
  }

  // Автозаполнение: всё, что подставилось, можно изменить или стереть
  const pickResult = (r) => {
    setF((p) => ({
      ...p, title: r.title, poster_url: r.poster || p.poster_url, year: r.year || p.year,
      type: r.type, genres: r.genres.length ? r.genres : p.genres, overview: r.overview || p.overview,
    }))
    setResults([])
  }

  async function submit(ev) {
    ev.preventDefault()
    if (!f.title.trim()) { setMsg('Название обязательно'); return }
    setSaving(true)
    const { ratingTmp, _pending, user_id, ...clean } = f // общий рейтинг в данные не пишем — считается автоматически
    await onSave({ ...clean, title: f.title.trim(), year: f.year === '' ? null : Number(f.year), season: f.season || null, watched_at: f.watched_at || null })
    setSaving(false)
  }

  const showSeason = f.type === 'Сериал' || f.type === 'Аниме'

  return (
    <form onSubmit={submit} className="space-y-6 pb-28">
      <section>
        <label className="label">Название *</label>
        <div className="flex gap-2">
          <input className="field" value={f.title} placeholder="Например, Во все тяжкие" onChange={(e) => set('title', e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); find() } }} />
          <button type="button" className="btn-primary shrink-0" onClick={find} disabled={searching}>{searching ? 'Ищу…' : 'Найти информацию'}</button>
        </div>
        {msg && <p className="mt-2 text-sm text-rose">{msg}</p>}
        {results.length > 0 && (
          <div className="glass pop mt-3 max-h-80 overflow-y-auto rounded-2xl p-2">
            {results.map((r) => (
              <button type="button" key={r.id + r.type} onClick={() => pickResult(r)} className="flex w-full gap-3 rounded-xl p-2 text-left hover:bg-white/10">
                <div className="h-20 w-14 shrink-0 overflow-hidden rounded-lg bg-raised">{r.poster && <img src={r.poster} alt="" className="h-full w-full object-cover" />}</div>
                <div className="min-w-0">
                  <div className="font-bold">{r.title}</div>
                  <div className="text-xs text-mute">{[r.year, r.type, r.genres.slice(0, 3).join(', ')].filter(Boolean).join(', ')}</div>
                  <div className="mt-1 line-clamp-2 text-xs text-mute/80">{r.overview}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      <section><label className="label">Постер</label><PosterField value={f.poster_url} onChange={(v) => set('poster_url', v)} user={user} /></section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">Год выхода</label>
          <div className="flex gap-2">
            <input className="field" type="number" min="1880" max="2100" value={f.year} onChange={(e) => set('year', e.target.value)} />
            <button type="button" className="btn-ghost shrink-0" onClick={find}>Найти в интернете</button>
          </div></div>
        <div><label className="label">Дата просмотра</label><input className="field" type="date" value={f.watched_at || ''} onChange={(e) => set('watched_at', e.target.value)} /></div>
        <div><label className="label">Тип</label>
          <select className="field" value={f.type} onChange={(e) => set('type', e.target.value)}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
        <div><label className="label">Статус</label>
          <select className="field" value={f.status} onChange={(e) => set('status', e.target.value)}>{STATUSES.map((t) => <option key={t}>{t}</option>)}</select></div>
        {showSeason && (
          <div className="sm:col-span-2"><label className="label">Сезон</label>
            <div className="flex gap-2">
              <input className="field" placeholder="Номер сезона, например 2" value={f.season} onChange={(e) => set('season', e.target.value)} />
              <button type="button" className="btn-ghost shrink-0" onClick={() => set('season', 'все сезоны')}>Все сезоны</button>
            </div></div>
        )}
      </section>

      <section><label className="label">Жанры</label>
        <ChipSelect options={genreOptions} value={f.genres} onChange={(v) => set('genres', v)} onAddNew={() => {}} placeholder="Добавить свой жанр и нажать Enter" /></section>
      <section><label className="label">Теги</label><TagInput value={f.tags} onChange={(v) => set('tags', v)} suggestions={tagSuggestions} /></section>

      <section className="glass space-y-4 rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-bold">Оценки</h3>
          <div className="text-right"><div className="text-3xl font-extrabold leading-none text-rose">{fmt(calcRating(f))}</div><div className="text-xs text-mute">общий рейтинг (авто)</div></div>
        </div>
        {CRITERIA.map((c) => (
          <div key={c.key}>
            <div className="mb-2 flex justify-between text-sm"><span className="font-semibold text-mute">{c.label}</span><span className="font-extrabold">{f[c.key]}</span></div>
            <input type="range" min="1" max="10" step="1" value={f[c.key]} onChange={(e) => set(c.key, Number(e.target.value))} aria-label={c.label} />
          </div>
        ))}
      </section>

      <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
        <input type="checkbox" className="h-5 w-5 accent-[#ef8fb4]" checked={f.favorite} onChange={(e) => set('favorite', e.target.checked)} />Любимое
      </label>

      <section><label className="label">Заметки</label><textarea className="field min-h-32" value={f.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Что понравилось, что запомнилось…" /></section>
      <section><label className="label">Описание</label><textarea className="field min-h-24" value={f.overview} onChange={(e) => set('overview', e.target.value)} placeholder="Подставляется из TMDB, можно изменить" /></section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-bg/90 p-3 backdrop-blur-xl" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
        <div className="mx-auto flex max-w-3xl gap-3">
          <button type="button" className="btn-ghost" onClick={onCancel}>Отмена</button>
          <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving ? 'Сохраняю…' : 'Сохранить'}</button>
        </div>
      </div>
    </form>
  )
}
