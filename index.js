import express from 'express';
import connectDB from './db/db.js';
import { connectKafka } from './services/kafka.js';
import { connectRedis } from './services/redis.js';
import './services/websocket.js'; 

import { userRouter } from './controller/usercontroller.js';
import { vrouter } from './controller/vehiclecontroller.js';
import { paymentRouter } from './controller/paymentcontroller.js';
import { bookingRouter } from './controller/bookingcontroller.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use('/api/users', userRouter);
app.use('/api/vehicles', vrouter);
app.use('/api/payments', paymentRouter);
app.use('/api/bookings', bookingRouter);

app.get('/', (req, res) => {
    res.json({ message: 'Uber API is running' });
});

async function startServer() {
    await connectDB();
    await connectRedis();
    await connectKafka();

    app.listen(PORT, () => {
        console.log(`HTTP server running on http://localhost:${PORT}`);
        console.log('WebSocket server running on ws://localhost:8080');
    });
}

startServer();
