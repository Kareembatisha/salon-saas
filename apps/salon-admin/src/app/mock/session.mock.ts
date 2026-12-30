import { Session } from '@shared/core/session/session.store';
import { NAV_ITEMS } from '../layout/nav.config';

export const MOCK_SALON = {
  name: { ar: 'صالون تجريبي', en: 'Demo Salon' },
  logoUrl: null,
  plan: { ar: 'الباقة التجريبية', en: 'Trial plan' },
};

export const MOCK_SESSION: Session = {
  user: {
    name: { ar: 'أحمد سامي', en: 'Ahmed Samy' },
    role: { ar: 'صاحب الصالون', en: 'Owner' },
    email: 'owner@demo-salon.example',
    phone: '+20 100 000 0000',
  },
  workspace: { name: MOCK_SALON.name, logoUrl: MOCK_SALON.logoUrl },
  place: MOCK_SALON.name,
  facts: [],
  permissions: NAV_ITEMS.map(({ item }) => item.permission),
};
