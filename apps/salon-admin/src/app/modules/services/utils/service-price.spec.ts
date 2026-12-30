import { FormControl } from '@angular/forms';
import { applyPercentage, duration, percentage, price } from './service-price';

const ok = (validator: typeof price, value: unknown) => validator(new FormControl(value)) === null;

describe('service prices', () => {
  it('checks like the backend', () => {
    expect([ok(duration, 30), ok(duration, 7), ok(duration, 485)]).toEqual([true, false, false]);
    expect([ok(price, 100), ok(price, 0), ok(price, 9.999), ok(price, '')]).toEqual([true, false, false, false]);
    expect([ok(percentage, 10), ok(percentage, 0), ok(percentage, -91)]).toEqual([true, false, false]);
  });

  it('rounds a change to the pound', () => {
    expect([applyPercentage(100, 10), applyPercentage(45, -15), applyPercentage(1, -90)]).toEqual([110, 38, 1]);
  });
});
