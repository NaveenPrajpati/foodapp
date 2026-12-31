import {useCallback, useState} from 'react';
import {useFocusEffect} from '@react-navigation/native';
import {errorMessage} from '../services/api';
import {fetchTickets} from '../services/operations/helpOperations';
import {useSocketEvent} from '../services/socket';
import {Ticket} from '../utils/types';

/** The questions of this customer, kept up to date while on screen. */
export const useTickets = () => {
  const [tickets, setTickets] = useState<Ticket[]>();
  const [error, setError] = useState<string>();
  const load = useCallback(() => {
    fetchTickets()
      .then(({data}) => {
        setTickets(data);
        setError(undefined);
      })
      .catch(reason => setError(errorMessage(reason)));
  }, []);
  useFocusEffect(load);
  useSocketEvent('ticketUpdated', load);
  return {tickets, error, load};
};
