import { InvoiceDetails, InvoiceStatus, PaymentMethod } from '../modules/invoices/model/invoice.model';
import { Plan } from '../modules/plans/model/plan.model';
import { BillingPeriod, SalonDetails, SalonStatus, SalonSetup } from '../modules/salons/model/salon.model';

/** Sample data shared by the platform's mocks. It lives as long as the page does. */
export function createDb() {
  const plan = (id: number, nameAr: string, nameEn: string, monthlyPrice: number, maxBranches: number | null, maxBarbers: number | null, on: number): Plan => ({
    id,
    nameAr,
    nameEn,
    monthlyPrice,
    yearlyPrice: monthlyPrice * 10,
    maxBranches,
    maxBarbers,
    offers: on >= 4,
    coupons: on >= 4,
    points: on >= 4,
    export: on >= 4,
    branchComparison: on >= 5,
    isActive: true,
    salonsCount: 0,
  });
  const plans = [
    plan(1, 'الأساسية', 'Basic', 300, 1, 3, 0),
    plan(2, 'الاحترافية', 'Professional', 600, 3, 10, 4),
    plan(3, 'الأعمال', 'Business', 1200, null, null, 5),
  ];

  const setup = (filled: number): SalonSetup => ({
    branch: filled > 0,
    workingHours: filled > 1,
    barbers: filled > 2,
    services: filled > 3,
    paymentLink: filled > 4,
  });

  const salon = (
    id: number,
    nameAr: string,
    nameEn: string,
    slug: string,
    ownerName: string,
    phoneNumber: string,
    status: SalonStatus,
    createdAt: string,
    endsAt: string | null,
    planId: number | null = null,
  ): SalonDetails => {
    const chosen = plans.find((item) => item.id === planId) ?? null;
    const pending = status === SalonStatus.Pending;
    return {
      id,
      nameAr,
      nameEn,
      slug,
      ownerName,
      countryCode: '+2',
      phoneNumber,
      planNameAr: chosen?.nameAr ?? null,
      planNameEn: chosen?.nameEn ?? null,
      status,
      createdAt: `${createdAt}T10:00:00Z`,
      endsAt: endsAt && `${endsAt}T10:00:00Z`,
      email: pending ? null : `${slug}@example.com`,
      publicUrl: `kursi.app/${slug}`,
      rejectionReason: null,
      setup: setup(pending ? 0 : status === SalonStatus.Trial ? 3 : 5),
      usage: {
        branches: pending ? 0 : 1,
        maxBranches: chosen?.maxBranches ?? null,
        barbers: pending ? 0 : 3,
        maxBarbers: chosen?.maxBarbers ?? null,
      },
      subscription: chosen && {
        period: planId === 2 ? BillingPeriod.Yearly : BillingPeriod.Monthly,
        price: planId === 2 ? chosen.yearlyPrice : chosen.monthlyPrice,
        startedAt: `${createdAt}T10:00:00Z`,
        freeMonths: 0,
      },
    };
  };

  const salons = [
    salon(1, 'صالون النخبة', 'Elite salon', 'elite', 'محمود عادل', '01001234567', SalonStatus.Pending, '2026-12-26', null),
    salon(2, 'حلاقة الملوك', 'Kings barbers', 'kings', 'أحمد رضا', '01112345678', SalonStatus.Pending, '2026-12-25', null),
    salon(3, 'بيت الحلاقة', 'Barber house', 'barber-house', 'كريم سمير', '01223456789', SalonStatus.Trial, '2026-11-30', '2026-12-30'),
    salon(4, 'صالون الأناقة', 'Elegance salon', 'elegance', 'ياسر فؤاد', '01098765432', SalonStatus.Active, '2026-02-12', '2027-03-14', 2),
    salon(5, 'الصالون الذهبي', 'Golden salon', 'golden', 'سامح نبيل', '01587654321', SalonStatus.Grace, '2026-05-03', '2027-01-02', 1),
    salon(6, 'صالون الشباب', 'Youth salon', 'youth', 'هشام علي', '01276543210', SalonStatus.Suspended, '2026-04-10', '2026-12-15', 1),
  ];

  const invoice = (
    id: number,
    number: number,
    salonId: number,
    status: InvoiceStatus,
    method: PaymentMethod | null,
    day: string,
  ): InvoiceDetails => {
    const owner = salons.find((item) => item.id === salonId)!;
    const sub = owner.subscription!;
    const end = new Date(`${day}T10:00:00Z`);
    if (sub.period === BillingPeriod.Yearly) end.setUTCFullYear(end.getUTCFullYear() + 1);
    else end.setUTCMonth(end.getUTCMonth() + 1);
    return {
      id,
      number,
      salonId,
      salonNameAr: owner.nameAr,
      salonNameEn: owner.nameEn,
      ownerName: owner.ownerName,
      planNameAr: owner.planNameAr!,
      planNameEn: owner.planNameEn!,
      period: sub.period,
      amount: sub.price,
      status,
      method,
      createdAt: `${day}T10:00:00Z`,
      paidAt: status === InvoiceStatus.Paid ? `${day}T10:00:00Z` : null,
      periodStart: `${day}T10:00:00Z`,
      periodEnd: end.toISOString(),
      transactionId: status === InvoiceStatus.Paid ? `PM-882${number}04` : null,
    };
  };

  const { Paid, Pending, Failed } = InvoiceStatus;
  const { Card, Wallet } = PaymentMethod;
  const invoices = [
    invoice(7, 1342, 5, Pending, null, '2026-12-26'),
    invoice(6, 1338, 6, Failed, Wallet, '2026-12-15'),
    invoice(5, 1320, 5, Paid, Wallet, '2026-12-02'),
    invoice(4, 1291, 5, Paid, Card, '2026-11-02'),
    invoice(3, 1270, 6, Paid, Card, '2026-10-15'),
    invoice(2, 1248, 5, Paid, Card, '2026-10-02'),
    invoice(1, 1024, 4, Paid, Card, '2026-03-14'),
  ];

  return { plans, salons, invoices };
}
