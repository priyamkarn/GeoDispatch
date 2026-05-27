import express from 'express';
import { Booking } from '../model/booking.js';
import { Payment } from '../model/payment.js';
import { sendMessage } from '../services/kafka.js';
import { getNearbyDrivers,addLocation } from '../services/redis.js';
import { clients } from '../services/websocket.js';
import { redisClient } from '../services/redis.js';

export const bookingRouter = express.Router();
bookingRouter.post('/driver/location', async (req, res) => {
    try {
        const { driverId, longitude, latitude } = req.body;
        
        if (!driverId || !longitude || !latitude) {
            return res.status(400).json({ message: 'Missing location data' });
        }

        await addLocation(driverId, { longitude, latitude });
        
        res.status(200).json({ message: 'Location updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating location', error: error.message });
    }
});
bookingRouter.post('/create', async (req, res) => {
    try {
        const { riderId, pickupLocation, dropoffLocation, fare, paymentMethod } = req.body;

        const nearbyDrivers = await getNearbyDrivers(pickupLocation, 5);
        if (nearbyDrivers.length === 0) {
            return res.status(404).json({ message: 'No nearby drivers available' });
        }
        const driverId = nearbyDrivers[0];

        const newBooking = new Booking({
            userId: riderId,
            driverId,
            pickupLocation,
            dropoffLocation,
            status: 'requested',
            fare,
            paymentMethod
        });
        await newBooking.save();

        await sendMessage('booking-events', { type: 'bookingCreated', booking: newBooking });
        res.status(201).json({ message: 'Booking created successfully', booking: newBooking });

    } catch (error) {
        res.status(500).json({ message: 'Error creating booking', error: error.message });
    }
});

bookingRouter.post('/accept', async (req, res) => {
    try {
        const { bookingId, driverId } = req.body;

        const bookingToUpdate = await Booking.findById(bookingId);
        if (!bookingToUpdate) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        if (bookingToUpdate.driverId.toString() !== driverId) {
            return res.status(403).json({ message: 'Driver not authorized to accept this booking' });
        }
        if (bookingToUpdate.status !== 'requested') {
            return res.status(400).json({ message: 'Booking is no longer in requested state' });
        }

        bookingToUpdate.status = 'accepted';
        await bookingToUpdate.save();

        const payment = new Payment({
            rideId: bookingToUpdate._id,
            amount: bookingToUpdate.fare,
            paymentMethod: bookingToUpdate.paymentMethod,
            status: 'pending'
        });
        await payment.save();

        await sendMessage('booking-events', {
            type: 'bookingAccepted',
            booking: bookingToUpdate,
            payment
        });

        const riderId = bookingToUpdate.userId;
        const riderOnline = await redisClient.get(`socket:${riderId}`);
        if (riderOnline) {
            const riderSocket = clients.get(riderId.toString());
            if (riderSocket && riderSocket.readyState === 1) {
                riderSocket.send(JSON.stringify({
                    type: 'bookingAccepted',
                    bookingId: bookingToUpdate._id,
                    driverId,
                    paymentId: payment._id,
                    message: 'Driver accepted your booking. Payment initiated.'
                }));
                console.log('Acceptance + payment notification sent to rider');
            }
        }

        res.status(200).json({
            message: 'Booking accepted and payment initiated',
            booking: bookingToUpdate,
            payment
        });

    } catch (error) {
        res.status(500).json({ message: 'Error accepting booking', error: error.message });
    }
});
