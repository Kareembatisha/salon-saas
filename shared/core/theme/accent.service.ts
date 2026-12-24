import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { readPreference, savePreference } from '@shared/utils/preference';

/** Ids match the map in styles/_accents.scss. The first one is the default. */
export const ACCENTS = [
  'ink',
  'blue',
  'navy',
  'teal',
  'violet',
  'plum',
  'rose',
  'brown',
  'gold',
  'olive',
  'graphite',
] as const;

export type Accent = (typeof ACCENTS)[number];
const KEY = 'sp-accent';

/** The user's own colour choice, remembered on this device. */
@Injectable({ providedIn: 'root' })
export class AccentService {
  private readonly document = inject(DOCUMENT);
  private readonly current = signal<Accent>(
    ACCENTS.find((id) => id === readPreference(KEY)) ?? ACCENTS[0],
  );
  readonly accent = this.current.asReadonly();

  constructor() {
    this.apply(this.current());
  }

  use(accent: Accent): void {
    this.current.set(accent);
    this.apply(accent);
    savePreference(KEY, accent);
  }

  private apply(accent: Accent): void {
    this.document.documentElement.setAttribute('data-accent', accent);
  }
}
