import React from 'react';
import { Link } from 'react-router-dom';
import { formatDate, formatTime, getCategoryStyle, CATEGORY_ICONS, truncate } from '../utils/helpers';

const EventCard = ({ event }) => {
  const categoryStyle = getCategoryStyle(event.category);
  const icon = CATEGORY_ICONS[event.category] || '📌';
  const isFull = event.registeredCount >= event.capacity;
  const spotsLeft = event.capacity - event.registeredCount;
  const fillPercent = Math.round((event.registeredCount / event.capacity) * 100);

  return (
    <Link
      to={`/events/${event._id}`}
      className="group block bg-white rounded-2xl border border-gray-200 hover:border-indigo-300 hover:shadow-lg transition-all duration-200 overflow-hidden"
    >
      {/* Image / placeholder */}
      <div className="relative h-44 bg-gradient-to-br from-indigo-50 to-purple-50 overflow-hidden">
        {event.image ? (
          <img
            src={event.image}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl opacity-30">
            {icon}
          </div>
        )}

        {/* Featured badge */}
        {event.isFeatured && (
          <span className="absolute top-3 left-3 bg-amber-400 text-amber-900 text-xs font-bold px-2.5 py-1 rounded-full">
            ⭐ Featured
          </span>
        )}

        {/* Category badge */}
        <span className={`absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full ${categoryStyle.bg} ${categoryStyle.text}`}>
          {event.category}
        </span>
      </div>

      <div className="p-5">
        <h3 className="font-bold text-gray-900 text-base leading-snug mb-1 group-hover:text-indigo-700 transition-colors line-clamp-2">
          {event.title}
        </h3>
        <p className="text-gray-500 text-sm mb-3 line-clamp-2 leading-relaxed">
          {truncate(event.shortDescription || event.description, 100)}
        </p>

        {/* Date & location */}
        <div className="space-y-1 mb-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <svg className="w-4 h-4 text-indigo-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{formatDate(event.date)}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <svg className="w-4 h-4 text-indigo-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="truncate">{event.location?.venue}</span>
          </div>
        </div>

        {/* Capacity bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-gray-500">
            <span>{event.registeredCount} registered</span>
            <span className={isFull ? 'text-red-500 font-medium' : spotsLeft <= 10 ? 'text-amber-600 font-medium' : ''}>
              {isFull ? 'Full' : `${spotsLeft} spots left`}
            </span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                isFull ? 'bg-red-400' : fillPercent > 75 ? 'bg-amber-400' : 'bg-indigo-500'
              }`}
              style={{ width: `${Math.min(fillPercent, 100)}%` }}
            />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default EventCard;
