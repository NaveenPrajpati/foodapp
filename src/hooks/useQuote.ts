import {useCallback, useEffect, useState} from 'react';
import {errorMessage} from '../services/api';
import {fetchQuote} from '../services/operations/orderOperations';
import {CartItem, PaymentMethod, Quote} from '../utils/types';

type QuoteState = {quote?: Quote; error?: string};

/** The price the server will charge for this cart, or why it cannot be ordered. */
export const useQuote = (dishes: CartItem[], paymentMethod: PaymentMethod) => {
  const [state, setState] = useState<QuoteState>({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!dishes.length) {
      return;
    }
    let current = true;
    setState({});
    // Wait for a pause, so tapping + five times asks once.
    const timer = setTimeout(async () => {
      let result: QuoteState;
      try {
        result = {quote: (await fetchQuote(dishes, paymentMethod)).data};
      } catch (error) {
        result = {error: errorMessage(error)};
      }
      if (current) {
        setState(result);
      }
    }, 300);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [dishes, paymentMethod, attempt]);

  const retry = useCallback(() => setAttempt(value => value + 1), []);
  return {...state, retry};
};
