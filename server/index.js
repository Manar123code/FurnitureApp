import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import UserModel from './Models/UserModel.js';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';

dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());
const connStr = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_CLUSTER}/${process.env.DB_Name}?appName=PostIT`;
mongoose.connect(connStr);
// User Registration Endpoint
app.post('/register',async(req,res)=>{
    try{
      const email=req.body.email;
      const phone=req.body.phone;
      const address=req.body.address;
      const password=req.body.password;
      const hashedPass = await bcrypt.hash(password,5)
      const user= new UserModel({
        email:email,
        phone:phone,
        address:address,
        password:hashedPass
      
      })
      await user.save();
      res.send({user:user,msg:"Added"});
    }catch(error){
        res.status(500).json({message:"an error occurred"});
    }
})


app.listen(process.env.PORT,()=>{
    console.log("Server is running ");
})