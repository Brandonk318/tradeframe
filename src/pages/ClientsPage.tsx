import { Copy, Files, Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { HelperAvatar } from '../components/HelperAvatar'
import { PictureAsset } from '../components/PictureAsset'
import { PARENT_NICHE_MAP } from '../data/parentNiches'
import { THEMES } from '../data/themes'
import { resolveHelperProfile } from '../services/helperAvatars'
import { encodeDemoLink } from '../services/siteCodec'
import { type ClientSite, type PipelineStage, STAGE_META } from '../types/site'

interface ClientsPageProps {
  clients: ClientSite[]
  activeId: string
  onSelectAndEdit: (id: string) => void
  onUpdateStage: (id: string, stage: PipelineStage) => void
  onDuplicate: (id: string) => void
  onDelete: (id: string) => void
  onOpenNew: () => void
  onResetStarters: () => void
  onNotify: (msg: string) => void
}

export function ClientsPage({
  clients,
  activeId,
  onSelectAndEdit,
  onUpdateStage,
  onDuplicate,
  onDelete,
  onOpenNew,
  onResetStarters,
  onNotify,
}: ClientsPageProps) {
  const [query, setQuery] = useState('')
  const [stageFilter, setStageFilter] = useState<'all' | PipelineStage>('all')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return clients.filter((c) => {
      if (stageFilter !== 'all' && c.stage !== stageFilter) return false
      if (!q) return true
      return (
        c.businessName.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.microNicheName.toLowerCase().includes(q) ||
        PARENT_NICHE_MAP[c.parentNiche]?.name.toLowerCase().includes(q)
      )
    })
  }, [clients, query, stageFilter])

  const wonMrr = clients
    .filter((c) => c.stage === 'won')
    .reduce((sum, c) => sum + (c.interview.retainerUsd || 0), 0)

  const copyShare = (site: ClientSite) => {
    const { url, strippedLocalCount } = encodeDemoLink(site, window.location.href)
    void navigator.clipboard?.writeText(url).then(
      () =>
        onNotify(
          strippedLocalCount > 0
            ? `Copied demo link (${strippedLocalCount} local upload${strippedLocalCount > 1 ? 's' : ''} omitted — use ZIP/HTML export)`
            : `Copied zero-chrome link for ${site.businessName}`,
        ),
      () => onNotify('Could not access clipboard'),
    )
  }

  return (
    <div className="st-page">
      <div className="st-page-head">
        <div>
          <h1>Client Pipeline</h1>
          <p>
            {clients.length} saved demo{clients.length === 1 ? '' : 's'} ·{' '}
            {clients.filter((c) => c.stage === 'won').length} won ·{' '}
            <strong>${wonMrr.toLocaleString('en-US')}/mo</strong> active retainer
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {confirmReset ? (
            <>
              <button
                type="button"
                className="st-btn st-btn-danger st-btn-sm"
                onClick={() => {
                  onResetStarters()
                  setConfirmReset(false)
                }}
              >
                Confirm Reset
              </button>
              <button type="button" className="st-btn st-btn-sm" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
            </>
          ) : (
            <button type="button" className="st-btn" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={14} />
              Reset Starters
            </button>
          )}
          <button type="button" className="st-btn st-btn-accent" onClick={onOpenNew}>
            <Plus size={14} />
            60-Sec Demo
          </button>
        </div>
      </div>

      <div className="st-toolbar">
        <div className="st-search-wrap">
          <Search size={15} className="st-search-icon" aria-hidden="true" />
          <input
            className="st-input"
            type="search"
            placeholder="Filter by business, city, or trade..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          className="st-select"
          style={{ width: 'auto', minWidth: 160 }}
          aria-label="Filter pipeline stage"
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value as 'all' | PipelineStage)}
        >
          <option value="all">All stages ({clients.length})</option>
          {STAGE_META.map((st) => (
            <option key={st.id} value={st.id}>
              {st.label} ({clients.filter((c) => c.stage === st.id).length})
            </option>
          ))}
        </select>
      </div>

      <div className="st-client-grid">
        {filtered.map((site) => {
          const stage = STAGE_META.find((s) => s.id === site.stage) ?? STAGE_META[0]
          const helper = resolveHelperProfile(
            site.microNicheSlug,
            site.parentNiche,
            site.microNicheName,
            site.businessName,
          )
          return (
            <article
              className="st-client-card st-card-lift"
              key={site.id}
              data-active={site.id === activeId ? 'true' : 'false'}
              style={{ ['--tf-accent' as string]: THEMES[site.theme].accent }}
            >
              <div className="st-client-thumb" onClick={() => onSelectAndEdit(site.id)}>
                <PictureAsset photoRef={site.photos.hero.ref} alt={site.businessName} />
                <span className="st-card-mascot" title={`${helper.mascotName} — ${helper.objectLabel}`}>
                  <HelperAvatar kind={helper.kind} size={34} animated={false} />
                </span>
              </div>
              <div className="st-client-body">
                <div className="st-client-top">
                  <div>
                    <h3>{site.businessName}</h3>
                    <div className="st-niche-meta">
                      {site.microNicheName} · {site.city}, {site.state}
                    </div>
                  </div>
                  <span className={`st-pill st-pill-${stage.tone}`}>{stage.label}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <select
                    className="st-select"
                    style={{ width: 'auto', padding: '4px 8px', fontSize: 12 }}
                    aria-label={`Stage for ${site.businessName}`}
                    value={site.stage}
                    onChange={(e) => onUpdateStage(site.id, e.target.value as PipelineStage)}
                  >
                    {STAGE_META.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                  <span className="st-mono">${site.interview.retainerUsd}/mo</span>
                </div>

                <div className="st-client-acts">
                  <button
                    type="button"
                    className="st-btn st-btn-sm st-btn-primary"
                    onClick={() => onSelectAndEdit(site.id)}
                  >
                    <Pencil size={12} />
                    Edit
                  </button>
                  <button type="button" className="st-btn st-btn-sm" onClick={() => copyShare(site)}>
                    <Copy size={12} />
                    Link
                  </button>
                  <button
                    type="button"
                    className="st-btn st-btn-sm st-btn-icon"
                    onClick={() => onDuplicate(site.id)}
                    aria-label={`Duplicate ${site.businessName}`}
                    title="Duplicate"
                  >
                    <Files size={13} />
                  </button>
                  {confirmDeleteId === site.id ? (
                    <button
                      type="button"
                      className="st-btn st-btn-sm st-btn-danger"
                      onClick={() => {
                        onDelete(site.id)
                        setConfirmDeleteId(null)
                      }}
                    >
                      Delete?
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="st-btn st-btn-sm st-btn-icon"
                      disabled={clients.length <= 1}
                      onClick={() => setConfirmDeleteId(site.id)}
                      aria-label={`Delete ${site.businessName}`}
                      title="Delete"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
