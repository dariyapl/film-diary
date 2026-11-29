import { Heart, Film } from './Icons'
import { calcRating, fmt } from '../lib/rating'
import { STATUS_WANT } from '../constants'

export default function EntryCard({ entry: e, onOpen, onFav }) {
  return (
    <div className="group relative">
      <button onClick={() => onOpen(e)} className="block w-full text-left">
        <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-white/10 bg-surface shadow-lg transition duration-300 group-hover:-translate-y-1 group-hover:border-violet/40 group-hover:shadow-[0_12px_32px_rgba(155,140,242,.18)]">
          {e.poster_url
            ? <img src={e.poster_url} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            : <div className="flex h-full items-center justify-center text-mute/50"><Film className="h-10 w-10" /></div>}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-2.5 pt-10">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold">
              <span className="rounded-full bg-white/15 px-2 py-0.5 backdrop-blur">{e.status}</span>
            </div>
          </div>
          {e.status !== STATUS_WANT && (
            <div className="glass absolute left-2 top-2 rounded-full px-2.5 py-1 text-xs font-extrabold text-rose">★ {fmt(calcRating(e))}</div>
          )}
          {e._pending && <div className="absolute bottom-12 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] text-mute">не синхронизировано</div>}
        </div>
        <div className="mt-2.5 px-0.5">
          <div className="line-clamp-2 text-sm font-bold leading-snug">{e.title}</div>
          <div className="mt-0.5 text-xs text-mute">{[e.year, e.type].filter(Boolean).join(', ')}</div>
        </div>
      </button>
      <button onClick={() => onFav(e)} aria-label="Любимое" className={`glass absolute right-2 top-2 rounded-full p-1.5 transition ${e.favorite ? 'text-rose' : 'text-white/70 hover:text-rose'}`}>
        <Heart on={e.favorite} className="h-4 w-4" />
      </button>
    </div>
  )
}
