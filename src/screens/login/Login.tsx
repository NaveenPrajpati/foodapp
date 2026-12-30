import React from 'react';
import {Text, TouchableOpacity} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Formik} from 'formik';
import AuthLayout from '../../components/AuthLayout';
import ButtonMy from '../../components/elements/ButtonMy';
import FormField from '../../components/FormField';
import {useAppDispatch} from '../../redux/store';
import {loginUser} from '../../services/operations/authOperations';
import {LoginSchema} from '../../utils/validation';

export default function Login() {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();

  return (
    <AuthLayout title="Login" subtitle="And enjoy delicious food">
      <Formik
        initialValues={{phone: '', password: ''}}
        validationSchema={LoginSchema}
        onSubmit={values => dispatch(loginUser(values))}>
        {({submitForm, isSubmitting}) => (
          <>
            <FormField
              name="phone"
              iconName="phone"
              inputMode="numeric"
              maxLength={10}
              placeholder="Phone"
            />
            <FormField
              name="password"
              iconName="lock"
              placeholder="Password"
              secureTextEntry
            />
            <TouchableOpacity
              className="my-3"
              onPress={() => navigation.navigate('ForgetPassword')}>
              <Text className="text-blue-600">Forgot your password?</Text>
            </TouchableOpacity>
            <ButtonMy
              textButton="Login"
              loading={isSubmitting}
              onPress={submitForm}
            />
          </>
        )}
      </Formik>
      <TouchableOpacity
        className="mt-5"
        onPress={() => navigation.navigate('Signup')}>
        <Text className="text-blue-600">New here? Create an account</Text>
      </TouchableOpacity>
    </AuthLayout>
  );
}
