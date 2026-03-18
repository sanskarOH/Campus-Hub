const Event = require('../models/Event');
const Registration = require('../models/Registration');

// @desc    Get all published events (with filters)
// @route   GET /api/events
// @access  Public
const getEvents = async (req, res) => {
  try {
    const { category, search, upcoming, page = 1, limit = 12 } = req.query;

    const filter = { isPublished: true };

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (upcoming === 'true') {
      filter.date = { $gte: new Date() };
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Event.countDocuments(filter);

    const events = await Event.find(filter)
      .populate('organizer', 'name email')
      .sort({ isFeatured: -1, date: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: events.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      events,
    });
  } catch (error) {
    console.error('getEvents error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch events.' });
  }
};

// @desc    Get single event by ID
// @route   GET /api/events/:id
// @access  Public
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate(
      'organizer',
      'name email department'
    );

    if (!event || !event.isPublished) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    // If user is logged in, check their registration status
    let registrationStatus = null;
    if (req.user) {
      const registration = await Registration.findOne({
        user: req.user._id,
        event: event._id,
      });
      if (registration) {
        registrationStatus = registration.status;
      }
    }

    res.status(200).json({
      success: true,
      event,
      registrationStatus,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }
    console.error('getEventById error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch event.' });
  }
};

// @desc    Create event (admin only)
// @route   POST /api/events
// @access  Private/Admin
const createEvent = async (req, res) => {
  try {
    const event = await Event.create({ ...req.body, organizer: req.user._id });
    res.status(201).json({ success: true, event });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join('. ') });
    }
    res.status(500).json({ success: false, message: 'Failed to create event.' });
  }
};

// @desc    Update event (admin only)
// @route   PUT /api/events/:id
// @access  Private/Admin
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    res.status(200).json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update event.' });
  }
};

// @desc    Delete event (admin only)
// @route   DELETE /api/events/:id
// @access  Private/Admin
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }
    // Also remove all registrations for this event
    await Registration.deleteMany({ event: req.params.id });
    res.status(200).json({ success: true, message: 'Event deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete event.' });
  }
};

module.exports = { getEvents, getEventById, createEvent, updateEvent, deleteEvent };
