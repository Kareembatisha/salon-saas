/**
 * Every `Resource.Action` the dashboard checks, as the backend issues them.
 * Add a resource here first; routes and the sidebar never use raw strings.
 */
const SPEC = {
  Overview: ['View'],
  Booking: ['View', 'Create', 'Manage'],
  Customer: ['View'],
  Branch: ['View', 'Create', 'Edit', 'Delete'],
  Service: ['View', 'Create', 'Edit', 'Delete'],
  Package: ['View', 'Create', 'Edit', 'Delete'],
  Barber: ['View', 'Create', 'Edit', 'Delete', 'Schedule'],
  Chair: ['View', 'Create', 'Edit', 'ToggleStatus', 'Delete'],
  Offer: ['View', 'Create', 'Edit', 'Delete'],
  Coupon: ['View', 'Create', 'Edit', 'Delete'],
  Review: ['View', 'Edit'],
  Report: ['View'],
  Setting: ['View', 'Edit'],
  SupportMessage: ['View', 'Edit', 'Delete'],
  User: ['View', 'Create', 'Edit', 'Delete'],
  Role: ['View', 'Create', 'Edit', 'Delete'],
} as const;

type Spec = typeof SPEC;

export type Permission = { [R in keyof Spec]: `${R}.${Spec[R][number]}` }[keyof Spec];

type PermissionMap = { [R in keyof Spec]: { [A in Spec[R][number]]: `${R}.${A}` } };

export const PERMISSIONS = Object.fromEntries(
  Object.entries(SPEC).map(([resource, actions]) => [
    resource,
    Object.fromEntries(actions.map((action) => [action, `${resource}.${action}`])),
  ]),
) as unknown as PermissionMap;

export const ALL_PERMISSIONS = Object.entries(SPEC).flatMap(([resource, actions]) =>
  actions.map((action) => `${resource}.${action}` as Permission),
);
