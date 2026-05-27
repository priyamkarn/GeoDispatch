import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },   // the rider
    driverId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },                 // assigned driver
    pickupLocation: { type: String, required: true },
    dropoffLocation: { type: String, required: true },
    status: {
        type: String,
        enum: ["requested", "accepted", "in progress", "completed", "cancelled"],
        default: "requested"
    },
    fare: { type: Number, required: true },
    // Stored here so payment can be auto-created when driver accepts, without needing it in the accept request body
    paymentMethod: { type: String, required: true }
});

export const Booking = mongoose.model('Booking', bookingSchema);
