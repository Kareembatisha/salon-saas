import { NAV_ITEMS } from '../layout/nav.config';
import { Session } from '../shared/session/session.store';

export const MOCK_SESSION: Session = {
  user: {
    name: { ar: 'أحمد سامي', en: 'Ahmed Samy' },
    role: { ar: 'صاحب الصالون', en: 'Owner' },
    email: 'owner@demo-salon.example',
    phone: '+20 100 000 0000',
  },
  salon: { name: { ar: 'صالون تجريبي', en: 'Demo Salon' }, logoUrl: null, plan: { ar: 'الباقة التجريبية', en: 'Trial plan' } },
  permissions: NAV_ITEMS.map(({ item }) => item.permission),
  counters: { bookings: 12, 'card-refunds': 2, reviews: 3 },
};
