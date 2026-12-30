import React from 'react';
import {Alert, Text, TouchableOpacity} from 'react-native';
import {Formik} from 'formik';
import AppText from '../components/AppText';
import Container from '../components/Container';
import ButtonMy from '../components/elements/ButtonMy';
import FormField from '../components/FormField';
import {logout} from '../redux/slices/customerSlice';
import {useAppDispatch, useAppSelector} from '../redux/store';
import {deleteAccount, editUser} from '../services/operations/userOperation';
import {ProfileSchema} from '../utils/validation';

export default function Profile() {
  const dispatch = useAppDispatch();
  const {userData} = useAppSelector(state => state.userReducer);
  if (!userData) {
    return null;
  }

  const handleDelete = async () => {
    const result = await dispatch(deleteAccount());
    if (deleteAccount.fulfilled.match(result)) {
      dispatch(logout());
    }
  };

  const confirmDelete = () =>
    Alert.alert(
      'Delete your account?',
      'Your profile and addresses will be removed. This cannot be undone.',
      [
        {text: 'Keep my account', style: 'cancel'},
        {text: 'Delete', style: 'destructive', onPress: handleDelete},
      ],
    );

  return (
    <Container>
      <AppText className="mt-2">Phone: {userData.phone}</AppText>
      <Formik
        initialValues={{name: userData.name, email: userData.email ?? ''}}
        validationSchema={ProfileSchema}
        onSubmit={({name, email}) =>
          dispatch(
            editUser({
              userId: userData._id,
              data: {name, email: email || undefined},
            }),
          )
        }>
        {({submitForm, isSubmitting}) => (
          <>
            <FormField name="name" label="Name" />
            <FormField
              name="email"
              label="Email"
              iconName="envelope"
              inputMode="email"
              autoCapitalize="none"
            />
            <ButtonMy
              textButton="Save"
              loading={isSubmitting}
              onPress={submitForm}
            />
          </>
        )}
      </Formik>
      <TouchableOpacity className="mt-10 self-center" onPress={confirmDelete}>
        <Text className="text-red-500">Delete my account</Text>
      </TouchableOpacity>
    </Container>
  );
}
