import './testEnv.js';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDatabase, disconnectDatabase } from '../../src/config/database.js';
import { clearCache } from '../../src/utils/cache.js';

let mongoServer;

export async function setupTestDatabase() {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await connectDatabase(uri, 'fullness_labs_test');
}

export async function clearTestDatabase() {
  clearCache();
  const collections = mongoose.connection.collections;
  await Promise.all(
    Object.values(collections).map((collection) => collection.deleteMany({}))
  );
}

export async function teardownTestDatabase() {
  clearCache();
  await disconnectDatabase();
  if (mongoServer) {
    await mongoServer.stop();
  }
}
