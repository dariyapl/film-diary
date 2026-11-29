import { useEffect } from 'react'
import { Close } from './Icons'

export default function Modal({ onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div className="pop glass relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-surface/95 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} aria-label="Закрыть" className="absolute right-3 top-3 z-10 rounded-full bg-black/40 p-2 text-ink hover:bg-black/60"><Close className="h-5 w-5" /></button>
        {children}
      </div>
    </div>
  )
}
