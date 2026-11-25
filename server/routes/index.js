const express = require('express');
const multer = require('multer');
const { scanCrop, mlHealth, recentScans } = require('../controllers/scanController');
const { askDoctor } = require('../controllers/doctorController');
const { getCurrentWeather, getForecast } = require('../controllers/weatherController');
const rateLimit = require('../middleware/rateLimit');

const router = express.Router();
// leaf photos only, and nothing huge - the ML service resizes to 224px anyway
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) return cb(null, true);
    cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', 'image'));
  },
});

const singleImage = (req, res, next) => upload.single('image')(req, res, (err) => {
  if (!err) return next();
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'Image is too large (max 8 MB).' });
  if (err instanceof multer.MulterError) return res.status(400).json({ error: 'Please upload a JPG, PNG or WebP image.' });
  next(err);
});

const scanLimit = rateLimit({ windowMs: 60 * 1000, max: 10, message: 'Too many scans - please wait a minute.' });
const doctorLimit = rateLimit({ windowMs: 60 * 1000, max: 15, message: 'Too many questions - please wait a minute.' });

router.post('/scan', scanLimit, singleImage, scanCrop);
router.get('/scan/health', mlHealth);
router.get('/scans', recentScans);

// Crop Doctor route
router.post('/doctor', doctorLimit, askDoctor);

// Weather routes
router.get('/weather/current', getCurrentWeather);
router.get('/weather/forecast', getForecast);

module.exports = router;
