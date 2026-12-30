import {Coordinates, Place} from '../utils/types';
import {api} from './api';

type FoundPlace = Omit<Place, 'latitude' | 'longitude'> & {
  lat: string;
  lon: string;
};

export type Directions = {duration: number; distance: number; geometry: string};

export const searchPlace = async (q: string) => {
  const {data} = await api.get<FoundPlace[]>('/geo/search', {params: {q}});
  const [first] = data;
  return first && {latitude: Number(first.lat), longitude: Number(first.lon)};
};

export const describePlace = async (lat: number, lon: number) => {
  const {data} = await api.get<FoundPlace>('/geo/reverse', {
    params: {lat, lon},
  });
  return data;
};

export const getDirections = async (points: Coordinates[]) => {
  const {data} = await api.get<Directions>('/geo/directions', {
    params: {points: points.map(point => point.join(',')).join(';')},
  });
  return data;
};
