const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

const mongoose = require('mongoose');
const User = require('../models/User');
const Report = require('../models/Report');
const Activity = require('../models/Activity');
require('dotenv').config();

const seed = async () => {
  try {
    console.log('Connecting to MongoDB Atlas with custom DNS servers...');
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log('MongoDB Atlas Connected successfully!');

    await User.deleteMany();
    await Report.deleteMany();
    await Activity.deleteMany();

    const admin = await User.create({
      name: 'Sarah Jenkins',
      email: 'admin@acmereporting.io',
      password: 'Password123!',
      role: 'admin'
    });

    await Report.create({
      reportId: 'REP-2024-001',
      reportName: 'Q3 Enterprise Revenue & Churn Analysis',
      category: 'Financial',
      description: 'Consolidated financial performance across all regional enterprise tiers.',
      reportingPeriod: 'Quarterly',
      status: 'Completed',
      downloadCount: 42,
      createdBy: admin._id
    });

    await Activity.create({
      userId: admin._id,
      activityType: 'LOGIN',
      description: 'Admin user Sarah Jenkins logged in successfully.'
    });

    console.log('Database seeded successfully in erp_app!');
    process.exit(0);
  } catch (err) {
    console.error('Connection / Seeding error:', err.message);
    process.exit(1);
  }
};

seed();
