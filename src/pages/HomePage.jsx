import { useMemo, useState } from 'react'
import EntryCard from '../components/EntryCard'
import DetailsModal from '../components/DetailsModal'
import Filters, { emptyFilters } from '../components/Filters'
import { Search, Sliders, Gear, Plus, Film } from '../components/Icons'
import { calcRating } from '../lib/rating'

export default function HomePage({ entries, loading, online, onAdd, onEdit, onDelete, onFav, onSettings }) {
  const [q, setQ] = useState('')
  const [f, setF] = useState(emptyFilters)
  const [showF, setShowF] = useState(false)
  const [open, setOpen] = useState(null)

  const allGenres = useMemo(() => [...new Set(entries.flatMap((e) => e.genres || []))].sort(), [entries])
  const allTags = useMemo(() => [...new Set(entries.flatMap((e) => e.tags || []))].sort(), [entries])

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    const any = (sel, vals) => !sel.length || sel.some((x) => vals.includes(x))
    const res = entries.filter((e) =>
      (!s || [e.title, e.notes, ...(e.tags || [])].join(' ').toLowerCase().includes(s)) &&
      any(f.types, [e.type]) && any(f.statuses, [e.status]) &&
      any(f.genres, e.genres || []) && any(f.tags, e.tags || []) &&
      (!f.fav || e.favorite) &&
      (!f.yFrom || (e.year && e.year >= +f.yFrom)) && (!f.yTo || (e.year && e.year <= +f.yTo)))
    const [key, dir] = f.sort.split('_')
    const val = { watched: (e) => e.watched_at || '', rating: calcRating, title: (e) => e.title.toLowerCase(), year: (e) => e.year || 0 }[key]
    res.sort((a, b) => { const x = val(a), y = val(b); return (x > y ? 1 : x < y ? -1 : 0) * (dir === 'asc' ? 1 : -1) })
    return res
  }, [entries, q, f])

  const activeCount = f.types.length + f.statuses.length + f.genres.length + f.tags.length + (f.fav ? 1 : 0) + (f.yFrom ? 1 : 0) + (f.yTo ? 1 : 0)
  const current = open && entries.find((e) => e.id === open)

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6">
      <header className="mb-5 flex items-center gap-3">
        <h1 className="flex-1 text-2xl font-extrabold">Дневник кино</h1>
        {!online && <span className="rounded-full bg-rose/10 px-3 py-1 text-xs font-semibold text-rose">офлайн</span>}
        <button onClick={onSettings} aria-label="Настройки" className="btn-ghost !p-2.5"><Gear /></button>
      </header>

      <div className="mb-4 flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-mute" />
          <input className="field !pl-11" placeholder="Поиск по названию, заметкам, тегам" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <button onClick={() => setShowF(!showF)} className={`btn-ghost relative ${showF ? '!border-violet/60' : ''}`}>
          <Sliders /><span className="hidden sm:inline">Фильтры</span>
          {activeCount > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-violet text-[11px] font-extrabold text-[#14121f]">{activeCount}</span>}
        </button>
      </div>
      {showF && <div className="mb-5"><Filters f={f} setF={setF} allGenres={allGenres} allTags={allTags} /></div>}

      {loading && !entries.length ? (
        <p className="py-20 text-center text-mute">Загружаю…</p>
      ) : entries.length === 0 ? (
        <div className="flex flex-col items-center py-20 text-center">
          <div className="mb-4 rounded-3xl bg-violet/10 p-6 text-violet"><Film className="h-14 w-14" /></div>
          <h2 className="text-xl font-extrabold">Здесь пока пусто</h2>
          <p className="mt-1 max-w-xs text-sm text-mute">Добавьте первый фильм или сериал — найдите его по названию, и постер с описанием подставятся сами.</p>
          <button onClick={onAdd} className="btn-primary mt-5"><Plus className="h-5 w-5" />Добавить запись</button>
        </div>
      ) : list.length === 0 ? (
        <div className="py-20 text-center"><p className="font-bold">Ничего не найдено</p><p className="mt-1 text-sm text-mute">Попробуйте изменить запрос или сбросить фильтры.</p>
          <button className="btn-ghost mt-4" onClick={() => { setQ(''); setF(emptyFilters) }}>Сбросить всё</button></div>
      ) : (
        <>
          <p className="mb-3 text-sm text-mute">Записей: {list.length}{list.length !== entries.length && ` из ${entries.length}`}</p>
          <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {list.map((e) => <EntryCard key={e.id} entry={e} onOpen={(x) => setOpen(x.id)} onFav={onFav} />)}
          </div>
        </>
      )}

      <button onClick={onAdd} aria-label="Добавить" className="fixed bottom-5 right-5 z-30 rounded-full bg-violet p-4 text-[#14121f] shadow-[0_10px_30px_rgba(155,140,242,.45)] transition hover:scale-105 active:scale-95" style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>
        <Plus className="h-6 w-6" />
      </button>

      {current && <DetailsModal entry={current} onClose={() => setOpen(null)} onEdit={(e) => { setOpen(null); onEdit(e) }} onDelete={(e) => { setOpen(null); onDelete(e) }} />}
    </div>
  )
}
