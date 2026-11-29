import { useRef, useState } from 'react'
import { Back } from '../components/Icons'
import { supabase } from '../lib/supabaseClient'

export default function SettingsPage({ user, guest, entries, online, onBack, onImport, onSync, onSignOut, onLogin }) {
  const fileRef = useRef()
  const [msg, setMsg] = useState('')

  const exportJson = () => {
    const clean = entries.map(({ _pending, user_id, ...e }) => e)
    const blob = new Blob([JSON.stringify(clean, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `film-diary-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const importJson = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      if (!Array.isArray(data)) throw new Error()
      const n = await onImport(data)
      setMsg(`Импортировано записей: ${n}`)
    } catch { setMsg('Не удалось прочитать файл. Нужен JSON, сохранённый через «Экспорт».') }
    e.target.value = ''
  }

  return (
    <div className="mx-auto max-w-xl px-4 pt-5 sm:px-6">
      <header className="mb-6 flex items-center gap-3">
        <button onClick={onBack} aria-label="Назад" className="btn-ghost !p-2.5"><Back /></button>
        <h1 className="text-xl font-extrabold">Настройки</h1>
      </header>
      <div className="space-y-4">
        <section className="glass rounded-2xl p-5">
          <h2 className="font-bold">Аккаунт</h2>
          {user ? (<>
            <p className="mt-1 text-sm text-mute">Вы вошли как {user.email}</p>
            <p className={`mt-1 text-sm ${online ? 'text-teal' : 'text-rose'}`}>{online ? 'Синхронизация работает' : 'Сервер недоступен, данные сохраняются на устройстве'}</p>
            <div className="mt-4 flex gap-3">
              <button className="btn-ghost" onClick={onSync}>Синхронизировать</button>
              <button className="btn-danger" onClick={onSignOut}>Выйти</button>
            </div>
          </>) : (<>
            <p className="mt-1 text-sm text-mute">Гостевой режим: записи хранятся только в этом браузере. Очистка данных браузера удалит их — делайте экспорт.</p>
            {supabase && <button className="btn-primary mt-4" onClick={onLogin}>Войти или зарегистрироваться</button>}
          </>)}
        </section>
        <section className="glass rounded-2xl p-5">
          <h2 className="font-bold">Резервная копия</h2>
          <p className="mt-1 text-sm text-mute">Записей: {entries.length}. Экспорт сохраняет всё в один файл, импорт добавляет записи из такого файла (удобно перенести гостевые записи в аккаунт: сначала экспорт, потом вход и импорт).</p>
          <div className="mt-4 flex gap-3">
            <button className="btn-ghost" onClick={exportJson}>Экспорт в JSON</button>
            <button className="btn-ghost" onClick={() => fileRef.current.click()}>Импорт из JSON</button>
            <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={importJson} />
          </div>
          {msg && <p className="mt-3 text-sm text-teal">{msg}</p>}
        </section>
        <p className="px-1 text-xs text-mute">Данные о фильмах предоставлены TMDB. Этот продукт использует API TMDB, но не одобрен и не сертифицирован TMDB.</p>
      </div>
    </div>
  )
}
