const express = require('express');
const { registerParticipant } = require('../controllers/participantController');
const { registrationLimiter } = require('../middleware/rateLimiters');

const router = express.Router();

router.post('/register', registrationLimiter, registerParticipant);

module.exports = router;
