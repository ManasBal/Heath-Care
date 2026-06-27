'use strict';

const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
 console.log("✅ Mongo Connected");
console.log(conn.connection.readyState);
console.log(conn.connection.host);
    logger.info(`✅ MongoDB Connected: ${conn.connection.host}`);

    // Connection events
    mongoose.connection.on('error', (err) => {
     
      logger.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected. Attempting to reconnect...');
    });

    mongoose.connection.on('reconnected', () => {
      logger.info('MongoDB reconnected successfully');
    });

  // } catch (error) {
  //   logger.error('MongoDB connection failed:', error.message);
  //   process.exit(1);
  // }
  }catch (error) {
    console.log("======================");
    console.error(error);
    console.log("======================");
    process.exit(1);
}
};

module.exports = connectDB;
