import { Directive, TemplateRef, ViewContainerRef, effect, inject, input } from '@angular/core';
import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { Permission } from './permissions';

/** `<p-button *appCan="PERMISSIONS.User.Create" />`. A convenience: the API is the real boundary. */
@Directive({ selector: '[appCan]' })
export class HasPermission {
  private readonly auth = inject(AuthGateway);
  private readonly template = inject(TemplateRef);
  private readonly container = inject(ViewContainerRef);

  readonly appCan = input.required<Permission>();

  constructor() {
    let shown = false;
    effect(() => {
      const allowed = this.auth.hasAnyPermission([this.appCan()]);
      if (allowed === shown) return;
      shown = allowed;
      if (allowed) this.container.createEmbeddedView(this.template);
      else this.container.clear();
    });
  }
}
