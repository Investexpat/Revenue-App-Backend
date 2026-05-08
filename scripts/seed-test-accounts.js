require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const generateUserId = require('../utils/generateUserId');

const accounts = [
  {
    email: 'admin@test.investexpat.com',
    name: 'Test Admin',
    password: 'TestAdmin@2026',
    role: 'admin',
  },
  {
    email: 'user@test.investexpat.com',
    name: 'Test User',
    password: 'TestUser@2026',
    role: 'user',
  },
];

async function upsert(account) {
  const existing = await User.findOne({ email: account.email });
  const hashedPassword = await bcrypt.hash(account.password, 10);

  if (existing) {
    existing.name = account.name;
    existing.password = hashedPassword;
    existing.role = account.role;
    await existing.save();
    return { ...account, userId: existing.userId, action: 'updated' };
  }

  const userId = await generateUserId();
  const created = await User.create({
    userId,
    email: account.email,
    name: account.name,
    password: hashedPassword,
    role: account.role,
  });
  return { ...account, userId: created.userId, action: 'created' };
}

(async () => {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is not set');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  for (const acc of accounts) {
    const result = await upsert(acc);
    console.log(
      `[${result.action}] ${result.role.padEnd(5)}  userId=${result.userId}  email=${result.email}  password=${result.password}`,
    );
  }

  await mongoose.disconnect();
  console.log('Done.');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
