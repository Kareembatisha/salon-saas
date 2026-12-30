import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { State } from '@shared/components/state/state';

@Component({
  selector: 'app-no-access',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [State, TranslatePipe],
  template: `<sp-state icon="pi pi-lock" [heading]="'NO_ACCESS.TITLE' | translate" [text]="'NO_ACCESS.TEXT' | translate" />`,
})
export class NoAccess {}
