import { Component } from '@angular/core';
import { COMMON } from '../content/landing.content';
import { whatsappUrl } from '../core/whatsapp';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-whatsapp-button',
  imports: [Icon],
  template: `<a [href]="url" target="_blank" rel="noopener" [attr.aria-label]="label"><app-icon name="whatsapp" /></a>`,
  styles: `
    a { position: fixed; left: 28px; bottom: 28px; z-index: 40; width: 62px; height: 62px; border-radius: 50%; background: #25d366; color: #fff; display: grid; place-items: center; font-size: 27px; box-shadow: 0 10px 28px rgba(0, 40, 15, 0.35); animation: popIn 0.6s var(--lp-pop) 1.8s backwards; }
    a::before { content: ''; position: absolute; inset: 0; border-radius: 50%; border: 2px solid #25d366; animation: ring 2.8s ease-out 2.6s infinite; }
    a:hover { scale: 1.08; }
    @keyframes ring { 0% { transform: scale(1); opacity: 0.8; } 60%, 100% { transform: scale(1.7); opacity: 0; } }
    @media (max-width: 640px) { a { left: 16px; bottom: 16px; width: 52px; height: 52px; font-size: 22px; } }
  `,
})
export class WhatsappButton {
  protected readonly url = whatsappUrl(COMMON.whatsappMessage);
  protected readonly label = COMMON.whatsappLabel;
}
