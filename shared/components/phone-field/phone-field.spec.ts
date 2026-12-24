import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PhoneField } from './phone-field';

@Component({
  imports: [PhoneField, ReactiveFormsModule],
  template: `<sp-phone-field label="Mobile" validText="Valid" [formControl]="control" />`,
})
class Host {
  readonly control = new FormControl('', { nonNullable: true });
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const element = fixture.nativeElement as HTMLElement;
  const input = element.querySelector('input')!;
  const type = async (value: string) => {
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };
  return { fixture, element, input, type, control: fixture.componentInstance.control };
}

describe('PhoneField', () => {
  it('writes the full number to the form and confirms it', async () => {
    const { element, input, type, control } = await setup();
    await type('٠١٠١٢٣٤٥٦٧٨');
    expect(input.value).toBe('1012345678');
    expect(control.value).toBe('+201012345678');
    expect(control.valid).toBe(true);
    expect(element.querySelector('.valid')!.textContent).toContain('Valid');
  });

  it('marks an incomplete number invalid', async () => {
    const { type, control } = await setup();
    await type('0101');
    expect(control.errors).toEqual({ egyptPhone: true });
  });

  it('shows a value set by the form and follows its disabled state', async () => {
    const { fixture, input, control } = await setup();
    control.setValue('+201112223334');
    control.disable();
    await fixture.whenStable();
    expect(input.value).toBe('1112223334');
    expect(input.disabled).toBe(true);
  });
});
