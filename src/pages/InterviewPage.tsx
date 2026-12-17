import { CheckCircle2, Plus, Trash2, Upload } from 'lucide-react'
import { useState } from 'react'
import { PictureAsset } from '../components/PictureAsset'
import { compressImageFile, saveUploadedDataUrl } from '../services/mediaStore'
import { computeCallMath } from '../services/siteCodec'
import { ADDON_META, type ClientSite, PHOTO_SLOT_META, type PhotoSlot } from '../types/site'

interface InterviewPageProps {
  site: ClientSite
  onChange: (next: ClientSite) => void
  onMarkWonAndExport: () => void
  onNotify: (msg: string) => void
}

const STEPS = [
  '1. Basics & Proof',
  '2. Add-On Features',
  '3. Services & Prices',
  '4. Client Photos',
  '5. Call Math & Domain',
]

export function InterviewPage({ site, onChange, onMarkWonAndExport, onNotify }: InterviewPageProps) {
  const [step, setStep] = useState(0)

  const patch = (partial: Partial<ClientSite>) =>
    onChange({ ...site, ...partial, updatedAt: new Date().toISOString() })

  const patchInterview = (partial: Partial<ClientSite['interview']>) =>
    patch({ interview: { ...site.interview, ...partial } })

  const math = computeCallMath(
    site.interview.avgJobUsd,
    site.interview.missedJobsPerMonth,
    site.interview.retainerUsd,
  )

  const handleUpload = async (slot: PhotoSlot, file: File | null) => {
    if (!file) return
    const dataUrl = await compressImageFile(file, 1280)
    const ref = await saveUploadedDataUrl(`${site.id}-${slot}-${Date.now()}`, dataUrl)
    patch({
      photos: {
        ...site.photos,
        [slot]: { ...site.photos[slot], ref, alt: file.name.replace(/\.[^.]+$/, '') },
      },
    })
    onNotify(`Saved ${slot} photo`)
  }

  return (
    <div className="st-page">
      <div className="st-page-head">
        <div>
          <h1>Client Onboarding Interview</h1>
          <p>Walk through live on the call with {site.businessName}. Everything updates the site immediately.</p>
        </div>
        <button type="button" className="st-btn st-btn-accent" onClick={onMarkWonAndExport}>
          <CheckCircle2 size={14} />
          Mark Won & Go to Handoff
        </button>
      </div>

      <nav className="st-wizard-steps" aria-label="Interview steps">
        {STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            className="st-wizard-step"
            aria-current={step === idx ? 'step' : undefined}
            onClick={() => setStep(idx)}
          >
            {label}
          </button>
        ))}
      </nav>

      {step === 0 ? (
        <div className="st-panel" style={{ display: 'grid', gap: 14 }}>
          <h2>Business basics & trust proof</h2>
          <div className="st-grid-2">
            <div className="st-field">
              <label htmlFor="iv-biz">Official business name</label>
              <input id="iv-biz" className="st-input" value={site.businessName} onChange={(e) => patch({ businessName: e.target.value })} />
            </div>
            <div className="st-field">
              <label htmlFor="iv-owner">Owner first name (for messages)</label>
              <input id="iv-owner" className="st-input" value={site.interview.ownerName} onChange={(e) => patchInterview({ ownerName: e.target.value })} />
            </div>
            <div className="st-field">
              <label htmlFor="iv-phone">Phone / dispatch line</label>
              <input id="iv-phone" className="st-input" value={site.phone} onChange={(e) => patch({ phone: e.target.value })} />
            </div>
            <div className="st-field">
              <label htmlFor="iv-email">Lead email</label>
              <input id="iv-email" className="st-input" value={site.email} onChange={(e) => patch({ email: e.target.value })} />
            </div>
            <div className="st-field">
              <label htmlFor="iv-hrs">Business hours</label>
              <input id="iv-hrs" className="st-input" value={site.hours} onChange={(e) => patch({ hours: e.target.value })} />
            </div>
            <div className="st-field">
              <label htmlFor="iv-lic">License / insurance line</label>
              <input id="iv-lic" className="st-input" value={site.license} onChange={(e) => patch({ license: e.target.value })} />
            </div>
          </div>
          <div className="st-field">
            <label htmlFor="iv-areas">Service areas (comma separated)</label>
            <input
              id="iv-areas"
              className="st-input"
              value={site.serviceAreas.join(', ')}
              onChange={(e) =>
                patch({
                  serviceAreas: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="st-panel" style={{ display: 'grid', gap: 12 }}>
          <h2>Extra features requested on the call</h2>
          <div className="st-grid-2">
            {ADDON_META.map((ad) => (
              <label className="st-toggle-row" key={ad.key}>
                <span>
                  <strong style={{ display: 'block', fontSize: 13 }}>{ad.label}</strong>
                  <span style={{ fontSize: 12, color: 'var(--st-muted)' }}>{ad.hint}</span>
                </span>
                <input
                  type="checkbox"
                  checked={site.addons[ad.key]}
                  onChange={(e) => patch({ addons: { ...site.addons, [ad.key]: e.target.checked } })}
                />
              </label>
            ))}
          </div>
          <div className="st-grid-2">
            <div className="st-field">
              <label htmlFor="iv-book">External booking URL (optional)</label>
              <input id="iv-book" className="st-input" placeholder="https://calendly.com/..." value={site.interview.bookingUrl} onChange={(e) => patchInterview({ bookingUrl: e.target.value })} />
            </div>
            <div className="st-field">
              <label htmlFor="iv-goog">Google Reviews URL (optional)</label>
              <input id="iv-goog" className="st-input" placeholder="https://g.page/r/..." value={site.interview.googleUrl} onChange={(e) => patchInterview({ googleUrl: e.target.value })} />
            </div>
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="st-panel" style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0 }}>Services & flat pricing (keep lines short)</h2>
            <button
              type="button"
              className="st-btn st-btn-sm"
              onClick={() =>
                patch({
                  services: [
                    ...site.services,
                    { id: `svc-${Date.now()}`, name: 'New Service', line: 'Short one-line scope.', price: '$250+', turnaround: '1 day' },
                  ],
                })
              }
            >
              <Plus size={13} />
              Add Row
            </button>
          </div>
          {site.services.map((svc, idx) => (
            <div
              key={svc.id}
              style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr .7fr .7fr auto', gap: 8, alignItems: 'center' }}
            >
              <input
                className="st-input"
                value={svc.name}
                placeholder="Service name"
                onChange={(e) =>
                  patch({ services: site.services.map((s, i) => (i === idx ? { ...s, name: e.target.value } : s)) })
                }
              />
              <input
                className="st-input"
                value={svc.line}
                placeholder="One tight line (<= 9 words)"
                onChange={(e) =>
                  patch({ services: site.services.map((s, i) => (i === idx ? { ...s, line: e.target.value } : s)) })
                }
              />
              <input
                className="st-input"
                value={svc.price}
                placeholder="$350+"
                onChange={(e) =>
                  patch({ services: site.services.map((s, i) => (i === idx ? { ...s, price: e.target.value } : s)) })
                }
              />
              <input
                className="st-input"
                value={svc.turnaround}
                placeholder="1 day"
                onChange={(e) =>
                  patch({ services: site.services.map((s, i) => (i === idx ? { ...s, turnaround: e.target.value } : s)) })
                }
              />
              <button
                type="button"
                className="st-btn st-btn-icon"
                disabled={site.services.length <= 1}
                onClick={() => patch({ services: site.services.filter((_, i) => i !== idx) })}
                aria-label={`Remove ${svc.name}`}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {step === 3 ? (
        <div className="st-panel" style={{ display: 'grid', gap: 14 }}>
          <h2>Swap in real client photos (stored locally in browser)</h2>
          <div className="st-grid-2">
            {PHOTO_SLOT_META.map((meta) => (
              <div className="st-media-slot" key={meta.slot}>
                <div className="st-media-slot-top">
                  <div className="st-media-slot-img">
                    <PictureAsset photoRef={site.photos[meta.slot].ref} alt={meta.label} />
                  </div>
                  <div style={{ display: 'grid', gap: 6 }}>
                    <strong>
                      {meta.label} ({meta.aspect})
                    </strong>
                    <label className="st-btn st-btn-sm" style={{ width: 'fit-content' }}>
                      <Upload size={12} />
                      Upload Client Photo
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
            ))}
          </div>
        </div>
      ) : null}

      {step === 4 ? (
        <div className="st-panel" style={{ display: 'grid', gap: 16 }}>
          <h2>3-Question Pitch Math & Launch Handoff</h2>
          <div className="st-grid-3">
            <div className="st-field">
              <label htmlFor="iv-avg">1. Avg job value ($)</label>
              <input
                id="iv-avg"
                type="number"
                min={0}
                className="st-input"
                value={site.interview.avgJobUsd}
                onChange={(e) => patchInterview({ avgJobUsd: Number(e.target.value) })}
              />
            </div>
            <div className="st-field">
              <label htmlFor="iv-miss">2. Est. missed jobs / mo</label>
              <input
                id="iv-miss"
                type="number"
                min={0}
                className="st-input"
                value={site.interview.missedJobsPerMonth}
                onChange={(e) => patchInterview({ missedJobsPerMonth: Number(e.target.value) })}
              />
            </div>
            <div className="st-field">
              <label htmlFor="iv-ret">3. Monthly retainer ($)</label>
              <input
                id="iv-ret"
                type="number"
                min={1}
                className="st-input"
                value={site.interview.retainerUsd}
                onChange={(e) => patchInterview({ retainerUsd: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="st-roi-box">
            <div>
              <div className="st-mono">Missed / Month</div>
              <div className="st-roi-num">${math.monthlyLostUsd.toLocaleString('en-US')}</div>
            </div>
            <div>
              <div className="st-mono">Missed / Year</div>
              <div className="st-roi-num">${math.annualLostUsd.toLocaleString('en-US')}</div>
            </div>
            <div>
              <div className="st-mono">ROI vs Retainer</div>
              <div className="st-roi-num">{math.roiMultiple}×</div>
            </div>
            <div>
              <div className="st-mono">Break-Even</div>
              <div className="st-roi-num">{math.jobsToBreakEven} job{math.jobsToBreakEven === 1 ? '' : 's'}</div>
            </div>
          </div>

          <div className="st-grid-2">
            <div className="st-field">
              <label htmlFor="iv-reg">Domain registrar (GoDaddy, Namecheap...)</label>
              <input id="iv-reg" className="st-input" value={site.interview.registrar} onChange={(e) => patchInterview({ registrar: e.target.value })} />
            </div>
            <div className="st-field">
              <label htmlFor="iv-url">Existing website URL</label>
              <input id="iv-url" className="st-input" placeholder="https://..." value={site.interview.existingUrl} onChange={(e) => patchInterview({ existingUrl: e.target.value })} />
            </div>
          </div>

          <div className="st-field">
            <label htmlFor="iv-notes">Extra requests & developer notes</label>
            <textarea
              id="iv-notes"
              rows={3}
              className="st-textarea"
              placeholder="Custom forms, CRM webhook, Spanish toggle, financing widget, extra pages..."
              value={site.interview.extraNotes}
              onChange={(e) => patchInterview({ extraNotes: e.target.value })}
            />
          </div>

          <div className="st-grid-3">
            {(
              [
                ['domainAccess', 'Domain / DNS access'],
                ['logoReceived', 'Logo file received'],
                ['photosReceived', 'Real job photos in'],
                ['pricesConfirmed', 'Prices confirmed'],
                ['hoursConfirmed', 'Hours & areas set'],
                ['retainerAgreed', 'Retainer agreed'],
              ] as const
            ).map(([key, label]) => (
              <label className="st-toggle-row" key={key}>
                <span style={{ fontSize: 12.5 }}>{label}</span>
                <input
                  type="checkbox"
                  checked={site.interview.checklist[key]}
                  onChange={(e) =>
                    patchInterview({
                      checklist: { ...site.interview.checklist, [key]: e.target.checked },
                    })
                  }
                />
              </label>
            ))}
          </div>
        </div>
      ) : null}

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14 }}>
        <button type="button" className="st-btn" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
          ← Previous
        </button>
        {step < STEPS.length - 1 ? (
          <button type="button" className="st-btn st-btn-primary" onClick={() => setStep((s) => s + 1)}>
            Next Step →
          </button>
        ) : (
          <button type="button" className="st-btn st-btn-accent" onClick={onMarkWonAndExport}>
            Finish & Open Handoff →
          </button>
        )}
      </div>
    </div>
  )
}
