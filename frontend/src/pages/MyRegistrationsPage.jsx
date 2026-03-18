import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { registrationService } from '../services/registrationService';
import { formatDate, formatTime, getCategoryStyle, CATEGORY_ICONS } from '../utils/helpers';

const STATUS_STYLES = {
  registered: { bg: 'bg-green-100', text: 'text-green-700', label: 'Registered' },
  waitlisted: { bg: 'bg-amber-100', text: 'text-amber-700', label: 'Waitlisted' },
  cancelled: { bg: 'bg-gray-100', text: 'text-gray-500', label: 'Cancelled' },
  attended: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Attended' },
};

const MyRegistrationsPage = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    const fetchRegistrations = async () => {
      try {
        const data = await registrationService.getMyRegistrations();
        setRegistrations(data.registrations);
      } catch {
        setError('Failed to load your registrations.');
      } finally {
        setLoading(false);
      }
    };
    fetchRegistrations();
  }, []);

  const handleCancel = async (eventId, regId) => {
    setCancellingId(regId);
    try {
      await registrationService.cancel(eventId);
      setRegistrations((prev) => prev.filter((r) => r._id !== regId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel.');
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">My Registrations</h1>
          <p className="text-gray-500 text-sm mt-1">
            {registrations.length > 0
              ? `You're registered for ${registrations.length} event${registrations.length !== 1 ? 's' : ''}`
              : 'Your registered events will appear here'}
          </p>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl mb-6 text-sm">
            {error}
          </div>
        )}

        {registrations.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
            <div className="text-6xl mb-4">🎟️</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No registrations yet</h3>
            <p className="text-gray-500 mb-6">Browse events and register to see them here</p>
            <Link
              to="/events"
              className="px-6 py-2.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
            >
              Browse Events
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {registrations.map((reg) => {
              const event = reg.event;
              if (!event) return null;
              const categoryStyle = getCategoryStyle(event.category);
              const statusStyle = STATUS_STYLES[reg.status] || STATUS_STYLES.registered;
              const icon = CATEGORY_ICONS[event.category];

              return (
                <div
                  key={reg._id}
                  className="bg-white rounded-2xl border border-gray-200 p-5 flex items-center gap-5 hover:border-indigo-200 hover:shadow-sm transition-all"
                >
                  {/* Icon */}
                  <div className="w-14 h-14 bg-indigo-50 rounded-xl flex items-center justify-center text-3xl shrink-0">
                    {icon}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${categoryStyle.bg} ${categoryStyle.text}`}>
                        {event.category}
                      </span>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusStyle.bg} ${statusStyle.text}`}>
                        {statusStyle.label}
                      </span>
                    </div>
                    <Link
                      to={`/events/${event._id}`}
                      className="font-bold text-gray-900 hover:text-indigo-700 transition-colors truncate block"
                    >
                      {event.title}
                    </Link>
                    <p className="text-gray-500 text-sm">
                      {formatDate(event.date)} · {formatTime(event.date)} · {event.location?.venue}
                    </p>
                  </div>

                  {/* Actions */}
                  {(reg.status === 'registered' || reg.status === 'waitlisted') && (
                    <button
                      onClick={() => handleCancel(event._id, reg._id)}
                      disabled={cancellingId === reg._id}
                      className="shrink-0 px-4 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-xl hover:bg-red-50 transition-colors disabled:opacity-50"
                    >
                      {cancellingId === reg._id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyRegistrationsPage;
