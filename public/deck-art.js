// Small inline pictures for the built-in deck tiles (violet theme, no external files).
// Keyed by deck id. Imported decks fall back to their first theory's emoji.
const SUN = '<defs><radialGradient id="artSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fde7ff"/><stop offset=".55" stop-color="#f0abfc"/><stop offset="1" stop-color="#fb923c"/></radialGradient></defs>';

export const DECK_ART = {
  // Sun on the left, tilted Earth on the right: the half leaning toward the Sun gets high, straight light.
  seasons: `<svg viewBox="0 0 120 56" aria-hidden="true">${SUN}
    <g stroke="#f0abfc" stroke-width="2" stroke-linecap="round" opacity=".8">
      <path d="M22 6v-4M22 54v-4M4 28H0M44 28h-4M9 15l-3-3M35 41l3 3M9 41l-3 3M35 15l3-3"/></g>
    <circle cx="22" cy="28" r="13" fill="url(#artSun)"/>
    <g stroke="#c4b5fd" stroke-width="1.5" stroke-dasharray="3 3" opacity=".7"><path d="M40 22h34M40 28h34M40 34h34"/></g>
    <g transform="rotate(23.4 92 28)">
      <circle cx="92" cy="28" r="17" fill="#2a1f55" stroke="#a855f7" stroke-width="2"/>
      <path d="M92 11a17 17 0 0 1 0 34" fill="#e879f9" opacity=".35"/>
      <ellipse cx="92" cy="28" rx="17" ry="4" fill="none" stroke="#c4b5fd" stroke-width="1.2"/>
      <path d="M92 4v48" stroke="#e879f9" stroke-width="2.2" stroke-linecap="round"/>
    </g></svg>`,

  // Electron gun, a wall with two slits, and stripes building up on the screen.
  'double-slit': `<svg viewBox="0 0 120 56" aria-hidden="true">
    <rect x="2" y="22" width="16" height="12" rx="3" fill="#a855f7"/>
    <g fill="#e879f9"><circle cx="26" cy="28" r="2"/><circle cx="34" cy="28" r="2" opacity=".7"/><circle cx="42" cy="28" r="2" opacity=".45"/></g>
    <path d="M54 4v16M54 25v6M54 36v16" stroke="#c4b5fd" stroke-width="4" stroke-linecap="round"/>
    <g fill="none" stroke="#a855f7" stroke-width="1.3" opacity=".55"><path d="M57 22q14 6 46-14M57 22q16 6 46 6M57 34q16-6 46-6M57 34q14-6 46 14"/></g>
    <rect x="104" y="4" width="10" height="48" rx="2" fill="#1a1433" stroke="#3b2d6b"/>
    <g fill="#e879f9"><rect x="105" y="25" width="8" height="6" opacity="1"/><rect x="105" y="15" width="8" height="5" opacity=".7"/><rect x="105" y="36" width="8" height="5" opacity=".7"/><rect x="105" y="7" width="8" height="3" opacity=".4"/><rect x="105" y="46" width="8" height="3" opacity=".4"/></g></svg>`,

  // Bent space: a grid sinking under a heavy ball, a small planet orbiting.
  gr: `<svg viewBox="0 0 120 56" aria-hidden="true">${SUN}
    <g fill="none" stroke="#a855f7" stroke-width="1.2" opacity=".75">
      <path d="M4 18q56 0 56 26q0-26 56-26"/><path d="M4 28q56 0 56 20q0-20 56-20"/><path d="M4 38q56 0 56 12q0-12 56-12"/>
      <path d="M20 12q6 18 22 36M100 12q-6 18-22 36M60 6v46"/></g>
    <circle cx="60" cy="30" r="9" fill="url(#artSun)"/>
    <ellipse cx="60" cy="30" rx="34" ry="10" fill="none" stroke="#c4b5fd" stroke-width="1" stroke-dasharray="2 3"/>
    <circle cx="92" cy="27" r="4" fill="#4ade80"/></svg>`,

  // A chat bubble with a confident answer, and a question mark: can you trust it?
  ai: `<svg viewBox="0 0 120 56" aria-hidden="true">
    <rect x="8" y="6" width="66" height="34" rx="10" fill="#2a1f55" stroke="#a855f7" stroke-width="2"/>
    <path d="M22 40l-4 10 12-10z" fill="#2a1f55" stroke="#a855f7" stroke-width="2" stroke-linejoin="round"/>
    <path d="M20 40h12" stroke="#2a1f55" stroke-width="3"/>
    <g stroke="#c4b5fd" stroke-width="3" stroke-linecap="round"><path d="M18 17h40M18 24h46M18 31h28"/></g>
    <path d="M82 8l2.5 6 6 2.5-6 2.5L82 25l-2.5-6-6-2.5 6-2.5z" fill="#e879f9"/>
    <circle cx="100" cy="34" r="15" fill="#e879f9" opacity=".18" stroke="#e879f9" stroke-width="2"/>
    <text x="100" y="41" text-anchor="middle" font-size="20" font-weight="900" fill="#f5d0fe" font-family="system-ui,sans-serif">?</text></svg>`,

  // A boxing glove, impact lines, and a small brain: what really knocks you out.
  boxing: `<svg viewBox="0 0 120 56" aria-hidden="true">
    <path d="M14 18c0-8 8-12 20-12h10c10 0 16 8 16 18s-6 18-16 18H30c-6 0-10-3-12-7l-4-1z" fill="#e879f9"/>
    <path d="M30 14c6 0 10 4 10 10" fill="none" stroke="#a21caf" stroke-width="2" stroke-linecap="round"/>
    <rect x="4" y="18" width="12" height="20" rx="3" fill="#a855f7"/>
    <path d="M7 24h6M7 30h6" stroke="#f5d0fe" stroke-width="1.5"/>
    <g stroke="#c4b5fd" stroke-width="2.2" stroke-linecap="round"><path d="M66 18l8-4M68 28h9M66 38l8 4"/></g>
    <path d="M86 32c-4 0-6-3-6-6s2-6 5-6c0-4 4-7 8-6 2-3 8-3 10 0 4-1 8 2 7 6 3 1 4 4 3 7-1 3-4 5-7 5H86z" fill="#2a1f55" stroke="#c4b5fd" stroke-width="2"/>
    <path d="M92 20c2 2 2 5 0 7M100 18c-1 3 0 6 3 8" fill="none" stroke="#c4b5fd" stroke-width="1.4" stroke-linecap="round"/>
    <g stroke="#e879f9" stroke-width="2" stroke-linecap="round"><path d="M84 44q12 6 24 0"/></g></svg>`,
};

export function deckArt(d) {
  if (DECK_ART[d.id]) return DECK_ART[d.id];
  const icon = Object.values(d.theories || {})[0]?.icon || '🃏';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  return `<span class="deckart-emoji" aria-hidden="true">${esc(icon)}</span>`;
}
