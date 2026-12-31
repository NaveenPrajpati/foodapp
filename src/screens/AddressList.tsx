import React from 'react';
import {Alert, TouchableOpacity, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Formik} from 'formik';
import Card from '../components/Card';
import RadioRow from '../components/elements/RadioRow';
import Container from '../components/Container';
import ButtonMy from '../components/elements/ButtonMy';
import FormField from '../components/FormField';
import Message from '../components/Message';
import VectorIcon from '../components/VectorIcon';
import {useDeliveryAddress} from '../hooks/useDeliveryAddress';
import {StackParams} from '../navigation';
import {setAddressId} from '../redux/slices/customerSlice';
import {useAppDispatch, useAppSelector} from '../redux/store';
import {editUser} from '../services/operations/userOperation';
import {Address} from '../utils/types';
import {AddressSchema} from '../utils/validation';

type AddressListProps = NativeStackScreenProps<StackParams, 'AddressList'>;

export default function AddressList({navigation, route}: AddressListProps) {
  const dispatch = useAppDispatch();
  const {userData, guestPlace} = useAppSelector(state => state.userReducer);
  const {index: chosen} = useDeliveryAddress();
  if (!userData) {
    return null;
  }
  // Someone who looked around before logging in has chosen a place already.
  const place =
    route.params?.place ?? (userData.address.length ? undefined : guestPlace);

  const confirmDelete = ({_id, address}: Address) =>
    Alert.alert('Delete this address?', address, [
      {text: 'Keep', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          dispatch(
            editUser({userId: userData._id, data: {removeAddress: {_id}}}),
          );
        },
      },
    ]);

  const choose = ({_id}: Address) => {
    dispatch(setAddressId(_id));
    navigation.goBack();
  };

  return (
    <Container>
      {!userData.address.length && !place && (
        <Message text="You have no saved addresses" />
      )}
      {userData.address.map((item, index) => (
        <Card key={item._id} className="m-1">
          <View className="flex-row items-center">
            <View className="flex-1">
              <RadioRow
                label={item.address}
                selected={index === chosen}
                onPress={() => choose(item)}
              />
            </View>
            <TouchableOpacity
              accessibilityLabel="Delete address"
              hitSlop={8}
              onPress={() => confirmDelete(item)}>
              <VectorIcon
                iconName="delete"
                iconPack="MaterialIcons"
                size={22}
                color="#ef4444"
              />
            </TouchableOpacity>
          </View>
        </Card>
      ))}

      {place && (
        <Formik
          enableReinitialize
          initialValues={{
            address: place.display_name ?? '',
            city: place.address?.city ?? place.address?.town ?? '',
            state: place.address?.state ?? '',
            zip: place.address?.postcode ?? '',
          }}
          validationSchema={AddressSchema}
          onSubmit={async values => {
            const result = await dispatch(
              editUser({
                userId: userData._id,
                data: {
                  addAddress: {
                    ...values,
                    location: {coordinates: [place.longitude, place.latitude]},
                  },
                },
              }),
            );
            if (editUser.fulfilled.match(result)) {
              navigation.setParams({place: undefined});
            }
          }}>
          {({submitForm, isSubmitting}) => (
            <View>
              <FormField
                name="address"
                iconName="home"
                placeholder="House, street, area"
                multiline
              />
              <FormField name="city" iconName="building" placeholder="City" />
              <FormField name="state" iconName="map" placeholder="State" />
              <FormField
                name="zip"
                iconName="map-pin"
                inputMode="numeric"
                placeholder="Pincode"
              />
              <ButtonMy
                textButton="Save address"
                loading={isSubmitting}
                onPress={submitForm}
              />
            </View>
          )}
        </Formik>
      )}
      <ButtonMy
        textButton={place ? 'Choose another location' : 'Add an address'}
        onPress={() => navigation.navigate('MapPicker')}
      />
    </Container>
  );
}
