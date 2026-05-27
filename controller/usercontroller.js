import express from 'express';
import { User } from '../model/user.js';
export const userRouter = express.Router();
userRouter.post('/register', async (req, res) => {
    try {
        const { name, email, password, phone, type } = req.body;
        const newUser = new User({ name, email, password, phone, type });
        await newUser.save();
        res.status(201).json({ message: 'User registered successfully', user: newUser });
    } catch (error) {
        res.status(500).json({ message: 'Error registering user', error: error.message });
    }
});
userRouter.get('/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.status(200).json({ user });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching user', error: error.message });
    }
});

