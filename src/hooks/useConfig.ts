import {useEffect, useState} from 'react';
import {fetchConfig} from '../services/operations/helpOperations';
import {AppConfig} from '../utils/types';

let saved: AppConfig | undefined;

/** Settings from the server, or undefined while it has not answered. */
export const useConfig = () => {
  const [config, setConfig] = useState(saved);
  useEffect(() => {
    let current = true;
    if (!saved) {
      fetchConfig()
        .then(({data}) => {
          saved = data;
          if (current) {
            setConfig(data);
          }
        })
        .catch(() => {}); // the app works without it
    }
    return () => {
      current = false;
    };
  }, []);
  return config;
};
