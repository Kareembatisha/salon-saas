import { Component, input } from '@angular/core';

export type IconName = 'user' | 'check' | 'whatsapp' | 'menu' | 'shield' | 'shop';

@Component({
  selector: 'app-icon',
  template: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      @switch (name()) {
        @case ('user') { <circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6" /> }
        @case ('check') { <path d="m5 12 5 5 9-10" stroke-width="3" /> }
        @case ('menu') { <path d="M4 7h16M4 12h16M4 17h16" /> }
        @case ('shield') { <path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z" /> }
        @case ('shop') { <path d="M4 21V5l8-2v18M12 8h8v13M3 21h18M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2" /> }
        @case ('whatsapp') {
          <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" />
          <path fill="currentColor" stroke="none" d="M8.9 7.6c.3 0 .6 0 .8.5l.8 1.9c.1.2 0 .4-.1.6l-.6.7c.8 1.5 1.9 2.6 3.5 3.3l.7-.8c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.3.3.6-.2 1-1.2 1.7-2.1 1.7-3.4 0-7.3-4-7.3-7 0-.9.7-2.3 1.6-2.3z" />
        }
      }
    </svg>
  `,
  styles: `:host { display: inline-flex; flex: none; } svg { width: 1.25em; height: 1.25em; }`,
})
export class Icon {
  readonly name = input.required<IconName>();
}
