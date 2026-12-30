import { PageQuery } from '@shared/core/list/list-service';

export interface NamedService {
  serviceId: number;
  nameAr: string;
  nameEn: string;
}

export interface PackageListItem {
  id: number;
  branchId: number;
  nameAr: string;
  nameEn: string;
  price: number;
  originalPrice: number;
  durationMinutes: number;
  services: NamedService[];
  isActive: boolean;
}

export interface PackagesQuery extends PageQuery {
  branchId?: number;
  isActive?: boolean;
}

/** PUT /packages/{id}. The branch of a package never changes. */
export interface PackagePayload {
  nameAr: string;
  nameEn: string;
  serviceIds: number[];
  price: number;
}

export interface CreatePackagePayload extends PackagePayload {
  branchId: number;
}

export const NAME_MAX_LENGTH = 100;
export const MIN_SERVICES = 2;
export const PRICE_MAX = 100_000;
