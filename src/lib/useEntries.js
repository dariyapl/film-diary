import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './supabaseClient'

// Хранилище записей.
//  • гость — только localStorage
//  • вошедший — Supabase + кэш в localStorage; если сети нет, изменения копятся и отправляются позже
const FIELDS = ['id', 'title', 'poster_url', 'year', 'type', 'genres', 'tags', 'watched_at', 'season',
  'r_story', 'r_actors', 'r_visual', 'r_sound', 'r_atmosphere', 'favorite', 'notes', 'overview', 'status', 'created_at']

const pick = (e, uid) => {
  const o = {}
  FIELDS.forEach((k) => { if (e[k] !== undefined) o[k] = e[k] })
  o.user_id = uid
  return o
}
const readJSON = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }

export function useEntries(user) {
  const uid = user?.id
  const cacheKey = uid ? `diary_cache_${uid}` : 'diary_guest'
  const delKey = `diary_del_${uid}`
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [online, setOnline] = useState(true)
  const ref = useRef([])

  const commit = useCallback((list) => {
    ref.current = list
    setEntries(list)
    try { localStorage.setItem(cacheKey, JSON.stringify(list)) } catch { /* кэш переполнен */ }
  }, [cacheKey])

  const sync = useCallback(async () => {
    if (!uid || !supabase) return
    try {
      const dels = readJSON(delKey, [])
      if (dels.length) {
        const { error } = await supabase.from('entries').delete().in('id', dels)
        if (error) throw error
        localStorage.removeItem(delKey)
      }
      const pending = ref.current.filter((e) => e._pending)
      if (pending.length) {
        const { error } = await supabase.from('entries').upsert(pending.map((e) => pick(e, uid)))
        if (error) throw error
      }
      const { data, error } = await supabase.from('entries').select('*').order('created_at', { ascending: false })
      if (error) throw error
      commit(data)
      setOnline(true)
    } catch (err) {
      console.warn('Supabase недоступен, работаем с кэшем', err)
      setOnline(false)
    }
  }, [uid, delKey, commit])

  useEffect(() => {
    setLoading(true)
    ref.current = readJSON(cacheKey, [])
    setEntries(ref.current)
    sync().finally(() => setLoading(false))
  }, [cacheKey, sync])

  const save = async (entry) => {
    const isNew = !entry.id
    const e = { ...entry, id: entry.id || crypto.randomUUID(), created_at: entry.created_at || new Date().toISOString() }
    const next = isNew ? [e, ...ref.current] : ref.current.map((x) => (x.id === e.id ? e : x))
    if (!uid || !supabase) { commit(next); return { ok: true } }
    commit(next.map((x) => (x.id === e.id ? { ...x, _pending: true } : x)))
    try {
      const { error } = await supabase.from('entries').upsert(pick(e, uid))
      if (error) throw error
      commit(ref.current.map((x) => (x.id === e.id ? { ...x, _pending: undefined } : x)))
      setOnline(true)
      return { ok: true }
    } catch {
      setOnline(false)
      return { ok: true, offline: true }
    }
  }

  const remove = async (id) => {
    commit(ref.current.filter((x) => x.id !== id))
    if (!uid || !supabase) return
    try {
      const { error } = await supabase.from('entries').delete().eq('id', id)
      if (error) throw error
    } catch {
      localStorage.setItem(delKey, JSON.stringify([...readJSON(delKey, []), id]))
      setOnline(false)
    }
  }

  // Импорт из JSON: добавляет записи; id, которые уже есть, получают новый id
  const importMany = async (list) => {
    const have = new Set(ref.current.map((e) => e.id))
    const fresh = list
      .filter((e) => e && e.title)
      .map((e) => ({ ...e, id: e.id && !have.has(e.id) ? e.id : crypto.randomUUID(), created_at: e.created_at || new Date().toISOString() }))
    if (!fresh.length) return 0
    const ids = new Set(fresh.map((f) => f.id))
    const merged = [...fresh, ...ref.current]
    if (!uid || !supabase) { commit(merged); return fresh.length }
    commit(merged.map((x) => (ids.has(x.id) ? { ...x, _pending: true } : x)))
    await sync()
    return fresh.length
  }

  return { entries, loading, online, save, remove, importMany, sync }
}
