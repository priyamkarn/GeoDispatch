import mongoose from 'mongoose';
const vehicleSchema=new mongoose.Schema({
    userId:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},
    color:{type:String,required:true},
    model:{type:String,required:true},
    licensePlate:{type:String,required:true,unique:true},
    status:{type:String,enum:["Available","On Trip","Maintenance"],default:"Available"}
})
export const Vehicle=mongoose.model('Vehicle',vehicleSchema)
