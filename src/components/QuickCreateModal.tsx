import { X } from 'lucide-react'
import { type FormEvent, useMemo, useState } from 'react'
import { MICRO_NICHES } from '../data/catalog'
import { PARENT_NICHE_MAP } from '../data/parentNiches'

interface QuickCreateModalProps {
  initialMicroSlug?: string
  onClose: () => void
  onCreate: (payload: {
    microSlug: string
    businessName: string
    city: string
    state: string
    phone: string
  }) => void
}

export function QuickCreateModal({ initialMicroSlug, onClose, onCreate }: QuickCreateModalProps) {
  const [query, setQuery] = useState('')
  const [microSlug, setMicroSlug] = useState(initialMicroSlug || MICRO_NICHES[0]?.slug || '')
  const [businessName, setBusinessName] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [phone, setPhone] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return MICRO_NICHES
    return MICRO_NICHES.filter((m) => {
      const parent = PARENT_NICHE_MAP[m.parent]?.name.toLowerCase() ?? ''
      return m.name.toLowerCase().includes(q) || parent.includes(q) || m.slug.includes(q)
    })
  }, [query])

  const selected = MICRO_NICHES.find((m) => m.slug === microSlug) ?? filtered[0] ?? MICRO_NICHES[0]

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!selected) return
    onCreate({
      microSlug: selected.slug,
      businessName: businessName.trim() || selected.bizName,
      city: city.trim() || selected.city,
      state: state.trim() || selected.state,
      phone: phone.trim() || selected.phone,
    })
  }

  return (
    <div className="st-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="qc-title">
      <form className="st-modal" onSubmit={submit}>
        <div className="st-modal-head">
          <h2 id="qc-title">New 60-Second Demo</h2>
          <button type="button" className="st-btn st-btn-icon" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <div className="st-field">
          <label htmlFor="qc-search">Filter 200 micro-niches</label>
          <input
            id="qc-search"
            className="st-input"
            placeholder="e.g. metal roof, ev charger, barber, sewer..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              const q = e.target.value.trim().toLowerCase()
              const first = MICRO_NICHES.find(
                (m) =>
                  m.name.toLowerCase().includes(q) ||
                  PARENT_NICHE_MAP[m.parent]?.name.toLowerCase().includes(q),
              )
              if (first) setMicroSlug(first.slug)
            }}
          />
        </div>

        <div className="st-field">
          <label htmlFor="qc-niche">
            Micro-niche <span>{filtered.length} shown</span>
          </label>
          <select
            id="qc-niche"
            className="st-select"
            value={selected?.slug ?? ''}
            onChange={(e) => setMicroSlug(e.target.value)}
          >
            {filtered.map((m) => (
              <option key={m.slug} value={m.slug}>
                {PARENT_NICHE_MAP[m.parent]?.name} — {m.name}
              </option>
            ))}
          </select>
        </div>

        <div className="st-field">
          <label htmlFor="qc-biz">Prospect business name</label>
          <input
            id="qc-biz"
            className="st-input"
            placeholder={selected?.bizName ?? 'Business name'}
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
          />
        </div>

        <div className="st-grid-2">
          <div className="st-field">
            <label htmlFor="qc-city">City</label>
            <input
              id="qc-city"
              className="st-input"
              placeholder={selected?.city ?? 'City'}
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
          <div className="st-field">
            <label htmlFor="qc-state">State</label>
            <input
              id="qc-state"
              className="st-input"
              placeholder={selected?.state ?? 'ST'}
              value={state}
              onChange={(e) => setState(e.target.value)}
            />
          </div>
        </div>

        <div className="st-field">
          <label htmlFor="qc-phone">Phone</label>
          <input
            id="qc-phone"
            className="st-input"
            placeholder={selected?.phone ?? '(555) 555-0199'}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" className="st-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="st-btn st-btn-accent">
            Create & Open Studio
          </button>
        </div>
      </form>
    </div>
  )
}
