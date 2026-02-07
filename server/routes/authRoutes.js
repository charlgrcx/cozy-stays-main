const express = require('express');
const router = express.Router();

const { login, logout, me } = require('../controllers/authController');
const { validate, schemas } = require('../middleware/validate');
const { loginLimiter } = require('../middleware/rateLimiter');

// Auth routes
router.post('/login', loginLimiter, validate(schemas.login), login);
router.post('/logout', logout);
router.get('/me', me);

module.exports = router;
