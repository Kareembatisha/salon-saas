import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { ServicesService } from '../../service/services.service';
import { BranchStore } from '../../../../shared/branch/branch.store';
import { AdjustPricesForm } from './adjust-prices-form';

describe('AdjustPricesForm', () => {
  it('handles its own submit instead of letting the browser reload the page', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideTranslateService(),
        { provide: ServicesService, useValue: { busy: () => false, pricedIn: () => of([]) } },
        { provide: BranchStore, useValue: { branches: () => [], selectedId: () => null, selected: () => null } },
      ],
    });
    const fixture = TestBed.createComponent(AdjustPricesForm);
    fixture.componentRef.setInput('initialBranchId', 1);
    await fixture.whenStable();

    const submit = new Event('submit', { cancelable: true });
    (fixture.nativeElement as HTMLElement).querySelector('form')!.dispatchEvent(submit);

    expect(submit.defaultPrevented).toBe(true);
  });
});
