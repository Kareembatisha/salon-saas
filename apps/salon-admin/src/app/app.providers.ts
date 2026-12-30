import { Provider } from '@angular/core';
import { MOCK_MESSAGES } from '@shared/mock/mock-responses';
import { MOCK_MESSAGES_AR } from './mock/mock-messages';
import { AuthMockRepository } from './modules/auth/repository/auth-mock.repository';
import { AUTH_REPOSITORY } from '@shared/modules/auth/repository/auth.repository';
import { MOCK_SHELL_DATA } from './mock/shell.mock';
import { SHELL_DATA } from './shared/session/shell-data';

import { ChairMockRepository } from './modules/chairs/repository/chair-mock.repository';
import { CHAIR_REPOSITORY } from './modules/chairs/repository/chair.repository';

import { BranchMockRepository } from './modules/branches/repository/branch-mock.repository';
import { BRANCH_REPOSITORY } from './modules/branches/repository/branch.repository';

import { ServiceMockRepository } from './modules/services/repository/service-mock.repository';
import { SERVICE_REPOSITORY } from './modules/services/repository/service.repository';

import { PackageMockRepository } from './modules/packages/repository/package-mock.repository';
import { PACKAGE_REPOSITORY } from './modules/packages/repository/package.repository';

import { OfferMockRepository } from './modules/offers/repository/offer-mock.repository';
import { OFFER_REPOSITORY } from './modules/offers/repository/offer.repository';

import { CouponMockRepository } from './modules/coupons/repository/coupon-mock.repository';
import { COUPON_REPOSITORY } from './modules/coupons/repository/coupon.repository';

import { RoleMockRepository } from './modules/roles/repository/role-mock.repository';
import { ROLE_REPOSITORY } from './modules/roles/repository/role.repository';

import { UserMockRepository } from './modules/users/repository/user-mock.repository';
import { USER_REPOSITORY } from './modules/users/repository/user.repository';

import { BarberMockRepository } from './modules/barbers/repository/barber-mock.repository';
import { BARBER_REPOSITORY } from './modules/barbers/repository/barber.repository';

import { BookingMockRepository } from './modules/bookings/repository/booking-mock.repository';
import { BOOKING_REPOSITORY } from './modules/bookings/repository/booking.repository';

import { CustomerMockRepository } from './modules/customers/repository/customer-mock.repository';
import { CUSTOMER_REPOSITORY } from './modules/customers/repository/customer.repository';

import { CardRefundMockRepository } from './modules/card-refunds/repository/card-refund-mock.repository';
import { CARD_REFUND_REPOSITORY } from './modules/card-refunds/repository/card-refund.repository';

import { ReviewMockRepository } from './modules/reviews/repository/review-mock.repository';
import { REVIEW_REPOSITORY } from './modules/reviews/repository/review.repository';

import { OverviewMockRepository } from './modules/overview/repository/overview-mock.repository';
import { OVERVIEW_REPOSITORY } from './modules/overview/repository/overview.repository';

import { ReportMockRepository } from './modules/reports/repository/report-mock.repository';
import { REPORT_REPOSITORY } from './modules/reports/repository/report.repository';

import { SettingsMockRepository } from './modules/settings/repository/settings-mock.repository';
import { SETTINGS_REPOSITORY } from './modules/settings/repository/settings.repository';

import { SupportMessagesMockRepository } from '@shared/modules/support/repository/support-messages-mock.repository';
import { SUPPORT_MESSAGES_REPOSITORY } from '@shared/modules/support/repository/support-messages.repository';
import { SupportContactMockRepository } from './modules/support/repository/support-contact-mock.repository';
import { SUPPORT_CONTACT_REPOSITORY } from './modules/support/repository/support-contact.repository';

import { ProfileMockRepository } from './modules/profile/repository/profile-mock.repository';
import { PROFILE_REPOSITORY } from '@shared/modules/profile/repository/profile.repository';

import { NotificationMockRepository } from './modules/notifications/repository/notification-mock.repository';
import { NOTIFICATION_REPOSITORY } from './modules/notifications/repository/notification.repository';

/** Development and tests: mocked data. `app.providers.prod.ts` must list the same tokens. */
export const DATA_PROVIDERS: Provider[] = [
  { provide: AUTH_REPOSITORY, useClass: AuthMockRepository },
  { provide: CHAIR_REPOSITORY, useClass: ChairMockRepository },
  { provide: SHELL_DATA, useValue: MOCK_SHELL_DATA },
  { provide: MOCK_MESSAGES, useValue: MOCK_MESSAGES_AR },
  { provide: BRANCH_REPOSITORY, useClass: BranchMockRepository },
  { provide: SERVICE_REPOSITORY, useClass: ServiceMockRepository },
  { provide: PACKAGE_REPOSITORY, useClass: PackageMockRepository },
  { provide: OFFER_REPOSITORY, useClass: OfferMockRepository },
  { provide: COUPON_REPOSITORY, useClass: CouponMockRepository },
  { provide: ROLE_REPOSITORY, useClass: RoleMockRepository },
  { provide: USER_REPOSITORY, useClass: UserMockRepository },
  { provide: BARBER_REPOSITORY, useClass: BarberMockRepository },
  { provide: BOOKING_REPOSITORY, useClass: BookingMockRepository },
  { provide: CUSTOMER_REPOSITORY, useClass: CustomerMockRepository },
  { provide: CARD_REFUND_REPOSITORY, useClass: CardRefundMockRepository },
  { provide: REVIEW_REPOSITORY, useClass: ReviewMockRepository },
  { provide: OVERVIEW_REPOSITORY, useClass: OverviewMockRepository },
  { provide: REPORT_REPOSITORY, useClass: ReportMockRepository },
  { provide: SETTINGS_REPOSITORY, useClass: SettingsMockRepository },
  { provide: SUPPORT_MESSAGES_REPOSITORY, useClass: SupportMessagesMockRepository },
  { provide: SUPPORT_CONTACT_REPOSITORY, useClass: SupportContactMockRepository },
  { provide: PROFILE_REPOSITORY, useClass: ProfileMockRepository },
  { provide: NOTIFICATION_REPOSITORY, useClass: NotificationMockRepository },
];
