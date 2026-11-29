import EntryForm from '../components/EntryForm'
import { Back } from '../components/Icons'

export default function EditPage({ entry, entries, user, onSave, onBack }) {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-5 sm:px-6">
      <header className="mb-6 flex items-center gap-3">
        <button onClick={onBack} aria-label="Назад" className="btn-ghost !p-2.5"><Back /></button>
        <h1 className="text-xl font-extrabold">{entry ? 'Редактирование' : 'Новая запись'}</h1>
      </header>
      <EntryForm initial={entry} entries={entries} user={user} onSave={onSave} onCancel={onBack} />
    </div>
  )
}
