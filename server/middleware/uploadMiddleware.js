const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Store in memory so we can push to Cloudinary or write cleanly to /uploads
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPG, PNG, and WebP images are allowed for book covers.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

/**
 * Uploads the image buffer from Multer to Cloudinary if configured,
 * otherwise writes it to the local /uploads directory and returns its public URL.
 */
const saveBookImage = async (file, req) => {
  if (!file) return null;

  if (isCloudinaryConfigured()) {
    const base64 = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
    const result = await cloudinary.uploader.upload(base64, {
      folder: 'bookbridge/books',
      transformation: [{ width: 900, height: 1200, crop: 'limit', quality: 'auto' }],
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  }

  const ext = path.extname(file.originalname) || '.jpg';
  const safeName = `book-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
  const destination = path.join(uploadsDir, safeName);
  await fs.promises.writeFile(destination, file.buffer);

  const host = `${req.protocol}://${req.get('host')}`;
  return {
    url: `${host}/uploads/${safeName}`,
    publicId: safeName,
  };
};

module.exports = { upload, saveBookImage };
