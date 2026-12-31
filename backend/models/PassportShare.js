import mongoose from 'mongoose';
const schema=new mongoose.Schema({
  owner:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,unique:true},
  token:{type:String,required:true,unique:true,select:false},
  enabled:{type:Boolean,default:false},
},{timestamps:true});
export const PassportShare=mongoose.model('PassportShare',schema);
