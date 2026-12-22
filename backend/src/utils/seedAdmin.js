const mongoose = require('mongoose');
const connectDB = require('../config/db');
const env = require('../config/env');
const Admin = require('../models/Admin');

/**
 * Controlled CLI script to create the initial administrator account.
 * Reads ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD from environment variables.
 */
async function seedAdmin() {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!env.mongodbUri) {
    console.error('MONGODB_URI must be set in backend/.env before seeding.');
    process.exit(1);
  }

  if (!name || !email || !password) {
    console.error(
      'ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be set in the environment.'
    );
    process.exit(1);
  }

  try {
    await connectDB();

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await Admin.findOne({ email: normalizedEmail });

    if (existing) {
      console.log(`Administrator already exists: ${existing.email}`);
      return;
    }

    const admin = await Admin.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    console.log(`Initial administrator created: ${admin.email}`);
  } catch (error) {
    console.error('Failed to seed administrator:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin();
