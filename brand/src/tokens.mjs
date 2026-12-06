// Single source of truth for the joshuasol brand: colours, mark geometry and fixed copy.
// Values come from docs/superpowers/specs/2026-12-06-joshuasol-brand-kit-design.md.

export const C = {
  ink: '#0A0A0A',
  white: '#FFFFFF',
  cobalt: '#1F3DFF',
  lime: '#D7FF3A',
  grey: '#9AA0AD', // ~/ on light grounds
  greyDark: '#6B7080', // ~/ on dark grounds
  panel: '#F5F6F8',
  dots: '#CFD3DA', // the board dot grid on joshuasol.com
  mustard: '#F2B705',
  pink: '#FF4FA3',
  cyan: '#19C2E6',
  orange: '#FF5A1F',
};

// The mark on a 64-unit grid.
export const MARK = {
  size: 64,
  dot: { x: 17, y: 10, w: 9, h: 9 },
  stem: 'M21.5 25v18c0 5.5-3 8.5-8.5 8.5H8',
  stemWidth: 9,
  cursor: { x: 33, y: 43, w: 22, h: 9 },
};

export const COPY = {
  wordmark: '~/joshuasol_',
  name: 'Joshua Hassan',
  title: 'Software engineer',
  byline: 'Joshua Hassan / Software engineer',
  tagline: "Have an idea? Let's build it.",
  hud: 'SOFTWARE ENGINEER / WORKING WORLDWIDE / JOSHUASOL.COM',
  email: 'joshua@joshuasol.com',
  url: 'https://joshuasol.com',
  domain: 'joshuasol.com',
};
