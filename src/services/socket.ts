import {useEffect} from 'react';
import {AppState} from 'react-native';
import {io} from 'socket.io-client';
import {SERVER_URL} from '../config';
import {getToken, renewTokens} from './api';

export const socket = io(SERVER_URL, {
  autoConnect: false,
  auth: callback => callback({token: getToken()}),
});

socket.on('connect_error', error => {
  if (error.message === 'unauthorized') {
    // Saving the new token makes useSocketConnection connect again.
    renewTokens().catch(() => {});
  }
});

/** Keeps the socket open while there is a logged-in user. */
export const useSocketConnection = (token?: string) => {
  useEffect(() => {
    if (token) {
      socket.connect();
    } else {
      socket.disconnect();
    }
  }, [token]);
};

/**
 * Loads again what may have changed while the phone slept or was offline, as
 * events from that time are lost.
 */
export const useCatchUp = (load: () => void) => {
  useEffect(() => {
    socket.on('connect', load);
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        load();
      }
    });
    return () => {
      socket.off('connect', load);
      subscription.remove();
    };
  }, [load]);
};

/** Listens to one server event while the component is mounted. */
export const useSocketEvent = <T>(
  event: string,
  handler: (data: T) => void,
) => {
  useEffect(() => {
    socket.on(event, handler);
    return () => {
      socket.off(event, handler);
    };
  }, [event, handler]);
};
