import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { SALON_REQUEST_REPOSITORY } from '../../repository/salon-request.repository';
import { Register } from './register';

describe('Register', () => {
  const sent: unknown[] = [];

  function open() {
    sent.length = 0;
    TestBed.configureTestingModule({
      imports: [Register],
      providers: [
        provideRouter([]),
        { provide: SALON_REQUEST_REPOSITORY, useValue: { send: (body: unknown) => (sent.push(body), of({ data: null })) } },
      ],
    });
    const fixture = TestBed.createComponent(Register);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const type = (name: string, value: string) => {
      const input = page.querySelector<HTMLInputElement>(`[formControlName="${name}"]`)!;
      if (input.type === 'checkbox') input.click();
      else {
        input.value = value;
        input.dispatchEvent(new Event('input'));
      }
    };
    const submit = () => {
      page.querySelector('form')!.dispatchEvent(new Event('submit'));
      fixture.detectChanges();
    };
    return { page, type, submit };
  }

  it('sends nothing while the form is wrong, and says what to fix', () => {
    const { page, submit } = open();
    submit();
    expect(sent).toHaveLength(0);
    expect(page.querySelectorAll('label.bad')).toHaveLength(5);
    expect(page.querySelector('[role="alert"]')).not.toBeNull();
  });

  it('sends a complete form and confirms it', () => {
    const { page, type, submit } = open();
    type('salonName', 'صالون الأسطى');
    type('contactName', 'كريم');
    type('area', 'المعادي');
    type('phone', '01012345678');
    type('agree', '');
    submit();
    expect(sent).toHaveLength(1);
    expect(page.querySelector('form')).toBeNull();
    expect(page.textContent).toContain('01012345678');
  });
});
