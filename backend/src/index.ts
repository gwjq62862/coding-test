import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import adminRoutes from './routes/admin.route'; 
import bookingRoute from './routes/booking.route';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());


app.use('/api/admin', adminRoutes);
app.use('/api/bookings', bookingRoute); // Booking routes

app.get('/', (req, res) => {
  res.send('Meeting Room Booking API is running...');
});

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});