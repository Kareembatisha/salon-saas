import { PermissionModule } from '../model/role.model';

export const enabledValues = (modules: PermissionModule[]): string[] =>
  modules.flatMap((m) => m.permissions.filter((p) => p.isEnabled).map((p) => p.value));

export const setPermission = (modules: PermissionModule[], value: string, isEnabled: boolean): PermissionModule[] =>
  modules.map((m) => ({ ...m, permissions: m.permissions.map((p) => (p.value === value ? { ...p, isEnabled } : p)) }));

export const setModule = (modules: PermissionModule[], module: string, isEnabled: boolean): PermissionModule[] =>
  modules.map((m) => (m.module === module ? { ...m, permissions: m.permissions.map((p) => ({ ...p, isEnabled })) } : m));

export const allEnabled = (module: PermissionModule): boolean => module.permissions.every((p) => p.isEnabled);

export const enabledCount = (module: PermissionModule): number => module.permissions.filter((p) => p.isEnabled).length;

export const sameSelection = (a: PermissionModule[], b: PermissionModule[]): boolean =>
  enabledValues(a).sort().join() === enabledValues(b).sort().join();
