import { useEffect, useState } from 'react'
import { Eye, FileText, LockKeyhole, Trash2, UploadCloud } from 'lucide-react'
import { deleteDocument, getDocuments, saveDocument } from '../utils/storage'

const categories = ['Passport', 'Visa', 'Aadhaar / ID', 'Ticket', 'Insurance', 'Hotel Proof', 'Emergency Contact', 'Other']
const VAULT_HASH_KEY = 'travelmate-document-vault-password-hash'

function toBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

async function hashPassword(password) {
  const text = `travelmate-vault:${password}`
  if (window.crypto?.subtle) {
    const buffer = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
    return Array.from(new Uint8Array(buffer)).map((byte) => byte.toString(16).padStart(2, '0')).join('')
  }
  return btoa(text)
}

export default function DocumentVault({ toast }) {
  const [docs, setDocs] = useState([])
  const [category, setCategory] = useState('Passport')
  const [note, setNote] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const [hasPassword, setHasPassword] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    setHasPassword(Boolean(localStorage.getItem(VAULT_HASH_KEY)))
  }, [])

  useEffect(() => {
    if (unlocked) setDocs(getDocuments())
  }, [unlocked])

  async function createPassword() {
    setError('')
    if (password.length < 4) {
      setError('Use at least 4 characters for demo vault password.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    localStorage.setItem(VAULT_HASH_KEY, await hashPassword(password))
    setHasPassword(true)
    setUnlocked(true)
    setPassword('')
    setConfirmPassword('')
    toast?.('Document vault password created on this device.')
  }

  async function unlockVault() {
    setError('')
    const stored = localStorage.getItem(VAULT_HASH_KEY)
    if (!stored || stored !== await hashPassword(password)) {
      setError('Wrong vault password.')
      return
    }
    setUnlocked(true)
    setPassword('')
    toast?.('Document vault unlocked.')
  }

  async function handleUpload(event) {
    const file = event.target.files?.[0]
    if (!file) return

    const maxSize = 4 * 1024 * 1024
    if (file.size > maxSize) {
      toast?.('File too large for demo vault. Keep it below 4 MB.')
      event.target.value = ''
      return
    }

    const dataUrl = await toBase64(file)
    try {
      const saved = saveDocument({
        name: file.name,
        type: file.type || 'unknown',
        size: file.size,
        category,
        note,
        dataUrl
      })
      setDocs((old) => [saved, ...old].slice(0, 20))
      setNote('')
      event.target.value = ''
      toast?.('Document saved locally behind your vault password.')
    } catch {
      toast?.('Storage full. Use a smaller file or delete older documents.')
    }
  }

  function remove(id) {
    const updated = deleteDocument(id)
    setDocs(updated)
    toast?.('Document removed from local vault.')
  }

  if (!unlocked) {
    return (
      <section className="mt-8 glass rounded-3xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="badge"><LockKeyhole size={14} /> Password protected document vault</span>
            <h2 className="mt-3 text-2xl font-black text-white">Safety Mode Important Documents</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">
              Set a manual password before opening the local document vault. This is a demo password gate on this device; production should encrypt files before storage.
            </p>
          </div>
          <span className="rounded-2xl border border-yellow-400/20 bg-yellow-400/10 px-4 py-3 text-sm font-bold text-yellow-100">Local-only · no cloud upload</span>
        </div>

        <div className="mt-5 grid gap-4 rounded-2xl border border-slate-700/70 bg-slate-950/60 p-4 sm:grid-cols-2">
          <label className="text-sm font-bold text-cyan-100">
            <span className="mb-2 block">{hasPassword ? 'Enter vault password' : 'Create vault password'}</span>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Manual password" />
          </label>
          {!hasPassword && (
            <label className="text-sm font-bold text-cyan-100">
              <span className="mb-2 block">Confirm password</span>
              <input className="input" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm password" />
            </label>
          )}
          {error && <p className="rounded-xl border border-red-400/25 bg-red-500/10 p-3 text-sm font-bold text-red-100 sm:col-span-2">{error}</p>}
          <button className="btn-primary inline-flex items-center justify-center gap-2 sm:col-span-2" onClick={hasPassword ? unlockVault : createPassword}>
            <Eye size={18} /> {hasPassword ? 'Unlock document vault' : 'Create password and unlock'}
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="mt-8 glass rounded-3xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="badge"><LockKeyhole size={14} /> Password protected local document vault</span>
          <h2 className="mt-3 text-2xl font-black text-white">Safety Mode Important Documents</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">
            Save emergency documents in this browser for demo/offline use: passport, visa, ID, tickets, insurance and hotel proof. A manual password is required before viewing documents.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-2xl border border-yellow-400/20 bg-yellow-400/10 px-4 py-3 text-sm font-bold text-yellow-100">Demo limit: 4 MB per file</span>
          <button className="btn-soft" onClick={() => setUnlocked(false)}>Lock vault</button>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[0.45fr_0.55fr]">
        <div className="rounded-2xl border border-slate-700/70 bg-slate-950/60 p-4">
          <label className="block text-sm font-bold text-slate-300">
            <span className="mb-2 block">Document category</span>
            <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="mt-4 block text-sm font-bold text-slate-300">
            <span className="mb-2 block">Short note</span>
            <input className="input" placeholder="Example: Passport front page" value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          <label className="btn-primary mt-4 inline-flex cursor-pointer items-center gap-2">
            <UploadCloud size={18} /> Upload PDF/Image
            <input className="hidden" type="file" accept="image/*,.pdf" onChange={handleUpload} />
          </label>
          <p className="mt-4 text-xs leading-5 text-slate-400">
            Demo security: access is password-gated on this device. Production version should encrypt document bytes with the password before storage.
          </p>
        </div>

        <div className="grid gap-3">
          {docs.length === 0 ? (
            <div className="rounded-2xl border border-slate-700/70 bg-slate-950/60 p-5 text-sm text-slate-400">No documents saved yet.</div>
          ) : docs.map((doc) => (
            <div key={doc.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-700/70 bg-slate-950/60 p-4">
              <div className="flex min-w-0 items-start gap-3">
                <FileText className="mt-1 shrink-0 text-cyan-300" size={20} />
                <div className="min-w-0">
                  <h3 className="truncate font-black text-white">{doc.name}</h3>
                  <p className="text-sm text-slate-400">{doc.category} · {(doc.size / 1024).toFixed(1)} KB · {doc.note || 'No note'}</p>
                  <p className="text-xs text-slate-500">Saved {new Date(doc.timestamp).toLocaleString()}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <a className="btn-soft" href={doc.dataUrl} download={doc.name}>Download</a>
                <button className="btn-danger inline-flex items-center gap-2" onClick={() => remove(doc.id)}><Trash2 size={16} />Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
