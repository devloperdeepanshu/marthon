const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const { connectDB, disconnectDB } = require('../config/db');
const Admin = require('../models/Admin');
const { ensureDefaultEvent, ensureDefaultAnalytics } = require('./ensureDefaults');

const runSeed = async () => {
  try {
    await connectDB();
    await ensureDefaultEvent();
    await ensureDefaultAnalytics();

    const email = (process.env.ADMIN_EMAIL || 'admin@weserveasone.org').toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD || 'ChangeMeStrongPass123!';
    const name = process.env.ADMIN_NAME || 'Event Administrator';

    let admin = await Admin.findOne({ email });
    if (!admin) {
      const passwordHash = await Admin.hashPassword(password);
      admin = await Admin.create({ name, email, passwordHash });
      console.log(`Seeded admin account: ${email}`);
    } else {
      console.log(`Admin account already exists: ${email}`);
    }

    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

runSeed();
