import { Copy, Download, FileArchive, FileCode2, FileJson, Upload } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  buildExportFilename,
  exportDeveloperZip,
  exportSingleHtmlFile,
  triggerDownload,
} from '../services/exporter'
import {
  encodeDemoLink,
  generateInterviewBriefMd,
  generateOutreachMessages,
} from '../services/siteCodec'
import type { ClientSite, PipelineStage } from '../types/site'

interface HandoffPageProps {
  site: ClientSite
  onImportSite: (imported: ClientSite) => void
  onUpdateStage: (stage: PipelineStage) => void
  onNotify: (msg: string) => void
}

export function HandoffPage({ site, onImportSite, onUpdateStage, onNotify }: HandoffPageProps) {
  const [busy, setBusy] = useState<'html' | 'zip' | null>(null)

  const share = useMemo(() => encodeDemoLink(site, window.location.href), [site])
  const nicheLink = `${window.location.href.split('#')[0]}#niche=${encodeURIComponent(site.microNicheSlug)}`
  const messages = useMemo(() => generateOutreachMessages(site, share.url), [site, share.url])

  const copyText = (text: string, msg: string) => {
    void navigator.clipboard?.writeText(text).then(
      () => onNotify(msg),
      () => onNotify('Clipboard unavailable'),
    )
  }

  const downloadHtml = async () => {
    setBusy('html')
    try {
      const blob = await exportSingleHtmlFile(site)
      triggerDownload(blob, buildExportFilename(site, 'site.html'))
      onNotify('Downloaded standalone HTML')
    } finally {
      setBusy(null)
    }
  }

  const downloadZip = async () => {
    setBusy('zip')
    try {
      const blob = await exportDeveloperZip(site, true)
      triggerDownload(blob, buildExportFilename(site, 'handoff.zip'))
      onNotify('Downloaded developer handoff ZIP')
    } finally {
      setBusy(null)
    }
  }

  const importJson = async (file: File | null) => {
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text()) as ClientSite
      if (!parsed || typeof parsed.businessName !== 'string' || !Array.isArray(parsed.sections)) {
        onNotify('Invalid client.config.json')
        return
      }
      onImportSite({ ...parsed, id: `imp-${Date.now().toString(36)}` })
      onNotify(`Imported ${parsed.businessName}`)
    } catch {
      onNotify('Could not parse JSON file')
    }
  }

  return (
    <div className="st-page" style={{ display: 'grid', gap: 18 }}>
      <div className="st-page-head" style={{ marginBottom: 0 }}>
        <div>
          <h1>Export & Developer Handoff</h1>
          <p>Package {site.businessName} for a prospect preview, client host, or another developer.</p>
        </div>
      </div>

      <div className="st-grid-3">
        <div className="st-panel" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
          <h2>Developer ZIP Bundle</h2>
          <p className="st-niche-meta">
            Contains <code>index.html</code>, <code>styles.css</code>, <code>script.js</code>,{' '}
            <code>client.config.json</code>, <code>interview-brief.md</code>, <code>CREDITS.md</code>, and{' '}
            <code>images/</code>.
          </p>
          <button type="button" className="st-btn st-btn-accent" disabled={busy !== null} onClick={() => void downloadZip()}>
            <FileArchive size={15} />
            {busy === 'zip' ? 'Packaging ZIP...' : 'Download .zip'}
          </button>
        </div>

        <div className="st-panel" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
          <h2>Single-File HTML</h2>
          <p className="st-niche-meta">
            One self-contained <code>.html</code> file with inline CSS, vanilla JS slider, and embedded photos. Works offline.
          </p>
          <button type="button" className="st-btn st-btn-primary" disabled={busy !== null} onClick={() => void downloadHtml()}>
            <FileCode2 size={15} />
            {busy === 'html' ? 'Compiling HTML...' : 'Download .html'}
          </button>
        </div>

        <div className="st-panel" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
          <h2>Config JSON & Brief</h2>
          <p className="st-niche-meta">Move client configs between team members or paste notes into a ticket.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button
              type="button"
              className="st-btn st-btn-sm"
              onClick={() => copyText(JSON.stringify(site, null, 2), 'Copied client.config.json')}
            >
              <FileJson size={13} />
              Copy JSON
            </button>
            <button
              type="button"
              className="st-btn st-btn-sm"
              onClick={() => copyText(generateInterviewBriefMd(site), 'Copied interview brief')}
            >
              <Download size={13} />
              Copy Brief
            </button>
            <label className="st-btn st-btn-sm">
              <Upload size={13} />
              Import
              <input className="st-file-hidden" type="file" accept="application/json" onChange={(e) => void importJson(e.target.files?.[0] ?? null)} />
            </label>
          </div>
        </div>
      </div>

      <div className="st-panel" style={{ display: 'grid', gap: 12 }}>
        <h2>Zero-Chrome Demo Share Links</h2>
        {share.strippedLocalCount > 0 ? (
          <div className="st-alert">
            {share.strippedLocalCount} custom uploaded image{share.strippedLocalCount === 1 ? '' : 's'} stay local in your browser and cannot travel inside a URL hash. Use <strong>Download .zip</strong> or <strong>.html</strong> to send custom uploads.
          </div>
        ) : null}
        <div className="st-field">
          <label>Custom edited link (<code>#demo=</code> compressed with lz-string)</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="st-input" readOnly value={share.url} />
            <button type="button" className="st-btn" onClick={() => copyText(share.url, 'Copied custom demo link')}>
              <Copy size={14} />
              Copy
            </button>
          </div>
        </div>
        <div className="st-field">
          <label>Short base preset link (<code>#niche=</code>)</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="st-input" readOnly value={nicheLink} />
            <button type="button" className="st-btn" onClick={() => copyText(nicheLink, 'Copied short niche link')}>
              <Copy size={14} />
              Copy
            </button>
          </div>
        </div>
      </div>

      <div className="st-panel" style={{ display: 'grid', gap: 12 }}>
        <h2>3-Message Outreach & Follow-Up Kit</h2>
        <div className="st-grid-3">
          {messages.map((m) => (
            <div className="st-msg-box" key={m.label}>
              <div>
                <strong style={{ fontSize: 13 }}>{m.label}</strong>
                <div className="st-mono">{m.timing}</div>
              </div>
              <pre>{m.text}</pre>
              <button
                type="button"
                className="st-btn st-btn-sm"
                onClick={() => {
                  copyText(m.text, `Copied ${m.label}`)
                  onUpdateStage(m.stage)
                }}
              >
                <Copy size={12} />
                Copy & Mark {m.stage.replace('_', ' #')}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="st-panel">
        <h2>Open-Source & Free Media Sources</h2>
        <p className="st-niche-meta" style={{ margin: 0 }}>
          Built on free open-source libraries: React, Vite, <code>open-props</code> (MIT), <code>lucide-react</code> (ISC),{' '}
          <code>embla-carousel-react</code> (MIT), <code>react-compare-slider</code> (MIT), <code>jszip</code> (MIT/GPL-3.0),{' '}
          <code>lz-string</code> (MIT), and self-hosted <code>@fontsource</code> fonts (OFL-1.1). Photography sourced from{' '}
          Pexels (free Pexels License, encoded locally to AVIF/WebP/JPG) plus custom PNG trade seals. Architecture inspired by{' '}
          <code>CodeStitchOfficial/Intermediate-Website-Kit-LESS</code>.
        </p>
      </div>
    </div>
  )
}
