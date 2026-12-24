import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { MOCK_SESSION } from '../../../../mock/session.mock';
import { SessionStore } from '../../../../shared/session/session.store';

/** Placeholder until the real sign-in screen is built. */
@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, ButtonModule],
  template: `
    <h1>{{ 'LAYOUT.SIGNED_OUT' | translate }}</h1>
    <p-button [label]="'LAYOUT.DEMO_LOGIN' | translate" (onClick)="enter()" />
  `,
  styles: `
    :host {
      display: grid;
      place-content: center;
      justify-items: center;
      min-height: 100dvh;
    }
  `,
})
export class Login {
  private readonly store = inject(SessionStore);
  private readonly router = inject(Router);

  protected enter(): void {
    this.store.start(MOCK_SESSION);
    void this.router.navigateByUrl('/');
  }
}
