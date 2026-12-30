import { Component, ElementRef, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BRAND } from '@shared/brand/brand';
import { environment } from '../../../../../environments/environment';
import { COMMON, SIGNUP } from '../../../../content/landing.content';
import { Icon } from '../../../../shared/icon';
import { NAME_MAX_LENGTH } from '../../model/salon-request.model';
import { SignupService } from '../../service/signup.service';
import { egyptianMobile, notBlank, toSalonRequest } from '../../utils/signup-rules';

type Field = 'salonName' | 'ownerName' | 'phone' | 'agree';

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
    ownerName: ['', notBlank],
    phone: ['', egyptianMobile],
    agree: [false, Validators.requiredTrue],
  });

  protected invalid(field: Field): boolean {
    const control = this.form.controls[field];
    return control.invalid && this.submitted();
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
