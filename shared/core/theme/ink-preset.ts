import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

/**
 * PrimeNG reads the same CSS variables as our SCSS tokens, so it follows light/dark
 * without a second palette.
 */
const primary = {
  color: 'var(--sp-primary)',
  contrastColor: 'var(--sp-on-primary)',
  hoverColor: 'color-mix(in srgb, var(--sp-primary) 88%, var(--sp-text))',
  activeColor: 'color-mix(in srgb, var(--sp-primary) 76%, var(--sp-text))',
};

const highlight = {
  background: 'var(--sp-primary-soft)',
  focusBackground: 'var(--sp-primary-soft)',
  color: 'var(--sp-primary-soft-text)',
  focusColor: 'var(--sp-primary-soft-text)',
};

/** Some Aura parts (button, tag, table) read numbered shades, which are Aura's own green by default. */
const shade = (amount: number, base: 'white' | 'black') =>
  `color-mix(in srgb, var(--sp-primary) ${amount}%, ${base})`;
const ramp = {
  50: shade(8, 'white'),
  100: shade(16, 'white'),
  200: shade(32, 'white'),
  300: shade(52, 'white'),
  400: shade(76, 'white'),
  500: 'var(--sp-primary)',
  600: shade(88, 'black'),
  700: shade(74, 'black'),
  800: shade(58, 'black'),
  900: shade(44, 'black'),
  950: shade(30, 'black'),
};

const panel = {
  background: 'var(--sp-surface)',
  borderColor: 'var(--sp-border)',
  color: 'var(--sp-text)',
};

const neutrals = {
  content: { ...panel, hoverBackground: 'var(--sp-fill)', hoverColor: 'var(--sp-text)' },
  overlay: { select: panel, popover: panel, modal: panel },
  text: { color: 'var(--sp-text)', mutedColor: 'var(--sp-text-muted)' },
  formField: {
    background: 'var(--sp-surface)',
    disabledBackground: 'var(--sp-fill)',
    borderColor: 'var(--sp-border-control)',
    color: 'var(--sp-text)',
    placeholderColor: 'var(--sp-text-muted)',
  },
};

export const InkPreset = definePreset(Aura, {
  semantic: {
    primary: ramp,
    focusRing: { width: '2px', style: 'solid', color: 'var(--sp-focus-ring)', offset: '2px' },
    colorScheme: {
      light: { primary, highlight, ...neutrals },
      dark: { primary, highlight, ...neutrals },
    },
  },
  // Floating panels share the rounded language of the sidebar and header.
  components: { popover: { root: { borderRadius: '16px' } } },
});
