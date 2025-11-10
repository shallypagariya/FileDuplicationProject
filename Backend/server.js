import express from 'express';
import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import uploadRoute from './routes/Upload.js';
import filesRoute from './routes/files.js';
import cors from 'cors';



const app = express();
app.use(cors());
app.use(express.json());

// use routes
app.use('/api', uploadRoute);
app.use('/api', filesRoute);

const PORT = process.env.PORT || 4000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
  })
  .catch(err => console.error('❌ MongoDB error:', err));

