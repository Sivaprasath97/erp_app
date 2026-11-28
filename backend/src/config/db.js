const dns = require('dns');
const mongoose = require('mongoose');
const { mongoUri, mongoMaxPoolSize } = require('./env');

// Set public DNS fallback to resolve MongoDB SRV records on networks with 127.0.0.1 loopback DNS.
// Not needed (and skipped) on hosted platforms such as Vercel, which have working DNS.
if (!process.env.VERCEL) {
  try {
    dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
  } catch {
    // Ignore: fall back to the system resolver
  }
}

/** Connects to MongoDB. Resolves to true on success, false on failure (server still starts). */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
      maxPoolSize: mongoMaxPoolSize
    });
    console.log(`MongoDB Atlas Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    // Do not terminate process immediately so fallback mock routes can continue if needed
    return false;
  }
};

module.exports = connectDB;
