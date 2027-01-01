import { JoinRequest, RequestStatus } from '../modules/requests/model/request.model';
import { SalonDetails, SalonSetup, SalonStatus } from '../modules/salons/model/salon.model';

const HOUR_MS = 3_600_000;

/** Sample data shared by the platform's mocks. It lives as long as the page does. */
export function createDb() {
  // Relative to now, so «النهارده» and «آخر 7 أيام» stay true. No `Z`, as the API sends it.
  const ago = (days: number, hours = 1) => new Date(Date.now() - (days * 24 + hours) * HOUR_MS).toISOString().slice(0, 19);

  const request = (id: number, salonName: string, contactName: string, phone: string, area: string, status: RequestStatus, createdAt: string): JoinRequest => ({
    id, salonName, contactName, phone, area, status, createdAt,
  });
  const requests = [
    request(1, 'Classic Salon', 'أحمد سمير', '01012345678', 'مدينة نصر', RequestStatus.New, ago(0)),
    request(2, 'Style House', 'محمود عادل', '01123456789', 'المعادي', RequestStatus.New, ago(1)),
    request(3, 'صالون الأمير', 'كريم فتحي', '01234567891', 'الدقي', RequestStatus.Contacted, ago(3)),
    request(4, 'Barber Zone', 'سيد حسن', '01587654321', 'التجمع الخامس', RequestStatus.Joined, ago(9)),
    request(5, 'صالون الملوك', 'هاني رضا', '01098765432', 'شبرا', RequestStatus.Rejected, ago(12)),
  ];

  /** How many of branch, chair, barber and service are there. */
  const setup = (filled: number): SalonSetup => ({
    hasBranch: filled > 0,
    hasChair: filled > 1,
    hasBarber: filled > 2,
    hasService: filled > 3,
  });

  const salon = (
    id: number,
    nameAr: string,
    nameEn: string,
    slug: string,
    ownerName: string,
    phone: string,
    status: SalonStatus,
    createdDaysAgo: number,
    bookingsLast7Days: number,
    lastBookingDaysAgo: number | null,
    hasSignedIn: boolean,
    filled: number,
  ): SalonDetails => ({
    id,
    nameAr,
    nameEn,
    slug,
    phone,
    status,
    bookingsLast7Days,
    lastBookingAt: lastBookingDaysAgo === null ? null : ago(lastBookingDaysAgo),
    createdAt: ago(createdDaysAgo),
    owner: { fullName: ownerName, email: `${slug}@example.com`, hasSignedIn },
    setup: setup(filled),
  });
  const salons = [
    salon(1, 'صالون الأناقة', 'Elegance salon', 'elegance', 'ياسر فؤاد', '01098765432', SalonStatus.Active, 120, 38, 0, true, 4),
    salon(2, 'الصالون الذهبي', 'Golden salon', 'golden', 'سامح نبيل', '01587654321', SalonStatus.Active, 75, 23, 1, true, 4),
    salon(3, 'حلاقة الملوك', 'Kings barbers', 'kings', 'أحمد رضا', '01112345678', SalonStatus.Active, 40, 0, 12, true, 4),
    salon(4, 'بيت الحلاقة', 'Barber house', 'barber-house', 'كريم سمير', '01223456789', SalonStatus.Active, 3, 0, null, false, 2),
    salon(5, 'صالون الشباب', 'Youth salon', 'youth', 'هشام علي', '01276543210', SalonStatus.Suspended, 200, 0, 30, true, 4),
  ];
  // An email made from the owner, not the link, reads like a real one.
  salons[0].owner.email = 'yasser@example.com';

  return { requests, salons };
}
