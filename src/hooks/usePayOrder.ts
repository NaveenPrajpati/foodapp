import {useCallback} from 'react';
import RazorpayCheckout from 'react-native-razorpay';
import {useAppDispatch, useAppSelector} from '../redux/store';
import {checkPayment} from '../services/operations/orderOperations';
import {showToast} from '../utils/toast';
import {PaymentDetails} from '../utils/types';

/**
 * Opens the payment screen for an order that is saved but not paid yet, then
 * lets the server find out from Razorpay if the money arrived.
 */
export const usePayOrder = () => {
  const dispatch = useAppDispatch();
  const {userData} = useAppSelector(state => state.userReducer);

  return useCallback(
    async (orderId: string, details?: PaymentDetails) => {
      let payment = details;
      if (!payment) {
        // It may have been paid or cancelled since the list was loaded.
        const current = await dispatch(checkPayment(orderId));
        if (!checkPayment.fulfilled.match(current)) {
          return;
        }
        payment = current.payload.payment;
      }
      if (!payment) {
        showToast('info', 'This order does not need a payment anymore');
        return;
      }

      try {
        await RazorpayCheckout.open({
          key: payment.key,
          order_id: payment.orderId,
          amount: payment.amount,
          currency: payment.currency,
          name: 'Food App',
          description: 'Food order',
          prefill: {
            name: userData?.name,
            contact: userData?.phone,
            email: userData?.email,
          },
          theme: {color: '#16a34a'},
        });
      } catch {
        // Closing the screen also ends here, even when the money was sent, so
        // the server is asked either way.
      }

      const result = await dispatch(checkPayment(orderId));
      if (checkPayment.fulfilled.match(result)) {
        if (result.payload.payment) {
          showToast(
            'info',
            'Payment was not completed',
            'You can still pay in My orders',
          );
        } else if (result.payload.order.status === 'pending') {
          showToast('success', 'Payment received');
        }
      }
    },
    [dispatch, userData],
  );
};
