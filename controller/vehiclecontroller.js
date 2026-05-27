import express from 'express';
import {Vehicle} from '../model/vehicle.js'; 
export const vrouter=express.Router();

vrouter.post('/add', async (req, res) => {
    try {
        const { userId, color, model, licensePlate } = req.body;
        const newVehicle = new Vehicle({ userId, color, model, licensePlate });
        await newVehicle.save();
        res.status(201).json({ message: 'Vehicle added successfully', vehicle: newVehicle });
    } catch (error) {
        res.status(500).json({ message: 'Error adding vehicle', error: error.message });
    }
});

vrouter.get('/user/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const vehicles = await Vehicle.find({ userId });
        res.status(200).json({ vehicles });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching vehicles', error: error.message });
    }
});

vrouter.put('/update/:vehicleId', async (req, res) => {
    try {
        const { vehicleId } = req.params;
        const { status } = req.body;
        const updatedVehicle = await Vehicle.findByIdAndUpdate(vehicleId, { status }, { new: true });
        if (!updatedVehicle) {
            return res.status(404).json({ message: 'Vehicle not found' });
        }
        res.status(200).json({ message: 'Vehicle status updated', vehicle: updatedVehicle });
    } catch (error) {
        res.status(500).json({ message: 'Error updating vehicle', error: error.message });
    }
});

