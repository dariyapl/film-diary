import { useRef, useState } from 'react'
import { uploadPoster } from '../lib/image'

export default function PosterField({ value, onChange, user }) {
  const fileRef = useRef()
  const [busy, setBusy] = useState(false)
  const onFile = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    setBusy(true)
    try { onChange(await uploadPoster(f, user)) } catch { alert('Не удалось обработать картинку') }
    setBusy(false)
    e.target.value = ''
  }
  return (
    <div className="flex gap-4">
      <div className="aspect-[2/3] w-28 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-raised">
        {value ? <img src={value} alt="Постер" className="h-full w-full object-cover" onError={(e) => (e.currentTarget.style.opacity = 0.2)} />
          : <div className="flex h-full items-center justify-center px-2 text-center text-xs text-mute">Нет постера</div>}
      </div>
      <div className="flex-1 space-y-2.5">
        <input className="field" placeholder="Ссылка на картинку (URL)" value={value?.startsWith('data:') ? '' : value || ''} onChange={(e) => onChange(e.target.value)} />
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
        <div className="flex gap-2">
          <button type="button" className="btn-ghost" disabled={busy} onClick={() => fileRef.current.click()}>{busy ? 'Загрузка…' : 'Загрузить файл'}</button>
          {value && <button type="button" className="btn-ghost" onClick={() => onChange('')}>Убрать</button>}
        </div>
      </div>
    </div>
  )
}
