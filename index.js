require('dotenv').config();

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is not set');
  process.exit(1);
}

const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const verifyToken = require('./middleware/authMiddleware');
const app = express();
app.set('trust proxy', 1);
const userRoutes = require('./routes/userRoutes');
const investmentRoutes = require('./routes/investmentRoutes');
const pensionPlanRoutes = require('./routes/pensionPlanRoutes');
const forecastRoutes = require('./routes/forecastRoutes');
const clientInvestmentRoutes = require('./routes/clientInvestmentRoutes');
const insurancePremiumRoutes = require('./routes/insurancePremiumRoutes');
const loanRoutes = require('./routes/loanRoutes');
const lossRoutes = require('./routes/lossRoutes');
const membershipRoutes = require('./routes/membershipRoutes');
const paymentsRoutes = require('./routes/paymentsRoutes');

const port = process.env.PORT || 5000;

const corsOption = {
  origin: [
    'http://localhost:5173',
    'http://localhost:5174',
    'https://invest-expat.netlify.app',
    'https://revenue.investexpat.com',
    'https://revenue-app-backend.vercel.app/',
    'https://thesaurus-anniversary-spencer-rings.trycloudflare.com',
    'https://id-preview--24ef0607-ff47-485b-864f-45d4991d9c8c.lovable.app',
    'https://24ef0607-ff47-485b-864f-45d4991d9c8c.lovable.app',
    'https://24ef0607-ff47-485b-864f-45d4991d9c8c.lovableproject.com',
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'ngrok-skip-browser-warning'],
  credentials: true,

  optionsSuccessStatus: 204,
};

app.use(helmet());

app.use(cors(corsOption));

app.options('/*splat', cors(corsOption));


app.use(express.json());

app.use(express.urlencoded({ extended: true }));

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
});
const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(generalLimiter);
app.use('/users/login', authLimiter);
app.use('/users', (req, res, next) => {
  if (req.method === 'POST' && req.path === '/') return authLimiter(req, res, next);
  next();
});
app.use('/users/forgot-password/request-otp', forgotPasswordLimiter);
app.use('/users/forgot-password/verify-otp', forgotPasswordLimiter);
app.use('/users/reveal-password', forgotPasswordLimiter);

const adminOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Access denied" });
  }
  next();
};

app.get('/users/list', verifyToken, async (req, res) => {
  try {
    const users = await User.find({}, '-password').sort({ createdAt: -1 }).lean();
    const normalized = users.map((u) => ({
      ...u,
      commission: typeof u.commission === 'number' ? u.commission : 0,
    }));
    res.json(normalized);
  } catch (err) {
    console.error(err); res.status(500).json({ message: "Internal server error" });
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
app.use('/payments', paymentsRoutes);
app.use('/api/payments', paymentsRoutes);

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
