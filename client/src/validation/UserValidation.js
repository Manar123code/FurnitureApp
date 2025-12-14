import * as yup from 'yup';
export const UserValidationSchema = yup.object().shape({
  email: yup.string().email('invalid email').required('Email is required'),
  phone: yup.string().length(8,"it should be 8 number only").required('Phone number is required').matches(/^[0-9]+$/,"it should be a number"),
  address:yup.string().required('Address is required'),
  password: yup.string().min(6,'Password must be at least 6 characters').required('Password is required'),
  confirmPassword: yup.string().oneOf([yup.ref('password'), null],'passwords must match').required('Confirm Password is required')
})