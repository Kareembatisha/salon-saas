import { MOCK_PLANS } from '../repository/public-plans-mock.repository';
import { planAudience, planLines } from './plan-card';

describe('plan cards', () => {
  const [basic, advanced, full] = MOCK_PLANS as [(typeof MOCK_PLANS)[number], (typeof MOCK_PLANS)[number], (typeof MOCK_PLANS)[number]];

  it('lists the limits and what every salon gets on the first plan', () => {
    expect(planLines(basic, undefined)).toEqual(['فرع واحد', 'لحد 5 حلاقين', 'الحجز أونلاين ومن اللوحة', 'التقييمات ورسايل الزباين']);
  });

  it('says only what a plan adds', () => {
    expect(planLines(advanced, basic)).toEqual(['لحد 3 فروع', 'لحد 15 حلاق', 'العروض والكوبونات والنقاط', 'تصدير التقارير PDF وExcel']);
    expect(planLines(full, advanced)).toEqual(['فروع بلا حد', 'حلاقين بلا حد', 'مقارنة الفروع ببعض', 'كل مميزات المتقدمة']);
  });

  it('describes who each plan is for from its limits', () => {
    expect(MOCK_PLANS.map(planAudience)).toEqual(['لمحل بفرع واحد', 'للمحلات اللي بتكبر', 'لسلسلة محلات']);
  });
});
