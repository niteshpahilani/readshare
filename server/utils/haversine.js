const { getPublicAreaCenter } = require('./locationData');

const toRadians = (degrees) => (degrees * Math.PI) / 180;

/**
 * Computes the great-circle distance in kilometers between two lat/lng points
 * using the Haversine formula.
 */
const calculateHaversineDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Earth radius in km
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
};

/**
 * Converts a Mongoose Book document into a safe public response object.
 * Explicitly omits exact donor GeoJSON coordinates for privacy, while optionally
 * attaching calculated distanceKm and public neighborhood center coordinates.
 */
const formatPublicBook = (bookDoc, userCoords = null) => {
  const obj = typeof bookDoc.toObject === 'function' ? bookDoc.toObject() : { ...bookDoc };

  let distanceKm = null;
  if (
    userCoords &&
    Number.isFinite(userCoords.lat) &&
    Number.isFinite(userCoords.lng) &&
    obj.location &&
    Array.isArray(obj.location.coordinates) &&
    obj.location.coordinates.length === 2
  ) {
    const [bookLng, bookLat] = obj.location.coordinates;
    distanceKm = calculateHaversineDistance(userCoords.lat, userCoords.lng, bookLat, bookLng);
  } else if (typeof obj.distanceMeters === 'number') {
    distanceKm = Number((obj.distanceMeters / 1000).toFixed(1));
  }

  // Strip exact donor coordinates so they are never exposed to the client
  delete obj.location;
  delete obj.distanceMeters;

  return {
    ...obj,
    distanceKm,
    areaCenter: getPublicAreaCenter(obj.city, obj.area),
  };
};

module.exports = {
  calculateHaversineDistance,
  formatPublicBook,
};
