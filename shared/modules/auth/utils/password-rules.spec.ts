import { strength, strengthLevel } from './password-rules';

describe('password strength', () => {
  it('is empty until something is typed, then fills four bars', () => {
    expect(strengthLevel('')).toBe(0);
    expect([strength('a'), strengthLevel('a')]).toEqual(['WEAK', 1]);
    expect(strength('aA1')).toBe('MEDIUM');
    expect(strength('aA1!')).toBe('GOOD');
    expect([strength('aA1!aaaa'), strengthLevel('aA1!aaaa')]).toEqual(['STRONG', 4]);
  });
});
