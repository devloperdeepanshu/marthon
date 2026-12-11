const dns = require('dns');
const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }

  const options = {
    serverSelectionTimeoutMS: 10000,
    family: 4
  };

  try {
    const conn = await mongoose.connect(uri, options);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    // On some Windows networks/routers, Node's c-ares resolver refuses SRV lookups (querySrv ECONNREFUSED).
    // Retry once using public DNS servers for SRV resolution before failing.
    if (uri.startsWith('mongodb+srv://') && /querySrv|ECONNREFUSED|ETIMEOUT/i.test(error.message)) {
      try {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        const conn = await mongoose.connect(uri, options);
        console.log(`MongoDB connected (via public DNS SRV fallback): ${conn.connection.host}`);
        return conn;
      } catch (retryError) {
        console.error(`MongoDB connection error: ${retryError.message}`);
        throw retryError;
      }
    }

    console.error(`MongoDB connection error: ${error.message}`);
    throw error;
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();
};

module.exports = { connectDB, disconnectDB };
