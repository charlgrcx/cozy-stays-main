const express = require('express');
const router = express.Router();

const { getRoom, getPhotos, getAvailability, submitBooking } = require('../controllers/publicController');
const { validate, schemas } = require('../middleware/validate');
const { bookingLimiter } = require('../middleware/rateLimiter');

// Public endpoints (no auth required)
router.get('/room', getRoom);
router.get('/photos', getPhotos);
router.get('/availability', getAvailability);
router.post('/booking', bookingLimiter, validate(schemas.booking), submitBooking);

module.exports = router;
