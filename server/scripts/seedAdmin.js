#!/usr/bin/env node
/**
 * seedAdmin.js — BarakahPOS Initial Administrator Bootstrap Script (ISS-008)
 *
 * Bootstraps the primary administrator account for new installations or deployments.
 *
 * Usage:
 *   node scripts/seedAdmin.js
 *   node scripts/seedAdmin.js --email=admin@barakahpos.com --password=SecurePassword123! --name="Admin User"
 *
 * Environment variables:
 *   SEED_ADMIN_EMAIL: Admin email (required if not passed via CLI flag)
 *   SEED_ADMIN_PASSWORD: Admin password (required if not passed via CLI flag)
 *   SEED_ADMIN_NAME: Admin display name (optional, defaults to 'System Administrator')
 *   MONGODB_URI: MongoDB connection URI
 */

const path = require('path');
try {
  require('dotenv').config({ path: path.join(__dirname, '../.env') });
} catch (_) {}

function parseArgs(argv = process.argv.slice(2)) {
  const args = {};
  argv.forEach(arg => {
    if (arg.startsWith('--')) {
      const [key, ...vals] = arg.slice(2).split('=');
      args[key] = vals.join('=') || true;
    }
  });
  return args;
}

function validateSeedConfig(options) {
  const { email, password, mongoUri, isProd, force } = options;

  if (!mongoUri) {
    return { valid: false, error: 'MONGODB_URI is not defined in environment variables.' };
  }
  if (!email) {
    return { valid: false, error: 'Admin email is required. Provide SEED_ADMIN_EMAIL in .env or pass --email=<email>.' };
  }
  if (!email.includes('@') || !email.includes('.')) {
    return { valid: false, error: 'Invalid email format provided.' };
  }
  if (!password || password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters long. Provide SEED_ADMIN_PASSWORD in .env or pass --password=<password>.' };
  }
  if (isProd && !force && ['password', 'admin123', '12345678'].includes(password)) {
    return { valid: false, error: 'Weak password detected in production environment. Use a strong password.' };
  }

  return { valid: true };
}

async function seedAdmin() {
  const mongoose = require('mongoose');
  const User = require('../features/users/model/User');
  const args = parseArgs();
  const email = (args.email || process.env.SEED_ADMIN_EMAIL || '').trim().toLowerCase();
  const password = args.password || process.env.SEED_ADMIN_PASSWORD;
  const name = (args.name || process.env.SEED_ADMIN_NAME || 'System Administrator').trim();
  const mongoUri = process.env.MONGODB_URI;
  const isProd = process.env.NODE_ENV === 'production';
  const force = Boolean(args.force || args.confirm);

  console.log('\n========================================');
  console.log(' BarakahPOS — Initial Administrator Setup');
  console.log('========================================\n');

  const validation = validateSeedConfig({ email, password, mongoUri, isProd, force });
  if (!validation.valid) {
    console.error(`❌ Error: ${validation.error}`);
    process.exit(1);
  }

  console.log('Connecting to MongoDB...');
  await mongoose.connect(mongoUri);
  console.log('Connected to database.');

  try {
    // Check if an account already exists with this email
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (existingUser.role === 'admin') {
        if (args['reset-password']) {
          existingUser.password = password;
          await existingUser.save();
          console.log(`✅ Success: Administrator password updated for ${email}.`);
        } else {
          console.log(`ℹ️  Notice: Administrator account already exists for ${email}. (Use --reset-password to update password).`);
        }
      } else {
        console.error(`❌ Error: A user with email ${email} already exists but has role "${existingUser.role}".`);
        process.exitCode = 1;
      }
    } else {
      const adminUser = new User({
        name,
        email,
        password,
        role: 'admin',
        isActive: true,
      });

      await adminUser.save();
      console.log(`✅ Success: Initial administrator created successfully!`);
      console.log(`   - Name:  ${name}`);
      console.log(`   - Email: ${email}`);
      console.log(`   - Role:  admin`);
    }
  } catch (err) {
    console.error('❌ Error during admin bootstrap:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('\nDatabase connection closed.\n');
  }
}

if (require.main === module) {
  seedAdmin().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
  });
}

module.exports = { seedAdmin, parseArgs, validateSeedConfig };
