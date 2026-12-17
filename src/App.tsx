import {
  Briefcase,
  ClipboardList,
  Grid2x2,
  Layers,
  Minimize2,
  PackageCheck,
  Plus,
  SlidersHorizontal,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ErrorBoundary } from './components/ErrorBoundary'
import { QuickCreateModal } from './components/QuickCreateModal'
import { SiteRenderer } from './components/SiteRenderer'
import {
  CATALOG_COUNTS,
  getStarterClients,
  materializeMicroNiche,
  MICRO_NICHE_MAP,
  MICRO_NICHES,
} from './data/catalog'
import { CatalogPage } from './pages/CatalogPage'
import { ClientsPage } from './pages/ClientsPage'
import { HandoffPage } from './pages/HandoffPage'
import { InterviewPage } from './pages/InterviewPage'
import { StudioPage } from './pages/StudioPage'
import { decodeDemoLink } from './services/siteCodec'
import {
  createClientFromMicroNiche,
  duplicateClient,
  loadActiveClientId,
  loadClients,
  saveActiveClientId,
  saveClients,
} from './state/store'
import type { ClientSite, PipelineStage } from './types/site'

type NavTab = 'catalog' | 'clients' | 'studio' | 'interview' | 'handoff'

function resolveHashDemo(): ClientSite | null {
  if (typeof window === 'undefined') return null
  const hash = window.location.hash || ''
  if (hash.startsWith('#demo=')) {
    return decodeDemoLink(hash)
  }
  if (hash.startsWith('#niche=')) {
    const slug = decodeURIComponent(hash.slice(7))
    const spec = MICRO_NICHE_MAP[slug]
    if (spec) return materializeMicroNiche(spec)
  }
  return null
}

function TradeframeApp() {
  const [sharedDemo, setSharedDemo] = useState<ClientSite | null>(() => resolveHashDemo())
  const [clients, setClients] = useState<ClientSite[]>(() => loadClients())
  const [activeId, setActiveId] = useState<string>(() => loadActiveClientId(loadClients()))
  const [tab, setTab] = useState<NavTab>('catalog')
  const [fullScreenSite, setFullScreenSite] = useState<ClientSite | null>(null)
  const [quickCreateSlug, setQuickCreateSlug] = useState<string | null>(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    const onHash = () => setSharedDemo(resolveHashDemo())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    saveClients(clients)
  }, [clients])

  useEffect(() => {
    if (activeId) saveActiveClientId(activeId)
  }, [activeId])

  const activeSite = useMemo(
    () => clients.find((c) => c.id === activeId) ?? clients[0] ?? materializeMicroNiche(MICRO_NICHES[0]),
    [clients, activeId],
  )

  useEffect(() => {
    const shown = sharedDemo ?? fullScreenSite
    if (shown) {
      document.title = `${shown.businessName} — ${shown.microNicheName} in ${shown.city}, ${shown.state}`
    } else {
      document.title = `Tradeframe — ${CATALOG_COUNTS.micro} Micro-Niche Site Engine`
    }
  }, [sharedDemo, fullScreenSite])

  const notify = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2800)
  }, [])

  const updateActive = useCallback((next: ClientSite) => {
    setClients((prev) => prev.map((c) => (c.id === next.id ? next : c)))
  }, [])

  const updateStage = useCallback((id: string, stage: PipelineStage) => {
    setClients((prev) =>
      prev.map((c) => (c.id === id ? { ...c, stage, updatedAt: new Date().toISOString() } : c)),
    )
  }, [])

  // Zero-chrome public demo view for #demo= and #niche= URLs
  if (sharedDemo) {
    return (
      <div id="top">
        <SiteRenderer site={sharedDemo} standalone />
      </div>
    )
  }

  // Full-screen in-studio preview with floating Exit chip
  if (fullScreenSite) {
    return (
      <div id="top">
        <SiteRenderer site={fullScreenSite} standalone />
        <button
          type="button"
          className="st-btn st-btn-primary st-fs-exit"
          onClick={() => setFullScreenSite(null)}
        >
          <Minimize2 size={14} />
          Exit Preview
        </button>
      </div>
    )
  }

  const handleQuickCreate = (payload: {
    microSlug: string
    businessName: string
    city: string
    state: string
    phone: string
  }) => {
    const created = createClientFromMicroNiche(payload.microSlug, payload)
    setClients((prev) => [created, ...prev])
    setActiveId(created.id)
    setQuickCreateSlug(null)
    setTab('studio')
    notify(`Created ${created.businessName}`)
  }

  const handleCloneNiche = (slug: string) => {
    setQuickCreateSlug(slug)
  }

  const handlePreviewNiche = (slug: string) => {
    const spec = MICRO_NICHE_MAP[slug]
    if (!spec) return
    setFullScreenSite(materializeMicroNiche(spec))
  }

  return (
    <div className="st-shell">
      <header className="st-header">
        <div className="st-brand-wrap">
          <button type="button" className="st-brand" onClick={() => setTab('catalog')}>
            <span className="st-brand-dot" aria-hidden="true">
              <Layers size={14} />
            </span>
            Tradeframe
          </button>
          <select
            className="st-client-select"
            aria-label="Active client demo"
            value={activeSite.id}
            onChange={(e) => setActiveId(e.target.value)}
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.businessName}
              </option>
            ))}
          </select>
        </div>

        <nav className="st-tabs" aria-label="Workspace views">
          <button
            type="button"
            className="st-tab"
            aria-current={tab === 'catalog' ? 'page' : undefined}
            onClick={() => setTab('catalog')}
          >
            <Grid2x2 size={14} />
            Catalog
            <span className="st-tab-count">{CATALOG_COUNTS.micro}</span>
          </button>
          <button
            type="button"
            className="st-tab"
            aria-current={tab === 'clients' ? 'page' : undefined}
            onClick={() => setTab('clients')}
          >
            <Briefcase size={14} />
            Clients
            <span className="st-tab-count">{clients.length}</span>
          </button>
          <button
            type="button"
            className="st-tab"
            aria-current={tab === 'studio' ? 'page' : undefined}
            onClick={() => setTab('studio')}
          >
            <SlidersHorizontal size={14} />
            Studio
          </button>
          <button
            type="button"
            className="st-tab"
            aria-current={tab === 'interview' ? 'page' : undefined}
            onClick={() => setTab('interview')}
          >
            <ClipboardList size={14} />
            Interview
          </button>
          <button
            type="button"
            className="st-tab"
            aria-current={tab === 'handoff' ? 'page' : undefined}
            onClick={() => setTab('handoff')}
          >
            <PackageCheck size={14} />
            Handoff
          </button>
        </nav>

        <div className="st-header-actions">
          <button
            type="button"
            className="st-btn st-btn-accent st-btn-sm"
            onClick={() => setQuickCreateSlug(activeSite.microNicheSlug)}
          >
            <Plus size={14} />
            New Demo
          </button>
        </div>
      </header>

      <main className="st-main">
        {tab === 'catalog' ? (
          <CatalogPage
            onPreviewNiche={handlePreviewNiche}
            onCloneNiche={handleCloneNiche}
            onNotify={notify}
          />
        ) : null}

        {tab === 'clients' ? (
          <ClientsPage
            clients={clients}
            activeId={activeSite.id}
            onSelectAndEdit={(id) => {
              setActiveId(id)
              setTab('studio')
            }}
            onUpdateStage={updateStage}
            onDuplicate={(id) => {
              const src = clients.find((c) => c.id === id)
              if (!src) return
              const copy = duplicateClient(src)
              setClients((prev) => [copy, ...prev])
              setActiveId(copy.id)
              notify(`Duplicated ${src.businessName}`)
            }}
            onDelete={(id) => {
              setClients((prev) => {
                if (prev.length <= 1) return prev
                const next = prev.filter((c) => c.id !== id)
                if (activeId === id && next[0]) setActiveId(next[0].id)
                return next
              })
              notify('Deleted client demo')
            }}
            onOpenNew={() => setQuickCreateSlug(activeSite.microNicheSlug)}
            onResetStarters={() => {
              const fresh = getStarterClients()
              setClients(fresh)
              setActiveId(fresh[0].id)
              notify('Reset to 8 starter demos')
            }}
            onNotify={notify}
          />
        ) : null}

        {tab === 'studio' ? (
          <StudioPage
            site={activeSite}
            onChange={updateActive}
            onFullScreen={() => setFullScreenSite(activeSite)}
            onNotify={notify}
          />
        ) : null}

        {tab === 'interview' ? (
          <InterviewPage
            site={activeSite}
            onChange={updateActive}
            onMarkWonAndExport={() => {
              updateStage(activeSite.id, 'won')
              setTab('handoff')
              notify(`${activeSite.businessName} marked Won`)
            }}
            onNotify={notify}
          />
        ) : null}

        {tab === 'handoff' ? (
          <HandoffPage
            site={activeSite}
            onImportSite={(imported) => {
              setClients((prev) => [imported, ...prev])
              setActiveId(imported.id)
              setTab('studio')
            }}
            onUpdateStage={(stage) => updateStage(activeSite.id, stage)}
            onNotify={notify}
          />
        ) : null}
      </main>

      {quickCreateSlug !== null ? (
        <QuickCreateModal
          initialMicroSlug={quickCreateSlug}
          onClose={() => setQuickCreateSlug(null)}
          onCreate={handleQuickCreate}
        />
      ) : null}

      {toast ? (
        <div className="st-toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <TradeframeApp />
    </ErrorBoundary>
  )
}
