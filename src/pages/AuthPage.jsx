import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Film } from '../components/Icons'

const ruError = (m = '') => {
  if (/invalid login/i.test(m)) return 'Неверная почта или пароль'
  if (/already registered/i.test(m)) return 'Эта почта уже зарегистрирована — попробуйте войти'
  if (/password/i.test(m)) return 'Пароль слишком короткий (минимум 6 символов)'
  if (/email not confirmed/i.test(m)) return 'Подтвердите почту по ссылке из письма'
  if (/fetch|network/i.test(m)) return 'Нет связи с сервером. Можно продолжить без регистрации'
  return 'Не получилось: ' + m
}

export default function AuthPage({ onGuest }) {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState({ text: '', ok: false })

  async function submit(e) {
    e.preventDefault()
    if (!supabase) return setMsg({ text: 'Supabase не настроен. Продолжите без регистрации.', ok: false })
    setBusy(true); setMsg({ text: '', ok: false })
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        if (!data.session) setMsg({ text: 'Готово! Проверьте почту и подтвердите адрес, затем войдите.', ok: true })
      }
    } catch (err) { setMsg({ text: ruError(err.message), ok: false }) }
    setBusy(false)
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-5">
      <div className="pop glass w-full max-w-sm rounded-3xl p-7">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 rounded-2xl bg-violet/15 p-3 text-violet"><Film className="h-8 w-8" /></div>
          <h1 className="text-2xl font-extrabold">Дневник кино</h1>
          <p className="mt-1 text-sm text-mute">Всё, что вы посмотрели, в одном месте</p>
        </div>
        <div className="mb-5 grid grid-cols-2 rounded-xl bg-raised p-1 text-sm font-semibold">
          {[['login', 'Вход'], ['signup', 'Регистрация']].map(([k, l]) => (
            <button key={k} onClick={() => { setMode(k); setMsg({ text: '' }) }} className={`rounded-lg py-2 transition ${mode === k ? 'bg-violet text-[#14121f]' : 'text-mute'}`}>{l}</button>
          ))}
        </div>
        <form onSubmit={submit} className="space-y-3">
          <input className="field" type="email" required placeholder="Электронная почта" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="field" type="password" required minLength={6} placeholder="Пароль (от 6 символов)" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} />
          {msg.text && <p className={`text-sm ${msg.ok ? 'text-teal' : 'text-rose'}`}>{msg.text}</p>}
          <button className="btn-primary w-full" disabled={busy}>{busy ? 'Подождите…' : mode === 'login' ? 'Войти' : 'Создать аккаунт'}</button>
        </form>
        <button onClick={onGuest} className="btn-ghost mt-3 w-full">Продолжить без регистрации</button>
        <p className="mt-4 text-center text-xs text-mute">Без регистрации записи хранятся только на этом устройстве.</p>
      </div>
    </div>
  )
}
