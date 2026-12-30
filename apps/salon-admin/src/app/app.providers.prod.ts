import { Provider } from '@angular/core';
import { AuthApiRepository } from '@shared/modules/auth/repository/auth-api.repository';
import { AUTH_REPOSITORY } from '@shared/modules/auth/repository/auth.repository';

import { ChairApiRepository } from './modules/chairs/repository/chair-api.repository';
import { CHAIR_REPOSITORY } from './modules/chairs/repository/chair.repository';

import { BranchApiRepository } from './modules/branches/repository/branch-api.repository';
import { BRANCH_REPOSITORY } from './modules/branches/repository/branch.repository';

import { ServiceApiRepository } from './modules/services/repository/service-api.repository';
import { SERVICE_REPOSITORY } from './modules/services/repository/service.repository';

import { PackageApiRepository } from './modules/packages/repository/package-api.repository';
import { PACKAGE_REPOSITORY } from './modules/packages/repository/package.repository';

import { OfferApiRepository } from './modules/offers/repository/offer-api.repository';
import { OFFER_REPOSITORY } from './modules/offers/repository/offer.repository';

import { CouponApiRepository } from './modules/coupons/repository/coupon-api.repository';
import { COUPON_REPOSITORY } from './modules/coupons/repository/coupon.repository';

import { RoleApiRepository } from './modules/roles/repository/role-api.repository';
import { ROLE_REPOSITORY } from './modules/roles/repository/role.repository';

import { UserApiRepository } from './modules/users/repository/user-api.repository';
import { USER_REPOSITORY } from './modules/users/repository/user.repository';

import { BarberApiRepository } from './modules/barbers/repository/barber-api.repository';
import { BARBER_REPOSITORY } from './modules/barbers/repository/barber.repository';

import { BookingApiRepository } from './modules/bookings/repository/booking-api.repository';
import { BOOKING_REPOSITORY } from './modules/bookings/repository/booking.repository';

import { CustomerApiRepository } from './modules/customers/repository/customer-api.repository';
import { CUSTOMER_REPOSITORY } from './modules/customers/repository/customer.repository';

import { CardRefundApiRepository } from './modules/card-refunds/repository/card-refund-api.repository';
import { CARD_REFUND_REPOSITORY } from './modules/card-refunds/repository/card-refund.repository';

import { ReviewApiRepository } from './modules/reviews/repository/review-api.repository';
import { REVIEW_REPOSITORY } from './modules/reviews/repository/review.repository';

import { OverviewApiRepository } from './modules/overview/repository/overview-api.repository';
import { OVERVIEW_REPOSITORY } from './modules/overview/repository/overview.repository';

import { ReportApiRepository } from './modules/reports/repository/report-api.repository';
import { REPORT_REPOSITORY } from './modules/reports/repository/report.repository';

import { SettingsApiRepository } from './modules/settings/repository/settings-api.repository';
import { SETTINGS_REPOSITORY } from './modules/settings/repository/settings.repository';

import { SupportMessagesApiRepository } from '@shared/modules/support/repository/support-messages-api.repository';
import { SUPPORT_MESSAGES_REPOSITORY } from '@shared/modules/support/repository/support-messages.repository';
import { SupportContactApiRepository } from './modules/support/repository/support-contact-api.repository';
import { SUPPORT_CONTACT_REPOSITORY } from './modules/support/repository/support-contact.repository';

import { ProfileApiRepository } from '@shared/modules/profile/repository/profile-api.repository';
import { PROFILE_REPOSITORY } from '@shared/modules/profile/repository/profile.repository';

import { NotificationApiRepository } from './modules/notifications/repository/notification-api.repository';
import { NOTIFICATION_REPOSITORY } from './modules/notifications/repository/notification.repository';

/** Production: the real API. No mock may be imported here. */
export const DATA_PROVIDERS: Provider[] = [
  { provide: AUTH_REPOSITORY, useClass: AuthApiRepository },
  { provide: CHAIR_REPOSITORY, useClass: ChairApiRepository },
  { provide: BRANCH_REPOSITORY, useClass: BranchApiRepository },
  { provide: SERVICE_REPOSITORY, useClass: ServiceApiRepository },
  { provide: PACKAGE_REPOSITORY, useClass: PackageApiRepository },
  { provide: OFFER_REPOSITORY, useClass: OfferApiRepository },
  { provide: COUPON_REPOSITORY, useClass: CouponApiRepository },
  { provide: ROLE_REPOSITORY, useClass: RoleApiRepository },
  { provide: USER_REPOSITORY, useClass: UserApiRepository },
  { provide: BARBER_REPOSITORY, useClass: BarberApiRepository },
  { provide: BOOKING_REPOSITORY, useClass: BookingApiRepository },
  { provide: CUSTOMER_REPOSITORY, useClass: CustomerApiRepository },
  { provide: CARD_REFUND_REPOSITORY, useClass: CardRefundApiRepository },
  { provide: REVIEW_REPOSITORY, useClass: ReviewApiRepository },
  { provide: OVERVIEW_REPOSITORY, useClass: OverviewApiRepository },
  { provide: REPORT_REPOSITORY, useClass: ReportApiRepository },
  { provide: SETTINGS_REPOSITORY, useClass: SettingsApiRepository },
  { provide: SUPPORT_MESSAGES_REPOSITORY, useClass: SupportMessagesApiRepository },
  { provide: SUPPORT_CONTACT_REPOSITORY, useClass: SupportContactApiRepository },
  { provide: PROFILE_REPOSITORY, useClass: ProfileApiRepository },
  { provide: NOTIFICATION_REPOSITORY, useClass: NotificationApiRepository },
];
