import { getStarterClients, materializeMicroNiche, MICRO_NICHE_MAP, MICRO_NICHES } from '../data/catalog'
import type { ClientSite } from '../types/site'
import { slugify } from '../services/siteCodec'

const STORAGE_KEY = 'tradeframe_clients_v1'
const ACTIVE_KEY = 'tradeframe_active_id_v1'

export function loadClients(): ClientSite[] {
  if (typeof localStorage === 'undefined') return getStarterClients()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return getStarterClients()
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed) || parsed.length === 0) return getStarterClients()
    return parsed
      .filter(
        (item): item is ClientSite =>
          Boolean(item) &&
          typeof (item as ClientSite).id === 'string' &&
          typeof (item as ClientSite).businessName === 'string',
      )
      .map((item) => ({
        ...item,
        addons: {
          ...item.addons,
          aiHelper: item.addons?.aiHelper ?? true,
          motion3d: item.addons?.motion3d ?? true,
        },
      }))
  } catch {
    return getStarterClients()
  }
}

export function saveClients(clients: ClientSite[]): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clients))
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadActiveClientId(clients: ClientSite[]): string {
  if (typeof localStorage === 'undefined') return clients[0]?.id ?? ''
  const saved = localStorage.getItem(ACTIVE_KEY)
  if (saved && clients.some((c) => c.id === saved)) return saved
  return clients[0]?.id ?? ''
}

export function saveActiveClientId(id: string): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(ACTIVE_KEY, id)
  } catch {
    // Ignore storage quota errors
  }
}

export function createClientFromMicroNiche(
  microSlug: string,
  quick: { businessName?: string; city?: string; state?: string; phone?: string },
): ClientSite {
  const spec = MICRO_NICHE_MAP[microSlug] ?? MICRO_NICHES[0]
  const id = `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
  return materializeMicroNiche(spec, {
    id,
    businessName: quick.businessName?.trim() || undefined,
    city: quick.city?.trim() || undefined,
    state: quick.state?.trim() || undefined,
    phone: quick.phone?.trim() || undefined,
    stage: 'draft',
  })
}

export function duplicateClient(site: ClientSite): ClientSite {
  const id = `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
  const name = `${site.businessName} Copy`
  const now = new Date().toISOString()
  return {
    ...structuredClone(site),
    id,
    businessName: name,
    slug: slugify(name),
    stage: 'draft',
    createdAt: now,
    updatedAt: now,
  }
}
