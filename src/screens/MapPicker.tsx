import React, {useEffect, useRef, useState} from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import MapView, {PROVIDER_GOOGLE, Region} from 'react-native-maps';
import ButtonMy from '../components/elements/ButtonMy';
import VectorIcon from '../components/VectorIcon';
import {StackParams} from '../navigation';
import {setGuestPlace} from '../redux/slices/customerSlice';
import {useAppDispatch, useAppSelector} from '../redux/store';
import {errorMessage} from '../services/api';
import {describePlace, searchPlace} from '../services/geo';
import {showToast} from '../utils/toast';
import {Place} from '../utils/types';
import {currentPosition} from '../utils/utilityFunctions';

const ZOOM = {latitudeDelta: 0.01, longitudeDelta: 0.01};
const START: Region = {
  latitude: 28.6139,
  longitude: 77.209,
  latitudeDelta: 0.3,
  longitudeDelta: 0.3,
};

type MapPickerProps = NativeStackScreenProps<StackParams, 'MapPicker'>;

export default function MapPicker({navigation}: MapPickerProps) {
  const dispatch = useAppDispatch();
  const {isLogin} = useAppSelector(state => state.userReducer);
  const map = useRef<MapView>(null);
  const [search, setSearch] = useState('');
  const [place, setPlace] = useState<Place>(START);
  const {latitude, longitude} = place;

  useEffect(() => {
    currentPosition().then(position => {
      if (position) {
        map.current?.animateToRegion({
          latitude: position.latitude,
          longitude: position.longitude,
          ...ZOOM,
        });
      } else {
        showToast('info', 'Search or move the map to your address');
      }
    });
  }, []);

  useEffect(() => {
    let current = true;
    // Look the address up once the map has stopped moving.
    const timer = setTimeout(async () => {
      try {
        const found = await describePlace(latitude, longitude);
        if (current) {
          setPlace({
            latitude,
            longitude,
            display_name: found.display_name,
            address: found.address,
          });
        }
      } catch {
        // The address can still be typed by hand on the next screen.
      }
    }, 800);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [latitude, longitude]);

  const handleSearch = async () => {
    if (!search.trim()) {
      return;
    }
    try {
      const found = await searchPlace(search.trim());
      if (found) {
        map.current?.animateToRegion({...found, ...ZOOM});
      } else {
        showToast('info', 'Place not found');
      }
    } catch (error) {
      showToast('error', errorMessage(error));
    }
  };

  const choose = () => {
    if (isLogin) {
      navigation.popTo('AddressList', {place});
    } else {
      dispatch(setGuestPlace(place));
      navigation.goBack();
    }
  };

  return (
    <View className="flex-1">
      <MapView
        ref={map}
        style={StyleSheet.absoluteFill}
        initialRegion={START}
        provider={PROVIDER_GOOGLE}
        showsUserLocation
        onRegionChangeComplete={region =>
          setPlace({latitude: region.latitude, longitude: region.longitude})
        }
      />
      <View
        pointerEvents="none"
        className="absolute inset-0 items-center justify-center">
        <View className="mb-9">
          <VectorIcon iconName="map-marker" size={40} color="red" />
        </View>
      </View>
      <View className="m-2 flex-row items-center rounded-full bg-white px-4">
        <TextInput
          className="flex-1 text-black"
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
          placeholder="Search for a place"
          placeholderTextColor="gray"
        />
        <TouchableOpacity accessibilityLabel="Search" onPress={handleSearch}>
          <VectorIcon iconName="search" size={20} color="black" />
        </TouchableOpacity>
      </View>
      <View className="absolute bottom-4 left-4 right-4">
        {place.display_name && (
          <Text className="rounded-xl bg-white p-3 text-black">
            {place.display_name}
          </Text>
        )}
        <ButtonMy textButton="Use this location" onPress={choose} />
      </View>
    </View>
  );
}
