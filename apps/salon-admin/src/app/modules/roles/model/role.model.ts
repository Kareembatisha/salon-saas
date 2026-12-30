import { PageQuery } from '@shared/core/list/list-service';

export interface RoleListItem {
  id: number;
  name: string;
  countUsers: number;
  /** Filled only with `includePermissions`. */
  permissions: string[];
}

export interface PermissionItem {
  name: string;
  value: string;
  isEnabled: boolean;
}

export interface PermissionModule {
  module: string;
  permissions: PermissionItem[];
}

export interface RoleDetails {
  id: number;
  name: string;
  countUsers: number;
  modules: PermissionModule[];
}

export interface RolesQuery extends PageQuery {
  includePermissions?: boolean;
}

export const ROLE_NAME_MAX_LENGTH = 50;
