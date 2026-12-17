import type { ParentNicheId } from '../types/site'

export type HelperAvatarKind =
  | 'ev-plug'
  | 'breaker-box'
  | 'generator'
  | 'light-lamp'
  | 'pipe'
  | 'water-heater'
  | 'drain-jet'
  | 'ac-unit'
  | 'duct-fan'
  | 'roof-ridge'
  | 'skylight'
  | 'ladder'
  | 'gutter-spout'
  | 'french-drain'
  | 'welder-mask'
  | 'iron-gate'
  | 'steel-beam'
  | 'trowel'
  | 'shower-head'
  | 'concrete-float'
  | 'epoxy-roller'
  | 'deck-plank'
  | 'pergola'
  | 'fire-pit'
  | 'pine-tree'
  | 'stump'
  | 'lawn-mower'
  | 'sprinkler'
  | 'fence-post'
  | 'paint-roller'
  | 'cabinet-door'
  | 'hand-plane'
  | 'oak-plank'
  | 'putty-knife'
  | 'brick-stack'
  | 'chimney'
  | 'window-pane'
  | 'garage-door'
  | 'siding-panel'
  | 'foam-nozzle'
  | 'pressure-wand'
  | 'squeegee'
  | 'pool-skimmer'
  | 'pier-jack'
  | 'solar-panel'
  | 'battery-wall'
  | 'blueprint-house'
  | 'air-mover'
  | 'dumpster-box'
  | 'pest-shield'
  | 'cordless-drill'
  | 'spray-bottle'
  | 'buffer-pad'
  | 'brake-rotor'
  | 'windshield'
  | 'espresso-cup'
  | 'sourdough-loaf'
  | 'pizza-peel'
  | 'charcuterie'
  | 'barber-clipper'
  | 'bath-brush'
  | 'kettlebell'
  | 'sauna-bucket'

export interface HelperProfile {
  kind: HelperAvatarKind
  mascotName: string
  objectLabel: string
  greeting: string
  quickPrompts: string[]
}

const SLUG_RULES: [RegExp, HelperAvatarKind, string, string][] = [
  // Electrical
  [/ev-charger/, 'ev-plug', 'Volt', 'EV Plug Helper'],
  [/panel|knob-tube/, 'breaker-box', 'Trip', 'Breaker Panel Helper'],
  [/generator/, 'generator', 'Genny', 'Standby Gen Helper'],
  [/lighting/, 'light-lamp', 'Lumen', 'Lighting Helper'],
  // Plumbing
  [/repip|slab-leak|sewer/, 'pipe', 'Pip', 'Copper Pipe Helper'],
  [/water-heater/, 'water-heater', 'Heet', 'Tankless Unit Helper'],
  [/hydro-jet|drain/, 'drain-jet', 'Jet', 'Drain Nozzle Helper'],
  // HVAC
  [/mini-split|ac-system|refrigeration/, 'ac-unit', 'Breeze', 'Condenser Helper'],
  [/furnace|ductwork/, 'duct-fan', 'Ducty', 'Airflow Duct Helper'],
  // Roofing
  [/skylight/, 'skylight', 'Pane', 'Skylight Helper'],
  [/roof/, 'roof-ridge', 'Ridge', 'Roof Ridge Helper'],
  // Gutters & Drainage
  [/leaf-guard|aluminum-gutter/, 'ladder', 'Rung', 'Gutter Ladder Helper'],
  [/copper-half-round/, 'gutter-spout', 'Spout', 'Copper Gutter Helper'],
  [/french-drain|downspout/, 'french-drain', 'Flow', 'Drain Channel Helper'],
  // Welding
  [/driveway-gate|pool-fencing/, 'iron-gate', 'Latch', 'Iron Gate Helper'],
  [/beam-fabrication/, 'steel-beam', 'I-Beam', 'Steel Beam Helper'],
  [/welding|railing/, 'welder-mask', 'Arc', 'Welding Hood Helper'],
  // Tile
  [/shower/, 'shower-head', 'Mist', 'Shower Head Helper'],
  [/tile|porcelain|marble|backsplash/, 'trowel', 'Notch', 'Tile Trowel Helper'],
  // Concrete
  [/polyaspartic|epoxy/, 'epoxy-roller', 'Flake', 'Coating Roller Helper'],
  [/concrete|stamped|driveway|retaining/, 'concrete-float', 'Slab', 'Concrete Float Helper'],
  // Hardscape
  [/pergola/, 'pergola', 'Joist', 'Timber Pergola Helper'],
  [/fire-pit|outdoor-kitchen/, 'fire-pit', 'Ember', 'Stone Fire Pit Helper'],
  [/deck|paver/, 'deck-plank', 'Cedar', 'Deck Plank Helper'],
  // Tree
  [/stump/, 'stump', 'Stumpy', 'Tree Stump Helper'],
  [/tree|crown|lot-brush/, 'pine-tree', 'Bark', 'Arbor Pine Helper'],
  // Landscaping & Irrigation
  [/sprinkler|drip|backflow|winterization/, 'sprinkler', 'Spray', 'Sprinkler Head Helper'],
  [/sod|turf|xeriscap|mulch|grounds/, 'lawn-mower', 'Turf', 'Lawn Mower Helper'],
  // Fencing
  [/fenc|gate-opener/, 'fence-post', 'Picket', 'Fence Post Helper'],
  // Painting
  [/cabinet-refinish/, 'cabinet-door', 'Shaker', 'Cabinet Door Helper'],
  [/paint|limewash|millwork/, 'paint-roller', 'Coat', 'Paint Roller Helper'],
  // Carpentry
  [/bookcase|molding|trim|mudroom|porch-column/, 'hand-plane', 'Plane', 'Wood Plane Helper'],
  // Flooring
  [/floor|hardwood|vinyl-plank|herringbone|subfloor/, 'oak-plank', 'Grain', 'Oak Plank Helper'],
  // Drywall
  [/drywall|skim|popcorn|plaster|ceiling/, 'putty-knife', 'Blade', 'Taping Knife Helper'],
  // Masonry
  [/chimney|fireplace/, 'chimney', 'Flue', 'Chimney Stack Helper'],
  [/brick|stone|flagstone/, 'brick-stack', 'Kiln', 'Brick Mason Helper'],
  // Windows & Doors
  [/window-wash|bird-proofing|hard-water|storefront-route|skylight-chandelier/, 'squeegee', 'Squee', 'Squeegee Helper'],
  [/window|patio-door|entry-door|glass/, 'window-pane', 'Sash', 'Window Frame Helper'],
  // Garage Doors
  [/garage|spring-replacement|belt-drive|roll-up/, 'garage-door', 'Coil', 'Garage Door Helper'],
  // Siding
  [/siding|cladding|soffit/, 'siding-panel', 'Clad', 'Siding Plank Helper'],
  // Insulation
  [/foam|insulation|encapsulation|radiant/, 'foam-nozzle', 'R-Max', 'Foam Nozzle Helper'],
  // Pressure Wash
  [/soft-wash|surface-cleaning|moss|gum-cleaning|paver-sanding/, 'pressure-wand', 'Wand', 'Wash Wand Helper'],
  // Pools
  [/pool/, 'pool-skimmer', 'Skim', 'Pool Skimmer Helper'],
  // Foundation
  [/basement-waterproof|pier|vapor-barrier|sump|crack-injection/, 'pier-jack', 'Pier', 'Foundation Pier Helper'],
  // Solar
  [/battery-storage/, 'battery-wall', 'Cell', 'Battery Wall Helper'],
  [/solar/, 'solar-panel', 'Ray', 'Solar Panel Helper'],
  // Remodeling
  [/kitchen-remodel|bath-renovation|basement-finishing|adu-|sunroom/, 'blueprint-house', 'Draft', 'Blueprint Helper'],
  // Restoration
  [/water-extraction|mold|fire-smoke|sewage|dehumidify/, 'air-mover', 'Dryer', 'Air Mover Helper'],
  // Junk & Demo
  [/demolition|cleanout|dumpster|hot-tub|moving/, 'dumpster-box', 'Haul', 'Roll-Off Box Helper'],
  // Pest
  [/termite|wildlife|rodent|mosquito|bed-bug/, 'pest-shield', 'Guard', 'Barrier Shield Helper'],
  // Handyman
  [/tv-mount|assembly|punch-list|smart-lock|grab-bar/, 'cordless-drill', 'Torque', 'Cordless Drill Helper'],
  // Cleaning
  [/deep-clean|construction-clean|airbnb|janitorial|upholstery/, 'spray-bottle', 'Gleam', 'Spray Bottle Helper'],
  // Auto Detailing
  [/ceramic|paint-correction|steam-odor|protection-film|boat-detail/, 'buffer-pad', 'Gloss', 'Polisher Pad Helper'],
  // Auto Services
  [/windshield|tint-fleet/, 'windshield', 'Glass', 'Windshield Helper'],
  [/dent|brake|diesel/, 'brake-rotor', 'Rotor', 'Brake Rotor Helper'],
  // Coffee & Bakery
  [/sourdough|cake/, 'sourdough-loaf', 'Crust', 'Sourdough Loaf Helper'],
  [/espresso|roastery|matcha/, 'espresso-cup', 'Spro', 'Espresso Cup Helper'],
  // Food & Catering
  [/charcuterie/, 'charcuterie', 'Board', 'Grazing Board Helper'],
  [/pizza|chef|bbq|gelato/, 'pizza-peel', 'Peel', 'Pizza Peel Helper'],
  // Barber
  [/fade|shave|scalp|hair-replacement|barber/, 'barber-clipper', 'Clip', 'Barber Clipper Helper'],
  // Pets
  [/dog|cat-|pet-/, 'bath-brush', 'Suds', 'Pet Groom Helper'],
  // Fitness & Wellness
  [/sauna|iv-wellness/, 'sauna-bucket', 'Steam', 'Sauna Bucket Helper'],
  [/strength|pilates|massage/, 'kettlebell', 'Bell', 'Kettlebell Helper'],
]

const PARENT_FALLBACK: Record<ParentNicheId, [HelperAvatarKind, string, string]> = {
  electrical: ['ev-plug', 'Volt', 'Electrical Helper'],
  plumbing: ['pipe', 'Pip', 'Copper Pipe Helper'],
  hvac: ['ac-unit', 'Breeze', 'HVAC Unit Helper'],
  roofing: ['roof-ridge', 'Ridge', 'Roof Ridge Helper'],
  gutters: ['ladder', 'Rung', 'Gutter Ladder Helper'],
  welding: ['welder-mask', 'Arc', 'Welding Hood Helper'],
  tile: ['trowel', 'Notch', 'Tile Trowel Helper'],
  concrete: ['concrete-float', 'Slab', 'Concrete Helper'],
  hardscape: ['deck-plank', 'Cedar', 'Deck Plank Helper'],
  tree: ['pine-tree', 'Bark', 'Arbor Helper'],
  landscaping: ['lawn-mower', 'Turf', 'Lawn Mower Helper'],
  irrigation: ['sprinkler', 'Spray', 'Sprinkler Helper'],
  fencing: ['fence-post', 'Picket', 'Fence Post Helper'],
  painting: ['paint-roller', 'Coat', 'Paint Roller Helper'],
  carpentry: ['hand-plane', 'Plane', 'Wood Plane Helper'],
  flooring: ['oak-plank', 'Grain', 'Oak Plank Helper'],
  drywall: ['putty-knife', 'Blade', 'Taping Knife Helper'],
  masonry: ['brick-stack', 'Kiln', 'Brick Mason Helper'],
  windows: ['window-pane', 'Sash', 'Window Frame Helper'],
  'garage-doors': ['garage-door', 'Coil', 'Garage Door Helper'],
  siding: ['siding-panel', 'Clad', 'Siding Helper'],
  insulation: ['foam-nozzle', 'R-Max', 'Foam Nozzle Helper'],
  'pressure-wash': ['pressure-wand', 'Wand', 'Wash Wand Helper'],
  'window-clean': ['squeegee', 'Squee', 'Squeegee Helper'],
  pools: ['pool-skimmer', 'Skim', 'Pool Skimmer Helper'],
  foundation: ['pier-jack', 'Pier', 'Foundation Pier Helper'],
  solar: ['solar-panel', 'Ray', 'Solar Panel Helper'],
  remodeling: ['blueprint-house', 'Draft', 'Blueprint Helper'],
  restoration: ['air-mover', 'Dryer', 'Air Mover Helper'],
  'junk-demo': ['dumpster-box', 'Haul', 'Roll-Off Helper'],
  'pest-wildlife': ['pest-shield', 'Guard', 'Barrier Helper'],
  handyman: ['cordless-drill', 'Torque', 'Cordless Drill Helper'],
  cleaning: ['spray-bottle', 'Gleam', 'Spray Bottle Helper'],
  'auto-detailing': ['buffer-pad', 'Gloss', 'Polisher Pad Helper'],
  'auto-services': ['brake-rotor', 'Rotor', 'Brake Rotor Helper'],
  'coffee-bakery': ['espresso-cup', 'Spro', 'Espresso Cup Helper'],
  'food-catering': ['pizza-peel', 'Peel', 'Pizza Peel Helper'],
  'barber-grooming': ['barber-clipper', 'Clip', 'Barber Clipper Helper'],
  'pet-services': ['bath-brush', 'Suds', 'Pet Groom Helper'],
  'fitness-wellness': ['kettlebell', 'Bell', 'Kettlebell Helper'],
}

export function resolveHelperProfile(
  microSlug: string,
  parent: ParentNicheId,
  microName: string,
  businessName: string,
): HelperProfile {
  for (const [rx, kind, mascotName, objectLabel] of SLUG_RULES) {
    if (rx.test(microSlug)) {
      return {
        kind,
        mascotName,
        objectLabel,
        greeting: `Hi — I'm ${mascotName}, ${businessName}'s ${microName.toLowerCase()} helper. Ask prices, timing, or get a ballpark.`,
        quickPrompts: ['Starting prices', 'How fast?', 'Areas covered', 'Ballpark quote'],
      }
    }
  }
  const [kind, mascotName, objectLabel] = PARENT_FALLBACK[parent]
  return {
    kind,
    mascotName,
    objectLabel,
    greeting: `Hi — I'm ${mascotName}, ${businessName}'s ${microName.toLowerCase()} helper. Ask prices, timing, or get a ballpark.`,
    quickPrompts: ['Starting prices', 'How fast?', 'Areas covered', 'Ballpark quote'],
  }
}

// Shared friendly mascot face overlay (glossy 3D eyes + upbeat smile) placed on every trade object
function face(cx: number, cy: number, scale = 1, light = false): string {
  const fill = light ? '#f8f6f2' : '#181c22'
  const shine = light ? '#181c22' : '#ffffff'
  const dx = 6.2 * scale
  const r = 2.6 * scale
  return `
    <g class="tf-av-face">
      <circle cx="${cx - dx}" cy="${cy}" r="${r}" fill="${fill}"/>
      <circle cx="${cx + dx}" cy="${cy}" r="${r}" fill="${fill}"/>
      <circle cx="${cx - dx + 0.8 * scale}" cy="${cy - 0.9 * scale}" r="${0.95 * scale}" fill="${shine}"/>
      <circle cx="${cx + dx + 0.8 * scale}" cy="${cy - 0.9 * scale}" r="${0.95 * scale}" fill="${shine}"/>
      <path d="M${cx - 4.2 * scale} ${cy + 5.2 * scale} Q${cx} ${cy + 8.6 * scale} ${cx + 4.2 * scale} ${cy + 5.2 * scale}" stroke="${fill}" stroke-width="${1.9 * scale}" stroke-linecap="round" fill="none"/>
    </g>`
}

// 3D-shaded trade-object mascot SVG bodies (64x64 viewBox) using current theme CSS vars + metallic highlights
const AVATAR_BODIES: Record<HelperAvatarKind, string> = {
  pipe: `
    <path d="M16 48 V26 C16 17 22 12 31 12 H48 V26 H32 C30 26 29 27 29 29 V48 Z" fill="url(#g-copper)" stroke="#231a14" stroke-width="2" stroke-linejoin="round"/>
    <rect x="11" y="45" width="23" height="8" rx="3" fill="url(#g-metal)" stroke="#231a14" stroke-width="2"/>
    <rect x="45" y="8" width="8" height="22" rx="3" fill="url(#g-metal)" stroke="#231a14" stroke-width="2"/>
    <path d="M21 44 V26 C21 20 25 17 31 17 H44" stroke="rgba(255,255,255,0.45)" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    ${face(27, 25, 0.88)}`,
  'water-heater': `
    <rect x="16" y="10" width="32" height="42" rx="7" fill="url(#g-cream)" stroke="#1e242b" stroke-width="2"/>
    <rect x="22" y="16" width="20" height="14" rx="3" fill="#1e242b"/>
    <path d="M24 52 V57 M40 52 V57" stroke="url(#g-copper)" stroke-width="4" stroke-linecap="round"/>
    <path d="M32 36 c2.5 2.6 4 4.5 4 6.5 a4 4 0 0 1 -8 0 c0-2 1.5-3.9 4-6.5Z" fill="var(--tf-accent, #c4561a)"/>
    ${face(32, 22, 0.78, true)}`,
  'drain-jet': `
    <path d="M12 40 L36 16 L46 26 L22 50 Z" fill="url(#g-brass)" stroke="#231a14" stroke-width="2" stroke-linejoin="round"/>
    <path d="M42 12 L52 22 L46 26 L36 16 Z" fill="url(#g-metal)" stroke="#231a14" stroke-width="2"/>
    <path d="M49 12 L56 8 M52 17 L59 16 M46 8 L48 3" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"/>
    ${face(29, 33, 0.82)}`,
  ladder: `
    <path d="M18 55 L24 9 M46 55 L40 9" stroke="url(#g-metal)" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M18 55 L24 9 M46 55 L40 9" stroke="#1e242b" stroke-width="1.6" stroke-linecap="round"/>
    <rect x="20" y="12" width="24" height="17" rx="4" fill="url(#g-accent)" stroke="#1e242b" stroke-width="2"/>
    <path d="M22 36 H42 M20 44 H44 M19 51 H45" stroke="url(#g-metal)" stroke-width="3.8" stroke-linecap="round"/>
    <path d="M22 36 H42 M20 44 H44" stroke="#1e242b" stroke-width="1.2" stroke-linecap="round"/>
    ${face(32, 20, 0.85, true)}`,
  'gutter-spout': `
    <path d="M8 18 H54 V28 C54 32 50 34 45 34 H17 C12 34 8 32 8 28 Z" fill="url(#g-copper)" stroke="#231a14" stroke-width="2"/>
    <path d="M40 34 V49 L47 54" stroke="url(#g-copper)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M40 34 V49 L47 54" stroke="#231a14" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <circle cx="52" cy="54" r="3.2" fill="#38bdf8"/>
    ${face(27, 25, 0.82)}`,
  'french-drain': `
    <rect x="10" y="22" width="44" height="22" rx="11" fill="url(#g-slate)" stroke="#181c22" stroke-width="2"/>
    <path d="M18 24 V42 M26 24 V42 M38 24 V42 M46 24 V42" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
    <path d="M14 50 Q23 45 32 50 T50 50" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" fill="none"/>
    ${face(32, 32, 0.85, true)}`,
  'ev-plug': `
    <rect x="16" y="16" width="32" height="28" rx="9" fill="url(#g-accent)" stroke="#181c22" stroke-width="2"/>
    <rect x="23" y="8" width="5" height="9" rx="2" fill="url(#g-metal)" stroke="#181c22" stroke-width="1.8"/>
    <rect x="36" y="8" width="5" height="9" rx="2" fill="url(#g-metal)" stroke="#181c22" stroke-width="1.8"/>
    <path d="M32 44 V50 C32 55 39 56 44 53" stroke="#181c22" stroke-width="4" stroke-linecap="round" fill="none"/>
    <path d="M29 19 L26 24 H30 L28 28 L34 22 H30 L32 19 Z" fill="rgba(255,255,255,0.35)"/>
    ${face(32, 30, 0.9, true)}`,
  'breaker-box': `
    <rect x="13" y="10" width="38" height="44" rx="5" fill="url(#g-metal)" stroke="#181c22" stroke-width="2"/>
    <rect x="18" y="15" width="28" height="19" rx="3" fill="#1e242b"/>
    <rect x="19" y="38" width="11" height="5" rx="1.5" fill="var(--tf-accent, #c4561a)"/>
    <rect x="34" y="38" width="11" height="5" rx="1.5" fill="#22c55e"/>
    <rect x="19" y="45" width="11" height="5" rx="1.5" fill="#334155"/>
    <rect x="34" y="45" width="11" height="5" rx="1.5" fill="#334155"/>
    ${face(32, 24, 0.82, true)}`,
  generator: `
    <rect x="10" y="18" width="44" height="34" rx="6" fill="url(#g-cream)" stroke="#181c22" stroke-width="2"/>
    <rect x="10" y="18" width="44" height="9" rx="4" fill="url(#g-accent)" stroke="#181c22" stroke-width="2"/>
    <path d="M40 32 H49 M40 37 H49 M40 42 H49" stroke="#64748b" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M23 9 L28 16 H24 L27 21" stroke="var(--tf-accent, #c4561a)" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    ${face(25, 38, 0.8)}`,
  'light-lamp': `
    <circle cx="32" cy="27" r="17" fill="url(#g-warm)" stroke="#231a14" stroke-width="2"/>
    <rect x="24" y="43" width="16" height="8" rx="3" fill="url(#g-metal)" stroke="#231a14" stroke-width="2"/>
    <path d="M26 54 H38" stroke="#231a14" stroke-width="3" stroke-linecap="round"/>
    <path d="M32 5 V8 M11 16 L14 18 M53 16 L50 18" stroke="var(--tf-accent, #d97706)" stroke-width="2.4" stroke-linecap="round"/>
    ${face(32, 27, 0.9)}`,
  'ac-unit': `
    <rect x="9" y="15" width="46" height="34" rx="7" fill="url(#g-cream)" stroke="#181c22" stroke-width="2"/>
    <circle cx="43" cy="32" r="9" fill="#1e242b"/>
    <path d="M43 25 V39 M36 32 H50" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>
    <path d="M13 42 H29" stroke="var(--tf-accent, #0f766e)" stroke-width="2.6" stroke-linecap="round"/>
    ${face(22, 29, 0.78)}`,
  'duct-fan': `
    <ellipse cx="32" cy="32" rx="22" ry="16" fill="url(#g-metal)" stroke="#181c22" stroke-width="2"/>
    <ellipse cx="32" cy="32" rx="15" ry="10" fill="url(#g-cream)" stroke="#181c22" stroke-width="1.6"/>
    <path d="M12 18 Q32 10 52 18" stroke="var(--tf-accent, #0f766e)" stroke-width="2.5" stroke-linecap="round" fill="none"/>
    ${face(32, 31, 0.8)}`,
  'roof-ridge': `
    <path d="M7 33 L32 11 L57 33 H50 V52 H14 V33 Z" fill="url(#g-accent)" stroke="#181c22" stroke-width="2" stroke-linejoin="round"/>
    <path d="M22 20 V52 M32 11 V52 M42 20 V52" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
    <rect x="43" y="13" width="7" height="12" rx="1.5" fill="url(#g-copper)" stroke="#181c22" stroke-width="1.8"/>
    ${face(32, 36, 0.9, true)}`,
  skylight: `
    <path d="M10 42 L22 14 H54 L42 42 Z" fill="url(#g-sky)" stroke="#181c22" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M16 42 L28 14 M38 14 L26 42" stroke="rgba(255,255,255,0.45)" stroke-width="2"/>
    <rect x="8" y="42" width="38" height="7" rx="3" fill="url(#g-slate)" stroke="#181c22" stroke-width="2"/>
    ${face(32, 28, 0.82)}`,
  'welder-mask': `
    <path d="M15 15 C15 10 49 10 49 15 V40 C49 49 41 55 32 55 C23 55 15 49 15 40 Z" fill="url(#g-slate)" stroke="#121417" stroke-width="2"/>
    <rect x="20" y="21" width="24" height="13" rx="4" fill="#121417" stroke="var(--tf-accent, #ea6a20)" stroke-width="2"/>
    <path d="M24 10 L28 5 M36 10 L40 5 M32 9 V4" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round"/>
    ${face(32, 27, 0.78, true)}`,
  'iron-gate': `
    <rect x="12" y="16" width="40" height="36" rx="4" fill="url(#g-slate)" stroke="#121417" stroke-width="2"/>
    <path d="M20 16 V52 M28 16 V52 M36 16 V52 M44 16 V52" stroke="rgba(255,255,255,0.2)" stroke-width="2"/>
    <path d="M20 16 L20 10 M32 16 L32 8 M44 16 L44 10" stroke="#121417" stroke-width="3" stroke-linecap="round"/>
    <rect x="18" y="24" width="28" height="17" rx="4" fill="url(#g-accent)" stroke="#121417" stroke-width="1.8"/>
    ${face(32, 32, 0.82, true)}`,
  'steel-beam': `
    <path d="M12 12 H52 V21 H38 V43 H52 V52 H12 V43 H26 V21 H12 Z" fill="url(#g-metal)" stroke="#181c22" stroke-width="2" stroke-linejoin="round"/>
    ${face(32, 32, 0.78)}`,
  trowel: `
    <path d="M14 24 H50 V48 H44 V43 H38 V48 H32 V43 H26 V48 H20 V43 H14 Z" fill="url(#g-metal)" stroke="#181c22" stroke-width="2" stroke-linejoin="round"/>
    <rect x="22" y="11" width="20" height="9" rx="4.5" fill="url(#g-wood)" stroke="#181c22" stroke-width="2"/>
    <path d="M32 20 V24" stroke="#181c22" stroke-width="3.5"/>
    ${face(32, 33, 0.82)}`,
  'shower-head': `
    <path d="M14 24 C14 14 50 14 50 24 Z" fill="url(#g-brass)" stroke="#231a14" stroke-width="2"/>
    <rect x="28" y="8" width="8" height="9" rx="2" fill="url(#g-brass)" stroke="#231a14" stroke-width="2"/>
    <rect x="12" y="23" width="40" height="14" rx="6" fill="url(#g-cream)" stroke="#231a14" stroke-width="2"/>
    <path d="M20 43 V49 M28 45 V53 M36 45 V53 M44 43 V49" stroke="#38bdf8" stroke-width="2.8" stroke-linecap="round"/>
    ${face(32, 30, 0.8)}`,
  'concrete-float': `
    <path d="M10 34 L20 22 H44 L54 34 L46 48 H18 Z" fill="url(#g-metal)" stroke="#181c22" stroke-width="2" stroke-linejoin="round"/>
    <path d="M24 22 V13 H40 V22" stroke="url(#g-accent)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    ${face(32, 35, 0.84)}`,
  'epoxy-roller': `
    <rect x="12" y="14" width="40" height="22" rx="8" fill="url(#g-sky)" stroke="#181c22" stroke-width="2"/>
    <circle cx="19" cy="19" r="1.8" fill="#ffffff"/><circle cx="44" cy="21" r="1.8" fill="#181c22"/><circle cx="41" cy="31" r="1.6" fill="#ffffff"/>
    <path d="M52 25 H56 V39 H32 V54" stroke="#181c22" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <rect x="27" y="46" width="10" height="11" rx="3" fill="url(#g-accent)" stroke="#181c22" stroke-width="1.8"/>
    ${face(31, 25, 0.82)}`,
  'deck-plank': `
    <rect x="9" y="17" width="46" height="30" rx="5" fill="url(#g-wood)" stroke="#231a14" stroke-width="2"/>
    <path d="M9 27 H55 M9 37 H55" stroke="rgba(35,26,20,0.28)" stroke-width="1.8"/>
    <circle cx="15" cy="22" r="1.5" fill="#231a14"/><circle cx="49" cy="22" r="1.5" fill="#231a14"/>
    ${face(32, 32, 0.88)}`,
  pergola: `
    <rect x="8" y="13" width="48" height="10" rx="3" fill="url(#g-wood)" stroke="#231a14" stroke-width="2"/>
    <rect x="15" y="23" width="7" height="30" rx="2" fill="url(#g-wood)" stroke="#231a14" stroke-width="2"/>
    <rect x="42" y="23" width="7" height="30" rx="2" fill="url(#g-wood)" stroke="#231a14" stroke-width="2"/>
    <rect x="17" y="25" width="30" height="18" rx="4" fill="url(#g-cream)" stroke="#231a14" stroke-width="1.8"/>
    ${face(32, 33, 0.82)}`,
  'fire-pit': `
    <path d="M32 9 C38 16 42 20 40 27 H24 C22 20 26 16 32 9 Z" fill="#f97316" stroke="#231a14" stroke-width="1.8"/>
    <path d="M32 16 C35 20 36 23 35 26 H29 C28 23 29 20 32 16 Z" fill="#fde047"/>
    <rect x="11" y="27" width="42" height="24" rx="7" fill="url(#g-slate)" stroke="#181c22" stroke-width="2"/>
    <path d="M25 27 V51 M39 27 V51" stroke="rgba(255,255,255,0.16)" stroke-width="2"/>
    ${face(32, 39, 0.85, true)}`,
  'pine-tree': `
    <rect x="27" y="44" width="10" height="12" rx="2" fill="url(#g-wood)" stroke="#1e242b" stroke-width="2"/>
    <path d="M32 8 L50 30 H43 L52 45 H12 L21 30 H14 Z" fill="url(#g-pine)" stroke="#14261c" stroke-width="2" stroke-linejoin="round"/>
    ${face(32, 33, 0.85, true)}`,
  stump: `
    <path d="M16 24 H48 L52 50 C45 53 19 53 12 50 Z" fill="url(#g-wood)" stroke="#231a14" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="32" cy="24" rx="16" ry="6" fill="url(#g-cream)" stroke="#231a14" stroke-width="2"/>
    <ellipse cx="32" cy="24" rx="9" ry="3" fill="none" stroke="#b4845a" stroke-width="1.4"/>
    <path d="M46 21 C51 16 54 17 53 23 C49 24 46 23 46 21 Z" fill="#22c55e" stroke="#14261c" stroke-width="1.5"/>
    ${face(32, 39, 0.85)}`,
  'lawn-mower': `
    <path d="M45 30 L54 11 H48" stroke="#181c22" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <rect x="11" y="25" width="38" height="20" rx="8" fill="url(#g-pine)" stroke="#14261c" stroke-width="2"/>
    <circle cx="19" cy="47" r="6" fill="#181c22" stroke="#e2e8f0" stroke-width="2"/>
    <circle cx="43" cy="47" r="6" fill="#181c22" stroke="#e2e8f0" stroke-width="2"/>
    ${face(29, 35, 0.82, true)}`,
  sprinkler: `
    <rect x="20" y="26" width="24" height="26" rx="6" fill="url(#g-slate)" stroke="#181c22" stroke-width="2"/>
    <rect x="25" y="18" width="14" height="9" rx="3" fill="url(#g-accent)" stroke="#181c22" stroke-width="2"/>
    <path d="M24 19 Q13 11 8 20 M40 19 Q51 11 56 20 M32 16 V9" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    ${face(32, 39, 0.82, true)}`,
  'fence-post': `
    <path d="M16 20 L24 10 L32 20 V52 H16 Z" fill="url(#g-wood)" stroke="#231a14" stroke-width="2" stroke-linejoin="round"/>
    <path d="M32 20 L40 10 L48 20 V52 H32 Z" fill="url(#g-cream)" stroke="#231a14" stroke-width="2" stroke-linejoin="round"/>
    <rect x="10" y="25" width="44" height="17" rx="3" fill="url(#g-wood)" stroke="#231a14" stroke-width="2"/>
    ${face(32, 33, 0.84)}`,
  'paint-roller': `
    <rect x="11" y="13" width="42" height="22" rx="9" fill="url(#g-accent)" stroke="#181c22" stroke-width="2"/>
    <path d="M53 24 H57 V38 H32 V54" stroke="#181c22" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <rect x="27" y="46" width="10" height="11" rx="3" fill="url(#g-wood)" stroke="#181c22" stroke-width="1.8"/>
    ${face(32, 24, 0.86, true)}`,
  'cabinet-door': `
    <rect x="13" y="10" width="38" height="44" rx="4" fill="url(#g-cream)" stroke="#1e242b" stroke-width="2"/>
    <rect x="19" y="16" width="26" height="32" rx="2" fill="none" stroke="var(--tf-accent, #4338ca)" stroke-width="2.2"/>
    <circle cx="46" cy="33" r="2.2" fill="url(#g-brass)" stroke="#1e242b" stroke-width="1.2"/>
    ${face(32, 31, 0.84)}`,
  'hand-plane': `
    <path d="M9 36 H55 V46 C55 48 53 50 50 50 H14 C11 50 9 48 9 46 Z" fill="url(#g-slate)" stroke="#181c22" stroke-width="2"/>
    <path d="M22 36 L34 15 H43 L34 36 Z" fill="url(#g-metal)" stroke="#181c22" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="17" cy="30" r="5" fill="url(#g-wood)" stroke="#181c22" stroke-width="1.8"/>
    ${face(33, 42, 0.72, true)}`,
  'oak-plank': `
    <path d="M10 22 L32 12 L54 22 L32 32 Z" fill="url(#g-wood)" stroke="#231a14" stroke-width="2" stroke-linejoin="round"/>
    <path d="M10 22 V42 L32 52 V32 Z" fill="url(#g-copper)" stroke="#231a14" stroke-width="2" stroke-linejoin="round"/>
    <path d="M54 22 V42 L32 52 V32 Z" fill="url(#g-cream)" stroke="#231a14" stroke-width="2" stroke-linejoin="round"/>
    ${face(32, 22, 0.72)}`,
  'putty-knife': `
    <path d="M14 14 H50 L44 37 H20 Z" fill="url(#g-metal)" stroke="#181c22" stroke-width="2" stroke-linejoin="round"/>
    <rect x="26" y="37" width="12" height="17" rx="4" fill="url(#g-accent)" stroke="#181c22" stroke-width="2"/>
    ${face(32, 25, 0.84)}`,
  'brick-stack': `
    <rect x="10" y="16" width="44" height="32" rx="4" fill="url(#g-copper)" stroke="#231a14" stroke-width="2"/>
    <path d="M10 32 H54 M32 16 V32 M22 32 V48 M42 32 V48" stroke="rgba(255,255,255,0.4)" stroke-width="2"/>
    ${face(32, 31, 0.85, true)}`,
  chimney: `
    <rect x="15" y="13" width="34" height="8" rx="2" fill="url(#g-slate)" stroke="#181c22" stroke-width="2"/>
    <rect x="18" y="21" width="28" height="33" rx="3" fill="url(#g-copper)" stroke="#231a14" stroke-width="2"/>
    <path d="M27 9 Q30 4 34 8 T40 5" stroke="#94a3b8" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    ${face(32, 36, 0.84, true)}`,
  'window-pane': `
    <rect x="12" y="12" width="40" height="40" rx="5" fill="url(#g-sky)" stroke="#181c22" stroke-width="3"/>
    <path d="M32 12 V52 M12 32 H52" stroke="#181c22" stroke-width="2.6"/>
    <path d="M18 18 L24 24 M38 38 L44 44" stroke="rgba(255,255,255,0.65)" stroke-width="2.2" stroke-linecap="round"/>
    ${face(32, 30, 0.82)}`,
  'garage-door': `
    <rect x="10" y="13" width="44" height="40" rx="5" fill="url(#g-cream)" stroke="#181c22" stroke-width="2"/>
    <rect x="15" y="18" width="10" height="7" rx="1.5" fill="#181c22"/>
    <rect x="27" y="18" width="10" height="7" rx="1.5" fill="#181c22"/>
    <rect x="39" y="18" width="10" height="7" rx="1.5" fill="#181c22"/>
    <path d="M10 31 H54 M10 42 H54" stroke="#cbd5e1" stroke-width="2"/>
    ${face(32, 38, 0.85)}`,
  'siding-panel': `
    <path d="M12 16 H52 V26 H12 Z M12 26 H52 V37 H12 Z M12 37 H52 V48 H12 Z" fill="url(#g-cream)" stroke="#181c22" stroke-width="2"/>
    <path d="M12 16 H52 V21 H12 Z" fill="url(#g-accent)"/>
    ${face(32, 33, 0.85)}`,
  'foam-nozzle': `
    <path d="M18 42 C11 42 10 32 16 29 C16 20 25 14 34 17 C42 15 51 22 49 30 C54 33 52 42 45 42 Z" fill="url(#g-warm)" stroke="#231a14" stroke-width="2"/>
    <path d="M26 42 L32 54 L38 42" fill="url(#g-accent)" stroke="#231a14" stroke-width="1.8"/>
    ${face(32, 30, 0.86)}`,
  'pressure-wand': `
    <path d="M12 46 L42 16 L49 23 L19 53 Z" fill="url(#g-accent)" stroke="#181c22" stroke-width="2" stroke-linejoin="round"/>
    <path d="M46 14 L57 9 M48 18 L59 18 M45 11 L51 4" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round"/>
    ${face(30, 34, 0.78, true)}`,
  squeegee: `
    <rect x="9" y="15" width="46" height="16" rx="5" fill="url(#g-brass)" stroke="#231a14" stroke-width="2"/>
    <rect x="9" y="12" width="46" height="5" rx="2" fill="#181c22"/>
    <rect x="27" y="31" width="10" height="22" rx="4" fill="url(#g-slate)" stroke="#181c22" stroke-width="2"/>
    ${face(32, 23, 0.76)}`,
  'pool-skimmer': `
    <rect x="11" y="13" width="42" height="29" rx="12" fill="url(#g-sky)" stroke="#0f4c81" stroke-width="2.5"/>
    <path d="M18 22 H46 M18 32 H46 M26 14 V41 M38 14 V41" stroke="rgba(255,255,255,0.35)" stroke-width="1.4"/>
    <rect x="29" y="42" width="6" height="14" rx="2" fill="url(#g-metal)" stroke="#181c22" stroke-width="1.8"/>
    ${face(32, 27, 0.84)}`,
  'pier-jack': `
    <rect x="14" y="12" width="36" height="24" rx="5" fill="url(#g-slate)" stroke="#181c22" stroke-width="2"/>
    <rect x="26" y="36" width="12" height="16" rx="2" fill="url(#g-metal)" stroke="#181c22" stroke-width="2"/>
    <path d="M16 52 H48" stroke="var(--tf-accent, #b45309)" stroke-width="4" stroke-linecap="round"/>
    ${face(32, 24, 0.85, true)}`,
  'solar-panel': `
    <rect x="10" y="14" width="44" height="34" rx="5" fill="#1e3a8a" stroke="#e2e8f0" stroke-width="2.4"/>
    <path d="M25 14 V48 M39 14 V48 M10 31 H54" stroke="rgba(147,197,253,0.4)" stroke-width="1.8"/>
    <circle cx="51" cy="11" r="5" fill="#f59e0b"/>
    ${face(32, 31, 0.85, true)}`,
  'battery-wall': `
    <rect x="16" y="10" width="32" height="44" rx="6" fill="url(#g-cream)" stroke="#181c22" stroke-width="2"/>
    <rect x="26" y="6" width="12" height="5" rx="2" fill="url(#g-metal)" stroke="#181c22" stroke-width="1.8"/>
    <rect x="22" y="39" width="20" height="7" rx="3" fill="#22c55e"/>
    ${face(32, 25, 0.84)}`,
  'blueprint-house': `
    <path d="M10 30 L32 12 L54 30 V50 H10 Z" fill="#1d4ed8" stroke="#181c22" stroke-width="2" stroke-linejoin="round"/>
    <path d="M16 32 H48 M24 22 V50 M40 22 V50" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>
    ${face(32, 35, 0.86, true)}`,
  'air-mover': `
    <path d="M14 34 C14 18 25 11 38 14 C48 16 52 26 52 38 V49 H14 Z" fill="url(#g-accent)" stroke="#181c22" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="32" cy="31" r="11" fill="#181c22"/>
    ${face(32, 31, 0.78, true)}`,
  'dumpster-box': `
    <path d="M9 20 H55 L49 48 H15 Z" fill="url(#g-accent)" stroke="#181c22" stroke-width="2" stroke-linejoin="round"/>
    <path d="M23 20 V48 M41 20 V48" stroke="rgba(0,0,0,0.22)" stroke-width="2"/>
    <rect x="7" y="15" width="50" height="6" rx="2" fill="url(#g-slate)" stroke="#181c22" stroke-width="1.8"/>
    ${face(32, 34, 0.85, true)}`,
  'pest-shield': `
    <path d="M32 9 L51 17 V33 C51 44 43 51 32 55 C21 51 13 44 13 33 V17 Z" fill="url(#g-pine)" stroke="#14261c" stroke-width="2" stroke-linejoin="round"/>
    ${face(32, 31, 0.85, true)}`,
  'cordless-drill': `
    <rect x="11" y="16" width="33" height="19" rx="6" fill="url(#g-warm)" stroke="#181c22" stroke-width="2"/>
    <rect x="44" y="21" width="11" height="9" rx="2" fill="url(#g-slate)" stroke="#181c22" stroke-width="2"/>
    <path d="M22 35 L18 52 H30 L32 35 Z" fill="url(#g-slate)" stroke="#181c22" stroke-width="2" stroke-linejoin="round"/>
    ${face(27, 25, 0.78)}`,
  'spray-bottle': `
    <path d="M22 25 H42 L46 50 C46 53 43 54 39 54 H25 C21 54 18 53 18 50 Z" fill="url(#g-sky)" stroke="#181c22" stroke-width="2"/>
    <path d="M26 25 V17 H42 L45 14 H22" stroke="#181c22" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    ${face(32, 39, 0.82)}`,
  'buffer-pad': `
    <circle cx="32" cy="34" r="19" fill="url(#g-accent)" stroke="#181c22" stroke-width="2"/>
    <circle cx="32" cy="34" r="14" fill="url(#g-cream)" stroke="#181c22" stroke-width="1.5"/>
    <rect x="26" y="8" width="12" height="9" rx="3" fill="url(#g-slate)" stroke="#181c22" stroke-width="2"/>
    ${face(32, 34, 0.84)}`,
  'brake-rotor': `
    <circle cx="32" cy="32" r="21" fill="url(#g-metal)" stroke="#181c22" stroke-width="2"/>
    <circle cx="32" cy="32" r="12" fill="url(#g-slate)" stroke="#181c22" stroke-width="1.8"/>
    <path d="M32 14 V18 M32 46 V50 M14 32 H18 M46 32 H50" stroke="#181c22" stroke-width="2.2" stroke-linecap="round"/>
    ${face(32, 32, 0.74, true)}`,
  windshield: `
    <path d="M14 20 H50 L56 44 H8 Z" fill="url(#g-sky)" stroke="#181c22" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M18 25 L26 39 M24 25 L30 35" stroke="rgba(255,255,255,0.6)" stroke-width="2.2" stroke-linecap="round"/>
    ${face(32, 32, 0.85)}`,
  'espresso-cup': `
    <path d="M14 23 H44 V39 C44 46 38 51 29 51 C20 51 14 46 14 39 Z" fill="url(#g-cream)" stroke="#231a14" stroke-width="2"/>
    <path d="M44 27 H50 C54 27 54 38 49 38 H44" stroke="#231a14" stroke-width="3" fill="none"/>
    <path d="M23 18 Q25 12 22 9 M31 18 Q33 12 30 9" stroke="var(--tf-accent, #9a3412)" stroke-width="2.2" stroke-linecap="round" fill="none"/>
    ${face(29, 36, 0.84)}`,
  'sourdough-loaf': `
    <path d="M10 41 C10 23 19 16 32 16 C45 16 54 23 54 41 C54 47 48 50 32 50 C16 50 10 47 10 41 Z" fill="url(#g-wood)" stroke="#231a14" stroke-width="2"/>
    <path d="M22 21 Q28 25 25 30 M38 20 Q43 24 40 29" stroke="#f7ebd8" stroke-width="2.2" stroke-linecap="round" fill="none"/>
    ${face(32, 36, 0.88)}`,
  'pizza-peel': `
    <circle cx="32" cy="27" r="18" fill="url(#g-wood)" stroke="#231a14" stroke-width="2"/>
    <circle cx="32" cy="27" r="14" fill="url(#g-warm)" stroke="#b45309" stroke-width="1.6"/>
    <rect x="28" y="44" width="8" height="12" rx="3" fill="url(#g-wood)" stroke="#231a14" stroke-width="2"/>
    <circle cx="23" cy="21" r="2.2" fill="#dc2626"/><circle cx="41" cy="22" r="2.2" fill="#dc2626"/>
    ${face(32, 28, 0.82)}`,
  charcuterie: `
    <rect x="9" y="18" width="40" height="28" rx="8" fill="url(#g-wood)" stroke="#231a14" stroke-width="2"/>
    <rect x="49" y="27" width="8" height="10" rx="4" fill="url(#g-wood)" stroke="#231a14" stroke-width="2"/>
    <circle cx="17" cy="25" r="3" fill="#dc2626"/><circle cx="41" cy="25" r="3" fill="#f59e0b"/>
    ${face(29, 33, 0.82)}`,
  'barber-clipper': `
    <rect x="19" y="15" width="26" height="39" rx="8" fill="url(#g-slate)" stroke="#121417" stroke-width="2"/>
    <path d="M21 15 V9 H43 V15 M25 9 V14 M30 9 V14 M35 9 V14 M39 9 V14" stroke="url(#g-metal)" stroke-width="2.4" stroke-linecap="round"/>
    <rect x="23" y="21" width="18" height="22" rx="4" fill="url(#g-brass)"/>
    ${face(32, 32, 0.8)}`,
  'bath-brush': `
    <ellipse cx="32" cy="34" rx="21" ry="16" fill="url(#g-sky)" stroke="#181c22" stroke-width="2"/>
    <circle cx="19" cy="17" r="5" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.6"/>
    <circle cx="46" cy="16" r="4" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.6"/>
    <circle cx="32" cy="13" r="3" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.6"/>
    ${face(32, 34, 0.88)}`,
  kettlebell: `
    <path d="M22 24 V16 C22 10 42 10 42 16 V24" stroke="#181c22" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="32" cy="37" r="17" fill="url(#g-slate)" stroke="#121417" stroke-width="2"/>
    <circle cx="24" cy="29" r="3" fill="rgba(255,255,255,0.18)"/>
    ${face(32, 37, 0.86, true)}`,
  'sauna-bucket': `
    <path d="M15 24 H49 L45 50 H19 Z" fill="url(#g-wood)" stroke="#231a14" stroke-width="2" stroke-linejoin="round"/>
    <path d="M17 31 H47 M18 42 H46" stroke="url(#g-brass)" stroke-width="2.4"/>
    <path d="M24 19 Q26 12 23 8 M32 19 Q34 11 31 7 M40 19 Q42 12 39 8" stroke="#cbd5e1" stroke-width="2.2" stroke-linecap="round" fill="none"/>
    ${face(32, 37, 0.82)}`,
}

export const TOTAL_AVATAR_ARCHETYPES = Object.keys(AVATAR_BODIES).length

export function renderHelperAvatarSvg(
  kind: HelperAvatarKind,
  size = 48,
  uid = 'av',
): string {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '') || 'av'
  const rawBody = AVATAR_BODIES[kind] ?? AVATAR_BODIES.pipe
  const body = rawBody.replace(/url\(#g-/g, `url(#${p}-g-`)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64" class="tf-av-svg" aria-hidden="true">
  <defs>
    <linearGradient id="${p}-g-copper" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e58c4d"/><stop offset="55%" stop-color="#b4531b"/><stop offset="100%" stop-color="#7c2d12"/></linearGradient>
    <linearGradient id="${p}-g-metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e2e8f0"/><stop offset="50%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#64748b"/></linearGradient>
    <linearGradient id="${p}-g-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f6d57a"/><stop offset="55%" stop-color="#c48a28"/><stop offset="100%" stop-color="#855814"/></linearGradient>
    <linearGradient id="${p}-g-cream" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#e5e1d8"/></linearGradient>
    <linearGradient id="${p}-g-slate" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#475569"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
    <linearGradient id="${p}-g-wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#d89b62"/><stop offset="100%" stop-color="#945828"/></linearGradient>
    <linearGradient id="${p}-g-pine" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3b8059"/><stop offset="100%" stop-color="#1e4630"/></linearGradient>
    <linearGradient id="${p}-g-sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#38bdf8"/></linearGradient>
    <linearGradient id="${p}-g-warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient>
    <linearGradient id="${p}-g-accent" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="var(--tf-accent, #b45309)"/><stop offset="100%" stop-color="color-mix(in srgb, var(--tf-accent, #b45309) 68%, #0f172a)"/></linearGradient>
  </defs>
  <ellipse cx="32" cy="58" rx="18" ry="3.5" fill="rgba(15,23,42,0.18)"/>
  ${body}
</svg>`
}
