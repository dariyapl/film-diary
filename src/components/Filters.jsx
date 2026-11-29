import ChipSelect from './ChipSelect'
import { TYPES, STATUSES, SORTS } from '../constants'

export const emptyFilters = { types: [], genres: [], tags: [], statuses: [], fav: false, yFrom: '', yTo: '', sort: 'watched_desc' }

// Все фильтры комбинируются через «И»; внутри мультивыбора — «ИЛИ»
export default function Filters({ f, setF, allGenres, allTags }) {
  const set = (k, v) => setF({ ...f, [k]: v })
  return (
    <div className="glass pop space-y-5 rounded-2xl p-4 sm:p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">Сортировка</label>
          <select className="field" value={f.sort} onChange={(e) => set('sort', e.target.value)}>{SORTS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}</select></div>
        <div><label className="label">Год выхода</label>
          <div className="flex items-center gap-2">
            <input className="field" type="number" placeholder="от" value={f.yFrom} onChange={(e) => set('yFrom', e.target.value)} />
            <span className="text-mute">—</span>
            <input className="field" type="number" placeholder="до" value={f.yTo} onChange={(e) => set('yTo', e.target.value)} /></div></div>
      </div>
      <div><label className="label">Тип</label><ChipSelect options={TYPES} value={f.types} onChange={(v) => set('types', v)} /></div>
      <div><label className="label">Статус</label><ChipSelect options={STATUSES} value={f.statuses} onChange={(v) => set('statuses', v)} /></div>
      {allGenres.length > 0 && <div><label className="label">Жанр</label><ChipSelect options={allGenres} value={f.genres} onChange={(v) => set('genres', v)} /></div>}
      {allTags.length > 0 && <div><label className="label">Теги</label><ChipSelect options={allTags} value={f.tags} onChange={(v) => set('tags', v)} /></div>}
      <div className="flex items-center justify-between">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
          <input type="checkbox" className="h-4 w-4 accent-[#9b8cf2]" checked={f.fav} onChange={(e) => set('fav', e.target.checked)} />Только любимые
        </label>
        <button className="btn-ghost" onClick={() => setF(emptyFilters)}>Сбросить</button>
      </div>
    </div>
  )
}
