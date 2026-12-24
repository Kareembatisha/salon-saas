import { Branch } from '../shared/branch/branch.store';

const until = (ar: string, en: string) => ({ ar, en });

export const MOCK_BRANCHES: Branch[] = [
  {
    id: 'maadi',
    name: { ar: 'فرع المعادي', en: 'Maadi branch' },
    area: { ar: 'شارع 9', en: 'Road 9' },
    closesAt: until('11 م', '11 pm'),
    hours: { ar: '10 ص – 11 م', en: '10 am – 11 pm' },
    today: { bookings: 12, busyChairs: 3, chairs: 5, revenue: 2450 },
  },
  {
    id: 'nasr-city',
    name: { ar: 'فرع مدينة نصر', en: 'Nasr City branch' },
    area: { ar: 'عباس العقاد', en: 'Abbas El Akkad' },
    closesAt: until('12 ص', '12 am'),
    hours: { ar: '11 ص – 12 ص', en: '11 am – 12 am' },
    today: { bookings: 18, busyChairs: 4, chairs: 4, revenue: 3900 },
  },
  {
    id: 'zayed',
    name: { ar: 'فرع الشيخ زايد', en: 'Sheikh Zayed branch' },
    area: { ar: 'الحي 16', en: 'District 16' },
    closesAt: null,
    hours: { ar: '12 م – 10 م', en: '12 pm – 10 pm' },
    today: { bookings: 0, busyChairs: 0, chairs: 3, revenue: 0 },
  },
];
