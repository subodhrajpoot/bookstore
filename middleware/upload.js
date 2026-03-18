const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

// Use memory storage so we can process with sharp before saving
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowed = /\.(jpg|jpeg|png|webp|gif)$/i;
  if (allowed.test(path.extname(file.originalname))) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (jpg, png, webp, gif) are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

// Middleware: compress image after multer processes it
function compressImage(req, res, next) {
  if (!req.file) return next();

  const unique = Date.now() + '-' + Math.round(Math.random() * 1e4);
  const filename = unique + '.webp';
  const outputPath = path.join(UPLOADS_DIR, filename);

  sharp(req.file.buffer)
    .resize(800, 800, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(outputPath)
    .then((info) => {
      req.file.filename = filename;
      req.file.path = outputPath;
      req.file.size = info.size;
      next();
    })
    .catch((err) => next(err));
}

// Export a helper that chains multer + compression
module.exports = {
  single(fieldName) {
    return [upload.single(fieldName), compressImage];
  },
};
