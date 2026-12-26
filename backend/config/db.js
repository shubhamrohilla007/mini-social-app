const mongoose = require('mongoose');
const { mongoUri } = require('./env');

// Connects to MongoDB (Atlas). Called once from server.js before the server starts listening.
module.exports = async function connectDB() {
  await mongoose.connect(mongoUri);
  console.log('MongoDB connected');
};
