import mongoose from 'mongoose';
import env from './environment.js';

// Central model registration so indexes and schemas are initialized once.
import User from '../modules/users/user.model.js';
import Session from '../modules/auth/session.model.js';
import Portfolio from '../modules/portfolios/portfolio.model.js';
import Project from '../modules/projects/project.model.js';
import Template from '../modules/templates/template.model.js';
import Domain from '../modules/publishing/domain.model.js';
import Media from '../modules/media/media.model.js';
import Analytics from '../modules/analytics/analytics.model.js';

let connectionPromise = null;

export const registeredModels = Object.freeze({
  User,
  Session,
  Portfolio,
  Project,
  Template,
  Domain,
  Media,
  Analytics,
});

export async function ensureIndexes() {
  await Promise.all([
    User.createIndexes(),
    Session.createIndexes(),
    Portfolio.createIndexes(),
    Project.createIndexes(),
    Template.createIndexes(),
    Domain.createIndexes(),
    Media.createIndexes(),
    Analytics.createIndexes(),
  ]);
}

export async function connectDatabase(uri = env.MONGODB_URI, dbName = env.MONGODB_DATABASE_NAME) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  mongoose.set('strictQuery', true);

  connectionPromise = mongoose
    .connect(uri, {
      dbName,
      maxPoolSize: 20,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    })
    .then(async (conn) => {
      await ensureIndexes();
      return conn.connection;
    })
    .catch((error) => {
      connectionPromise = null;
      throw error;
    });

  return connectionPromise;
}

export async function disconnectDatabase() {
  connectionPromise = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export default connectDatabase;
