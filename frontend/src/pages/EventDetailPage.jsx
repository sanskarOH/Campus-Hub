import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { eventService } from '../services/eventService';
import { registrationService } from '../services/registrationService';
import { useAuth } from '../context/AuthContext';
import {
  formatDate,
  formatTime,
  formatDateTime,
  getCategoryStyle,
  CATEGORY_ICONS,
} from '../utils/helpers';

const RegistrationButton = ({ event, registrationStatus, onRegister, onCancel, loading }) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const isFull = event.registeredCount >= event.capacity;

  if (!isAuthenticated) {
    return (
      <button
        onClick={() => navigate('/login', { state: { from: { pathname: `/events/${event._id}` } } })}
        className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
      >
        Sign in to Register
      </button>
    );
  }

  if (registrationStatus === 'registered') {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-xl">
          <svg className="w-5 h-5 text-green-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-green-700 font-semibold text-sm">You're registered!</span>
        </div>
        <button
          onClick={onCancel}
          disabled={loading}
          className="w-full py-2.5 border border-red-300 text-red-600 font-medium rounded-xl hover:bg-red-50 transition-colors disabled:opacity-50 text-sm"
        >
          {loading ? 'Cancelling...' : 'Cancel Registration'}
        </button>
      </div>
    );
  }

  if (registrationStatus === 'waitlisted') {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl">
          <svg className="w-5 h-5 text-amber-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-amber-700 font-semibold text-sm">You're on the waitlist</span>
        </div>
        <button
          onClick={onCancel}
          disabled={loading}
          className="w-full py-2.5 border border-red-300 text-red-600 font-medium rounded-xl hover:bg-red-50 transition-colors disabled:opacity-50 text-sm"
        >
          {loading ? 'Cancelling...' : 'Leave Waitlist'}
        </button>
      </div>
    );
  }

  if (isFull) {
    return (
      <button
        onClick={onRegister}
        disabled={loading}
        className="w-full py-3 bg-amber-500 text-white font-semibold rounded-xl hover:bg-amber-600 transition-colors disabled:opacity-50"
      >
        {loading ? 'Joining...' : 'Join Waitlist'}
      </button>
    );
  }

  return (
    <button
      onClick={onRegister}
      disabled={loading}
      className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
    >
      {loading && (
        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {loading ? 'Registering...' : 'Register for Event'}
    </button>
  );
};

const EventDetailPage = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();

  const [event, setEvent] = useState(null);
  const [registrationStatus, setRegistrationStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState(null); // { type, text }

  useEffect(() => {
    const fetchEvent = async () => {
      setLoading(true);
      try {
        const data = await eventService.getEventById(id);
        setEvent(data.event);
        setRegistrationStatus(data.registrationStatus);
      } catch (err) {
        setError(err.response?.status === 404 ? 'Event not found.' : 'Failed to load event.');
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const handleRegister = async () => {
    setActionLoading(true);
    setActionMessage(null);
    try {
      const data = await registrationService.register(id);
      setRegistrationStatus(data.registration.status);
      setEvent((prev) => ({
        ...prev,
        registeredCount: data.registration.status === 'registered' ? prev.registeredCount + 1 : prev.registeredCount,
      }));
      setActionMessage({ type: 'success', text: data.message });
    } catch (err) {
      setActionMessage({
        type: 'error',
        text: err.response?.data?.message || 'Registration failed.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    setActionLoading(true);
    setActionMessage(null);
    try {
      await registrationService.cancel(id);
      const wasRegistered = registrationStatus === 'registered';
      setRegistrationStatus(null);
      setEvent((prev) => ({
        ...prev,
        registeredCount: wasRegistered ? prev.registeredCount - 1 : prev.registeredCount,
      }));
      setActionMessage({ type: 'info', text: 'Registration cancelled.' });
    } catch (err) {
      setActionMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to cancel registration.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <div className="text-5xl">😕</div>
        <h2 className="text-xl font-bold text-gray-800">{error || 'Event not found'}</h2>
        <Link to="/events" className="text-indigo-600 hover:underline font-medium">
          ← Back to Events
        </Link>
      </div>
    );
  }

  const categoryStyle = getCategoryStyle(event.category);
  const icon = CATEGORY_ICONS[event.category];
  const fillPercent = Math.round((event.registeredCount / event.capacity) * 100);
  const isFull = event.registeredCount >= event.capacity;
  const spotsLeft = event.capacity - event.registeredCount;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
        {event.image && (
          <img
            src={event.image}
            alt={event.title}
            className="absolute inset-0 w-full h-full object-cover opacity-20"
          />
        )}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Link to="/events" className="inline-flex items-center gap-1.5 text-indigo-200 hover:text-white text-sm mb-6 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Events
          </Link>
          <div className="flex items-start gap-4">
            <div className="text-5xl hidden sm:block">{icon}</div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${categoryStyle.bg} ${categoryStyle.text}`}>
                  {event.category}
                </span>
                {event.isFeatured && (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-400 text-amber-900">
                    ⭐ Featured
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold leading-tight mb-2">{event.title}</h1>
              <p className="text-indigo-200 text-sm">
                Organized by {event.organizer?.name || 'Campus Admin'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Action message */}
            {actionMessage && (
              <div className={`p-4 rounded-xl border flex items-start gap-3 ${
                actionMessage.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' :
                actionMessage.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' :
                'bg-blue-50 border-blue-200 text-blue-800'
              }`}>
                <span className="text-lg">
                  {actionMessage.type === 'success' ? '✅' : actionMessage.type === 'error' ? '❌' : 'ℹ️'}
                </span>
                <p className="text-sm font-medium">{actionMessage.text}</p>
              </div>
            )}

            {/* Description */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">About this event</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">{event.description}</p>
            </div>

            {/* Tags */}
            {event.tags?.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-3">Tags</h2>
                <div className="flex flex-wrap gap-2">
                  {event.tags.map((tag) => (
                    <span key={tag} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Registration card */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              {/* Capacity */}
              <div className="mb-5">
                <div className="flex justify-between text-sm font-medium mb-2">
                  <span className="text-gray-600">{event.registeredCount} / {event.capacity} registered</span>
                  <span className={isFull ? 'text-red-500' : spotsLeft <= 10 ? 'text-amber-600' : 'text-indigo-600'}>
                    {isFull ? 'Full' : `${spotsLeft} spots left`}
                  </span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isFull ? 'bg-red-400' : fillPercent > 75 ? 'bg-amber-400' : 'bg-indigo-500'
                    }`}
                    style={{ width: `${Math.min(fillPercent, 100)}%` }}
                  />
                </div>
              </div>

              <RegistrationButton
                event={event}
                registrationStatus={registrationStatus}
                onRegister={handleRegister}
                onCancel={handleCancel}
                loading={actionLoading}
              />
            </div>

            {/* Event info card */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
              <h3 className="font-bold text-gray-900">Event Details</h3>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase font-semibold tracking-wide">Date & Time</p>
                  <p className="text-sm font-medium text-gray-800">{formatDate(event.date)}</p>
                  <p className="text-sm text-gray-500">{formatTime(event.date)}</p>
                  {event.endDate && (
                    <p className="text-sm text-gray-400">Ends: {formatTime(event.endDate)}</p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase font-semibold tracking-wide">Location</p>
                  <p className="text-sm font-medium text-gray-800">{event.location?.venue}</p>
                  {event.location?.address && (
                    <p className="text-sm text-gray-500">{event.location.address}</p>
                  )}
                </div>
              </div>

              {event.registrationDeadline && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 uppercase font-semibold tracking-wide">Registration Deadline</p>
                    <p className="text-sm font-medium text-gray-800">{formatDateTime(event.registrationDeadline)}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetailPage;
