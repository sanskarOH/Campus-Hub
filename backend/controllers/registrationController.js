const Registration = require('../models/Registration');
const Event = require('../models/Event');

// @desc    Register for an event
// @route   POST /api/registrations/:eventId
// @access  Private
const registerForEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    const event = await Event.findById(eventId);
    if (!event || !event.isPublished) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    // Check registration deadline
    if (event.registrationDeadline && new Date() > event.registrationDeadline) {
      return res.status(400).json({
        success: false,
        message: 'Registration deadline has passed.',
      });
    }

    // Check if already registered
    const existing = await Registration.findOne({
      user: req.user._id,
      event: eventId,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'You are already registered for this event.',
        registration: existing,
      });
    }

    // Determine status (registered or waitlisted)
    const status = event.isFull ? 'waitlisted' : 'registered';

    const registration = await Registration.create({
      user: req.user._id,
      event: eventId,
      status,
    });

    // Increment registered count if not waitlisted
    if (status === 'registered') {
      await Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: 1 } });
    }

    res.status(201).json({
      success: true,
      message:
        status === 'registered'
          ? 'Successfully registered for the event!'
          : 'Event is full. You have been added to the waitlist.',
      registration,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'You are already registered for this event.',
      });
    }
    console.error('registerForEvent error:', error);
    res.status(500).json({ success: false, message: 'Failed to register for event.' });
  }
};

// @desc    Cancel registration
// @route   DELETE /api/registrations/:eventId
// @access  Private
const cancelRegistration = async (req, res) => {
  try {
    const { eventId } = req.params;

    const registration = await Registration.findOneAndDelete({
      user: req.user._id,
      event: eventId,
    });

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Registration not found.',
      });
    }

    // Decrement count if was registered (not waitlisted)
    if (registration.status === 'registered') {
      await Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: -1 } });
    }

    res.status(200).json({
      success: true,
      message: 'Registration cancelled successfully.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to cancel registration.' });
  }
};

// @desc    Get current user's registrations
// @route   GET /api/registrations/my
// @access  Private
const getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ user: req.user._id })
      .populate('event')
      .sort({ registeredAt: -1 });

    res.status(200).json({
      success: true,
      count: registrations.length,
      registrations,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch registrations.' });
  }
};

// @desc    Check registration status for a specific event
// @route   GET /api/registrations/status/:eventId
// @access  Private
const getRegistrationStatus = async (req, res) => {
  try {
    const registration = await Registration.findOne({
      user: req.user._id,
      event: req.params.eventId,
    });

    res.status(200).json({
      success: true,
      isRegistered: !!registration,
      status: registration ? registration.status : null,
      registration,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to check status.' });
  }
};

module.exports = {
  registerForEvent,
  cancelRegistration,
  getMyRegistrations,
  getRegistrationStatus,
};
