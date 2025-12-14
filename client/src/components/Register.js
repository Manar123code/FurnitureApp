import React, { useState } from 'react'
import {  Button, Container} from 'reactstrap';
import { UserValidationSchema } from '../validation/UserValidation';
import * as yup from 'yup';
import {yupResolver} from '@hookform/resolvers/yup'
import { useForm} from 'react-hook-form'
import { registerUser } from '../features/UserSlice';
import {useNavigate} from 'react-router-dom';
import { useDispatch, useSelector } from "react-redux";

function Register() {
  const[email,setEmail]=useState("");
  const[phone,setPhone]=useState("");
  const[address,setAddress]=useState("");
  const[password,setPassword]=useState("");
  const[conpassword,setConPassword]=useState("");
  const dispaatch= useDispatch();
  const navigate = useNavigate();
  const{
    register,
    handleSubmit,
    formState:{errors}
  }=useForm({resolver:yupResolver(UserValidationSchema)})
  
  const onSubmit=(data)=>{
    const userData ={
      email:email,
      phone:phone,
      address:address,
      password:password
    }
    dispaatch(registerUser(userData))
    navigate('/login')
  }

  return (
    <Container className="mt-5" style={{ maxWidth: "500px" }}>
      <h2 className="mb-4 text-center">Register</h2>
     <form onSubmit={handleSubmit(onSubmit)} className="p-4 border rounded shadow-sm bg-white">
    
    <input
      class="form-control"
      id="Email"
      name="email"
      placeholder="Email"
      type="email"
      {...register('email',{onChange:(e)=>setEmail(e.target.value)})}
    />
    <p className='error'>{errors.email?.message}</p>
  
  
    
    <input
     class="form-control"
      id="phone"
      name="phone"
      placeholder="Phone Number"
      type="text"
      {...register('phone',{onChange:(e)=>setPhone(e.target.value)})}
    />
    <p className='error'>{errors.phone?.message}</p>
  
  
  
    
    <input
     class="form-control"
      id="address"
      name="address"
      placeholder="Address"
      type="text"
      {...register('address',{onChange:(e)=>setAddress(e.target.value)})}
    />
  <p className='error'>{errors.address?.message}</p>
  
   <input
    class="form-control"
      id="Password"
      name="password"
      placeholder="Password"
      type="password"
      {...register('password',{onChange:(e)=>setPassword(e.target.value)})}
    />
    <p className='error'>{errors.password?.message}</p>
  
   <input 
   class="form-control"
      id="conPassword"
      name="conpassword"
      placeholder="confirm Password"
      type="password"
      {...register('confirmPassword',{onChange:(e)=>setConPassword(e.target.value)})}
    />
    <p className='error'>{errors.confirmPassword?.message}</p>
  <Button>
    Register
  </Button>
</form>
    </Container>
  )
}

export default Register