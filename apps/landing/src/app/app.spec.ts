import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { DATA_PROVIDERS } from './app.providers';
import { routes } from './app.routes';

describe('landing routes', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter(routes), DATA_PROVIDERS] }));

  it('renders the whole home page', async () => {
    const harness = await RouterTestingHarness.create('/');
    const page = harness.routeNativeElement!;
    expect(page.querySelector('h1')?.textContent).toContain('كل كرسي');
    for (const id of ['features', 'faq', 'contact']) expect(page.querySelector(`#${id}`), id).not.toBeNull();
    expect(page.querySelector('#pricing')).toBeNull();
  });

  it('opens registration, and sends unknown addresses home', async () => {
    const harness = await RouterTestingHarness.create('/register');
    expect(harness.routeNativeElement?.querySelector('form')).not.toBeNull();
    await harness.navigateByUrl('/nowhere');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('كل كرسي');
  });
});
