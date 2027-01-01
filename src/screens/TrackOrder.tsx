import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Image, StyleSheet, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import MapView, {Marker, Polyline, PROVIDER_GOOGLE} from 'react-native-maps';
import AppText from '../components/AppText';
import DeliveryCode from '../components/DeliveryCode';
import ButtonMy from '../components/elements/ButtonMy';
import Message from '../components/Message';
import {StackParams} from '../navigation';
import {useAppDispatch, useAppSelector} from '../redux/store';
import {Directions, getDirections} from '../services/geo';
import {fetchOrder} from '../services/operations/orderOperations';
import {useSocketEvent} from '../services/socket';
import {orderStatusLabel} from '../utils/constants';
import {Coordinates} from '../utils/types';
import {
  callPhone,
  decodePolyline,
  toCoordinates,
} from '../utils/utilityFunctions';

const ROUTE_REFRESH_MS = 60_000;

const toLatLng = ([longitude, latitude]: Coordinates) => ({
  latitude,
  longitude,
});

type TrackOrderProps = NativeStackScreenProps<StackParams, 'TrackOrder'>;

export default function TrackOrder({route}: TrackOrderProps) {
  const {orderId} = route.params;
  const dispatch = useAppDispatch();
  const order = useAppSelector(state =>
    state.orders.allOrders.find(it => it._id === orderId),
  );
  const [livePosition, setLivePosition] = useState<Coordinates>();
  const [directions, setDirections] = useState<Directions>();
  const lastRoute = useRef({key: '', time: 0});

  useEffect(() => {
    dispatch(fetchOrder(orderId));
  }, [dispatch, orderId]);

  useSocketEvent(
    'deliverLocation',
    useCallback(
      (event: {orderId: string; cords: Coordinates}) => {
        if (event.orderId === orderId) {
          setLivePosition(event.cords);
        }
      },
      [orderId],
    ),
  );

  const agent = order?.deliveryDetails?.deliveryMan;
  const kitchen = toCoordinates(order?.kitchen?.address?.location?.coordinates);
  const home = toCoordinates(order?.deliveryAddress?.location?.coordinates);
  const agentPosition =
    livePosition ?? toCoordinates(agent?.currentLocation?.coordinates);
  const isPickingUp = order?.status === 'picking up';

  // The points as text, so the effect runs when they change in value.
  const routePoints = [agentPosition, isPickingUp && kitchen, home]
    .filter((point): point is Coordinates => Boolean(point))
    .map(point => point.join(','))
    .join(';');

  useEffect(() => {
    const key = `${orderId}${isPickingUp}`;
    const isFresh =
      lastRoute.current.key === key &&
      Date.now() - lastRoute.current.time < ROUTE_REFRESH_MS;
    const points = routePoints
      .split(';')
      .map(point => point.split(',').map(Number) as Coordinates);
    if (isFresh || points.length < 2) {
      return;
    }
    lastRoute.current = {key, time: Date.now()};
    getDirections(points)
      .then(setDirections)
      .catch(() => {}); // the markers are still useful without the route
  }, [routePoints, orderId, isPickingUp]);

  if (!order) {
    return <Message loading />;
  }
  if (!home) {
    return <Message text="This address has no location on the map" />;
  }
  return (
    <View className="flex-1">
      <MapView
        style={StyleSheet.absoluteFill}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          ...toLatLng(agentPosition ?? home),
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}>
        <Marker coordinate={toLatLng(home)} pinColor="red" title="You" />
        {kitchen && (
          <Marker
            coordinate={toLatLng(kitchen)}
            pinColor="green"
            title={order.kitchen?.kitchenname}
          />
        )}
        {agentPosition && (
          <Marker coordinate={toLatLng(agentPosition)} title={agent?.name}>
            <Image
              source={require('../assets/images/delivery-bike.png')}
              className="h-8 w-8"
              resizeMode="contain"
            />
          </Marker>
        )}
        {directions && (
          <Polyline
            coordinates={decodePolyline(directions.geometry)}
            strokeWidth={4}
            strokeColor="black"
          />
        )}
      </MapView>
      <View className="absolute bottom-4 left-4 right-4 rounded-2xl bg-white p-4 dark:bg-neutral-800">
        <AppText className="text-lg font-semibold">
          {orderStatusLabel[order.status]}
        </AppText>
        {directions && (
          <AppText>
            About {Math.max(1, Math.round(directions.duration / 60))} min ·{' '}
            {(directions.distance / 1000).toFixed(1)} km
          </AppText>
        )}
        <DeliveryCode order={order} />
        {agent?.phone && (
          <ButtonMy
            textButton={`Call ${agent.name}`}
            onPress={() => callPhone(agent.phone!)}
          />
        )}
      </View>
    </View>
  );
}
