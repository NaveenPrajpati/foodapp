import {AppConfig, Referral, Ticket} from '../../utils/types';
import {api, apiThunk} from '../api';

export const fetchConfig = () => api.get<AppConfig>('/customer/config');
export const fetchReferral = () => api.get<Referral>('/customer/referral');
export const fetchTickets = () => api.get<Ticket[]>('/customer/tickets');

export const addTicket = apiThunk<
  {message: string; ticket: Ticket},
  {text: string; orderId?: string}
>('help/addTicket', data => api.post('/customer/tickets', data));

export const writeToSupport = apiThunk<
  {ticket: Ticket},
  {ticketId: string; text: string}
>('help/write', ({ticketId, text}) =>
  api.post(`/customer/tickets/${ticketId}/messages`, {text}),
);
