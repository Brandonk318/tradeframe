import { MEDIA_CATALOG } from './mediaCatalog'
import { PARENT_NICHE_MAP, PARENT_NICHES } from './parentNiches'
import { NICHES_A } from './niches/batchA'
import { NICHES_B } from './niches/batchB'
import { NICHES_C } from './niches/batchC'
import { NICHES_D } from './niches/batchD'
import type {
  AddonFlags,
  ClientSite,
  MicroNicheSpec,
  ParentNicheId,
  PhotoSlot,
  SectionConfig,
  SitePhoto,
} from '../types/site'
import { slugify } from '../services/siteCodec'

export const MICRO_NICHES: MicroNicheSpec[] = [
  ...NICHES_A,
  ...NICHES_B,
  ...NICHES_C,
  ...NICHES_D,
]

export const MICRO_NICHE_MAP: Record<string, MicroNicheSpec> = Object.fromEntries(
  MICRO_NICHES.map((m) => [m.slug, m]),
)

export const MICRO_NICHES_BY_PARENT: Record<ParentNicheId, MicroNicheSpec[]> = PARENT_NICHES.reduce(
  (acc, parent) => {
    acc[parent.id] = MICRO_NICHES.filter((m) => m.parent === parent.id)
    return acc
  },
  {} as Record<ParentNicheId, MicroNicheSpec[]>,
)

export const CATALOG_COUNTS = {
  parents: PARENT_NICHES.length,
  micro: MICRO_NICHES.length,
  contractorParents: PARENT_NICHES.filter((p) => p.category === 'contractor').length,
  smallBizParents: PARENT_NICHES.filter((p) => p.category === 'small-biz').length,
  contractorMicro: MICRO_NICHES.filter((m) => PARENT_NICHE_MAP[m.parent].category === 'contractor').length,
  smallBizMicro: MICRO_NICHES.filter((m) => PARENT_NICHE_MAP[m.parent].category === 'small-biz').length,
}

const LEAD_NAMES = [
  'Devon Morales',
  'Caleb Whitaker',
  'Hannah Kowalski',
  'Marcus Delgado',
  'Grant Holloway',
  'Nadia Okafor',
  'Trevor Lindholm',
  'Samir Patel',
  'Cole Donovan',
  'Elena Navarro',
  'Owen Gallagher',
  'Priya Nair',
  'Brett Callahan',
  'Tessa Lindqvist',
  'Jordan Alvarez',
  'Ray Takahashi',
  'Nolan Brooks',
  'Claire Deschamps',
  'Hector Ramirez',
  'Gavin Mercer',
]

function hashStr(input: string): number {
  let h = 2166136261
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

function defaultAddons(overrides?: Partial<AddonFlags>): AddonFlags {
  return {
    emergencyBar: false,
    financingBadge: false,
    licenseRibbon: true,
    bilingualBadge: false,
    showPrices: true,
    quoteEstimator: true,
    bookingLink: false,
    serviceAreaChips: true,
    googleReviewsLink: false,
    mobileCallBar: true,
    showStamp: true,
    beforeAfterLabels: true,
    aiHelper: true,
    motion3d: true,
    ...overrides,
  }
}

export function buildSectionsForSpec(spec: MicroNicheSpec): SectionConfig[] {
  return [
    { id: 'hero', type: 'hero', enabled: true, variant: spec.heroVariant },
    { id: 'stats', type: 'stats', enabled: true, variant: 'strip' },
    { id: 'services', type: 'services', enabled: true, variant: spec.servicesVariant },
    { id: 'compare', type: 'compare', enabled: true, variant: 'slider' },
    { id: 'gallery', type: 'gallery', enabled: true, variant: spec.galleryVariant },
    { id: 'process', type: 'process', enabled: true, variant: 'steps' },
    { id: 'crew', type: 'crew', enabled: true, variant: 'card' },
    { id: 'reviews', type: 'reviews', enabled: true, variant: 'grid' },
    { id: 'faq', type: 'faq', enabled: true, variant: 'accordion' },
    { id: 'cta', type: 'cta', enabled: true, variant: 'split-form' },
  ]
}

export function pickPhotosForSpec(spec: MicroNicheSpec, siblingIndex = 0): Record<PhotoSlot, SitePhoto> {
  const parent = PARENT_NICHE_MAP[spec.parent]
  const validPool = parent.mediaPool.filter((id) => Boolean(MEDIA_CATALOG[id]))
  const offset = siblingIndex % Math.max(1, validPool.length)
  const rotated = [...validPool.slice(offset), ...validPool.slice(0, offset)]
  const chosen: string[] = []
  const pushUnique = (id?: string) => {
    if (id && MEDIA_CATALOG[id] && !chosen.includes(id)) {
      chosen.push(id)
    }
  }
  pushUnique(spec.heroPhoto)
  for (const id of rotated) pushUnique(id)
  // Fallback from catalog only if pool ever had < 7
  if (chosen.length < 7) {
    for (const id of Object.keys(MEDIA_CATALOG)) {
      if (MEDIA_CATALOG[id].group !== 'crew') pushUnique(id)
      if (chosen.length >= 7) break
    }
  }
  const crewChoices = parent.crewPool.filter((id) => Boolean(MEDIA_CATALOG[id]) && !chosen.includes(id))
  const crewId = crewChoices[hashStr(spec.slug) % Math.max(1, crewChoices.length)] ?? chosen[0]

  const toPhoto = (id: string, fallbackAlt: string): SitePhoto => ({
    ref: id,
    alt: MEDIA_CATALOG[id]?.alt ?? fallbackAlt,
  })

  return {
    hero: toPhoto(chosen[0], `${spec.bizName} featured work`),
    inset: toPhoto(chosen[1], `${spec.name} detail`),
    before: toPhoto(chosen[2], spec.compare[0]),
    after: toPhoto(chosen[3], spec.compare[1]),
    g1: toPhoto(chosen[4], `${spec.name} project`),
    g2: toPhoto(chosen[5], `${spec.name} vertical view`),
    g3: toPhoto(chosen[6], `${spec.name} finish detail`),
    crew: toPhoto(crewId, `${spec.bizName} lead`),
  }
}

export function materializeMicroNiche(
  spec: MicroNicheSpec,
  overrides?: Partial<Pick<ClientSite, 'id' | 'businessName' | 'city' | 'state' | 'phone' | 'email' | 'stage'>>,
): ClientSite {
  const parent = PARENT_NICHE_MAP[spec.parent]
  const siblings = MICRO_NICHES_BY_PARENT[spec.parent] ?? []
  const siblingIndex = Math.max(0, siblings.findIndex((s) => s.slug === spec.slug))
  const photos = pickPhotosForSpec(spec, siblingIndex)
  const h = hashStr(spec.slug)
  const leadName = LEAD_NAMES[h % LEAD_NAMES.length]
  const years = `${9 + (h % 14)} yrs in trade`
  const biz = overrides?.businessName?.trim() || spec.bizName
  const city = overrides?.city?.trim() || spec.city
  const state = overrides?.state?.trim() || spec.state
  const domain = `${slugify(biz).replace(/-/g, '')}.com`
  const now = new Date().toISOString()

  return {
    id: overrides?.id ?? `client-${spec.slug}-${h.toString(36)}`,
    slug: slugify(biz),
    parentNiche: spec.parent,
    microNicheSlug: spec.slug,
    microNicheName: spec.name,
    category: parent.category,
    stage: overrides?.stage ?? 'draft',
    createdAt: now,
    updatedAt: now,
    businessName: biz,
    city,
    state,
    phone: overrides?.phone?.trim() || spec.phone,
    email: overrides?.email?.trim() || `hello@${domain}`,
    hours: parent.hours,
    license: spec.license,
    serviceAreas: [city, ...parent.serviceAreas.filter((a) => a !== city).slice(0, 5)],
    logoMark: parent.logoMark,
    customLogoRef: '',
    stampNiche: spec.parent,
    headline: spec.headline,
    subhead: spec.subhead,
    primaryCta: parent.category === 'small-biz' ? 'Book Now' : 'Get a Quote',
    secondaryCta: 'Call',
    emergencyText: parent.emergencyText,
    compareBeforeLabel: spec.compare[0],
    compareAfterLabel: spec.compare[1],
    theme: spec.theme,
    fontPair: spec.fontPair,
    radius: spec.radius,
    addons: defaultAddons(spec.addons),
    sections: buildSectionsForSpec(spec),
    photos,
    stats: spec.stats.map(([value, label]) => ({ value, label })),
    services: spec.services.map(([name, line, price, turnaround], i) => ({
      id: `svc-${i + 1}`,
      name,
      line,
      price,
      turnaround,
    })),
    process: parent.process.map(([title, line]) => ({ title, line })),
    crew: [
      {
        name: leadName,
        role: parent.category === 'small-biz' ? 'Owner & Founder' : 'Owner & Lead Tech',
        years,
        photoRef: photos.crew.ref,
      },
    ],
    reviews: spec.reviews.map(([quote, author, location], i) => ({
      id: `rev-${i + 1}`,
      quote,
      author,
      location,
      rating: 5,
    })),
    faqs: spec.faqs.map(([question, answer], i) => ({
      id: `faq-${i + 1}`,
      question,
      answer,
    })),
    interview: {
      ownerName: leadName.split(' ')[0],
      registrar: '',
      existingUrl: '',
      bookingUrl: '',
      googleUrl: '',
      avgJobUsd: spec.avgJobUsd,
      missedJobsPerMonth: spec.missedJobs,
      retainerUsd: spec.retainerUsd,
      extraNotes: '',
      checklist: {
        domainAccess: false,
        logoReceived: false,
        photosReceived: false,
        pricesConfirmed: false,
        hoursConfirmed: false,
        retainerAgreed: false,
      },
    },
  }
}

export const FEATURED_STARTER_SLUGS = [
  'ev-charger-install',
  'custom-iron-driveway-gates',
  'curbless-walk-in-showers',
  'cedar-composite-decks',
  'hazardous-tree-removal',
  'mobile-ceramic-coating',
  'sourdough-micro-bakery',
  'skin-fade-beard-shop',
] as const

export function getStarterClients(): ClientSite[] {
  const stages = ['sent_1', 'booked', 'draft', 'sent_2', 'won', 'draft', 'sent_1', 'draft'] as const
  return FEATURED_STARTER_SLUGS.map((slug, idx) => {
    const spec = MICRO_NICHE_MAP[slug] ?? MICRO_NICHES[idx]
    return materializeMicroNiche(spec, {
      id: `starter-${spec.slug}`,
      stage: stages[idx],
    })
  })
}
