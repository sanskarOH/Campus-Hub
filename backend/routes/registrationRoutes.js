const express = require('express');
const router = express.Router();
const {
  registerForEvent,
  cancelRegistration,
  getMyRegistrations,
  getRegistrationStatus,
} = require('../controllers/registrationController');
const { protect } = require('../middleware/authMiddleware');

// All registration routes require auth
router.use(protect);

router.get('/my', getMyRegistrations);
router.get('/status/:eventId', getRegistrationStatus);
router.post('/:eventId', registerForEvent);
router.delete('/:eventId', cancelRegistration);

module.exports = router;
