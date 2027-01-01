import { Component, ElementRef, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BRAND } from '@shared/brand/brand';
import { environment } from '../../../../../environments/environment';
import { COMMON, SIGNUP } from '../../../../content/landing.content';
import { Icon } from '../../../../shared/icon';
import { NAME_MAX_LENGTH, SalonRequestField } from '../../model/salon-request.model';
import { SignupService } from '../../service/signup.service';
import { egyptianMobile, notBlank, toSalonRequest } from '../../utils/signup-rules';

type Field = 'salonName' | 'contactName' | 'phone' | 'area' | 'agree';

const SERVER_NAMES: Partial<Record<Field, SalonRequestField>> = { salonName: 'SalonName', contactName: 'ContactName', phone: 'Phone', area: 'Area' };

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, Icon],
  providers: [SignupService],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly signup = inject(SignupService);
  protected readonly t = SIGNUP;
  protected readonly common = COMMON;
  protected readonly brand = BRAND;
  protected readonly loginUrl = environment.salonLoginUrl;
  protected readonly maxLength = NAME_MAX_LENGTH;
  protected readonly submitted = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    salonName: ['', notBlank],
    contactName: ['', notBlank],
    phone: ['', egyptianMobile],
    area: ['', notBlank],
    agree: [false, Validators.requiredTrue],
  });

  /** What to say under a field: the form's own rule first, then the server's answer. */
  protected error(field: Field): string {
    if (this.submitted() && this.form.controls[field].invalid) return this.t.errors[field];
    const name = SERVER_NAMES[field];
    return (name && this.signup.fields()[name]) || '';
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.form.invalid) {
      const first = (Object.keys(this.form.controls) as Field[]).find((name) => this.form.controls[name].invalid);
      this.host.nativeElement.querySelector<HTMLInputElement>(`[formControlName="${first}"]`)?.focus();
      return;
    }
    this.signup.send(toSalonRequest(this.form.getRawValue()));
  }
}
