import type { LogoMarkId } from '../types/site'

export const LOGO_PATHS: Record<LogoMarkId, string> = {
  bolt: '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="none"/>',
  pipe: '<path d="M4 9h6a3 3 0 0 1 3 3v8M4 15h4v5M18 4v6a3 3 0 0 1-3 3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/><rect x="2" y="7" width="3" height="10" rx="0.5" fill="currentColor"/><rect x="7" y="19" width="8" height="3" rx="0.5" fill="currentColor"/>',
  flame: '<path d="M12 3c2.5 3.2 6 5.8 6 10a6 6 0 1 1-12 0c0-2.8 1.5-5 3-6.7.2 1.8 1.2 2.7 2.2 2.7-.2-2 .2-4 .8-6Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="none"/>',
  roof: '<path d="M2 12 12 4l10 8M5 10v10h14V10M9 20v-6h6v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  anvil: '<path d="M3 8h18v3c0 2-2 3.5-5 3.5h-1l2 4.5H7l2-4.5H7.5C4.8 14.5 3 12 3 8Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="none"/><path d="M5 19h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  grid: '<rect x="3" y="3" width="7.5" height="7.5" stroke="currentColor" stroke-width="1.8" fill="none"/><rect x="13.5" y="3" width="7.5" height="7.5" stroke="currentColor" stroke-width="1.8" fill="none"/><rect x="3" y="13.5" width="7.5" height="7.5" stroke="currentColor" stroke-width="1.8" fill="none"/><rect x="13.5" y="13.5" width="7.5" height="7.5" fill="currentColor"/>',
  slab: '<path d="M2 16 12 10l10 6-10 5-10-5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="none"/><path d="M2 11 12 5l10 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  deck: '<path d="M3 7h18M3 12h18M3 17h18M7 4v16M17 4v16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  pine: '<path d="M12 3 6 11h3l-4 7h14l-4-7h3L12 3ZM12 18v4" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none"/>',
  fence: '<path d="M5 20V7l2-3 2 3v13M15 20V7l2-3 2 3v13M3 11h18M3 16h18" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none"/>',
  brush: '<path d="M4 4h14v6H4V4ZM18 7h2v4l-9 2v3" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="none"/><rect x="9" y="16" width="4" height="5" rx="0.5" fill="currentColor"/>',
  door: '<rect x="5" y="3" width="14" height="18" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M12 3v18M5 12h14" stroke="currentColor" stroke-width="1.4"/><circle cx="15.5" cy="14.5" r="1" fill="currentColor"/>',
  wave: '<path d="M2 9c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0S20.5 6.5 22 9M2 15c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 3.5-2.5 5 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
  sun: '<circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  cup: '<path d="M4 8h12v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8ZM16 10h2a2.5 2.5 0 0 1 0 5h-2M7 4v2M11 3v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  shear: '<circle cx="7" cy="17.5" r="2.5" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="17" cy="17.5" r="2.5" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M8.8 15.6 18 4M15.2 15.6 6 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
}

export function renderLogoSvgString(mark: LogoMarkId, size = 24): string {
  const inner = LOGO_PATHS[mark] ?? LOGO_PATHS.grid
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`
}
