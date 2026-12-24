import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { TextField } from './text-field';

describe('TextField', () => {
  it('shows clear only with a value, and empties it', async () => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(TextField);
    fixture.componentRef.setInput('label', 'Name');
    const changes: string[] = [];
    fixture.componentInstance.registerOnChange((value) => changes.push(value));
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('.sp-clear')).toBeNull();

    fixture.componentInstance.writeValue('Ali');
    await fixture.whenStable();
    host.querySelector<HTMLButtonElement>('.sp-clear')!.click();
    await fixture.whenStable();

    expect(changes).toEqual(['']);
    expect(host.querySelector('input')!.value).toBe('');
  });
});
