import mongoose from "mongoose";
const UserSchema = new mongoose.Schema({
    email:{type:String,required:true},
    phone:{type:Number,required:true},
    address:{type:String,required:true},
    password:{type:String,required:true} 
})

const UserModel =mongoose.model("Users",UserSchema)
export default UserModel;