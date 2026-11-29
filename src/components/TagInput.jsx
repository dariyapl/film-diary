import { useState } from 'react'
import { Close } from './Icons'

// Свободный ввод тегов (Enter или запятая) с подсказками из уже использованных
export default function TagInput({ value, onChange, suggestions }) {
  const [text, setText] = useState('')
  const add = (t) => {
    const v = t.trim().toLowerCase()
    if (v && !value.includes(v)) onChange([...value, v])
    setText('')
  }
  const hints = suggestions.filter((s) => !value.includes(s) && s.includes(text.trim().toLowerCase())).slice(0, 8)
  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-2">
        {value.map((t) => (
          <span key={t} className="chip chip-on gap-1.5">#{t}
            <button type="button" aria-label={`Убрать ${t}`} onClick={() => onChange(value.filter((x) => x !== t))}><Close className="h-3.5 w-3.5" /></button>
          </span>
        ))}
      </div>
      <input className="field" value={text} placeholder="Введите тег и нажмите Enter" onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(text) } }} onBlur={() => add(text)} />
      {hints.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {hints.map((h) => <button type="button" key={h} className="chip" onMouseDown={(e) => e.preventDefault()} onClick={() => add(h)}>+ {h}</button>)}
        </div>
      )}
    </div>
  )
}
