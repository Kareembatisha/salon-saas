import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PriceField } from './price-field';

@Component({
  imports: [PriceField, ReactiveFormsModule],
  template: `<sp-price-field
    label="Price" currency="EGP" decreaseLabel="Less" increaseLabel="More" max="200"
    [formControl]="control"
  />`,
})
class Host {
  readonly control = new FormControl<number | null>(null);
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const element = fixture.nativeElement as HTMLElement;
  const input = element.querySelector('input')!;
  const [less, more] = Array.from(element.querySelectorAll('button'));
  const click = async (button: HTMLButtonElement) => {
    button.click();
    await fixture.whenStable();
  };
  return { fixture, input, less, more, click, control: fixture.componentInstance.control };
}

describe('PriceField', () => {
  it('writes a number, or null when empty', async () => {
    const { fixture, input, control } = await setup();
    input.value = '١٥٠';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(control.value).toBe(150);
    input.value = '';
    input.dispatchEvent(new Event('input'));
    expect(control.value).toBeNull();
  });

  it('steps within zero and the maximum', async () => {
    const { fixture, less, more, click, control } = await setup();
    expect(less.disabled).toBe(true);
    await click(more);
    expect(control.value).toBe(10);
    control.setValue(195);
    await fixture.whenStable();
    await click(more);
    expect(control.value).toBe(200);
    expect(more.disabled).toBe(true);
  });

  it('flags a typed amount above the maximum', async () => {
    const { control } = await setup();
    control.setValue(500);
    expect(control.errors?.['max']).toBeTruthy();
  });
});
