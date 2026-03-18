import { format, formatDistanceToNow, isPast, isToday, isTomorrow } from 'date-fns';

export const formatDate = (date) => {
  if (!date) return '';
  return format(new Date(date), 'EEEE, MMMM d, yyyy');
};

export const formatTime = (date) => {
  if (!date) return '';
  return format(new Date(date), 'h:mm a');
};

export const formatDateTime = (date) => {
  if (!date) return '';
  return format(new Date(date), 'MMM d, yyyy · h:mm a');
};

export const getRelativeTime = (date) => {
  if (!date) return '';
  const d = new Date(date);
  if (isToday(d)) return 'Today';
  if (isTomorrow(d)) return 'Tomorrow';
  if (isPast(d)) return formatDistanceToNow(d, { addSuffix: true });
  return formatDistanceToNow(d, { addSuffix: true });
};

export const CATEGORY_COLORS = {
  Academic: { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200' },
  Cultural: { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-200' },
  Sports: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200' },
  Tech: { bg: 'bg-cyan-100', text: 'text-cyan-800', border: 'border-cyan-200' },
  Workshop: { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200' },
  Social: { bg: 'bg-pink-100', text: 'text-pink-800', border: 'border-pink-200' },
  Career: { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-200' },
  Other: { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-200' },
};

export const getCategoryStyle = (category) => {
  return CATEGORY_COLORS[category] || CATEGORY_COLORS.Other;
};

export const CATEGORY_ICONS = {
  Academic: '🎓',
  Cultural: '🎭',
  Sports: '⚽',
  Tech: '💻',
  Workshop: '🛠️',
  Social: '🎉',
  Career: '💼',
  Other: '📌',
};

export const truncate = (text, length = 120) => {
  if (!text || text.length <= length) return text;
  return text.slice(0, length).trimEnd() + '…';
};
