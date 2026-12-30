import React, {ComponentProps} from 'react';
import {useField} from 'formik';
import InputTag from './elements/InputTag';

type FormFieldProps = Omit<
  ComponentProps<typeof InputTag>,
  'value' | 'onChangeText' | 'onBlur' | 'error'
> & {name: string};

/** An input connected to the Formik form around it. */
export default function FormField({name, ...props}: FormFieldProps) {
  const [field, meta] = useField<string>(name);
  return (
    <InputTag
      {...props}
      value={field.value}
      onChangeText={field.onChange(name)}
      onBlur={field.onBlur(name)}
      error={meta.touched && meta.error}
    />
  );
}
