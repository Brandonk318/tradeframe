import fs from 'node:fs'
import path from 'node:path'
import JSZip from 'jszip'
import { describe, expect, it } from 'vitest'
import {
  CATALOG_COUNTS,
  materializeMicroNiche,
  MICRO_NICHES,
  MICRO_NICHES_BY_PARENT,
} from '../src/data/catalog'
import { MEDIA_CATALOG } from '../src/data/mediaCatalog'
import { PARENT_NICHES } from '../src/data/parentNiches'
import { FONT_PAIRS, THEMES } from '../src/data/themes'
import { buildStandaloneHtml, exportDeveloperZip } from '../src/services/exporter'
import {
  renderHelperAvatarSvg,
  resolveHelperProfile,
  TOTAL_AVATAR_ARCHETYPES,
} from '../src/services/helperAvatars'
import { answerHelperQuestion } from '../src/services/helperBrain'
import {
  checkCopyTightness,
  computeCallMath,
  decodeDemoLink,
  encodeDemoLink,
  generateInterviewBriefMd,
} from '../src/services/siteCodec'
import type { PhotoSlot } from '../src/types/site'

const ROOT = path.resolve(__dirname, '..')
const MEDIA_ROOT = path.join(ROOT, 'public', 'media')

describe('Tradeframe 40 × 5 = 200 micro-niche recount & quality', () => {
  it('has exactly 40 parent niches and exactly 5 micro-niches per parent (200 total)', () => {
    expect(PARENT_NICHES.length).toBe(40)
    expect(CATALOG_COUNTS.parents).toBe(40)
    expect(MICRO_NICHES.length).toBe(200)
    expect(CATALOG_COUNTS.micro).toBe(200)
    expect(CATALOG_COUNTS.contractorMicro + CATALOG_COUNTS.smallBizMicro).toBe(200)

    const badCounts: string[] = []
    for (const parent of PARENT_NICHES) {
      const count = (MICRO_NICHES_BY_PARENT[parent.id] ?? []).length
      if (count !== 5) badCounts.push(`${parent.id}=${count}`)
    }
    expect(badCounts).toEqual([])
  })

  it('has 100% unique micro-niche slugs and unique business names', () => {
    const slugs = new Set(MICRO_NICHES.map((m) => m.slug))
    expect(slugs.size).toBe(200)
    const names = new Set(MICRO_NICHES.map((m) => m.bizName.toLowerCase().trim()))
    expect(names.size).toBe(200)
  })

  it('assigns valid themes, font pairs, distinct sibling themes, and zero AI slop copy across all 200', () => {
    const copyFailures: string[] = []
    for (const spec of MICRO_NICHES) {
      expect(THEMES[spec.theme], `bad theme on ${spec.slug}`).toBeDefined()
      expect(FONT_PAIRS[spec.fontPair], `bad font on ${spec.slug}`).toBeDefined()
      const site = materializeMicroNiche(spec)
      const issues = checkCopyTightness(site)
      if (issues.length > 0) {
        copyFailures.push(`${spec.slug}: ${issues.map((i) => `${i.field}=${i.message}`).join('; ')}`)
      }
    }
    expect(copyFailures).toEqual([])

    for (const parent of PARENT_NICHES) {
      const siblings = MICRO_NICHES_BY_PARENT[parent.id]
      const uniqueThemes = new Set(siblings.map((s) => s.theme))
      expect(uniqueThemes.size, `sibling theme overlap in ${parent.id}`).toBeGreaterThanOrEqual(4)
    }
  })

  it('maps 8 unique existing multi-format photos and a PNG stamp to every single micro-niche', () => {
    for (const parent of PARENT_NICHES) {
      const stampPath = path.join(MEDIA_ROOT, 'stamps', `${parent.id}.png`)
      expect(fs.existsSync(stampPath), `missing stamp ${stampPath}`).toBe(true)
    }
    for (const entry of Object.values(MEDIA_CATALOG)) {
      expect(fs.existsSync(path.join(MEDIA_ROOT, 'p', `${entry.id}.jpg`)), `missing jpg ${entry.id}`).toBe(true)
      expect(fs.existsSync(path.join(MEDIA_ROOT, 'p', `${entry.id}.webp`)), `missing webp ${entry.id}`).toBe(true)
      if (entry.hasAvif) {
        expect(fs.existsSync(path.join(MEDIA_ROOT, 'p', `${entry.id}.avif`)), `missing avif ${entry.id}`).toBe(true)
      }
    }
    const slots: PhotoSlot[] = ['hero', 'inset', 'before', 'after', 'g1', 'g2', 'g3', 'crew']
    for (const spec of MICRO_NICHES) {
      const site = materializeMicroNiche(spec)
      const refs = slots.map((s) => site.photos[s].ref)
      expect(new Set(refs).size, `duplicate photo inside ${spec.slug}`).toBe(8)
      for (const ref of refs) {
        expect(MEDIA_CATALOG[ref], `unknown media ref ${ref} in ${spec.slug}`).toBeDefined()
      }
    }
  })
})

describe('Codec, ROI math, and exporters', () => {
  it('round-trips #demo= links and strips local idb: uploads honestly', () => {
    const site = materializeMicroNiche(MICRO_NICHES[0])
    site.photos.hero.ref = 'idb:local-hero-1'
    site.customLogoRef = 'idb:local-logo-1'
    const { url, strippedLocalCount } = encodeDemoLink(site, 'https://example.com/tradeframe/')
    expect(strippedLocalCount).toBe(2)
    expect(url.startsWith('https://example.com/tradeframe/#demo=')).toBe(true)
    const decoded = decodeDemoLink(url.slice(url.indexOf('#demo=')))
    expect(decoded).not.toBeNull()
    expect(decoded?.businessName).toBe(site.businessName)
    expect(decoded?.photos.hero.ref).toBe('')
    expect(decoded?.customLogoRef).toBe('')
  })

  it('computes 3-question ROI call math accurately', () => {
    const m = computeCallMath(1500, 3, 297)
    expect(m.monthlyLostUsd).toBe(4500)
    expect(m.annualLostUsd).toBe(54000)
    expect(m.roiMultiple).toBe(15.2)
    expect(m.jobsToBreakEven).toBe(1)
  })

  it('escapes HTML safely in standalone export and prevents script injection', () => {
    const site = materializeMicroNiche(MICRO_NICHES[0])
    site.businessName = 'Acme </script><script>alert(1)</script>'
    site.headline = 'Clean <b>Work</b> Fast'
    const html = buildStandaloneHtml(
      site,
      {
        slots: {
          hero: 'data:image/jpeg;base64,AA==',
          inset: '',
          before: '',
          after: '',
          g1: '',
          g2: '',
          g3: '',
          crew: '',
        },
        customLogo: '',
        stamp: '',
      },
      'single',
    )
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(html).not.toContain('Acme </script><script>alert(1)</script>')
    expect(html).toContain('&lt;b&gt;Work&lt;/b&gt;')
  })

  it('packages developer handoff ZIP with all required files', async () => {
    const site = materializeMicroNiche(MICRO_NICHES[0])
    const blob = await exportDeveloperZip(site, false)
    const buf = await blob.arrayBuffer()
    const zip = await JSZip.loadAsync(buf)
    const names = Object.keys(zip.files).sort()
    expect(names).toEqual([
      'CREDITS.md',
      'client.config.json',
      'index.html',
      'interview-brief.md',
      'script.js',
      'styles.css',
    ])
    const brief = generateInterviewBriefMd(site)
    expect(brief).toContain(site.businessName)
  })
})

describe('Micro-niche trade-object AI helpers & 3D export parity', () => {
  it('maps every single one of the 200 micro-niches to a valid trade-object SVG mascot', () => {
    expect(TOTAL_AVATAR_ARCHETYPES).toBeGreaterThanOrEqual(55)
    const usedKinds = new Set<string>()
    for (const spec of MICRO_NICHES) {
      const profile = resolveHelperProfile(spec.slug, spec.parent, spec.name, spec.bizName)
      expect(profile.mascotName.length).toBeGreaterThan(1)
      expect(profile.objectLabel.length).toBeGreaterThan(3)
      const svg = renderHelperAvatarSvg(profile.kind, 44, spec.slug)
      expect(svg).toContain('<svg')
      expect(svg).toContain('tf-av-face')
      usedKinds.add(profile.kind)
    }
    expect(usedKinds.size).toBeGreaterThanOrEqual(50)

    // Verify requested micro-niche archetypes specifically
    expect(resolveHelperProfile('whole-home-repiping', 'plumbing', 'Whole-Home Repiping', 'Test').kind).toBe('pipe')
    expect(resolveHelperProfile('seamless-aluminum-gutters', 'gutters', 'Seamless Gutters', 'Test').kind).toBe('ladder')
    expect(resolveHelperProfile('micro-mesh-leaf-guards', 'gutters', 'Leaf Guards', 'Test').kind).toBe('ladder')
    expect(resolveHelperProfile('ev-charger-install', 'electrical', 'EV Chargers', 'Test').kind).toBe('ev-plug')
    expect(resolveHelperProfile('sourdough-micro-bakery', 'coffee-bakery', 'Sourdough', 'Test').kind).toBe('sourdough-loaf')
    expect(resolveHelperProfile('skin-fade-beard-shop', 'barber-grooming', 'Barbershop', 'Test').kind).toBe('barber-clipper')
  })

  it('answers client-grounded questions with actual prices, hours, areas, and embeds helper + 3D tilt in HTML export', () => {
    const repipeSpec = MICRO_NICHES.find((m) => m.slug === 'whole-home-repiping')!
    const site = materializeMicroNiche(repipeSpec)
    const priceAns = answerHelperQuestion(site, 'What are your starting prices?')
    expect(priceAns.text).toContain(site.services[0].price)
    const areaAns = answerHelperQuestion(site, 'What areas do you cover?')
    expect(areaAns.text).toContain(site.city)
    const hourAns = answerHelperQuestion(site, 'How fast can you book?')
    expect(hourAns.text).toContain(site.hours)

    const html = buildStandaloneHtml(
      site,
      {
        slots: { hero: '', inset: '', before: '', after: '', g1: '', g2: '', g3: '', crew: '' },
        customLogo: '',
        stamp: '',
      },
      'single',
    )
    expect(html).toContain('data-ai-helper')
    expect(html).toContain('Copper Pipe Helper')
    expect(html).toContain('data-tilt')
    expect(html).toContain('data-reveal')
  })
})

