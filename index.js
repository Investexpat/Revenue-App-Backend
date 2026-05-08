require('dotenv').config();

const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const cors = require('cors');
const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const app = express();
const userRoutes = require('./routes/userRoutes');
const investmentRoutes = require('./routes/investmentRoutes');
const pensionPlanRoutes = require('./routes/pensionPlanRoutes');
const forecastRoutes = require('./routes/forecastRoutes');
const clientInvestmentRoutes = require('./routes/clientInvestmentRoutes');
const insurancePremiumRoutes = require('./routes/insurancePremiumRoutes');
const loanRoutes = require('./routes/loanRoutes');
const lossRoutes = require('./routes/lossRoutes');
const membershipRoutes = require('./routes/membershipRoutes');

const port = process.env.PORT || 5000;

const corsOption = {
  origin: [
    'http://localhost:5173',
    'http://localhost:5174',
    'https://invest-expat.netlify.app',
  ],
  methods: 'GET,POST,PUT,DELETE,PATCH',
  credentials: true,
  optionsSuccessStatus: 200,
};

app.use(cors(corsOption));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ message: 'Invalid token' });
  }
};

const adminOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Access denied" });
  }
  next();
};

app.get('/users/list', verifyToken, adminOnly, async (req, res) => {
  try {
    const users = await User.find({}, '-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.use('/users', userRoutes);
app.use('/investments', investmentRoutes);
app.use('/pension-plans', pensionPlanRoutes);
app.use('/forecasts', forecastRoutes);
app.use('/client-investments', clientInvestmentRoutes);
app.use('/insurance-premiums', insurancePremiumRoutes);
app.use('/loans', loanRoutes);
app.use('/losses', lossRoutes);
app.use('/memberships', membershipRoutes);

app.use((req, res, next) => {
  next();
});

app.get('/', (req, res) => {
  res.send('server running ok');
});
const uri = `${process.env.MONGO_URI}`;
if (!uri) {
  console.error('MONGO_URI is not set in .env');
  process.exit(1);
}

async function run() {
  try {
    await mongoose.connect(uri);
    console.log("Connected to MongoDB Atlas!");
  } catch (err) {
    console.error('Database connection error:', err);
    process.exit(1);
  }
}
run();

app.listen(port, () => console.log(`Server running on port: ${port}`));