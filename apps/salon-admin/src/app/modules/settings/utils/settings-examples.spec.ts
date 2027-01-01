import { noShowExample } from './settings-examples';

describe('settings examples', () => {
  it('works out the fee on the example booking', () => {
    expect(noShowExample(25)).toEqual({ total: 340, fee: 85 });
  });
});
