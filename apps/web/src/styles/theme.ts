/**
 * Zentrale Design-Tokens, 1:1 extrahiert aus ~/Desktop/smart-quant-check
 * (Tailwind-Config + src/index.css, shadcn/ui "new-york"-Stil, neutrale Basisfarbe).
 *
 * Diese Werte sind die Quelle der Wahrheit für die CSS-Variablen in src/index.css
 * und die Tailwind-Farb-Tokens in tailwind.config.js. Bei Änderungen am
 * Design-System hier zuerst anpassen, dann index.css synchron halten.
 */

export const colorsHsl = {
  background: '210 20% 98%',
  foreground: '220 20% 16%',
  card: '0 0% 100%',
  cardForeground: '220 20% 16%',
  primary: '221 83% 53%',
  primaryForeground: '0 0% 100%',
  secondary: '220 14% 96%',
  secondaryForeground: '220 20% 16%',
  muted: '220 14% 96%',
  mutedForeground: '220 8% 46%',
  accent: '221 83% 95%',
  accentForeground: '221 83% 35%',
  destructive: '0 72% 51%',
  destructiveForeground: '0 0% 100%',
  border: '220 13% 91%',
  input: '220 13% 91%',
  ring: '221 83% 53%',
} as const;

export const radius = {
  lg: '0.75rem',
  md: 'calc(0.75rem - 2px)',
  sm: 'calc(0.75rem - 4px)',
  full: '9999px',
} as const;

export const fontFamily = {
  body: 'ui-sans-serif, system-ui, sans-serif',
  heading: 'ui-sans-serif, system-ui, sans-serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
} as const;

// Tailwinds Default-Spacing-Skala (rem), wie im Referenzprojekt genutzt.
export const spacing = {
  1: '0.25rem',
  2: '0.5rem',
  3: '0.75rem',
  4: '1rem',
  6: '1.5rem',
  8: '2rem',
  12: '3rem',
  16: '4rem',
} as const;

// Schatten-Stufen, wie sie shadcn/ui-Komponenten (Card, Button, Input) verwenden.
export const shadow = {
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  DEFAULT: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
} as const;

export const breakpoints = {
  md: '768px',
} as const;
