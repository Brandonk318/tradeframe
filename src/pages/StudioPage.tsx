import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Maximize2,
  Monitor,
  Smartphone,
  Tablet,
  Upload,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { HelperAvatar } from '../components/HelperAvatar'
import { PictureAsset } from '../components/PictureAsset'
import { SiteRenderer } from '../components/SiteRenderer'
import { MEDIA_CATALOG } from '../data/mediaCatalog'
import { PARENT_NICHE_MAP } from '../data/parentNiches'
import { FONT_PAIR_LIST, RADIUS_MODES, THEME_LIST, THEMES } from '../data/themes'
import { resolveHelperProfile } from '../services/helperAvatars'
import { compressImageFile, saveUploadedDataUrl } from '../services/mediaStore'
import { checkCopyTightness, wordCount } from '../services/siteCodec'
import {
  ADDON_META,
  type ClientSite,
  type FontPairId,
  PHOTO_SLOT_META,
  type PhotoSlot,
  type RadiusMode,
  SECTION_LABELS,
  type SectionType,
} from '../types/site'

interface StudioPageProps {
  site: ClientSite
  onChange: (next: ClientSite) => void
  onFullScreen: () => void
  onNotify: (msg: string) => void
}

type RailTab = 'blocks' | 'style' | 'media' | 'copy'
type Viewport = 'desktop' | 'tablet' | 'mobile'

const VARIANTS: Partial<Record<SectionType, { value: string; label: string }[]>> = {
  hero: [
    { value: 'split', label: 'Split 16:10' },
    { value: 'full-bleed', label: 'Full Bleed' },
    { value: 'collage', label: 'Collage 16:11 + 4:5' },
    { value: 'framed', label: 'Framed 21:9' },
  ],
  services: [
    { value: 'ruled-ledger', label: 'Ruled Ledger' },
    { value: 'photo-cards', label: 'Photo Cards' },
    { value: 'tier-matrix', label: '4-Col Matrix' },
  ],
  gallery: [
    { value: 'bento', label: 'Bento Mix' },
    { value: 'filmstrip', label: 'Embla Filmstrip' },
    { value: 'grid-43', label: 'Grid 4:3' },
    { value: 'masonry', label: 'Masonry 4-Shot' },
  ],
}

export function StudioPage({ site, onChange, onFullScreen, onNotify }: StudioPageProps) {
  const [tab, setTab] = useState<RailTab>('blocks')
  const [vp, setVp] = useState<Viewport>('desktop')
  const [openPickerSlot, setOpenPickerSlot] = useState<PhotoSlot | null>(null)
  const [pickerScope, setPickerScope] = useState<'niche' | 'all'>('niche')

  const copyIssues = useMemo(() => checkCopyTightness(site), [site])

  const patch = (partial: Partial<ClientSite>) => {
    onChange({ ...site, ...partial, updatedAt: new Date().toISOString() })
  }

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir
    if (target < 0 || target >= site.sections.length) return
    const next = [...site.sections]
    const [item] = next.splice(idx, 1)
    next.splice(target, 0, item)
    patch({ sections: next })
  }

  const toggleSection = (idx: number) => {
    const next = site.sections.map((s, i) => (i === idx ? { ...s, enabled: !s.enabled } : s))
    patch({ sections: next })
  }

  const setVariant = (idx: number, variant: string) => {
    const next = site.sections.map((s, i) => (i === idx ? { ...s, variant } : s))
    patch({ sections: next })
  }

  const handleUpload = async (slot: PhotoSlot, file: File | null) => {
    if (!file) return
    try {
      const dataUrl = await compressImageFile(file, 1280)
      const ref = await saveUploadedDataUrl(`${site.id}-${slot}-${Date.now()}`, dataUrl)
      patch({
        photos: {
          ...site.photos,
          [slot]: { ...site.photos[slot], ref, alt: file.name.replace(/\.[^.]+$/, '') },
        },
      })
      onNotify(`Uploaded custom photo to ${slot}`)
    } catch {
      onNotify('Upload failed — try JPG, PNG, or WebP')
    }
  }

  const handleLogoUpload = async (file: File | null) => {
    if (!file) return
    try {
      const dataUrl = await compressImageFile(file, 480)
      const ref = await saveUploadedDataUrl(`${site.id}-logo-${Date.now()}`, dataUrl)
      patch({ customLogoRef: ref })
      onNotify('Uploaded custom logo')
    } catch {
      onNotify('Logo upload failed')
    }
  }

  const pickerIds = useMemo(() => {
    const parent = PARENT_NICHE_MAP[site.parentNiche]
    if (openPickerSlot === 'crew') {
      return Object.values(MEDIA_CATALOG)
        .filter((e) => e.group === 'crew')
        .map((e) => e.id)
    }
    if (pickerScope === 'niche' && parent) {
      return parent.mediaPool.filter((id) => Boolean(MEDIA_CATALOG[id]))
    }
    return Object.values(MEDIA_CATALOG)
      .filter((e) => e.group !== 'crew')
      .map((e) => e.id)
      .slice(0, 64)
  }, [openPickerSlot, pickerScope, site.parentNiche])

  return (
    <div className="st-studio">
      <aside className="st-rail" aria-label="Site editor controls">
        <div className="st-rail-tabs" role="tablist">
          {(['blocks', 'style', 'media', 'copy'] as RailTab[]).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
            >
              {t === 'copy' && copyIssues.length > 0 ? `Copy (${copyIssues.length})` : t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        <div className="st-rail-body">
          {tab === 'blocks' ? (
            <>
              <div className="st-mono">Reorder or swap variants</div>
              {site.sections.map((sec, idx) => {
                const opts = VARIANTS[sec.type]
                return (
                  <div className="st-block-row" key={sec.id} data-enabled={sec.enabled ? 'true' : 'false'}>
                    <div style={{ display: 'grid', gap: 5 }}>
                      <strong style={{ fontSize: 13 }}>{SECTION_LABELS[sec.type]}</strong>
                      {opts ? (
                        <select
                          className="st-select"
                          style={{ padding: '4px 6px', fontSize: 11.5 }}
                          aria-label={`${SECTION_LABELS[sec.type]} layout`}
                          value={sec.variant}
                          onChange={(e) => setVariant(idx, e.target.value)}
                        >
                          {opts.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      ) : null}
                    </div>
                    <div className="st-block-ctrl">
                      <button
                        type="button"
                        className="st-btn st-btn-icon"
                        disabled={idx === 0}
                        onClick={() => moveSection(idx, -1)}
                        aria-label={`Move ${SECTION_LABELS[sec.type]} up`}
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        className="st-btn st-btn-icon"
                        disabled={idx === site.sections.length - 1}
                        onClick={() => moveSection(idx, 1)}
                        aria-label={`Move ${SECTION_LABELS[sec.type]} down`}
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        className="st-btn st-btn-icon"
                        onClick={() => toggleSection(idx)}
                        aria-label={`Toggle ${SECTION_LABELS[sec.type]}`}
                      >
                        {sec.enabled ? <Eye size={13} /> : <EyeOff size={13} />}
                      </button>
                    </div>
                  </div>
                )
              })}

              <div className="st-mono" style={{ marginTop: 6 }}>
                14 Add-On Toggles (incl. 3D &amp; AI Helper)
              </div>
              {ADDON_META.map((ad) => (
                <label className="st-toggle-row" key={ad.key}>
                  <span>
                    <strong style={{ fontSize: 12.5, display: 'block' }}>{ad.label}</strong>
                    <span style={{ fontSize: 11, color: 'var(--st-muted)' }}>{ad.hint}</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={site.addons[ad.key]}
                    onChange={(e) =>
                      patch({ addons: { ...site.addons, [ad.key]: e.target.checked } })
                    }
                  />
                </label>
              ))}
            </>
          ) : null}

          {tab === 'style' ? (
            <>
              <div className="st-field">
                <label>Palette (16 curated)</label>
                <div className="st-swatch-grid">
                  {THEME_LIST.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className="st-swatch-btn"
                      aria-pressed={site.theme === t.id}
                      onClick={() => patch({ theme: t.id })}
                    >
                      <span className="st-swatch-dots" aria-hidden="true">
                        <i style={{ background: t.swatches[0] }} />
                        <i style={{ background: t.swatches[1] }} />
                        <i style={{ background: t.swatches[2] }} />
                      </span>
                      <span>{t.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="st-field">
                <label htmlFor="st-font">Font pairing (self-hosted)</label>
                <select
                  id="st-font"
                  className="st-select"
                  value={site.fontPair}
                  onChange={(e) => patch({ fontPair: e.target.value as FontPairId })}
                >
                  {FONT_PAIR_LIST.map((fp) => (
                    <option key={fp.id} value={fp.id}>
                      {fp.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="st-field">
                <label>Corner radius</label>
                <div className="st-seg">
                  {(['sharp', 'craft', 'soft'] as RadiusMode[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={site.radius === r}
                      onClick={() => patch({ radius: r })}
                    >
                      {RADIUS_MODES[r].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="st-field">
                <label>Custom logo (PNG/SVG)</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <label className="st-btn st-btn-sm" style={{ flex: 1 }}>
                    <Upload size={13} />
                    Upload Logo
                    <input
                      className="st-file-hidden"
                      type="file"
                      accept="image/png,image/svg+xml,image/webp,image/jpeg"
                      onChange={(e) => void handleLogoUpload(e.target.files?.[0] ?? null)}
                    />
                  </label>
                  {site.customLogoRef ? (
                    <button
                      type="button"
                      className="st-btn st-btn-sm"
                      onClick={() => patch({ customLogoRef: '' })}
                    >
                      Reset
                    </button>
                  ) : null}
                </div>
              </div>
            </>
          ) : null}

          {tab === 'media' ? (
            <>
              <div className="st-mono">8 multi-format slots + PNG seal</div>
              {PHOTO_SLOT_META.map((meta) => {
                const ref = site.photos[meta.slot].ref
                const entry = MEDIA_CATALOG[ref]
                const fmtBadge = ref.startsWith('idb:')
                  ? 'LOCAL UPLOAD'
                  : entry?.hasAvif
                    ? `AVIF·WEBP·JPG · ${meta.aspect}`
                    : `WEBP·JPG · ${meta.aspect}`
                const isOpen = openPickerSlot === meta.slot
                return (
                  <div className="st-media-slot" key={meta.slot}>
                    <div className="st-media-slot-top">
                      <div className="st-media-slot-img">
                        <PictureAsset photoRef={ref} alt={meta.label} />
                      </div>
                      <div style={{ display: 'grid', gap: 4 }}>
                        <strong style={{ fontSize: 12.5 }}>{meta.label}</strong>
                        <span className="st-mono" style={{ fontSize: 9.5 }}>
                          {fmtBadge}
                        </span>
                        <div style={{ display: 'flex', gap: 5 }}>
                          <button
                            type="button"
                            className="st-btn st-btn-sm"
                            onClick={() => setOpenPickerSlot(isOpen ? null : meta.slot)}
                          >
                            {isOpen ? 'Close' : 'Swap'}
                          </button>
                          <label className="st-btn st-btn-sm">
                            <Upload size={11} />
                            File
                            <input
                              className="st-file-hidden"
                              type="file"
                              accept="image/*"
                              onChange={(e) => void handleUpload(meta.slot, e.target.files?.[0] ?? null)}
                            />
                          </label>
                        </div>
                      </div>
                    </div>

                    {isOpen ? (
                      <div style={{ display: 'grid', gap: 6 }}>
                        {meta.slot !== 'crew' ? (
                          <div className="st-seg">
                            <button
                              type="button"
                              aria-pressed={pickerScope === 'niche'}
                              onClick={() => setPickerScope('niche')}
                            >
                              This Trade
                            </button>
                            <button
                              type="button"
                              aria-pressed={pickerScope === 'all'}
                              onClick={() => setPickerScope('all')}
                            >
                              More Trades
                            </button>
                          </div>
                        ) : null}
                        <div className="st-media-picker">
                          {pickerIds.map((pid) => (
                            <button
                              key={pid}
                              type="button"
                              aria-pressed={ref === pid}
                              onClick={() => {
                                patch({
                                  photos: {
                                    ...site.photos,
                                    [meta.slot]: {
                                      ref: pid,
                                      alt: MEDIA_CATALOG[pid]?.alt ?? meta.label,
                                    },
                                  },
                                })
                                setOpenPickerSlot(null)
                              }}
                            >
                              <img src={`./media/p/${pid}.jpg`} alt={MEDIA_CATALOG[pid]?.alt ?? ''} loading="lazy" />
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                )
              })}
            </>
          ) : null}

          {tab === 'copy' ? (
            <>
              {copyIssues.length === 0 ? (
                <div className="st-alert st-alert-good">Tight copy · 0 AI buzzwords · 0 bloated lines.</div>
              ) : (
                <div className="st-alert">
                  {copyIssues.length} copy nudge{copyIssues.length === 1 ? '' : 's'}:{' '}
                  {copyIssues.slice(0, 3).map((i) => `${i.field} (${i.message})`).join(' · ')}
                </div>
              )}

              <div className="st-field">
                <label htmlFor="cp-biz">Business name</label>
                <input
                  id="cp-biz"
                  className="st-input"
                  value={site.businessName}
                  onChange={(e) => patch({ businessName: e.target.value })}
                />
              </div>
              <div className="st-grid-2">
                <div className="st-field">
                  <label htmlFor="cp-city">City</label>
                  <input
                    id="cp-city"
                    className="st-input"
                    value={site.city}
                    onChange={(e) => patch({ city: e.target.value })}
                  />
                </div>
                <div className="st-field">
                  <label htmlFor="cp-st">State</label>
                  <input
                    id="cp-st"
                    className="st-input"
                    value={site.state}
                    onChange={(e) => patch({ state: e.target.value })}
                  />
                </div>
              </div>
              <div className="st-field">
                <label htmlFor="cp-phone">Phone</label>
                <input
                  id="cp-phone"
                  className="st-input"
                  value={site.phone}
                  onChange={(e) => patch({ phone: e.target.value })}
                />
              </div>
              <div className="st-field">
                <label htmlFor="cp-lic">License / Proof</label>
                <input
                  id="cp-lic"
                  className="st-input"
                  value={site.license}
                  onChange={(e) => patch({ license: e.target.value })}
                />
              </div>
              <div className="st-field">
                <label htmlFor="cp-h1">
                  Headline <span className="st-mono">{wordCount(site.headline)}/7w</span>
                </label>
                <input
                  id="cp-h1"
                  className="st-input"
                  value={site.headline}
                  onChange={(e) => patch({ headline: e.target.value })}
                />
              </div>
              <div className="st-field">
                <label htmlFor="cp-sub">
                  Subhead <span className="st-mono">{wordCount(site.subhead)}/14w</span>
                </label>
                <input
                  id="cp-sub"
                  className="st-input"
                  value={site.subhead}
                  onChange={(e) => patch({ subhead: e.target.value })}
                />
              </div>
              <div className="st-grid-2">
                <div className="st-field">
                  <label htmlFor="cp-cta1">Primary CTA</label>
                  <input
                    id="cp-cta1"
                    className="st-input"
                    value={site.primaryCta}
                    onChange={(e) => patch({ primaryCta: e.target.value })}
                  />
                </div>
                <div className="st-field">
                  <label htmlFor="cp-hrs">Hours</label>
                  <input
                    id="cp-hrs"
                    className="st-input"
                    value={site.hours}
                    onChange={(e) => patch({ hours: e.target.value })}
                  />
                </div>
              </div>
              <div className="st-grid-2">
                <div className="st-field">
                  <label htmlFor="cp-cb">Compare Left</label>
                  <input
                    id="cp-cb"
                    className="st-input"
                    value={site.compareBeforeLabel}
                    onChange={(e) => patch({ compareBeforeLabel: e.target.value })}
                  />
                </div>
                <div className="st-field">
                  <label htmlFor="cp-ca">Compare Right</label>
                  <input
                    id="cp-ca"
                    className="st-input"
                    value={site.compareAfterLabel}
                    onChange={(e) => patch({ compareAfterLabel: e.target.value })}
                  />
                </div>
              </div>
              <div className="st-field">
                <label htmlFor="cp-em">Urgent top strip</label>
                <input
                  id="cp-em"
                  className="st-input"
                  value={site.emergencyText}
                  onChange={(e) => patch({ emergencyText: e.target.value })}
                />
              </div>
            </>
          ) : null}
        </div>
      </aside>

      <div className="st-canvas-col">
        <div className="st-canvas-bar">
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              ['--tf-accent' as string]: THEMES[site.theme].accent,
            }}
          >
            <HelperAvatar
              kind={
                resolveHelperProfile(
                  site.microNicheSlug,
                  site.parentNiche,
                  site.microNicheName,
                  site.businessName,
                ).kind
              }
              size={28}
              animated={false}
            />
            <span className="st-mono">
              {site.businessName} · {site.microNicheName} ·{' '}
              {
                resolveHelperProfile(
                  site.microNicheSlug,
                  site.parentNiche,
                  site.microNicheName,
                  site.businessName,
                ).mascotName
              }{' '}
              AI
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="st-seg" role="group" aria-label="Preview viewport">
              <button type="button" aria-pressed={vp === 'desktop'} onClick={() => setVp('desktop')} aria-label="Desktop">
                <Monitor size={14} />
              </button>
              <button type="button" aria-pressed={vp === 'tablet'} onClick={() => setVp('tablet')} aria-label="Tablet">
                <Tablet size={14} />
              </button>
              <button type="button" aria-pressed={vp === 'mobile'} onClick={() => setVp('mobile')} aria-label="Mobile">
                <Smartphone size={14} />
              </button>
            </div>
            <button type="button" className="st-btn st-btn-sm" onClick={onFullScreen}>
              <Maximize2 size={13} />
              Full Screen
            </button>
          </div>
        </div>

        <div className="st-canvas-scroll">
          <div className="st-preview-frame" data-vp={vp}>
            <SiteRenderer key={site.id} site={site} />
          </div>
        </div>
      </div>
    </div>
  )
}
