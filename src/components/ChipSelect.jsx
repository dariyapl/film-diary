import { useState } from 'react'

// Мультивыбор чипами. Если передан onAddNew — можно добавить своё значение.
export default function ChipSelect({ options, value, onChange, onAddNew, placeholder = 'Добавить своё' }) {
  const [text, setText] = useState('')
  const toggle = (o) => onChange(value.includes(o) ? value.filter((v) => v !== o) : [...value, o])
  const add = () => {
    const t = text.trim()
    if (t) { onChange(value.includes(t) ? value : [...value, t]); onAddNew?.(t) }
    setText('')
  }
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button type="button" key={o} onClick={() => toggle(o)} className={`chip ${value.includes(o) ? 'chip-on' : ''}`}>{o}</button>
        ))}
      </div>
      {onAddNew && (
        <input className="field mt-3" value={text} placeholder={placeholder} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }} onBlur={add} />
      )}
    </div>
  )
}
