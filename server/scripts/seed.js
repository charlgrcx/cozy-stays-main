require('dotenv').config();

const mongoose = require('mongoose');
const User = require('../models/User');
const Room = require('../models/Room');

async function seed() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Create admin user if not exists
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@thehaven.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'SecurePassword123!';

    const existingAdmin = await User.findOne({ email: adminEmail.toLowerCase() });
    
    if (!existingAdmin) {
      await User.create({
        email: adminEmail.toLowerCase(),
        passwordHash: adminPassword,
        role: 'ADMIN',
      });
      console.log(`✅ Admin user created: ${adminEmail}`);
    } else {
      console.log(`ℹ️  Admin user already exists: ${adminEmail}`);
    }

    // Create room singleton if not exists
    const existingRoom = await Room.findOne();
    
    if (!existingRoom) {
      await Room.create({
        title: 'Mendoza Spring Residences',
        description: 'Welcome to Mendoza Spring Residences, a meticulously designed sanctuary in the heart of the city. This spacious one-bedroom condo offers the perfect blend of modern luxury and homey comfort. From the moment you step inside, you\'ll be enveloped in warmth and sophistication.',
        pricePerNight: 150,
        amenities: [
          'High-Speed WiFi',
          'Free Parking',
          'Coffee & Tea Station',
          '55" Smart TV',
          'AC & Heating',
          'Daily Housekeeping',
          'Fully Equipped Kitchen',
          'Rain Shower',
          'King-Size Bed',
          'City Views',
        ],
        rules: 'Check-in: 3:00 PM, Check-out: 11:00 AM. Maximum 2 guests. No smoking anywhere on premises. Quiet hours: 10 PM - 8 AM. No parties or events.',
        locationText: 'Downtown District - Located in the vibrant downtown area, you\'re just steps away from world-class dining, entertainment, and shopping. Public transit is within a 2-minute walk, and major attractions are all easily accessible.',
      });
      console.log('✅ Room record created');
    } else {
      console.log('ℹ️  Room record already exists');
    }

    console.log('\n🎉 Seed completed successfully!\n');
    console.log('You can now log in with:');
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Password: ${adminPassword}`);
    
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

seed();
