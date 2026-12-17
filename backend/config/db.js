const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connect to MongoDB using MONGODB_URI, or fall back to an in-memory MongoDB
 * instance only when USE_IN_MEMORY_DB=true is explicitly enabled for local demos/tests.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (process.env.USE_IN_MEMORY_DB === 'true') {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const uri = memoryServer.getUri();
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB (in-memory) connected: ${conn.connection.host}`);
    return conn;
  }

  if (!mongoUri) {
    throw new Error('MONGODB_URI environment variable is required.');
  }

  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
};

const disconnectDB = async () => {
  await mongoose.connection.close();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

module.exports = { connectDB, disconnectDB };
