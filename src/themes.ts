export const THEMES = [
  { id: 'blush', color: '#F2A9C0' },
  { id: 'blue', color: '#2B4BFF' },
  { id: 'tangerine', color: '#FF5B2E' },
  { id: 'sage', color: '#8FAE8B' },
  { id: 'butter', color: '#F2D24B' },
  { id: 'aurora', color: '#B06AE6' },
] as const;
export type ThemeId = (typeof THEMES)[number]['id'];
