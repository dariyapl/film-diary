import { useEffect, useState } from 'react'
import { supabase } from './lib/supabaseClient'
import { useEntries } from './lib/useEntries'
import AuthPage from './pages/AuthPage'
import HomePage from './pages/HomePage'
import EditPage from './pages/EditPage'
import SettingsPage from './pages/SettingsPage'

export default function App() {
  const [session, setSession] = useState(undefined) // undefined = ещё проверяем
  const [guest, setGuest] = useState(() => localStorage.getItem('diary_mode') === 'guest')
  const [view, setView] = useState({ name: 'home' })
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (!supabase) { setSession(null); return }
    supabase.auth.getSession().then(({ data }) => setSession(data.session)).catch(() => setSession(null))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const user = session?.user || null
  const store = useEntries(user)

  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(''), 3500); return () => clearTimeout(t) } }, [toast])

  if (session === undefined) return <div className="flex min-h-screen items-center justify-center text-mute">Загружаю…</div>

  if (!user && !guest) return <AuthPage onGuest={() => { localStorage.setItem('diary_mode', 'guest'); setGuest(true) }} />

  const home = () => setView({ name: 'home' })
  const save = async (entry) => {
    const r = await store.save(entry)
    setToast(r.offline ? 'Сохранено на устройстве, отправится на сервер позже' : 'Сохранено')
    home()
  }

  return (
    <>
      {view.name === 'home' && (
        <HomePage {...store} onAdd={() => setView({ name: 'edit' })} onEdit={(e) => setView({ name: 'edit', entry: e })}
          onDelete={(e) => { store.remove(e.id); setToast('Запись удалена') }}
          onFav={(e) => store.save({ ...e, favorite: !e.favorite })} onSettings={() => setView({ name: 'settings' })} />
      )}
      {view.name === 'edit' && <EditPage entry={view.entry} entries={store.entries} user={user} onSave={save} onBack={home} />}
      {view.name === 'settings' && (
        <SettingsPage user={user} guest={guest} entries={store.entries} online={store.online} onBack={home}
          onImport={store.importMany} onSync={async () => { await store.sync(); setToast('Синхронизировано') }}
          onSignOut={async () => { await supabase.auth.signOut(); setGuest(false); localStorage.removeItem('diary_mode'); home() }}
          onLogin={() => { localStorage.removeItem('diary_mode'); setGuest(false); home() }} />
      )}
      {toast && <div className="pop glass fixed left-1/2 top-4 z-[60] -translate-x-1/2 rounded-full bg-surface/90 px-5 py-2.5 text-sm font-semibold">{toast}</div>}
    </>
  )
}
