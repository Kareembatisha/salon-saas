import { Injectable } from '@angular/core';
import { reply } from '@shared/mock/mock-responses';
import { SupportInfo } from '../model/support.model';
import { SupportContactRepository } from './support-contact.repository';

@Injectable({ providedIn: 'root' })
export class SupportContactMockRepository implements SupportContactRepository {
  private contact: SupportInfo = {
    phone: '01000000040', whatsapp: '+201000000040', email: 'help@example.com',
    addressAr: 'شارع 9، المعادي', addressEn: '9th Street, Maadi', mapUrl: null,
    social: { facebook: null, instagram: null, tiktok: null, x: null, youtube: null, snapchat: null },
  };

  info() {
    return reply(structuredClone(this.contact));
  }

  updateInfo(payload: SupportInfo) {
    this.contact = structuredClone(payload);
    return reply(null);
  }
}
