import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { Breadcrumb } from './breadcrumb';

async function setup() {
  TestBed.configureTestingModule({ providers: [provideRouter([]), provideTranslateService()] });
  const fixture = TestBed.createComponent(Breadcrumb);
  fixture.componentRef.setInput('crumbs', [{ label: 'Bookings', link: '/bookings' }, { label: 'Booking #1042' }]);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('Breadcrumb', () => {
  it('goes back to the page above and names the page it is on', async () => {
    const element = await setup();
    expect(element.querySelector('.back')?.getAttribute('href')).toBe('/bookings');
    expect(element.querySelector('[aria-current="page"]')?.textContent).toBe('Booking #1042');
  });
});
