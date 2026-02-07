const RoomImage = require('../models/RoomImage');
const { logAction } = require('../services/auditService');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // Randomize filename to prevent path traversal
    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `${uuidv4()}${ext}`;
    cb(null, filename);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPEG, PNG, and WebP images are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

/**
 * POST /api/admin/photos
 */
async function uploadPhoto(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' });
    }

    const image = await RoomImage.create({
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
    });

    // Audit log
    await logAction(req.session.userId, 'UPLOAD', 'RoomImage', image._id, req.ip);

    res.status(201).json(image);
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file) {
      fs.unlink(path.join(uploadsDir, req.file.filename), () => {});
    }
    next(error);
  }
}

/**
 * DELETE /api/admin/photos/:id
 */
async function deletePhoto(req, res, next) {
  try {
    const image = await RoomImage.findById(req.params.id);
    
    if (!image) {
      return res.status(404).json({ message: 'Image not found' });
    }

    // Delete file from disk
    const filePath = path.join(uploadsDir, image.filename);
    fs.unlink(filePath, (err) => {
      if (err) console.error('Failed to delete file:', err);
    });

    // Delete from database
    await image.deleteOne();

    // Audit log
    await logAction(req.session.userId, 'DELETE', 'RoomImage', req.params.id, req.ip);

    res.json({ message: 'Image deleted successfully' });
  } catch (error) {
    next(error);
  }
}

module.exports = { upload, uploadPhoto, deletePhoto };
