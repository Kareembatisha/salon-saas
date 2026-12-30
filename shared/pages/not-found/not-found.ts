import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { State } from '@shared/components/state/state';

@Component({
  selector: 'app-not-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [State, TranslatePipe],
  template: `<sp-state icon="pi pi-inbox" [heading]="'NOT_FOUND.TITLE' | translate" [text]="'NOT_FOUND.TEXT' | translate" />`,
})
export class NotFound {}
