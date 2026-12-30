import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BRAND } from '@shared/brand/brand';
import { environment } from '../../../../environments/environment';
import { COMMON, FINAL_CTA } from '../../../content/landing.content';
import { whatsappUrl } from '../../../core/whatsapp';
import { Icon } from '../../../shared/icon';
import { Reveal } from '../../../shared/reveal';

@Component({
  selector: 'app-final-cta',
  imports: [RouterLink, Icon, Reveal],
  templateUrl: './final-cta.html',
  styleUrl: './final-cta.scss',
})
export class FinalCta {
  protected readonly t = FINAL_CTA;
  protected readonly common = COMMON;
  protected readonly brand = BRAND;
  protected readonly loginUrl = environment.salonLoginUrl;
  protected readonly whatsapp = whatsappUrl(COMMON.whatsappMessage);
}
