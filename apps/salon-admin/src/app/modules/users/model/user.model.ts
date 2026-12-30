import { PageQuery } from '@shared/core/list/list-service';

export interface UserListItem {
  id: number;
  imageUrl: string | null;
  fullName: string;
  email: string;
  role: string;
  status: boolean;
}

export interface UserDetails {
  id: number;
  imageUrl: string | null;
  fullName: string;
  email: string;
  roleId: number;
  role: string;
  allBranches: boolean;
  branches: { id: number; nameAr: string; nameEn: string }[];
  countryCode: string;
  phoneNumber: string;
}

export interface UsersQuery extends PageQuery {
  roleId?: number;
  status?: boolean;
}

/** PUT /users/{id}. The branch scope is always sent whole. */
export interface UpdateUserPayload {
  fullName: string;
  email: string;
  countryCode: string;
  phoneNumber: string;
  roleId: number;
  allBranches: boolean;
  branchIds: number[];
  newPassword: string | null;
  newPasswordConfirmation: string | null;
}

export interface CreateUserPayload extends Omit<UpdateUserPayload, 'newPassword' | 'newPasswordConfirmation'> {
  password: string;
  passwordConfirmation: string;
}

export const COUNTRY_CODES = ['+20', '+966', '+971', '+965', '+974'];
export const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
