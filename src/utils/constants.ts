import {OrderStatus, PaymentMethod, Refund, Ticket} from './types';

export const tipOptions = [0, 20, 30, 50];

export const ticketStatusLabel: Record<Ticket['status'], string> = {
  waiting: 'Waiting for our answer',
  answered: 'We answered',
  closed: 'Closed',
};

export const commonQuestions = [
  {
    question: 'Can I cancel my order?',
    answer:
      'Yes, until the kitchen starts to prepare your food. Open My orders and press Cancel.',
  },
  {
    question: 'When do I get my money back?',
    answer:
      'If you paid online, the money goes back by itself when an order is cancelled or not accepted. Your bank can take a few days to show it. If you paid by QR code, we check your receipt first.',
  },
  {
    question: 'What if the kitchen does not answer?',
    answer:
      'After a while the order is cancelled by itself. If you paid online, you get your money back.',
  },
  {
    question: 'Why can I not see a kitchen?',
    answer:
      'You only see kitchens that deliver to the address you chose. Try another address at the top of the first page.',
  },
  {
    question: 'What is the delivery code for?',
    answer:
      'It shows that you got your food. You see it in My orders when your food is on the way. Tell it to the agent only after you have the food.',
  },
  {
    question: 'Who gets my tip?',
    answer: 'All of it goes to the person who brings your food.',
  },
];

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
