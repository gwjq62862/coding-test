
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();//to load environment variables from .env file

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());// Enable CORS for all routes
app.use(express.json());  //to able to parse Json from request body

app.get('/', (req, res) => {
  res.send('Meeting Room Booking API is running...');
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});