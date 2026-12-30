import { Component, afterNextRender } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PageWipeComponent } from './core/page-wipe';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, PageWipeComponent],
  template: `<router-outlet /><app-page-wipe />`,
})
export class App {
  constructor() {
    // Reveal animations hide content first, so they are switched on only once scripts run.
    afterNextRender(() => document.documentElement.classList.add('js'));
  }
}
