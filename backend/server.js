const express = require('express');
const app = express();
const mongoose = require('mongoose');
app.use(express.json());

// CORS
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

// Mongoose
mongoose.connect(process.env.MONGO_URL)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('Error connecting to MongoDB:', err));

app.listen(8000, () => {
  console.log('Server is running on port 8000');
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});
