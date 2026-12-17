import { ArrowUpRight, Calendar, CheckCircle2, MapPin, Phone, Plus, ShieldCheck } from 'lucide-react'
import { type CSSProperties, type FormEvent, useMemo, useState } from 'react'
import { FONT_PAIRS, RADIUS_MODES, THEMES } from '../data/themes'
import type { ClientSite, PhotoSlot, SectionConfig } from '../types/site'
import { CompareSlider } from './CompareSlider'
import { FilmstripGallery } from './FilmstripGallery'
import { PictureAsset } from './PictureAsset'
import { TradeLogo } from './TradeLogo'

interface SiteRendererProps {
  site: ClientSite
  standalone?: boolean
}

const CURRENT_YEAR = new Date().getFullYear()

function telHref(phone: string): string {
  const digits = (phone ?? '').replace(/[^+\d]/g, '')
  return digits ? `tel:${digits}` : '#tf-quote'
}

function safeExternal(url: string): string {
  const trimmed = (url ?? '').trim()
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return ''
}

function parsePrice(price: string): number {
  const m = (price ?? '').replace(/,/g, '').match(/\d+/)
  return m ? Number(m[0]) : 350
}

export function SiteRenderer({ site, standalone = false }: SiteRendererProps) {
  const [selectedServiceIdx, setSelectedServiceIdx] = useState(0)
  const [scopeMultiplier, setScopeMultiplier] = useState(1)
  const [openFaq, setOpenFaq] = useState<string | null>(site.faqs[0]?.id ?? null)
  const [submittedName, setSubmittedName] = useState('')
  const [formName, setFormName] = useState('')
  const [formPhone, setFormPhone] = useState('')
  const [formNote, setFormNote] = useState('')

  const styleVars = useMemo<CSSProperties>(() => {
    const t = THEMES[site.theme]
    const f = FONT_PAIRS[site.fontPair]
    const r = RADIUS_MODES[site.radius]
    return {
      ['--tf-bg' as string]: t.bg,
      ['--tf-surface' as string]: t.surface,
      ['--tf-surface-alt' as string]: t.surfaceAlt,
      ['--tf-ink' as string]: t.ink,
      ['--tf-muted' as string]: t.muted,
      ['--tf-rule' as string]: t.rule,
      ['--tf-accent' as string]: t.accent,
      ['--tf-accent-ink' as string]: t.accentInk,
      ['--tf-font-display' as string]: f.display,
      ['--tf-font-body' as string]: f.body,
      ['--tf-font-mono' as string]: f.mono,
      ['--tf-display-weight' as string]: String(f.displayWeight),
      ['--tf-display-track' as string]: f.displayTracking,
      ['--tf-r-sm' as string]: r.sm,
      ['--tf-r-md' as string]: r.md,
      ['--tf-r-lg' as string]: r.lg,
    }
  }, [site.theme, site.fontPair, site.radius])

  const estBase = parsePrice(site.services[selectedServiceIdx]?.price ?? '350')
  const estLow = Math.round(estBase * scopeMultiplier * 0.9)
  const estHigh = Math.round(estBase * scopeMultiplier * 1.25)
  const bookingHref = safeExternal(site.interview.bookingUrl) || '#tf-quote'
  const googleHref = safeExternal(site.interview.googleUrl)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!formName.trim() || !formPhone.trim()) return
    setSubmittedName(formName.trim())
    setFormName('')
    setFormPhone('')
    setFormNote('')
  }

  const a = site.addons
  const stampSrc = `./media/stamps/${site.stampNiche}.png`
  const serviceSlots: PhotoSlot[] = ['g1', 'g2', 'g3', 'inset']

  const renderProofTags = (invert = false) => {
    const items = [
      a.licenseRibbon ? site.license : '',
      a.financingBadge ? 'Monthly financing' : '',
      a.bilingualBadge ? 'Se habla Español' : '',
    ].filter(Boolean)
    if (!items.length) return null
    return (
      <div className={invert ? 'tf-tags tf-tags-inv' : 'tf-tags'}>
        {items.map((item) => (
          <span className="tf-tag" key={item}>
            <ShieldCheck size={12} aria-hidden="true" />
            {item}
          </span>
        ))}
      </div>
    )
  }

  const renderHeroActions = (invert = false) => (
    <div className="tf-actions">
      <a className="tf-btn tf-btn-primary" href="#tf-quote">
        {site.primaryCta}
        <ArrowUpRight size={15} aria-hidden="true" />
      </a>
      <a className={invert ? 'tf-btn tf-btn-ghost-inv' : 'tf-btn'} href={telHref(site.phone)}>
        <Phone size={14} aria-hidden="true" />
        {site.secondaryCta} {site.phone}
      </a>
      {a.bookingLink ? (
        <a
          className={invert ? 'tf-btn tf-btn-ghost-inv' : 'tf-btn'}
          href={bookingHref}
          target={bookingHref.startsWith('http') ? '_blank' : undefined}
          rel={bookingHref.startsWith('http') ? 'noopener noreferrer' : undefined}
        >
          <Calendar size={14} aria-hidden="true" />
          Book
        </a>
      ) : null}
    </div>
  )

  const renderSection = (sec: SectionConfig) => {
    if (!sec.enabled) return null

    if (sec.type === 'hero') {
      const eyebrow = `${site.microNicheName} · ${site.city}, ${site.state}`
      if (sec.variant === 'full-bleed') {
        return (
          <section className="tf-hero-bleed" key={sec.id}>
            <div className="tf-hero-bleed-bg">
              <PictureAsset photoRef={site.photos.hero.ref} alt={site.photos.hero.alt} eager />
            </div>
            <div className="tf-hero-bleed-scrim" aria-hidden="true" />
            <div className="tf-wrap tf-hero-bleed-in">
              <p className="tf-mono tf-mono-inv">{eyebrow}</p>
              <h1 className="tf-h1 tf-h1-inv">{site.headline}</h1>
              <p className="tf-sub tf-sub-inv">{site.subhead}</p>
              {renderHeroActions(true)}
              {renderProofTags(true)}
            </div>
          </section>
        )
      }

      if (sec.variant === 'collage') {
        return (
          <section className="tf-sec tf-hero-sec" key={sec.id}>
            <div className="tf-wrap tf-hero-collage">
              <div className="tf-hero-copy">
                <p className="tf-mono">{eyebrow}</p>
                <h1 className="tf-h1">{site.headline}</h1>
                <p className="tf-sub">{site.subhead}</p>
                {renderHeroActions()}
                {renderProofTags()}
              </div>
              <div className="tf-frame tf-ratio-1611">
                <PictureAsset photoRef={site.photos.hero.ref} alt={site.photos.hero.alt} eager />
              </div>
              <div className="tf-frame tf-ratio-45">
                <PictureAsset photoRef={site.photos.inset.ref} alt={site.photos.inset.alt} eager />
              </div>
            </div>
          </section>
        )
      }

      if (sec.variant === 'framed') {
        return (
          <section className="tf-sec tf-hero-sec" key={sec.id}>
            <div className="tf-wrap tf-hero-framed">
              <div className="tf-hero-framed-top">
                <div>
                  <p className="tf-mono">{eyebrow}</p>
                  <h1 className="tf-h1">{site.headline}</h1>
                </div>
                <div>
                  <p className="tf-sub tf-sub-tight">{site.subhead}</p>
                  {renderHeroActions()}
                </div>
              </div>
              <div className="tf-frame tf-ratio-219 tf-rel">
                <PictureAsset photoRef={site.photos.hero.ref} alt={site.photos.hero.alt} eager />
                {a.showStamp ? (
                  <div className="tf-stamp-badge">
                    <img src={stampSrc} alt={`${site.businessName} trade seal`} width={74} height={74} />
                  </div>
                ) : null}
              </div>
              {renderProofTags()}
            </div>
          </section>
        )
      }

      // Default: split
      return (
        <section className="tf-sec tf-hero-sec" key={sec.id}>
          <div className="tf-wrap tf-hero-split">
            <div className="tf-hero-copy">
              <p className="tf-mono">{eyebrow}</p>
              <h1 className="tf-h1">{site.headline}</h1>
              <p className="tf-sub">{site.subhead}</p>
              {renderHeroActions()}
              {renderProofTags()}
            </div>
            <div className="tf-frame tf-ratio-1610 tf-rel">
              <PictureAsset photoRef={site.photos.hero.ref} alt={site.photos.hero.alt} eager />
              {a.showStamp ? (
                <div className="tf-stamp-badge">
                  <img src={stampSrc} alt={`${site.businessName} trade seal`} width={78} height={78} />
                </div>
              ) : null}
            </div>
          </div>
        </section>
      )
    }

    if (sec.type === 'stats') {
      return (
        <section className="tf-stats-sec" key={sec.id} aria-label="Key metrics">
          <div className="tf-wrap tf-stats-grid">
            {site.stats.map((st, idx) => (
              <div className="tf-stat" key={`${st.label}-${idx}`}>
                <div className="tf-stat-val">{st.value}</div>
                <div className="tf-mono">{st.label}</div>
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (sec.type === 'services') {
      return (
        <section className="tf-sec" id="tf-services" key={sec.id}>
          <div className="tf-wrap">
            <div className="tf-sec-head">
              <div>
                <p className="tf-mono">Services</p>
                <h2 className="tf-h2">Clear scope. Flat rates.</h2>
              </div>
              <span className="tf-mono">{site.hours}</span>
            </div>

            {sec.variant === 'photo-cards' ? (
              <div className="tf-svc-cards">
                {site.services.map((svc, idx) => {
                  const slot = serviceSlots[idx % serviceSlots.length]
                  return (
                    <article className="tf-card" key={svc.id}>
                      <div className="tf-ratio-1610 tf-card-media">
                        <PictureAsset photoRef={site.photos[slot].ref} alt={svc.name} />
                      </div>
                      <div className="tf-card-body">
                        <h3 className="tf-h3">{svc.name}</h3>
                        <p className="tf-muted">{svc.line}</p>
                        <div className="tf-card-foot">
                          {a.showPrices ? <span className="tf-price">{svc.price}</span> : <span />}
                          <span className="tf-mono">{svc.turnaround}</span>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            ) : sec.variant === 'tier-matrix' ? (
              <div className="tf-svc-tiers">
                {site.services.map((svc) => (
                  <article className="tf-card tf-tier" key={svc.id}>
                    <span className="tf-mono">{svc.turnaround}</span>
                    <h3 className="tf-h3">{svc.name}</h3>
                    <p className="tf-muted">{svc.line}</p>
                    <div className="tf-card-foot tf-mt-auto">
                      {a.showPrices ? <span className="tf-price">{svc.price}</span> : <span className="tf-mono">Quote</span>}
                      <a className="tf-mono tf-link-accent" href="#tf-quote">
                        Book →
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="tf-ledger">
                {site.services.map((svc) => (
                  <div className="tf-ledger-row" key={svc.id}>
                    <h3 className="tf-h3">{svc.name}</h3>
                    <span className="tf-muted">{svc.line}</span>
                    {a.showPrices ? <span className="tf-price">{svc.price}</span> : <span />}
                    <span className="tf-mono">{svc.turnaround}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )
    }

    if (sec.type === 'compare') {
      return (
        <section className="tf-sec" id="tf-compare" key={sec.id}>
          <div className="tf-wrap">
            <div className="tf-sec-head">
              <div>
                <p className="tf-mono">Side-by-Side · 4:3 AVIF/WebP</p>
                <h2 className="tf-h2">Drag to compare.</h2>
              </div>
              <span className="tf-mono">
                {site.compareBeforeLabel} / {site.compareAfterLabel}
              </span>
            </div>
            <CompareSlider
              before={site.photos.before}
              after={site.photos.after}
              beforeLabel={site.compareBeforeLabel}
              afterLabel={site.compareAfterLabel}
              showLabels={a.beforeAfterLabels}
            />
          </div>
        </section>
      )
    }

    if (sec.type === 'gallery') {
      const filmItems = [
        { photo: site.photos.g1, ratio: '3 / 2', tag: '3:2 Wide' },
        { photo: site.photos.g2, ratio: '3 / 4', tag: '3:4 Vertical' },
        { photo: site.photos.g3, ratio: '1 / 1', tag: '1:1 Detail' },
        { photo: site.photos.inset, ratio: '4 / 5', tag: '4:5 Portrait' },
      ]
      return (
        <section className="tf-sec" id="tf-work" key={sec.id}>
          <div className="tf-wrap">
            <div className="tf-sec-head">
              <div>
                <p className="tf-mono">Recent Work</p>
                <h2 className="tf-h2">From the field.</h2>
              </div>
              <span className="tf-mono">AVIF · WebP · JPG</span>
            </div>

            {sec.variant === 'filmstrip' ? (
              <FilmstripGallery items={filmItems} />
            ) : sec.variant === 'grid-43' ? (
              <div className="tf-gal-grid">
                <figure className="tf-frame tf-ratio-43">
                  <PictureAsset photoRef={site.photos.g1.ref} alt={site.photos.g1.alt} />
                </figure>
                <figure className="tf-frame tf-ratio-43">
                  <PictureAsset photoRef={site.photos.g2.ref} alt={site.photos.g2.alt} />
                </figure>
                <figure className="tf-frame tf-ratio-43">
                  <PictureAsset photoRef={site.photos.g3.ref} alt={site.photos.g3.alt} />
                </figure>
              </div>
            ) : sec.variant === 'masonry' ? (
              <div className="tf-gal-masonry">
                <figure className="tf-frame tf-ratio-45">
                  <PictureAsset photoRef={site.photos.inset.ref} alt={site.photos.inset.alt} />
                </figure>
                <figure className="tf-frame tf-ratio-32">
                  <PictureAsset photoRef={site.photos.g1.ref} alt={site.photos.g1.alt} />
                </figure>
                <figure className="tf-frame tf-ratio-34">
                  <PictureAsset photoRef={site.photos.g2.ref} alt={site.photos.g2.alt} />
                </figure>
                <figure className="tf-frame tf-ratio-11">
                  <PictureAsset photoRef={site.photos.g3.ref} alt={site.photos.g3.alt} />
                </figure>
              </div>
            ) : (
              <div className="tf-gal-bento">
                <figure className="tf-frame tf-gal-bento-a">
                  <PictureAsset photoRef={site.photos.g1.ref} alt={site.photos.g1.alt} />
                </figure>
                <figure className="tf-frame tf-gal-bento-b">
                  <PictureAsset photoRef={site.photos.g2.ref} alt={site.photos.g2.alt} />
                </figure>
                <figure className="tf-frame tf-gal-bento-c">
                  <PictureAsset photoRef={site.photos.g3.ref} alt={site.photos.g3.alt} />
                </figure>
              </div>
            )}
          </div>
        </section>
      )
    }

    if (sec.type === 'process') {
      return (
        <section className="tf-sec" key={sec.id}>
          <div className="tf-wrap">
            <div className="tf-sec-head">
              <div>
                <p className="tf-mono">Process</p>
                <h2 className="tf-h2">Four quick steps.</h2>
              </div>
            </div>
            <ol className="tf-steps">
              {site.process.map((step, idx) => (
                <li className="tf-step" key={`${step.title}-${idx}`}>
                  <span className="tf-step-num">0{idx + 1}</span>
                  <h3 className="tf-h3">{step.title}</h3>
                  <p className="tf-muted">{step.line}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )
    }

    if (sec.type === 'crew') {
      const lead = site.crew[0]
      if (!lead) return null
      return (
        <section className="tf-sec tf-sec-compact" key={sec.id}>
          <div className="tf-wrap">
            <div className="tf-crew-card">
              <div className="tf-crew-avatar">
                <PictureAsset photoRef={site.photos.crew.ref} alt={lead.name} objectPosition="50% 22%" />
              </div>
              <div>
                <p className="tf-mono">Local Lead</p>
                <h2 className="tf-crew-name">{lead.name}</h2>
                <p className="tf-muted">
                  {lead.role} · {lead.years} · {site.city}, {site.state}
                </p>
              </div>
              {a.showStamp ? (
                <img className="tf-crew-stamp" src={stampSrc} alt={`${site.businessName} seal`} width={92} height={92} />
              ) : null}
            </div>
          </div>
        </section>
      )
    }

    if (sec.type === 'reviews') {
      return (
        <section className="tf-sec" id="tf-reviews" key={sec.id}>
          <div className="tf-wrap">
            <div className="tf-sec-head">
              <div>
                <p className="tf-mono">Reviews</p>
                <h2 className="tf-h2">Neighbors in {site.city}.</h2>
              </div>
              {a.googleReviewsLink && googleHref ? (
                <a className="tf-mono tf-link-accent" href={googleHref} target="_blank" rel="noopener noreferrer">
                  Google profile →
                </a>
              ) : null}
            </div>
            <div className="tf-reviews">
              {site.reviews.map((rev) => (
                <blockquote className="tf-rev" key={rev.id}>
                  <span className="tf-stars" aria-label={`${rev.rating} out of 5 stars`}>
                    {'★'.repeat(rev.rating)}
                  </span>
                  <p className="tf-rev-q">“{rev.quote}”</p>
                  <footer className="tf-mono">
                    {rev.author} · {rev.location}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )
    }

    if (sec.type === 'faq') {
      return (
        <section className="tf-sec" id="tf-faq" key={sec.id}>
          <div className="tf-wrap tf-faq-wrap">
            <div className="tf-sec-head">
              <div>
                <p className="tf-mono">FAQ</p>
                <h2 className="tf-h2">Quick answers.</h2>
              </div>
            </div>
            <div className="tf-faq-list">
              {site.faqs.map((faq) => {
                const isOpen = openFaq === faq.id
                return (
                  <div className="tf-faq-item" key={faq.id} data-open={isOpen ? 'true' : 'false'}>
                    <button
                      type="button"
                      className="tf-faq-q"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                    >
                      <span>{faq.question}</span>
                      <Plus size={16} className="tf-faq-icon" aria-hidden="true" />
                    </button>
                    {isOpen ? <p className="tf-faq-a">{faq.answer}</p> : null}
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )
    }

    if (sec.type === 'cta') {
      return (
        <section className="tf-sec" id="tf-quote" key={sec.id}>
          <div className="tf-wrap tf-cta-grid">
            <div>
              <p className="tf-mono">Estimate</p>
              <h2 className="tf-h2">Call or book a quote.</h2>
              <p className="tf-sub">
                <a href={telHref(site.phone)}>{site.phone}</a> · {site.hours}
              </p>
              <p className="tf-muted">{site.email}</p>
              {a.serviceAreaChips ? (
                <div className="tf-areas">
                  <span className="tf-mono tf-areas-lbl">
                    <MapPin size={12} aria-hidden="true" />
                    Serving
                  </span>
                  <div className="tf-tags">
                    {site.serviceAreas.map((area) => (
                      <span className="tf-tag" key={area}>
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <form className="tf-form" onSubmit={handleSubmit}>
              {a.quoteEstimator ? (
                <div className="tf-est">
                  <div className="tf-est-top">
                    <span className="tf-mono">Ballpark estimate</span>
                    <strong className="tf-price">
                      ${estLow.toLocaleString('en-US')} – ${estHigh.toLocaleString('en-US')}
                    </strong>
                  </div>
                  <div className="tf-est-row">
                    <select
                      aria-label="Service type"
                      value={selectedServiceIdx}
                      onChange={(e) => setSelectedServiceIdx(Number(e.target.value))}
                    >
                      {site.services.map((s, i) => (
                        <option key={s.id} value={i}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Project scope"
                      value={scopeMultiplier}
                      onChange={(e) => setScopeMultiplier(Number(e.target.value))}
                    >
                      <option value={1}>Standard</option>
                      <option value={1.5}>Medium</option>
                      <option value={2.2}>Large</option>
                    </select>
                  </div>
                </div>
              ) : null}

              <input
                type="text"
                required
                placeholder="Your name"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
              />
              <input
                type="tel"
                required
                placeholder="Phone number"
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
              />
              <textarea
                rows={2}
                placeholder="City + short job note"
                value={formNote}
                onChange={(e) => setFormNote(e.target.value)}
              />
              <button type="submit" className="tf-btn tf-btn-primary tf-btn-full">
                {site.primaryCta}
              </button>
              {submittedName ? (
                <p className="tf-form-ok" role="status">
                  <CheckCircle2 size={14} aria-hidden="true" />
                  Saved demo request for {submittedName}.
                </p>
              ) : null}
            </form>
          </div>
        </section>
      )
    }

    return null
  }

  return (
    <div
      className={standalone ? 'tf-site tf-site-standalone' : 'tf-site'}
      data-theme={site.theme}
      data-dark={THEMES[site.theme].dark ? 'true' : 'false'}
      data-radius={site.radius}
      style={styleVars}
    >
      {a.emergencyBar ? <div className="tf-top-bar">{site.emergencyText}</div> : null}

      <header className="tf-nav">
        <div className="tf-wrap tf-nav-in">
          <a className="tf-brand" href={standalone ? '#top' : '#tf-services'}>
            <TradeLogo mark={site.logoMark} customLogoRef={site.customLogoRef} name={site.businessName} />
            <span>{site.businessName}</span>
          </a>
          <nav className="tf-nav-links" aria-label="Site navigation">
            <a href="#tf-services">Services</a>
            <a href="#tf-work">Work</a>
            <a href="#tf-reviews">Reviews</a>
            <a href="#tf-faq">FAQ</a>
          </nav>
          <div className="tf-nav-cta">
            <a className="tf-btn tf-nav-phone" href={telHref(site.phone)}>
              {site.phone}
            </a>
            <a className="tf-btn tf-btn-primary" href="#tf-quote">
              {site.primaryCta}
            </a>
          </div>
        </div>
      </header>

      <main>{site.sections.map((sec) => renderSection(sec))}</main>

      <footer className="tf-footer">
        <div className="tf-wrap tf-footer-in">
          <span>
            © {CURRENT_YEAR} {site.businessName} · {site.city}, {site.state}
          </span>
          <span className="tf-mono">
            {site.license} · {site.hours}
          </span>
        </div>
      </footer>

      {a.mobileCallBar ? (
        <div className="tf-mob-bar">
          <a className="tf-btn" href={telHref(site.phone)}>
            <Phone size={14} aria-hidden="true" />
            Call
          </a>
          <a className="tf-btn tf-btn-primary" href="#tf-quote">
            {site.primaryCta}
          </a>
        </div>
      ) : null}
    </div>
  )
}
