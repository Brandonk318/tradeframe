import { Copy, Eye, Plus, Search, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { HelperAvatar } from '../components/HelperAvatar'
import { PictureAsset } from '../components/PictureAsset'
import { CATALOG_COUNTS, MICRO_NICHES, MICRO_NICHES_BY_PARENT, pickPhotosForSpec } from '../data/catalog'
import { PARENT_NICHES } from '../data/parentNiches'
import { THEMES } from '../data/themes'
import { type HelperAvatarKind, resolveHelperProfile, TOTAL_AVATAR_ARCHETYPES } from '../services/helperAvatars'
import type { BusinessCategory, ParentNicheId } from '../types/site'

interface CatalogPageProps {
  onPreviewNiche: (slug: string) => void
  onCloneNiche: (slug: string) => void
  onNotify: (msg: string) => void
}

const PARADE_MASCOTS: { kind: HelperAvatarKind; label: string; slug: string }[] = [
  { kind: 'pipe', label: 'Pip · Repiping', slug: 'whole-home-repiping' },
  { kind: 'ladder', label: 'Rung · Gutters', slug: 'seamless-aluminum-gutters' },
  { kind: 'ev-plug', label: 'Volt · EV Chargers', slug: 'ev-charger-install' },
  { kind: 'welder-mask', label: 'Arc · Iron Gates', slug: 'custom-iron-driveway-gates' },
  { kind: 'trowel', label: 'Notch · Tile', slug: 'curbless-walk-in-showers' },
  { kind: 'sourdough-loaf', label: 'Crust · Bakery', slug: 'sourdough-micro-bakery' },
  { kind: 'barber-clipper', label: 'Clip · Barbers', slug: 'skin-fade-beard-shop' },
]

export function CatalogPage({ onPreviewNiche, onCloneNiche, onNotify }: CatalogPageProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'all' | BusinessCategory>('all')
  const [activeParent, setActiveParent] = useState<'all' | ParentNicheId>('all')

  const visibleParents = useMemo(() => {
    const q = query.trim().toLowerCase()
    return PARENT_NICHES.filter((p) => {
      if (category !== 'all' && p.category !== category) return false
      if (activeParent !== 'all' && p.id !== activeParent) return false
      if (!q) return true
      if (p.name.toLowerCase().includes(q)) return true
      return (MICRO_NICHES_BY_PARENT[p.id] ?? []).some(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.bizName.toLowerCase().includes(q) ||
          m.headline.toLowerCase().includes(q) ||
          m.services.some(([sn]) => sn.toLowerCase().includes(q)),
      )
    })
  }, [query, category, activeParent])

  const filteredByParent = useMemo(() => {
    const q = query.trim().toLowerCase()
    const map = new Map<ParentNicheId, typeof MICRO_NICHES>()
    for (const p of visibleParents) {
      const items = (MICRO_NICHES_BY_PARENT[p.id] ?? []).filter((m) => {
        if (!q || p.name.toLowerCase().includes(q)) return true
        return (
          m.name.toLowerCase().includes(q) ||
          m.bizName.toLowerCase().includes(q) ||
          m.headline.toLowerCase().includes(q) ||
          m.services.some(([sn]) => sn.toLowerCase().includes(q))
        )
      })
      if (items.length) map.set(p.id, items)
    }
    return map
  }, [visibleParents, query])

  const shownCount = useMemo(() => {
    let total = 0
    filteredByParent.forEach((arr) => {
      total += arr.length
    })
    return total
  }, [filteredByParent])

  const contractorParents = PARENT_NICHES.filter((p) => p.category === 'contractor')
  const smallBizParents = PARENT_NICHES.filter((p) => p.category === 'small-biz')

  const copyNicheLink = (slug: string, name: string) => {
    const base = window.location.href.split('#')[0]
    const url = `${base}#niche=${encodeURIComponent(slug)}`
    void navigator.clipboard?.writeText(url).then(
      () => onNotify(`Copied clean demo link for ${name}`),
      () => onNotify(url),
    )
  }

  return (
    <div className="st-page">
      <div className="st-masthead">
        <div>
          <span className="st-masthead-kicker">
            <Sparkles size={12} aria-hidden="true" />
            {CATALOG_COUNTS.parents} Parent Niches × 5 · {TOTAL_AVATAR_ARCHETYPES} Trade Mascots · GPU 3D Depth
          </span>
          <h1>Blueprint Catalog</h1>
          <p>
            <strong>{CATALOG_COUNTS.micro}</strong> fast micro-niche sites ({CATALOG_COUNTS.contractorMicro}{' '}
            contractors · {CATALOG_COUNTS.smallBizMicro} small business) — each with a custom object-character AI helper and 3D motion.
          </p>
        </div>

        <div className="st-parade" aria-label="Featured micro-niche mascot helpers">
          {PARADE_MASCOTS.map((m) => (
            <button
              key={m.slug}
              type="button"
              className="st-parade-chip"
              onClick={() => onPreviewNiche(m.slug)}
              title={`Preview ${m.label}`}
            >
              <HelperAvatar kind={m.kind} size={34} />
              <span>{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="st-toolbar">
        <div className="st-search-wrap">
          <Search size={15} className="st-search-icon" aria-hidden="true" />
          <input
            className="st-input"
            type="search"
            placeholder="Search repiping, gutter, metal roof, epoxy, barber, sauna..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search micro-niches"
          />
        </div>
        <div className="st-seg" role="group" aria-label="Filter category">
          <button
            type="button"
            aria-pressed={category === 'all'}
            onClick={() => {
              setCategory('all')
              setActiveParent('all')
            }}
          >
            All ({CATALOG_COUNTS.micro})
          </button>
          <button
            type="button"
            aria-pressed={category === 'contractor'}
            onClick={() => {
              setCategory('contractor')
              setActiveParent('all')
            }}
          >
            Contractors ({CATALOG_COUNTS.contractorMicro})
          </button>
          <button
            type="button"
            aria-pressed={category === 'small-biz'}
            onClick={() => {
              setCategory('small-biz')
              setActiveParent('all')
            }}
          >
            Small Biz ({CATALOG_COUNTS.smallBizMicro})
          </button>
        </div>
        <span className="st-mono" style={{ marginLeft: 'auto' }}>
          {shownCount} / {CATALOG_COUNTS.micro} shown
        </span>
      </div>

      <div className="st-catalog-layout">
        <aside className="st-parent-rail" aria-label="40 parent niches">
          <button
            type="button"
            className="st-parent-btn"
            aria-current={activeParent === 'all' ? 'true' : undefined}
            onClick={() => setActiveParent('all')}
          >
            <span>All 40 Niches</span>
            <span>{CATALOG_COUNTS.micro}</span>
          </button>

          {category !== 'small-biz' ? (
            <>
              <div className="st-parent-group-lbl">Contractors ({contractorParents.length})</div>
              {contractorParents.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="st-parent-btn"
                  aria-current={activeParent === p.id ? 'true' : undefined}
                  onClick={() => setActiveParent(p.id)}
                >
                  <span>{p.name}</span>
                  <span>{(MICRO_NICHES_BY_PARENT[p.id] ?? []).length}</span>
                </button>
              ))}
            </>
          ) : null}

          {category !== 'contractor' ? (
            <>
              <div className="st-parent-group-lbl">Small Business ({smallBizParents.length})</div>
              {smallBizParents.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="st-parent-btn"
                  aria-current={activeParent === p.id ? 'true' : undefined}
                  onClick={() => setActiveParent(p.id)}
                >
                  <span>{p.name}</span>
                  <span>{(MICRO_NICHES_BY_PARENT[p.id] ?? []).length}</span>
                </button>
              ))}
            </>
          ) : null}
        </aside>

        <div>
          {visibleParents.length === 0 ? (
            <div className="st-panel">
              <p className="st-mono">No micro-niches match “{query}”.</p>
            </div>
          ) : (
            visibleParents.map((parent) => {
              const items = filteredByParent.get(parent.id) ?? []
              if (!items.length) return null
              const allSiblings = MICRO_NICHES_BY_PARENT[parent.id] ?? []
              return (
                <section className="st-cat-section" key={parent.id}>
                  <div className="st-cat-sec-head">
                    <h2>{parent.name}</h2>
                    <span className="st-mono">{items.length} / 5 micro-niches</span>
                  </div>
                  <div className="st-cat-grid">
                    {items.map((spec) => {
                      const sibIdx = Math.max(0, allSiblings.findIndex((s) => s.slug === spec.slug))
                      const photos = pickPhotosForSpec(spec, sibIdx)
                      const theme = THEMES[spec.theme]
                      const swatches = theme.swatches
                      const helper = resolveHelperProfile(spec.slug, spec.parent, spec.name, spec.bizName)
                      return (
                        <article
                          className="st-niche-card st-card-lift"
                          key={spec.slug}
                          style={{ ['--tf-accent' as string]: theme.accent }}
                        >
                          <div className="st-niche-thumb" onClick={() => onPreviewNiche(spec.slug)}>
                            <PictureAsset photoRef={photos.hero.ref} alt={spec.name} />
                            <span className="st-swatches" aria-hidden="true">
                              <i style={{ background: swatches[0] }} />
                              <i style={{ background: swatches[1] }} />
                              <i style={{ background: swatches[2] }} />
                            </span>
                            <span className="st-card-mascot" title={`${helper.mascotName} — ${helper.objectLabel}`}>
                              <HelperAvatar kind={helper.kind} size={32} animated={false} />
                            </span>
                          </div>
                          <div className="st-niche-body">
                            <h3>{spec.name}</h3>
                            <div className="st-niche-meta">
                              {spec.bizName} · ${spec.avgJobUsd.toLocaleString('en-US')} avg
                            </div>
                            <div className="st-niche-sig">
                              {helper.mascotName} ({helper.objectLabel.replace(' Helper', '')}) · {spec.heroVariant}
                            </div>
                            <div className="st-niche-acts">
                              <button
                                type="button"
                                className="st-btn st-btn-sm"
                                onClick={() => onPreviewNiche(spec.slug)}
                                title="Preview full-screen"
                              >
                                <Eye size={13} />
                                View
                              </button>
                              <button
                                type="button"
                                className="st-btn st-btn-sm st-btn-primary"
                                onClick={() => onCloneNiche(spec.slug)}
                              >
                                <Plus size={13} />
                                Use
                              </button>
                              <button
                                type="button"
                                className="st-btn st-btn-sm st-btn-icon"
                                style={{ flex: 'none' }}
                                onClick={() => copyNicheLink(spec.slug, spec.name)}
                                aria-label={`Copy direct link for ${spec.name}`}
                                title="Copy clean #niche= link"
                              >
                                <Copy size={13} />
                              </button>
                            </div>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                </section>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
