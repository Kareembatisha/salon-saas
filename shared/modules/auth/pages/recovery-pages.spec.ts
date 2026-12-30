import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { of } from 'rxjs';
import { AuthService } from '../service/auth.service';
import { PasswordRecovery } from '../service/password-recovery';
import { SESSION_ADAPTER } from '../service/session-adapter';
import { ForgotPassword } from './forgot-password/forgot-password';
import { PasswordUpdated } from './password-updated/password-updated';
import { VerifyCode } from './verify-code/verify-code';

describe('password recovery pages', () => {
  const auth = {
    forgotPassword: vi.fn(() => of(null)),
    verifyPasswordCode: vi.fn(() => of({ token: 'reset' })),
  };
  let navigate: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    sessionStorage.clear();
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideTranslateService(), MessageService, ConfirmationService, { provide: AuthService, useValue: auth }, { provide: SESSION_ADAPTER, useValue: { storagePrefix: 'sp' } }],
    });
    navigate = vi.fn(() => Promise.resolve(true));
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockImplementation(navigate as never);
  });

  const paste = (box: HTMLInputElement, text: string) => {
    const event = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } });
    box.dispatchEvent(event);
  };

  it('sends the code from the form itself, without reloading the page', async () => {
    const fixture = TestBed.createComponent(ForgotPassword);
    TestBed.inject(PasswordRecovery);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const input = host.querySelector('input')!;
    input.value = 'owner@demo.example';
    input.dispatchEvent(new Event('input'));

    const submit = new Event('submit', { cancelable: true });
    host.querySelector('form')!.dispatchEvent(submit);

    expect(submit.defaultPrevented).toBe(true);
    expect(auth.forgotPassword).toHaveBeenCalledWith('owner@demo.example');
    expect(navigate).toHaveBeenCalledWith('/verify-code');
  });

  it('verifies once when a code in Arabic digits is pasted', async () => {
    TestBed.inject(PasswordRecovery).email.set('owner@demo.example');
    const fixture = TestBed.createComponent(VerifyCode);
    await fixture.whenStable();
    const boxes = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>('input');

    paste(boxes[0], '١٢٣ ٤٥٦');

    expect(auth.verifyPasswordCode).toHaveBeenCalledTimes(1);
    expect(auth.verifyPasswordCode).toHaveBeenCalledWith('owner@demo.example', '123456');
    expect([...boxes].map((box) => box.value).join('')).toBe('123456');
    expect(navigate).toHaveBeenCalledWith('/new-password');
  });

  it('keeps a box as it was when a letter is typed', async () => {
    TestBed.inject(PasswordRecovery).email.set('owner@demo.example');
    const fixture = TestBed.createComponent(VerifyCode);
    await fixture.whenStable();
    const box = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    box.value = 'x';
    box.dispatchEvent(new InputEvent('input', { inputType: 'insertText', data: 'x' }));

    expect(box.value).toBe('');
    expect(auth.verifyPasswordCode).not.toHaveBeenCalled();
  });

  it('shows the success page only after a password was changed', async () => {
    await TestBed.createComponent(PasswordUpdated).whenStable();
    expect(navigate).toHaveBeenCalledWith('/login');
  });
});
