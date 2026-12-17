export type BusinessCategory = 'contractor' | 'small-biz'

export type ParentNicheId =
  | 'electrical'
  | 'plumbing'
  | 'hvac'
  | 'roofing'
  | 'gutters'
  | 'welding'
  | 'tile'
  | 'concrete'
  | 'hardscape'
  | 'tree'
  | 'landscaping'
  | 'irrigation'
  | 'fencing'
  | 'painting'
  | 'carpentry'
  | 'flooring'
  | 'drywall'
  | 'masonry'
  | 'windows'
  | 'garage-doors'
  | 'siding'
  | 'insulation'
  | 'pressure-wash'
  | 'window-clean'
  | 'pools'
  | 'foundation'
  | 'solar'
  | 'remodeling'
  | 'restoration'
  | 'junk-demo'
  | 'pest-wildlife'
  | 'handyman'
  | 'cleaning'
  | 'auto-detailing'
  | 'auto-services'
  | 'coffee-bakery'
  | 'food-catering'
  | 'barber-grooming'
  | 'pet-services'
  | 'fitness-wellness'

export type PipelineStage =
  | 'draft'
  | 'sent_1'
  | 'sent_2'
  | 'sent_3'
  | 'booked'
  | 'won'
  | 'lost'

export type SectionType =
  | 'hero'
  | 'stats'
  | 'services'
  | 'compare'
  | 'gallery'
  | 'process'
  | 'crew'
  | 'reviews'
  | 'faq'
  | 'cta'

export type HeroVariant = 'split' | 'full-bleed' | 'collage' | 'framed'
export type ServicesVariant = 'ruled-ledger' | 'photo-cards' | 'tier-matrix'
export type GalleryVariant = 'bento' | 'filmstrip' | 'grid-43' | 'masonry'

export type ThemeId =
  | 'copperline'
  | 'forge-iron'
  | 'limestone-teal'
  | 'travertine-moss'
  | 'bone-pine'
  | 'studio-cobalt'
  | 'oat-brick'
  | 'cream-brass'
  | 'zinc-terracotta'
  | 'harbor-slate'
  | 'chalk-sage'
  | 'sand-cedar'
  | 'linen-crimson'
  | 'pewter-ochre'
  | 'espresso-dark'
  | 'paper-ink'

export type FontPairId =
  | 'space-inter'
  | 'oswald-dm'
  | 'instrument-dm'
  | 'fraunces-dm'
  | 'bricolage-inter'
  | 'inter-mono'

export type RadiusMode = 'sharp' | 'craft' | 'soft'

export type LogoMarkId =
  | 'bolt'
  | 'pipe'
  | 'flame'
  | 'roof'
  | 'anvil'
  | 'grid'
  | 'slab'
  | 'deck'
  | 'pine'
  | 'fence'
  | 'brush'
  | 'door'
  | 'wave'
  | 'sun'
  | 'cup'
  | 'shear'

export type PhotoSlot =
  | 'hero'
  | 'inset'
  | 'before'
  | 'after'
  | 'g1'
  | 'g2'
  | 'g3'
  | 'crew'

export interface SitePhoto {
  ref: string
  alt: string
  caption?: string
}

export interface SectionConfig {
  id: SectionType
  type: SectionType
  enabled: boolean
  variant: string
}

export interface AddonFlags {
  emergencyBar: boolean
  financingBadge: boolean
  licenseRibbon: boolean
  bilingualBadge: boolean
  showPrices: boolean
  quoteEstimator: boolean
  bookingLink: boolean
  serviceAreaChips: boolean
  googleReviewsLink: boolean
  mobileCallBar: boolean
  showStamp: boolean
  beforeAfterLabels: boolean
  aiHelper: boolean
  motion3d: boolean
}

export interface ServiceItem {
  id: string
  name: string
  line: string
  price: string
  turnaround: string
}

export interface StatItem {
  value: string
  label: string
}

export interface ReviewItem {
  id: string
  quote: string
  author: string
  location: string
  rating: number
}

export interface FaqItem {
  id: string
  question: string
  answer: string
}

export interface CrewMember {
  name: string
  role: string
  years: string
  photoRef: string
}

export interface ProcessStep {
  title: string
  line: string
}

export interface InterviewData {
  ownerName: string
  registrar: string
  existingUrl: string
  bookingUrl: string
  googleUrl: string
  avgJobUsd: number
  missedJobsPerMonth: number
  retainerUsd: number
  extraNotes: string
  checklist: {
    domainAccess: boolean
    logoReceived: boolean
    photosReceived: boolean
    pricesConfirmed: boolean
    hoursConfirmed: boolean
    retainerAgreed: boolean
  }
}

export interface ClientSite {
  id: string
  slug: string
  parentNiche: ParentNicheId
  microNicheSlug: string
  microNicheName: string
  category: BusinessCategory
  stage: PipelineStage
  createdAt: string
  updatedAt: string
  businessName: string
  city: string
  state: string
  phone: string
  email: string
  hours: string
  license: string
  serviceAreas: string[]
  logoMark: LogoMarkId
  customLogoRef: string
  stampNiche: ParentNicheId
  headline: string
  subhead: string
  primaryCta: string
  secondaryCta: string
  emergencyText: string
  compareBeforeLabel: string
  compareAfterLabel: string
  theme: ThemeId
  fontPair: FontPairId
  radius: RadiusMode
  addons: AddonFlags
  sections: SectionConfig[]
  photos: Record<PhotoSlot, SitePhoto>
  stats: StatItem[]
  services: ServiceItem[]
  process: ProcessStep[]
  crew: CrewMember[]
  reviews: ReviewItem[]
  faqs: FaqItem[]
  interview: InterviewData
}

export interface ParentNicheDef {
  id: ParentNicheId
  name: string
  category: BusinessCategory
  logoMark: LogoMarkId
  mediaPool: string[]
  crewPool: string[]
  process: [string, string][]
  serviceAreas: string[]
  emergencyText: string
  hours: string
}

export interface MicroNicheSpec {
  slug: string
  parent: ParentNicheId
  name: string
  bizName: string
  city: string
  state: string
  phone: string
  license: string
  headline: string
  subhead: string
  theme: ThemeId
  fontPair: FontPairId
  radius: RadiusMode
  heroVariant: HeroVariant
  servicesVariant: ServicesVariant
  galleryVariant: GalleryVariant
  heroPhoto?: string
  compare: [string, string]
  stats: [string, string][]
  services: [string, string, string, string][]
  reviews: [string, string, string][]
  faqs: [string, string][]
  avgJobUsd: number
  missedJobs: number
  retainerUsd: number
  addons?: Partial<AddonFlags>
}

export const PHOTO_SLOT_META: {
  slot: PhotoSlot
  label: string
  aspect: string
  ratioCss: string
  preferAvif: boolean
}[] = [
  { slot: 'hero', label: 'Hero Lead', aspect: '16:9', ratioCss: '16 / 9', preferAvif: true },
  { slot: 'inset', label: 'Hero Portrait', aspect: '4:5', ratioCss: '4 / 5', preferAvif: false },
  { slot: 'before', label: 'Compare Left', aspect: '4:3', ratioCss: '4 / 3', preferAvif: true },
  { slot: 'after', label: 'Compare Right', aspect: '4:3', ratioCss: '4 / 3', preferAvif: true },
  { slot: 'g1', label: 'Gallery Wide', aspect: '3:2', ratioCss: '3 / 2', preferAvif: false },
  { slot: 'g2', label: 'Gallery Vertical', aspect: '3:4', ratioCss: '3 / 4', preferAvif: false },
  { slot: 'g3', label: 'Gallery Square', aspect: '1:1', ratioCss: '1 / 1', preferAvif: false },
  { slot: 'crew', label: 'Owner Portrait', aspect: '1:1', ratioCss: '1 / 1', preferAvif: false },
]

export const SECTION_LABELS: Record<SectionType, string> = {
  hero: 'Hero',
  stats: 'Proof Stats',
  services: 'Services',
  compare: 'Before / After',
  gallery: 'Photo Grid',
  process: 'Process',
  crew: 'Owner & Crew',
  reviews: 'Reviews',
  faq: 'FAQ',
  cta: 'Quote Form',
}

export const STAGE_META: { id: PipelineStage; label: string; tone: string }[] = [
  { id: 'draft', label: 'Draft', tone: 'neutral' },
  { id: 'sent_1', label: 'Sent #1', tone: 'info' },
  { id: 'sent_2', label: 'Follow-Up #2', tone: 'info' },
  { id: 'sent_3', label: 'Follow-Up #3', tone: 'warn' },
  { id: 'booked', label: 'Call Booked', tone: 'accent' },
  { id: 'won', label: 'Won', tone: 'good' },
  { id: 'lost', label: 'Lost', tone: 'muted' },
]

export const ADDON_META: { key: keyof AddonFlags; label: string; hint: string }[] = [
  { key: 'emergencyBar', label: 'Urgent Top Strip', hint: 'Same-day dispatch or alert banner' },
  { key: 'licenseRibbon', label: 'License Line', hint: 'Shows license & insured note' },
  { key: 'showPrices', label: 'Starting Prices', hint: 'Display transparent service rates' },
  { key: 'quoteEstimator', label: 'Quick Estimator', hint: 'Interactive scope + ballpark tool' },
  { key: 'serviceAreaChips', label: 'Service Areas', hint: 'Nearby town chips in footer' },
  { key: 'showStamp', label: 'Trade PNG Seal', hint: 'Transparent circular trade stamp' },
  { key: 'beforeAfterLabels', label: 'Slider Labels', hint: 'Overlay tags on compare slider' },
  { key: 'financingBadge', label: 'Financing Tag', hint: 'Monthly payment option note' },
  { key: 'bilingualBadge', label: 'Bilingual Tag', hint: 'Se habla Español indicator' },
  { key: 'bookingLink', label: 'Direct Booking', hint: 'Adds Book Online action link' },
  { key: 'googleReviewsLink', label: 'Google Reviews Link', hint: 'Link to public review profile' },
  { key: 'mobileCallBar', label: 'Sticky Mobile Bar', hint: 'Call & text bar on small screens' },
  { key: 'aiHelper', label: 'Niche AI Helper', hint: 'Custom trade-object mascot assistant' },
  { key: 'motion3d', label: '3D Motion & Tilt', hint: 'Interactive 3D depth & scroll reveal' },
]
