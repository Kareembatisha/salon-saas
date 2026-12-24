import { EnvironmentProviders } from '@angular/core';
import { providePrimeNG } from 'primeng/config';
import { InkPreset } from './ink-preset';

export function provideInkTheme(): EnvironmentProviders {
  return providePrimeNG({
    theme: { preset: InkPreset, options: { darkModeSelector: '[data-theme="dark"]' } },
  });
}
