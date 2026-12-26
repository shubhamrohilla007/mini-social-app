const cloudinary = require('cloudinary').v2;
const { cloudinary: creds } = require('./env');

// One configured Cloudinary client shared by the whole backend.
cloudinary.config({
  cloud_name: creds.cloudName,
  api_key: creds.apiKey,
  api_secret: creds.apiSecret,
  secure: true, // always return https URLs
});

module.exports = cloudinary;
