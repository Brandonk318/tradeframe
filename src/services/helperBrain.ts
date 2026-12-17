import type { ClientSite } from '../types/site'
import { resolveHelperProfile } from './helperAvatars'

export interface HelperReply {
  text: string
  action?: { label: string; href: string }
  suggestions?: string[]
}

export function answerHelperQuestion(site: ClientSite, rawQuery: string): HelperReply {
  const q = rawQuery.trim().toLowerCase()
  const profile = resolveHelperProfile(
    site.microNicheSlug,
    site.parentNiche,
    site.microNicheName,
    site.businessName,
  )

  if (!q) {
    return { text: profile.greeting, suggestions: profile.quickPrompts }
  }

  // Pricing & ballpark
  if (/(price|cost|rate|how much|ballpark|estimate|quote|cheap|expensive|fee|\$)/.test(q)) {
    const list = site.services.map((s) => `${s.name} (${s.price})`).join(' · ')
    return {
      text: `Starting rates for ${site.businessName}: ${list}. Text or call ${site.phone} for an exact flat quote.`,
      action: { label: 'Jump to Quote Form', href: '#tf-quote' },
      suggestions: ['How fast?', 'Areas covered', 'Licensed?'],
    }
  }

  // Turnaround / timing / hours / emergency
  if (/(fast|long|time|when|today|soon|hours|open|emergency|schedule|book|urgent)/.test(q)) {
    const speeds = site.services.slice(0, 3).map((s) => `${s.name}: ${s.turnaround}`).join(' · ')
    return {
      text: `Hours: ${site.hours}. Typical turnaround — ${speeds}.`,
      action: { label: `Call ${site.phone}`, href: `tel:${site.phone.replace(/[^+\d]/g, '')}` },
      suggestions: ['Starting prices', 'Areas covered', 'Warranty?'],
    }
  }

  // Service areas / location
  if (/(area|where|city|near|serve|zip|cover|location|local)/.test(q)) {
    return {
      text: `Based in ${site.city}, ${site.state} — covering ${site.serviceAreas.join(', ')}.`,
      action: { label: 'Request Estimate', href: '#tf-quote' },
      suggestions: ['Starting prices', 'How fast?', 'Licensed?'],
    }
  }

  // License / insured / warranty / permit
  if (/(licen|insur|bond|warrant|guarant|permit|certif|trust)/.test(q)) {
    const faqHit = site.faqs.find((f) => /(warrant|licen|insur|permit|guarant)/i.test(`${f.question} ${f.answer}`))
    return {
      text: faqHit
        ? `${site.license}. ${faqHit.answer}`
        : `${site.license}. Written scope and local crew on every job.`,
      suggestions: ['Starting prices', 'How fast?', 'Ballpark quote'],
    }
  }

  // Match against specific service names
  const svcHit = site.services.find((s) => {
    const tokens = s.name.toLowerCase().split(/\W+/).filter((w) => w.length > 3)
    return tokens.some((t) => q.includes(t))
  })
  if (svcHit) {
    return {
      text: `${svcHit.name}: ${svcHit.line} Starts at ${svcHit.price} (${svcHit.turnaround}).`,
      action: { label: 'Quote This Service', href: '#tf-quote' },
      suggestions: ['How fast?', 'Areas covered', 'Licensed?'],
    }
  }

  // Match against FAQ keywords
  const faqHit = site.faqs.find((f) => {
    const tokens = f.question.toLowerCase().split(/\W+/).filter((w) => w.length > 3)
    return tokens.some((t) => q.includes(t))
  })
  if (faqHit) {
    return {
      text: faqHit.answer,
      suggestions: ['Starting prices', 'How fast?', 'Ballpark quote'],
    }
  }

  // Fallback grounded summary
  return {
    text: `I can share ${site.businessName}'s starting prices (${site.services[0]?.price ?? 'flat rates'}), turnaround (${site.services[0]?.turnaround ?? 'fast'}), or connect you directly at ${site.phone}.`,
    action: { label: 'Open Quote Form', href: '#tf-quote' },
    suggestions: profile.quickPrompts,
  }
}
