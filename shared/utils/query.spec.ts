import { toParams } from './query';

describe('toParams', () => {
  it('keeps zero and false, drops unset values and repeats arrays', () => {
    expect(toParams({ a: 0, b: false, c: '', d: undefined, e: null, f: [1, 2] }).toString()).toBe('a=0&b=false&f=1&f=2');
  });
});
