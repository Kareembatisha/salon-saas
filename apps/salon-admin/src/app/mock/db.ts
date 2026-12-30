import { Injectable } from '@angular/core';
import { BranchDetails, WorkingHour } from '../modules/branches/model/branch.model';
import { ServicePricing } from '../modules/services/model/service.model';
import { CouponListItem } from '../modules/coupons/model/coupon.model';
import { ALL_PERMISSIONS } from '../shared/auth/permissions';
import { BarberTimeOff, BarberWorkingDay } from '../modules/barbers/model/barber.model';
import { BookingSource, BookingStatus, PaymentMethod } from '../modules/bookings/model/booking.model';
import { Chair } from '../modules/chairs/model/chair.model';

const week = (openTime: string, closeTime: string): WorkingHour[] =>
  [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
    dayOfWeek,
    isOpen: dayOfWeek !== 5,
    openTime: dayOfWeek !== 5 ? openTime : null,
    closeTime: dayOfWeek !== 5 ? closeTime : null,
  }));

const branch = (id: number, nameAr: string, nameEn: string, address: string, open: string, close: string): BranchDetails => ({
  id,
  nameAr,
  nameEn,
  address,
  mapUrl: 'https://maps.google.com/?q=30.0,31.2',
  phone: `+2010000000${9 + id}`,
  isVisible: id !== 3,
  workingHours: week(open, close),
  createdAt: '2026-01-05T09:00:00Z',
  updatedAt: null,
});

export const MOCK_BRANCH_NAMES: BranchDetails[] = [
  branch(1, 'فرع المعادي', 'Maadi branch', 'شارع 9، المعادي', '10:00', '23:00'),
  branch(2, 'فرع مدينة نصر', 'Nasr City branch', 'عباس العقاد', '11:00', '00:00'),
  branch(3, 'فرع الشيخ زايد', 'Sheikh Zayed branch', 'الحي 16', '12:00', '22:00'),
];

export interface MockService {
  id: number;
  nameAr: string;
  nameEn: string;
  /** By branch id. A missing branch has no price yet. */
  prices: Record<number, ServicePricing>;
}

const priced = (price: number, durationMinutes: number, isActive = true): ServicePricing => ({ isPriced: true, price, durationMinutes, isActive });

const SERVICES: MockService[] = [
  { id: 1, nameAr: 'قص شعر', nameEn: 'Haircut', prices: { 1: priced(100, 30), 2: priced(90, 30), 3: priced(120, 30) } },
  { id: 2, nameAr: 'تهذيب دقن', nameEn: 'Beard trim', prices: { 1: priced(50, 15), 2: priced(45, 15), 3: priced(60, 15) } },
  { id: 3, nameAr: 'صبغة', nameEn: 'Hair colour', prices: { 1: priced(250, 60, false), 2: priced(230, 60) } },
  { id: 4, nameAr: 'تنظيف بشرة', nameEn: 'Facial', prices: { 1: priced(180, 45), 3: priced(200, 45) } },
];

export interface MockPackage {
  id: number;
  branchId: number;
  nameAr: string;
  nameEn: string;
  serviceIds: number[];
  price: number;
  isActive: boolean;
}

export interface MockOffer {
  id: number;
  branchId: number;
  nameAr: string;
  nameEn: string;
  serviceIds: number[];
  price: number;
  imageUrl: string | null;
  startDate: string;
  endDate: string | null;
  maxBookings: number | null;
  bookingsCount: number;
  stoppedAt: string | null;
}

const PACKAGES: MockPackage[] = [
  { id: 1, branchId: 1, nameAr: 'العريس', nameEn: 'Groom', serviceIds: [1, 2, 4], price: 280, isActive: true },
  { id: 2, branchId: 1, nameAr: 'الأساسية', nameEn: 'Basic', serviceIds: [1, 2], price: 130, isActive: true },
  { id: 3, branchId: 1, nameAr: 'العناية', nameEn: 'Care', serviceIds: [4, 3], price: 370, isActive: false },
];

const offer = (id: number, nameAr: string, nameEn: string, price: number, startDate: string, endDate: string, maxBookings: number | null, bookingsCount: number): MockOffer => ({
  id, branchId: 1, nameAr, nameEn, price, startDate, endDate, maxBookings, bookingsCount, serviceIds: [1, 2, 4], imageUrl: null, stoppedAt: null,
});

const OFFERS: MockOffer[] = [
  offer(1, 'عرض العيد', 'Eid offer', 250, '2026-12-20', '2027-01-05', 50, 18),
  offer(2, 'عرض الجمعة', 'Friday offer', 280, '2027-01-01', '2027-01-31', null, 0),
  offer(3, 'عرض الصيف', 'Summer offer', 260, '2026-06-01', '2026-08-31', null, 64),
];

export type MockCoupon = Omit<CouponListItem, 'status'> & { branchIds: number[] };

const coupon = (id: number, code: string, nameAr: string, nameEn: string, discountType: number, discountValue: number, startDate: string, endDate: string | null, usageLimit: number | null, usedCount: number): MockCoupon => ({
  id, code, nameAr, nameEn, discountType, discountValue, startDate, endDate, usageLimit, usedCount,
  maxDiscountAmount: null, minOrderAmount: null, perCustomerLimit: 1, firstBookingOnly: false, allBranches: true, branchIds: [], stoppedAt: null,
});

const COUPONS: MockCoupon[] = [
  coupon(1, 'WELCOME', 'ترحيب', 'Welcome', 0, 10, '2026-12-01', null, null, 34),
  coupon(2, 'EID25', 'العيد', 'Eid', 1, 25, '2026-12-20', '2027-01-05', 100, 12),
  coupon(3, 'GOLD50', 'المميزين', 'Gold', 1, 50, '2027-01-01', '2027-01-31', 20, 0),
  coupon(4, 'SUMMER', 'الصيف', 'Summer', 0, 15, '2026-06-01', '2026-08-31', 80, 80),
];

export interface MockRole {
  id: number;
  name: string;
  permissions: string[];
}

export interface MockUser {
  id: number;
  fullName: string;
  email: string;
  countryCode: string;
  phoneNumber: string;
  roleId: number;
  allBranches: boolean;
  branchIds: number[];
  status: boolean;
}

const ROLES: MockRole[] = [
  { id: 1, name: 'صاحب الصالون', permissions: [...ALL_PERMISSIONS] },
  { id: 2, name: 'مدير فرع', permissions: ALL_PERMISSIONS.filter((value) => value.endsWith('.View') || value.startsWith('Chair.')) },
  { id: 3, name: 'استقبال', permissions: ['Booking.View', 'Booking.Create', 'Booking.Manage', 'Customer.View'] },
];

const user = (id: number, fullName: string, email: string, roleId: number, branchIds: number[], status = true): MockUser => ({
  id, fullName, email, roleId, branchIds, status, allBranches: !branchIds.length, countryCode: '+20', phoneNumber: `0100000003${id}`,
});

const USERS: MockUser[] = [
  user(1, 'أحمد سامي', 'owner@demo.example', 1, []),
  user(2, 'منى علي', 'manager@demo.example', 2, [1]),
  user(3, 'سارة حسن', 'desk@demo.example', 3, [1]),
  user(4, 'عمر خالد', 'old@demo.example', 3, [2], false),
];

export interface MockBarber {
  id: number;
  branchId: number;
  fullName: string;
  phone: string;
  imageUrl: string | null;
  isActive: boolean;
  workingHours: BarberWorkingDay[];
  upcoming: number;
}

const barber = (id: number, fullName: string, branchId: number, upcoming: number, isActive = true): MockBarber => ({
  id, fullName, branchId, upcoming, isActive, phone: `+2010000000${20 + id}`, imageUrl: null, workingHours: [],
});

const BARBERS: MockBarber[] = [barber(1, 'محمود', 1, 3), barber(2, 'كريم', 1, 1), barber(3, 'يوسف', 2, 0), barber(4, 'عمر', 3, 0, false), barber(5, 'سيد', 1, 0), barber(6, 'طارق', 1, 0),
  ...['حسن', 'رامي', 'عادل', 'وليد', 'شريف', 'هاني'].map((name, i) => barber(7 + i, name, 1, 1)),
];

export interface MockBooking {
  id: number;
  bookingNumber: string;
  branchId: number;
  /** Null for a booking made from the dashboard: no account behind it. */
  customerId: number | null;
  barberId: number;
  serviceIds: number[];
  startAt: string;
  status: BookingStatus;
  isInProgress: boolean;
  method: PaymentMethod;
  couponId?: number;
  /** What the salon wrote when it cancelled. */
  cancelNote?: string;
  /** Left out means it came from the app. */
  source?: BookingSource;
  /** The name and phone the employee typed, saved on the booking only. */
  walkIn?: { fullName: string; phoneNumber: string | null };
  /** What was sold, when it is not simply the services: a package or an offer as one line. */
  lines?: MockLine[];
  createdByName?: string;
  /** Set once an employee records the money taken at the salon. */
  paidAt?: string;
  paidByName?: string;
}

export interface MockLine {
  nameAr: string;
  nameEn: string;
  durationMinutes: number;
  price: number;
}

export interface MockCustomer {
  id: number;
  fullName: string;
  countryCode: string;
  phoneNumber: string;
  createdAt: string;
}

/** An hour of a day counted from today, so "today" always has bookings. */
const at = (days: number, hour: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
};

const CUSTOMERS: MockCustomer[] = ['أحمد سامي', 'محمد علي', 'كريم حسن', 'مصطفى عادل', 'عمرو فتحي', 'إسلام ناصر', 'عبد الرحمن محمود السيد', 'ياسر جمال'].map((fullName, i) => ({
  id: i + 1, fullName, countryCode: '+20', phoneNumber: `+20100000000${i + 1}`, createdAt: '2026-03-10T09:00:00Z',
}));

const booking = (id: number, customerId: number, barberId: number, startAt: string, status: BookingStatus, method: PaymentMethod, serviceIds = [1, 2]): MockBooking => ({
  id, bookingNumber: String(1000 + id), branchId: 1, customerId, barberId, serviceIds, startAt, status, method, isInProgress: false,
});

/** Minutes from now, so the overview always has a session running, one over time and a late arrival. */
const fromNow = (minutes: number) => new Date(Date.now() + minutes * 60_000).toISOString();

const fromDashboard = (id: number, source: BookingSource, walkIn: { fullName: string; phoneNumber: string | null }, barberId: number, startAt: string, status: BookingStatus): MockBooking => ({
  id, bookingNumber: String(1000 + id), branchId: 1, customerId: null, barberId, serviceIds: [1, 2], startAt, status, isInProgress: false,
  method: PaymentMethod.Salon, source, walkIn, createdByName: 'سارة حسن',
});

const BOOKINGS: MockBooking[] = [
  { ...booking(47, 5, 7, fromNow(-75), BookingStatus.Confirmed, PaymentMethod.Card, [1, 2]), isInProgress: true },
  { ...booking(48, 6, 8, fromNow(-20), BookingStatus.Confirmed, PaymentMethod.Card, [4]), isInProgress: true },
  { ...booking(49, 7, 9, fromNow(-5), BookingStatus.Confirmed, PaymentMethod.Card, [1]), isInProgress: true },
  { ...booking(50, 8, 10, fromNow(-15), BookingStatus.Confirmed, PaymentMethod.Card, [1, 2]) },
  { ...booking(51, 5, 11, fromNow(5), BookingStatus.Confirmed, PaymentMethod.Card, [2]) },
  { ...booking(52, 6, 12, fromNow(25), BookingStatus.Confirmed, PaymentMethod.Card, [1]) },
  { ...booking(53, 7, 7, fromNow(40), BookingStatus.Confirmed, PaymentMethod.Card, [1]) },
  { ...booking(54, 8, 9, fromNow(55), BookingStatus.Confirmed, PaymentMethod.Card, [4]) },
  { ...booking(55, 3, 11, fromNow(-150), BookingStatus.Completed, PaymentMethod.Card, [1]) },
  { ...booking(56, 4, 12, fromNow(-120), BookingStatus.Completed, PaymentMethod.Card, [1, 2]) },
  { ...booking(57, 2, 8, fromNow(-100), BookingStatus.NoShow, PaymentMethod.Card, [2]) },
  { ...booking(46, 4, 1, fromNow(50), BookingStatus.Confirmed, PaymentMethod.Card, [1]) },
  { ...booking(45, 2, 2, fromNow(-10), BookingStatus.Confirmed, PaymentMethod.Wallet, [1]) },
  { ...booking(44, 3, 5, fromNow(-70), BookingStatus.Confirmed, PaymentMethod.Card, [3]), isInProgress: true },
  { ...booking(43, 1, 1, fromNow(-8), BookingStatus.Confirmed, PaymentMethod.Card), isInProgress: true },
  { ...booking(42, 1, 1, at(0, 16), BookingStatus.Confirmed, PaymentMethod.Card), couponId: 1 },
  booking(41, 2, 2, at(0, 17), BookingStatus.AwaitingPayment, PaymentMethod.Wallet),
  booking(40, 3, 5, at(1, 18), BookingStatus.Confirmed, PaymentMethod.Points),
  booking(39, 4, 1, at(-3, 14), BookingStatus.Cancelled, PaymentMethod.Card),
  { ...booking(38, 1, 2, at(-7, 15), BookingStatus.Completed, PaymentMethod.Card, [1]), couponId: 1 },
  booking(37, 3, 1, at(-12, 13), BookingStatus.NoShow, PaymentMethod.Wallet, [4]),
  // Made from the dashboard: one waiting, one finished and unpaid, one paid.
  fromDashboard(58, BookingSource.Phone, { fullName: 'سامح فؤاد', phoneNumber: '+201012345678' }, 2, fromNow(90), BookingStatus.Confirmed),
  fromDashboard(59, BookingSource.Salon, { fullName: 'وائل منير', phoneNumber: null }, 5, fromNow(-200), BookingStatus.Completed),
  { ...fromDashboard(60, BookingSource.Salon, { fullName: 'تامر عبد الله', phoneNumber: '+201123456789' }, 6, fromNow(-240), BookingStatus.Completed), paidAt: fromNow(-205), paidByName: 'سارة حسن' },
  // As much as one booking can hold, to see what the page does with it.
  {
    ...fromDashboard(61, BookingSource.Phone, { fullName: 'عبد الرحمن محمود السيد عبد الفتاح الشرقاوي', phoneNumber: '+201098765432' }, 3, at(-1, 14), BookingStatus.Completed),
    lines: [
      { nameAr: 'قص شعر', nameEn: 'Haircut', durationMinutes: 30, price: 100 },
      { nameAr: 'تهذيب دقن', nameEn: 'Beard trim', durationMinutes: 15, price: 50 },
      { nameAr: 'تنظيف بشرة عميق بالبخار وماسك الفحم', nameEn: 'Deep steam facial with charcoal mask', durationMinutes: 45, price: 220 },
      { nameAr: 'صبغة شعر', nameEn: 'Hair colour', durationMinutes: 40, price: 200 },
      { nameAr: 'صبغة دقن', nameEn: 'Beard colour', durationMinutes: 20, price: 120 },
      { nameAr: 'فرد شعر بالبروتين للشعر الطويل والمجعد', nameEn: 'Protein straightening for long curly hair', durationMinutes: 120, price: 900 },
      { nameAr: 'حمام كريم', nameEn: 'Cream bath', durationMinutes: 20, price: 150 },
      { nameAr: 'ماسك فحم', nameEn: 'Charcoal mask', durationMinutes: 15, price: 90 },
      { nameAr: 'سشوار وتصفيف', nameEn: 'Blow dry and styling', durationMinutes: 15, price: 60 },
      { nameAr: 'حلاقة دقن بالموس', nameEn: 'Razor shave', durationMinutes: 20, price: 70 },
      { nameAr: 'باقة العريس: قص ودقن وتنظيف بشرة وصبغة', nameEn: 'Groom package: cut, beard, facial and colour', durationMinutes: 90, price: 650 },
      { nameAr: 'قص أطفال', nameEn: 'Kids cut', durationMinutes: 25, price: 80 },
    ],
    paidAt: at(-1, 22), paidByName: 'سارة حسن',
  },
];

const REFUNDS = [
  { paymentId: 1, bookingId: 39, bookingNumber: '1039', branchId: 1, canOpenBooking: true, customer: { fullName: 'مصطفى عادل', phoneNumber: '+201000000004' }, manualRefundOnly: false, paymentMethod: 0, cardBrand: 'Visa', cardLast4: '4242', reference: 'OD-001039', paidAt: at(-3, 10), amount: 150, failureMessage: 'Gateway timeout', failedAt: at(-2, 10) },
  { paymentId: 2, bookingId: 37, bookingNumber: '1037', branchId: 1, canOpenBooking: true, customer: { fullName: 'كريم حسن', phoneNumber: '+201000000003' }, manualRefundOnly: true, paymentMethod: 1, cardBrand: 'Vodafone', cardLast4: '0003', reference: 'OD-001037', paidAt: at(-5, 10), amount: 200, failureMessage: 'Card expired', failedAt: at(-4, 10) },
  // Paid after the time to pay ran out, so there is no booking to open.
  { paymentId: 3, bookingId: 45, bookingNumber: '1045', branchId: 1, canOpenBooking: false, customer: { fullName: 'هاني سمير', phoneNumber: '+201000000007' }, manualRefundOnly: false, paymentMethod: 0, cardBrand: 'Visa', cardLast4: '1881', reference: 'OD-001045', paidAt: at(-6, 10), amount: 200, failureMessage: 'Gateway timeout', failedAt: at(-5, 10) },
];

const review = (id: number, bookingId: number, customerId: number, customerName: string, barberName: string, barberRating: number, branchRating: number, serviceIds: number[], comment: string | null, openReportsCount = 0) => ({
  id, bookingId, bookingNumber: String(1000 + bookingId), customerId, customerName, barberName, barberRating, branchRating, serviceIds, comment, openReportsCount,
  branchId: 1, isHidden: false, hiddenAt: null as string | null, hiddenByName: null as string | null, hideNote: null as string | null, createdAt: at(-id, 12),
});

const REVIEWS = [
  review(1, 38, 1, 'أحمد سامي', 'محمود', 5, 5, [1], 'شغل محترم ومواعيد مظبوطة.'),
  review(2, 57, 2, 'محمد علي', 'كريم', 2, 4, [1, 2], 'استنيت ربع ساعة.', 1),
  review(3, 55, 3, 'كريم حسن', 'محمود', 4, 5, [1], null),
  // A long one, to see what the card does with more than fits.
  review(4, 49, 7, 'عبد الرحمن محمود السيد', 'محمود', 2, 3, [1, 2, 3, 4], 'الحلاق اتأخر عليا ربع ساعة كاملة رغم إني كنت حاجز من قبلها بيومين، وأول ما قعدت كان مستعجل جدًا عشان اللي بعدي. القصة نفسها طلعت كويسة بس تهذيب الدقن مش متساوي من الناحيتين. المكان نضيف والاستقبال محترم، بس لو المواعيد هتفضل كده مش هحجز تاني.', 3),
  { ...review(5, 56, 4, 'مصطفى عادل', 'كريم', 1, 2, [2], 'كلام مش لائق.'), isHidden: true, hiddenAt: at(-1, 9), hiddenByName: 'أحمد سامي', hideNote: 'ألفاظ غير مقبولة.' },
];

/** The mock repositories' shared memory: a change in one screen shows in the others until a reload. */
@Injectable({ providedIn: 'root' })
export class MockDb {
  private lastId = 1000;
  branches: BranchDetails[] = structuredClone(MOCK_BRANCH_NAMES);
  services: MockService[] = structuredClone(SERVICES);
  packages: MockPackage[] = structuredClone(PACKAGES);
  offers: MockOffer[] = structuredClone(OFFERS);
  coupons: MockCoupon[] = structuredClone(COUPONS);
  roles: MockRole[] = structuredClone(ROLES);
  users: MockUser[] = structuredClone(USERS);
  barbers: MockBarber[] = structuredClone(BARBERS);
  timeOff: (BarberTimeOff & { barberId: number })[] = [];
  customers: MockCustomer[] = structuredClone(CUSTOMERS);
  bookings: MockBooking[] = structuredClone(BOOKINGS);
  /** As in the settings mock. */
  readonly noShowFeePercent = 25;
  refunds = structuredClone(REFUNDS);
  reviews = structuredClone(REVIEWS);
  chairs: Chair[] = [
    ['R1', 1], ['R2', 1], ['R4', 1], ['V2', 1], ['A1', 2], ['A2', 2], ['R3', 2], ['Z1', 3], ['Z2', 3],
  ].map(([name, branchId], index) => ({
    id: index + 1,
    branchId: branchId as number,
    branchNameAr: MOCK_BRANCH_NAMES[(branchId as number) - 1].nameAr,
    branchNameEn: MOCK_BRANCH_NAMES[(branchId as number) - 1].nameEn,
    name: name as string,
    isActive: name !== 'R3',
  }));

  /** Every one of them is sold in the branch right now. */
  allActive(branchId: number, serviceIds: number[]): boolean {
    return serviceIds.every((id) => this.services.find((service) => service.id === id)?.prices[branchId]?.isActive);
  }

  /** What a set of services comes to in one branch. */
  bundle(branchId: number, serviceIds: number[]) {
    const chosen = this.services.filter((service) => serviceIds.includes(service.id));
    const sum = (field: 'price' | 'durationMinutes') => chosen.reduce((total, service) => total + (service.prices[branchId]?.[field] ?? 0), 0);
    return {
      originalPrice: sum('price'),
      durationMinutes: sum('durationMinutes'),
      services: chosen.map(({ id, nameAr, nameEn }) => ({ serviceId: id, nameAr, nameEn })),
    };
  }

  customer(id: number | null): MockCustomer | undefined {
    return this.customers.find((customer) => customer.id === id);
  }

  /** What a booking sold, line by line. */
  lines({ branchId, serviceIds, lines }: MockBooking): MockLine[] {
    if (lines) return lines;
    return this.services
      .filter((service) => serviceIds.includes(service.id))
      .map(({ nameAr, nameEn, prices }) => ({ nameAr, nameEn, durationMinutes: prices[branchId]?.durationMinutes ?? 0, price: prices[branchId]?.price ?? 0 }));
  }

  /** A booking as the lists show it. */
  bookingRow(booking: MockBooking) {
    const { id, bookingNumber, customerId, barberId, startAt, status, isInProgress, method, source, walkIn, paidAt } = booking;
    const lines = this.lines(booking);
    const customer = walkIn ?? this.customer(customerId);
    return {
      id, bookingNumber, startAt, status, isInProgress,
      source: source ?? BookingSource.App,
      customer: { fullName: customer?.fullName ?? '', phoneNumber: customer?.phoneNumber ?? null },
      barber: { fullName: this.barbers.find((barber) => barber.id === barberId)?.fullName ?? '' },
      items: lines.map(({ nameAr, nameEn }) => ({ nameAr, nameEn })),
      payment: {
        method,
        // 0 = paid fully with points.
        totalPrice: method === PaymentMethod.Points ? 0 : lines.reduce((sum, line) => sum + line.price, 0),
        isPaid: method !== PaymentMethod.Salon || !!paidAt,
      },
    };
  }

  nextId(): number {
    return ++this.lastId;
  }

  barbersIn(branchId: number): number {
    return branchId === 3 ? 0 : branchId === 1 ? 10 : 4;
  }

  branch(id: number): BranchDetails | undefined {
    return this.branches.find((branch) => branch.id === id);
  }
}
