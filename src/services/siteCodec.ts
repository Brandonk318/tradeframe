import LZString from 'lz-string'
import type { ClientSite, PhotoSlot } from '../types/site'
import { isLocalUploadRef } from './mediaStore'

export const BANNED_SLOP_WORDS = [
  'elevate',
  'elevating',
  'transform',
  'transformative',
  'cutting-edge',
  'unleash',
  'comprehensive',
  'tailored solutions',
  'holistic',
  'premier',
  'next-level',
  'bespoke',
  'empower',
  'empowering',
  'delve',
  'trusted partner',
  'seamless experience',
  'state-of-the-art',
  'unparalleled',
  'world-class',
  'synergy',
  'game-changing',
  'revolutionize',
] as const

export interface CopyIssue {
  field: string
  kind: 'buzzword' | 'length'
  message: string
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'demo-site'
}

export function wordCount(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}

function findBuzzwords(text: string): string[] {
  const lower = text.toLowerCase()
  return BANNED_SLOP_WORDS.filter((w) => {
    const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(`\\b${escaped}\\b`, 'i').test(lower)
  })
}

export function checkCopyTightness(site: ClientSite): CopyIssue[] {
  const issues: CopyIssue[] = []
  const check = (field: string, text: string, maxWords: number) => {
    const hits = findBuzzwords(text)
    if (hits.length > 0) {
      issues.push({ field, kind: 'buzzword', message: `Avoid AI filler: ${hits.join(', ')}` })
    }
    const wc = wordCount(text)
    if (wc > maxWords) {
      issues.push({ field, kind: 'length', message: `${wc} words (target <= ${maxWords})` })
    }
  }

  check('Headline', site.headline, 7)
  check('Subhead', site.subhead, 14)
  check('Emergency strip', site.emergencyText, 12)
  site.services.forEach((s, i) => {
    check(`Service ${i + 1} line`, s.line, 11)
  })
  site.process.forEach((p, i) => {
    check(`Step ${i + 1} line`, p.line, 12)
  })
  site.reviews.forEach((r, i) => {
    check(`Review ${i + 1}`, r.quote, 22)
  })
  site.faqs.forEach((f, i) => {
    check(`FAQ ${i + 1} answer`, f.answer, 24)
  })
  return issues
}

export interface CallMathResult {
  monthlyLostUsd: number
  annualLostUsd: number
  roiMultiple: number
  jobsToBreakEven: number
}

export function computeCallMath(
  avgJobUsd: number,
  missedJobsPerMonth: number,
  retainerUsd: number,
): CallMathResult {
  const avg = Math.max(0, Number.isFinite(avgJobUsd) ? avgJobUsd : 0)
  const missed = Math.max(0, Number.isFinite(missedJobsPerMonth) ? missedJobsPerMonth : 0)
  const retainer = Math.max(1, Number.isFinite(retainerUsd) ? retainerUsd : 1)
  const monthlyLostUsd = Math.round(avg * missed)
  const annualLostUsd = monthlyLostUsd * 12
  const roiMultiple = Number((monthlyLostUsd / retainer).toFixed(1))
  const jobsToBreakEven = avg > 0 ? Math.max(1, Math.ceil(retainer / avg)) : 0
  return { monthlyLostUsd, annualLostUsd, roiMultiple, jobsToBreakEven }
}

export function encodeDemoLink(
  site: ClientSite,
  baseUrl: string,
): { url: string; strippedLocalCount: number } {
  let strippedLocalCount = 0
  const cleanPhotos = { ...site.photos }
  const slots = Object.keys(cleanPhotos) as PhotoSlot[]
  for (const slot of slots) {
    if (isLocalUploadRef(cleanPhotos[slot].ref)) {
      cleanPhotos[slot] = { ...cleanPhotos[slot], ref: '' }
      strippedLocalCount += 1
    }
  }
  const cleanCustomLogo = isLocalUploadRef(site.customLogoRef) ? '' : site.customLogoRef
  if (isLocalUploadRef(site.customLogoRef)) strippedLocalCount += 1

  const payload: Partial<ClientSite> = {
    ...site,
    customLogoRef: cleanCustomLogo,
    photos: cleanPhotos,
    // Keep share links clean by omitting internal interview notes & checklist
    interview: {
      ...site.interview,
      extraNotes: '',
      registrar: '',
    },
  }
  const compressed = LZString.compressToEncodedURIComponent(JSON.stringify(payload))
  const prefix = baseUrl.split('#')[0]
  return { url: `${prefix}#demo=${compressed}`, strippedLocalCount }
}

export function decodeDemoLink(hashOrParam: string): ClientSite | null {
  try {
    const raw = hashOrParam.startsWith('#demo=')
      ? hashOrParam.slice(6)
      : hashOrParam.startsWith('demo=')
        ? hashOrParam.slice(5)
        : hashOrParam
    if (!raw) return null
    const json = LZString.decompressFromEncodedURIComponent(raw)
    if (!json) return null
    const parsed = JSON.parse(json) as ClientSite
    if (!parsed || typeof parsed.businessName !== 'string' || !Array.isArray(parsed.sections)) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function generateOutreachMessages(site: ClientSite, demoUrl: string): {
  label: string
  timing: string
  stage: 'sent_1' | 'sent_2' | 'sent_3'
  text: string
}[] {
  const first = site.interview.ownerName.trim() || 'there'
  const trade = site.microNicheName.toLowerCase()
  return [
    {
      label: 'Message 1 — Demo Drop',
      timing: 'Day 0 · Cold SMS / Email',
      stage: 'sent_1',
      text: `Hey ${first} — quick one. I built a draft site for ${site.businessName} (${trade} in ${site.city}) so you could see how your services look on mobile before paying anything: ${demoUrl} — Want me to send over the 2-minute breakdown?`,
    },
    {
      label: 'Message 2 — Short Bump',
      timing: 'Day 2 · Follow-Up',
      stage: 'sent_2',
      text: `Hey ${first}, bumping that link in case you were out on a job. I can swap in your real photos and logo today if you like the direction: ${demoUrl}`,
    },
    {
      label: 'Message 3 — Soft Close',
      timing: 'Day 5 · Final Check',
      stage: 'sent_3',
      text: `Last note ${first} — should I keep the ${site.businessName} draft active or clear it off my board this week? Either way, appreciate the reply.`,
    },
  ]
}

export function generateInterviewBriefMd(site: ClientSite): string {
  const math = computeCallMath(
    site.interview.avgJobUsd,
    site.interview.missedJobsPerMonth,
    site.interview.retainerUsd,
  )
  const enabledAddons = Object.entries(site.addons)
    .filter(([, v]) => v)
    .map(([k]) => k)
  const activeSections = site.sections
    .filter((s) => s.enabled)
    .map((s, i) => `${i + 1}. ${s.type} (${s.variant})`)
  const cl = site.interview.checklist
  const box = (v: boolean) => (v ? '[x]' : '[ ]')

  return [
    `# Developer & Launch Brief — ${site.businessName}`,
    '',
    `- **Micro-Niche:** ${site.microNicheName} (\`${site.microNicheSlug}\`)`,
    `- **Location:** ${site.city}, ${site.state}`,
    `- **Phone:** ${site.phone}`,
    `- **Email:** ${site.email}`,
    `- **Hours:** ${site.hours}`,
    `- **License:** ${site.license}`,
    `- **Owner / Contact:** ${site.interview.ownerName || 'TBD'}`,
    `- **Domain Registrar:** ${site.interview.registrar || 'TBD'}`,
    `- **Existing URL:** ${site.interview.existingUrl || 'None'}`,
    `- **Pipeline Stage:** ${site.stage}`,
    '',
    '## Visual System',
    `- **Theme:** \`${site.theme}\``,
    `- **Font Pair:** \`${site.fontPair}\``,
    `- **Radius:** \`${site.radius}\``,
    `- **Logo Mark:** \`${site.customLogoRef ? 'custom-upload' : site.logoMark}\``,
    `- **Enabled Add-Ons:** ${enabledAddons.length ? enabledAddons.join(', ') : 'none'}`,
    '',
    '## Active Section Order',
    ...activeSections,
    '',
    '## Services & Pricing',
    ...site.services.map((s) => `- **${s.name}** — ${s.line} (${s.price} · ${s.turnaround})`),
    '',
    '## Call ROI Numbers',
    `- Avg Job Value: $${site.interview.avgJobUsd.toLocaleString('en-US')}`,
    `- Est. Missed Jobs / Month: ${site.interview.missedJobsPerMonth}`,
    `- Monthly Retainer: $${site.interview.retainerUsd.toLocaleString('en-US')}/mo`,
    `- Est. Monthly Missed Revenue: $${math.monthlyLostUsd.toLocaleString('en-US')} (${math.roiMultiple}x retainer)`,
    `- Break-Even: ${math.jobsToBreakEven} job(s)/month`,
    '',
    '## Onboarding Checklist',
    `- ${box(cl.domainAccess)} Domain / DNS access confirmed`,
    `- ${box(cl.logoReceived)} Logo received`,
    `- ${box(cl.photosReceived)} Real job photos received`,
    `- ${box(cl.pricesConfirmed)} Services & prices confirmed`,
    `- ${box(cl.hoursConfirmed)} Hours & service areas confirmed`,
    `- ${box(cl.retainerAgreed)} Monthly retainer agreed`,
    '',
    '## Extra Requested Features & Notes',
    site.interview.extraNotes.trim() || '_No extra requests logged yet._',
    '',
  ].join('\n')
}
