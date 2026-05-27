import mongoose from 'mongoose';

async function connectDB() {
    try {
        await mongoose.connect('mongodb://localhost:27017/uber');
        console.log('Connected to MongoDB');
    } catch (err) {
        console.log('Error connecting to MongoDB', err);
    }
}

export default connectDB;
