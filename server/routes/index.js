const express = require('express');
const router = express.Router();

const publicRoutes = require('./publicRoutes');
const authRoutes = require('./authRoutes');
const adminRoutes = require('./adminRoutes');

const { apiLimiter } = require('../middleware/rateLimiter');

// Apply general rate limiting
router.use(apiLimiter);

// Mount routes
router.use('/', publicRoutes);
router.use('/admin', authRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
