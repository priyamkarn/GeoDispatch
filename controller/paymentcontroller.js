import express from 'express';
import { Payment } from '../model/payment.js';

export const paymentRouter = express.Router();

paymentRouter.post('/process', async (req, res) => {
    try {
        const { rideId, amount, paymentMethod } = req.body;
        const newPayment = new Payment({ rideId, amount, paymentMethod });
        await newPayment.save();
        res.status(201).json({ message: 'Payment processed successfully', payment: newPayment });
    } catch (error) {
        res.status(500).json({ message: 'Error processing payment', error: error.message });
    }
});

paymentRouter.get('/ride/:rideId', async (req, res) => {
    try {
        const { rideId } = req.params;
        const payment = await Payment.findOne({ rideId });
        if (!payment) {
            return res.status(404).json({ message: 'Payment not found for this ride' });
        }
        res.status(200).json({ payment });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching payment details', error: error.message });
    }
});
