import {OrderStatus, PaymentMethod, Refund} from './types';

export type PaymentOption = {
  id: 'cod' | 'cop' | 'online' | 'receipt';
  label: string;
  method: PaymentMethod;
};

export const paymentOptions: PaymentOption[] = [
  {id: 'cod', label: 'Cash on delivery', method: 'cod'},
  {id: 'cop', label: 'Cash on pickup', method: 'cop'},
  {id: 'online', label: 'Pay now', method: 'paid'},
  {id: 'receipt', label: 'Pay by QR and upload the receipt', method: 'paid'},
];

export const orderStatusLabel: Record<OrderStatus, string> = {
  'awaiting payment': 'Not paid yet',
  pending: 'Waiting for the kitchen',
  accepted: 'Accepted',
  preparing: 'Preparing your food',
  ready: 'Food is ready',
  'picking up': 'Agent is on the way to the kitchen',
  shipped: 'On the way to you',
  'On my way': 'On the way to you',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  rejected: 'Not accepted by the kitchen',
};

export const refundText = ({status, amount, note}: Refund) => {
  switch (status) {
    case 'processed':
      return `Refund of ₹${amount} sent. Your bank can take a few days to show it.`;
    case 'declined':
      return `Refund declined: ${note}`;
    case 'manual':
    case 'failed':
      return `We are arranging your refund of ₹${amount}`;
    default:
      return `Refund of ₹${amount} started`;
  }
};

export const finishedStatuses: OrderStatus[] = [
  'delivered',
  'cancelled',
  'rejected',
];
export const cancellableStatuses: OrderStatus[] = [
  'awaiting payment',
  'pending',
  'accepted',
];
export const trackableStatuses: OrderStatus[] = [
  'picking up',
  'shipped',
  'On my way',
];
