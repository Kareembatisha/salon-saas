import { PageQuery } from '@shared/core/list/list-service';

export enum MessageStatus {
  New = 0,
  Handled = 1,
}

/** What a customer wrote from «المساعدة والدعم» in the app. */
export interface SupportMessage {
  id: number;
  message: string;
  status: MessageStatus;
  customerName: string;
  email: string;
  countryCode: string;
  phoneNumber: string;
  createdAt: string;
  handledByName: string | null;
}

export interface MessagesQuery extends PageQuery {
  status?: MessageStatus;
}
