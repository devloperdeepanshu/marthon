const express = require('express');
const { trackVisit, getPublicVisitCount } = require('../controllers/analyticsController');
const { analyticsLimiter } = require('../middleware/rateLimiters');

const router = express.Router();

router.post('/visit', analyticsLimiter, trackVisit);
router.get('/visits', getPublicVisitCount);

module.exports = router;
