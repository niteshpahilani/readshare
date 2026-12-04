import { WHATSAPP_PREFILL_MESSAGE } from './constants';

/**
 * Formats a phone number into an international WhatsApp wa.me URL
 * with the exact prefilled BookBridge message.
 */
export const buildWhatsAppUrl = (rawPhone, bookTitle = '') => {
  const digits = (rawPhone || '').replace(/[^\d]/g, '');
  let normalized = digits;

  if (digits.startsWith('03') && digits.length === 11) {
    normalized = `92${digits.slice(1)}`;
  } else if (digits.startsWith('0') && digits.length >= 10) {
    normalized = `92${digits.slice(1)}`;
  }

  const text = bookTitle
    ? `${WHATSAPP_PREFILL_MESSAGE} (${bookTitle})`
    : WHATSAPP_PREFILL_MESSAGE;

  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
};

/**
 * Formats an ISO date string into a clean editorial date like "Dec 2, 2026".
 */
export const formatDate = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/**
 * Resolves relative /uploads image paths cleanly against API origin.
 */
export const resolveBookImage = (imagePath) => {
  if (!imagePath) {
    return '/book-cover-fallback.svg';
  }
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const origin = apiBase.replace(/\/api\/?$/, '');
  return `${origin}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
};
