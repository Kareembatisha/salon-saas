import { allEnabled, enabledValues, sameSelection, setModule, setPermission } from './permission-matrix';

const modules = [{ module: 'Chair', permissions: [{ name: 'View', value: 'Chair.View', isEnabled: false }, { name: 'Edit', value: 'Chair.Edit', isEnabled: false }] }];

describe('permission matrix', () => {
  it('toggles one permission or a whole module without touching the original', () => {
    const one = setPermission(modules, 'Chair.View', true);
    expect(enabledValues(one)).toEqual(['Chair.View']);
    expect(allEnabled(setModule(modules, 'Chair', true)[0])).toBe(true);
    expect(sameSelection(modules, one)).toBe(false);
    expect(enabledValues(modules)).toEqual([]);
  });
});
