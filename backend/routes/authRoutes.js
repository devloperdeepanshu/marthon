const express = require('express');
const { loginAdmin, getMe, logoutAdmin } = require('../controllers/authController');
const { protectAdmin } = require('../middleware/auth');
const { loginLimiter } = require('../middleware/rateLimiters');

const router = express.Router();

router.post('/login', loginLimiter, loginAdmin);
router.post('/logout', protectAdmin, logoutAdmin);
router.get('/me', protectAdmin, getMe);

module.exports = router;
