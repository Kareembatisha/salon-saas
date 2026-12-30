import { ChangeDetectionStrategy, Component, booleanAttribute, computed, inject, input, model } from '@angular/core';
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
      [style]="size()"
      [styleClass]="side() === 'bottom' ? 'sp-sheet' : ''"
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
  /** On a phone it rises from the bottom, only as tall as what it holds. For short panels. */
  readonly sheet = input(false, { transform: booleanAttribute });
  protected readonly side = computed(() => {
    // Read on opening: a phone does not turn into a desktop while the panel is up.
    if (this.sheet() && this.open() && matchMedia('(max-width: 767px)').matches) return 'bottom';
    return this.languages.language() === 'ar' ? 'left' : 'right';
  });
  protected readonly size = computed((): Record<string, string> => (this.side() === 'bottom' ? { height: 'auto', 'max-height': '90dvh' } : { width: 'min(420px, 100vw)' }));
}
