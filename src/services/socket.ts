import {useEffect} from 'react';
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
