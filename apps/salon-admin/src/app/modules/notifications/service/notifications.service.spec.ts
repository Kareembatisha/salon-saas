import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { NOTIFICATION_REPOSITORY, NotificationRepository } from '../repository/notification.repository';
import { NotificationsService } from './notifications.service';

const answer = <T>(data: T) => of({ status: true, statusCode: 200, message: '', data, meta: null, errors: null });

function serviceWith(list: NotificationRepository['list']): NotificationsService {
  const repository: NotificationRepository = { list, unreadCount: () => answer({ unreadCount: 1 }), markRead: () => answer(null) };
  TestBed.configureTestingModule({ providers: [{ provide: NOTIFICATION_REPOSITORY, useValue: repository }] });
  return TestBed.inject(NotificationsService);
}

describe('NotificationsService', () => {
  it('says so when the list cannot be loaded', () => {
    const service = serviceWith(() => throwError(() => new Error('offline')));

    service.load();

    expect(service.failed()).toBe(true);
    expect(service.loading()).toBe(false);
  });

  it('drops the list when the branch changes, and keeps it when it does not', () => {
    const service = serviceWith(() => answer([{ id: 1 } as never]));
    service.refresh(1);
    service.load();

    service.refresh(1);
    expect(service.items()).toHaveLength(1);

    service.refresh(2);
    expect(service.items()).toHaveLength(0);
  });
});
