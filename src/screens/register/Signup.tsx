import React from 'react';
import {Text, TouchableOpacity} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Formik} from 'formik';
import AuthLayout from '../../components/AuthLayout';
import ButtonMy from '../../components/elements/ButtonMy';
import FormField from '../../components/FormField';
import {useConfig} from '../../hooks/useConfig';
import {useAppDispatch} from '../../redux/store';
import {registerUser} from '../../services/operations/authOperations';
import {SignupSchema} from '../../utils/validation';

export default function Signup() {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const referral = useConfig()?.referral;

  return (
    <AuthLayout title="Register" subtitle="And enjoy delicious food">
      <Formik
        initialValues={{
          name: '',
          email: '',
          phone: '',
          password: '',
          referralCode: '',
        }}
        validationSchema={SignupSchema}
        onSubmit={values => dispatch(registerUser(values))}>
        {({submitForm, isSubmitting}) => (
          <>
            <FormField name="name" placeholder="Name" />
            <FormField
              name="email"
              iconPack="Entypo"
              iconName="email"
              inputMode="email"
              autoCapitalize="none"
              placeholder="Email (optional)"
            />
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
            {referral && (
              <FormField
                name="referralCode"
                iconName="gift"
                autoCapitalize="characters"
                autoCorrect={false}
                placeholder="Invite code (optional)"
              />
            )}
            <ButtonMy
              textButton="Sign up"
              loading={isSubmitting}
              onPress={submitForm}
            />
          </>
        )}
      </Formik>
      <TouchableOpacity className="mt-5" onPress={() => navigation.goBack()}>
        <Text className="text-blue-600">Already have an account? Log in</Text>
      </TouchableOpacity>
    </AuthLayout>
  );
}
