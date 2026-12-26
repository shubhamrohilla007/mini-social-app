const cloudinary = require('../config/cloudinary');
const ExpressError = require('./ExpressError');

const FOLDER = 'mini-social'; // every upload lands in this Cloudinary folder

// Streams one in-memory file to Cloudinary.
const uploadBuffer = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: FOLDER,
        resource_type: 'image',
        allowed_formats: ['jpg', 'png', 'webp', 'gif'],
        // Stored copy is capped at 1600px and compressed, which saves storage.
        transformation: [{ width: 1600, height: 1600, crop: 'limit' }, { quality: 'auto' }],
      },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(buffer);
  });

// Deletes images from Cloudinary. Best effort: a failure is logged but never breaks the request.
const deleteImages = async (publicIds) => {
  if (!publicIds || publicIds.length === 0) return;
  try {
    await cloudinary.api.delete_resources(publicIds);
  } catch (err) {
    console.error('Cloudinary cleanup failed:', err.message || err);
  }
};

// Uploads all files in parallel. If any one fails, the ones that did upload are deleted again,
// so a half-finished upload never leaves orphan images behind.
// Returns [{ url, publicId }].
const uploadImages = async (files) => {
  const results = await Promise.allSettled(files.map((file) => uploadBuffer(file.buffer)));
  const uploaded = results.filter((r) => r.status === 'fulfilled').map((r) => r.value);

  if (uploaded.length !== files.length) {
    const failed = results.find((r) => r.status === 'rejected');
    console.error('Cloudinary upload failed:', failed?.reason?.message || failed?.reason);
    await deleteImages(uploaded.map((u) => u.public_id));
    throw new ExpressError(502, 'Image upload failed. Please try again.');
  }

  return uploaded.map((u) => ({ url: u.secure_url, publicId: u.public_id }));
};

module.exports = { uploadImages, deleteImages };
