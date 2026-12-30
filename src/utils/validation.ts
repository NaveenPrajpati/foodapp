import * as Yup from 'yup';

const phone = Yup.string()
  .matches(/^\d{10}$/, 'Phone number must be 10 digits')
  .required('Phone number is required');

const newPassword = Yup.string()
  .min(8, 'Password must be at least 8 characters')
  .required('Password is required');

export const LoginSchema = Yup.object({
  phone,
  // Accounts made before the 8 character rule must still be able to log in.
  password: Yup.string().required('Password is required'),
});

export const SignupSchema = Yup.object({
  name: Yup.string().trim().required('Name is required'),
  email: Yup.string().email('Invalid email'),
  phone,
  password: newPassword,
});

export const ForgotPasswordSchema = Yup.object({phone});

export const ResetPasswordSchema = Yup.object({
  otp: Yup.string()
    .matches(/^\d{6}$/, 'The code has 6 digits')
    .required('Enter the code'),
  password: newPassword,
});

export const AddressSchema = Yup.object({
  address: Yup.string().trim().required('Address is required'),
  city: Yup.string(),
  state: Yup.string(),
  zip: Yup.string().matches(/^\d{6}$/, 'Pincode has 6 digits'),
});

export const ProfileSchema = Yup.object({
  name: Yup.string().trim().required('Name is required'),
  email: Yup.string().email('Invalid email'),
});
