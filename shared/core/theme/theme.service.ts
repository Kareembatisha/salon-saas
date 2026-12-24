import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { readPreference, savePreference } from '@shared/utils/preference';

export type Theme = 'light' | 'dark';
const KEY = 'sp-theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly current = signal<Theme>(readPreference(KEY) === 'dark' ? 'dark' : 'light');
  readonly theme = this.current.asReadonly();

  constructor() {
    this.apply(this.current());
  }

  toggle(): void {
    const next: Theme = this.current() === 'dark' ? 'light' : 'dark';
    this.current.set(next);
    this.apply(next);
    savePreference(KEY, next);
  }

  private apply(theme: Theme): void {
    this.document.documentElement.setAttribute('data-theme', theme);
  }
}
