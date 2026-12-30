import React, {useState} from 'react';
import {Text, TouchableOpacity} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Formik} from 'formik';
import AuthLayout from '../../components/AuthLayout';
import ButtonMy from '../../components/elements/ButtonMy';
import FormField from '../../components/FormField';
import {useAppDispatch} from '../../redux/store';
import {
  requestPasswordReset,
  resetPassword,
} from '../../services/operations/authOperations';
import {
  ForgotPasswordSchema,
  ResetPasswordSchema,
} from '../../utils/validation';

export default function ForgetPassword() {
  // Set once a code has been requested, which shows the second step.
  const [phone, setPhone] = useState('');
  const navigation = useNavigation();
  const dispatch = useAppDispatch();

  if (!phone) {
    return (
      <AuthLayout
        title="Forgot password"
        subtitle="We will send a code to your phone">
        <Formik
          key="phone"
          initialValues={{phone: ''}}
          validationSchema={ForgotPasswordSchema}
          onSubmit={async values => {
            const result = await dispatch(requestPasswordReset(values.phone));
            if (requestPasswordReset.fulfilled.match(result)) {
              setPhone(values.phone);
            }
          }}>
          {({submitForm, isSubmitting}) => (
            <>
              <FormField
                name="phone"
                iconName="phone"
                inputMode="numeric"
                maxLength={10}
                placeholder="Phone"
              />
              <ButtonMy
                textButton="Send code"
                loading={isSubmitting}
                onPress={submitForm}
              />
            </>
          )}
        </Formik>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="New password"
      subtitle={`Enter the code sent to ${phone}`}>
      <Formik
        key="code"
        initialValues={{otp: '', password: ''}}
        validationSchema={ResetPasswordSchema}
        onSubmit={async values => {
          const result = await dispatch(resetPassword({phone, ...values}));
          if (resetPassword.fulfilled.match(result)) {
            navigation.navigate('Login');
          }
        }}>
        {({submitForm, isSubmitting}) => (
          <>
            <FormField
              name="otp"
              iconName="key"
              inputMode="numeric"
              maxLength={6}
              placeholder="6 digit code"
            />
            <FormField
              name="password"
              iconName="lock"
              placeholder="New password"
              secureTextEntry
            />
            <ButtonMy
              textButton="Change password"
              loading={isSubmitting}
              onPress={submitForm}
            />
          </>
        )}
      </Formik>
      <TouchableOpacity
        className="mt-5"
        onPress={() => dispatch(requestPasswordReset(phone))}>
        <Text className="text-blue-600">Send a new code</Text>
      </TouchableOpacity>
      <TouchableOpacity className="mt-5" onPress={() => setPhone('')}>
        <Text className="text-blue-600">Use another phone number</Text>
      </TouchableOpacity>
    </AuthLayout>
  );
}
