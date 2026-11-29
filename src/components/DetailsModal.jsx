import Modal from './Modal'
import { CRITERIA, STATUS_WANT } from '../constants'
import { calcRating, fmt } from '../lib/rating'
import { Heart } from './Icons'

const fmtDate = (d) => (d ? new Date(d + 'T00:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }) : '')

export default function DetailsModal({ entry: e, onClose, onEdit, onDelete }) {
  const showRating = e.status !== STATUS_WANT
  return (
    <Modal onClose={onClose}>
      <div className="grid gap-6 p-5 pt-14 sm:grid-cols-[220px_1fr] sm:p-8">
        <div>
          <div className="aspect-[2/3] overflow-hidden rounded-2xl border border-white/10 bg-raised">
            {e.poster_url && <img src={e.poster_url} alt="" className="h-full w-full object-cover" />}
          </div>
        </div>
        <div className="min-w-0">
          <div className="flex items-start gap-3">
            <h2 className="flex-1 text-2xl font-extrabold leading-tight">{e.title}</h2>
            {e.favorite && <Heart on className="mt-1 h-6 w-6 text-rose" />}
          </div>
          <p className="mt-1 text-sm text-mute">
            {[e.year, e.type, e.season && `сезон: ${e.season}`, e.status].filter(Boolean).join(', ')}
          </p>
          {e.watched_at && <p className="text-sm text-mute">Просмотрено: {fmtDate(e.watched_at)}</p>}

          {showRating && (
            <div className="mt-5 space-y-2.5">
              {CRITERIA.map((c) => (
                <div key={c.key} className="flex items-center gap-3 text-sm">
                  <span className="w-24 text-mute">{c.label}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-raised"><div className="h-full rounded-full bg-violet" style={{ width: `${e[c.key] * 10}%` }} /></div>
                  <span className="w-5 text-right font-bold">{e[c.key]}</span>
                </div>
              ))}
              <div className="flex items-baseline gap-2 pt-2"><span className="text-3xl font-extrabold text-rose">{fmt(calcRating(e))}</span><span className="text-sm text-mute">общий рейтинг</span></div>
            </div>
          )}

          {(e.genres?.length > 0 || e.tags?.length > 0) && (
            <div className="mt-5 flex flex-wrap gap-2">
              {e.genres?.map((g) => <span key={g} className="chip">{g}</span>)}
              {e.tags?.map((t) => <span key={t} className="chip text-teal">#{t}</span>)}
            </div>
          )}
          {e.notes && <div className="mt-5"><h3 className="mb-1 text-sm font-bold text-mute">Мои заметки</h3><p className="whitespace-pre-wrap text-sm leading-relaxed">{e.notes}</p></div>}
          {e.overview && <div className="mt-5"><h3 className="mb-1 text-sm font-bold text-mute">Описание</h3><p className="text-sm leading-relaxed text-ink/80">{e.overview}</p></div>}

          <div className="mt-7 flex gap-3">
            <button className="btn-primary flex-1" onClick={() => onEdit(e)}>Редактировать</button>
            <button className="btn-danger" onClick={() => { if (confirm('Удалить запись «' + e.title + '»?')) onDelete(e) }}>Удалить</button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
