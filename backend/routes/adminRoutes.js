const express = require('express');
const { protectAdmin } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const {
  getParticipants,
  getParticipantById,
  updateParticipant,
  deleteParticipant
} = require('../controllers/participantController');
const { updateEvent, uploadEventImage } = require('../controllers/eventController');
const { getDashboardStats } = require('../controllers/analyticsController');

const router = express.Router();

router.use(protectAdmin);

// Dashboard & Analytics
router.get('/dashboard', getDashboardStats);

// Participant Management
router.get('/participants', getParticipants);
router.get('/participants/:id', getParticipantById);
router.put('/participants/:id', updateParticipant);
router.delete('/participants/:id', deleteParticipant);

// Event Management
router.put('/event', updateEvent);
router.post('/event/upload', upload.single('image'), uploadEventImage);

module.exports = router;
