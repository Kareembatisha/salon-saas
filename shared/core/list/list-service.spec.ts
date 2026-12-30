import { Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { Observable, Subject } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { FeedbackService } from '../feedback/feedback.service';
import { ListService, PageQuery } from './list-service';

@Injectable()
class Names extends ListService<string, PageQuery> {
  answer = new Subject<ApiResponse<string[]>>();

  protected fetch(): Observable<ApiResponse<string[]>> {
    return (this.answer = new Subject());
  }

  arrive(...data: string[]): void {
    this.answer.next({ status: true, statusCode: 200, message: '', data, meta: null, errors: null });
  }
}

function setup() {
  TestBed.configureTestingModule({ providers: [Names, provideTranslateService(), { provide: FeedbackService, useValue: {} }] });
  const list = TestBed.inject(Names);
  list.setFilters({ search: 'a' });
  list.arrive('Ali');
  return list;
}

describe('ListService', () => {
  it('drops the rows when another page or filter is asked for, so the screen shows loading', () => {
    const list = setup();
    list.setPage(2);
    expect(list.rows()).toEqual([]);
    list.arrive('Badr');
    list.setFilters({ search: 'b' });
    expect(list.rows()).toEqual([]);
    expect(list.loading()).toBe(true);
  });

  it('keeps the rows while the same thing is read again', () => {
    const list = setup();
    list.setFilters({ search: 'a' });
    expect(list.rows()).toEqual(['Ali']);
    list.load();
    expect(list.rows()).toEqual(['Ali']);
  });
});
