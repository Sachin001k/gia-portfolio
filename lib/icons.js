/* Inline SVG icons used by the section renderers (identical to the hand-written markup). */
const A = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
const svg = (inner, cls) => `<svg ${cls ? `class="${cls}" ` : ''}${A}>${inner}</svg>`;

module.exports = {
  brand: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5C9.2 6.3 4.5 9.2 4.5 13.4a4.1 4.1 0 0 0 6.6 3.2L9.6 21h4.8l-1.5-4.4a4.1 4.1 0 0 0 6.6-3.2C19.5 9.2 14.8 6.3 12 2.5z"/></svg>',
  youtube: svg('<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor"/>'),
  spotify: svg('<circle cx="12" cy="12" r="10"/><path d="M7 9.5c3.5-1 7-.6 10 1M7.5 12.8c3-.8 5.8-.4 8.3.8M8 15.8c2.3-.5 4.4-.3 6.3.6"/>'),
  instagram: svg('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/>'),
  linkedin: svg('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M12 17v-7M12 13a2.5 2.5 0 0 1 5 0v4"/><circle cx="8" cy="7" r=".6" fill="currentColor"/>'),
  github: svg('<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>'),
  email: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
  book: svg('<path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5z"/><path d="M12 6v13.5"/>'),
  eye: svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  pin: svg('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  chevron: svg('<path d="M6 9l6 6 6-6"/>'),
  prev: svg('<path d="M15 6l-6 6 6 6"/>'),
  next: svg('<path d="M9 6l6 6-6 6"/>'),
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 'arrow'),
  ext: svg('<path d="M8 16L16 8M9 8h7v7"/>', 'ext'),
  link: svg('<path d="M8 16L16 8M9 8h7v7"/>'),
};
