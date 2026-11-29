import { supabase } from './supabaseClient'

// Уменьшает картинку до 500px по ширине (экономит бесплатное место) → Blob (JPEG)
export function compressImage(file, maxW = 500) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, maxW / img.width)
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * k)
      c.height = Math.round(img.height * k)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      c.toBlob((b) => (b ? resolve(b) : reject(new Error('blob'))), 'image/jpeg', 0.82)
      URL.revokeObjectURL(img.src)
    }
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}

const toDataUrl = (blob) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob) })

// Вошедший пользователь → Supabase Storage; гость (или ошибка сети) → data-URL в localStorage
export async function uploadPoster(file, user) {
  const blob = await compressImage(file)
  if (user && supabase) {
    try {
      const path = `${user.id}/${crypto.randomUUID()}.jpg`
      const { error } = await supabase.storage.from('posters').upload(path, blob, { contentType: 'image/jpeg' })
      if (error) throw error
      return supabase.storage.from('posters').getPublicUrl(path).data.publicUrl
    } catch (e) { console.warn('Загрузка в Storage не удалась, сохраняю локально', e) }
  }
  return toDataUrl(blob)
}
