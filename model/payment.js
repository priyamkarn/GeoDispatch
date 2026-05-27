import mongoose from 'mongoose'
const paymentSchema=new mongoose.Schema({
    rideId:{type:mongoose.Schema.Types.ObjectId,ref:"Booking",required:true},
    amount:{type:Number,required:true},
    paymentMethod:{type:String,required:true},
    status:{type:String,enum:["Pending","Completed","Failed"],default:"Pending"},
    timestamp:{type:Date,default:Date.now}
})
export const Payment=mongoose.model('Payment',paymentSchema)

