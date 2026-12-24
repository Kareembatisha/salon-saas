import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { DrawerModule } from 'primeng/drawer';
import { LanguageService } from '@shared/core/i18n/language.service';

/** The add/edit panel. It opens from the far side of the reading direction. */
@Component({
  selector: 'sp-side-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DrawerModule],
  template: `
    <p-drawer
      appendTo="body"
      [header]="heading()"
      [position]="side()"
      [style]="{ width: 'min(420px, 100vw)' }"
      [(visible)]="open"
    >
      <ng-content />
    </p-drawer>
  `,
})
export class SidePanel {
  private readonly languages = inject(LanguageService);
  readonly heading = input.required<string>();
  readonly open = model(false);
  protected readonly side = computed(() => (this.languages.language() === 'ar' ? 'left' : 'right'));
}
