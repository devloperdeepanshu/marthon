const express = require('express');
const { getPublicEvent } = require('../controllers/eventController');

const router = express.Router();

router.get('/', getPublicEvent);

module.exports = router;
