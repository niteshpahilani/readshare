/**
 * Supported cities and neighborhood centroids for approximate area-level mapping.
 * Used as fallback coordinates when donors don't use browser GPS, and for public
 * Leaflet neighborhood circles so exact donor coordinates are never exposed.
 */
const CITY_AREAS = {
  Karachi: {
    center: { lat: 24.8607, lng: 67.0011 },
    areas: {
      'Gulshan-e-Iqbal': { lat: 24.9204, lng: 67.0922 },
      'North Nazimabad': { lat: 24.9408, lng: 67.0394 },
      Saddar: { lat: 24.8556, lng: 67.0285 },
      DHA: { lat: 24.8054, lng: 67.0644 },
      Clifton: { lat: 24.8138, lng: 67.0299 },
      Korangi: { lat: 24.8387, lng: 67.1526 },
      'Gulistan-e-Johar': { lat: 24.918, lng: 67.1319 },
      'Federal B Area': { lat: 24.9336, lng: 67.0662 },
      Malir: { lat: 24.8937, lng: 67.1965 },
      Nazimabad: { lat: 24.9143, lng: 67.0321 },
    },
  },
  Lahore: {
    center: { lat: 31.5204, lng: 74.3587 },
    areas: {
      'Gulberg': { lat: 31.5117, lng: 74.3497 },
      'Model Town': { lat: 31.4839, lng: 74.3249 },
      'Johar Town': { lat: 31.4697, lng: 74.2728 },
      'DHA Lahore': { lat: 31.4716, lng: 74.4052 },
    },
  },
  Islamabad: {
    center: { lat: 33.6844, lng: 73.0479 },
    areas: {
      'F-6': { lat: 33.7294, lng: 73.0754 },
      'F-7': { lat: 33.7215, lng: 73.0561 },
      'F-10': { lat: 33.6947, lng: 73.0112 },
      'G-11': { lat: 33.6683, lng: 72.9987 },
    },
  },
};

/**
 * Returns [lng, lat] GeoJSON coordinates for a city and area.
 */
const getAreaCoordinates = (city, area) => {
  const cityEntry = CITY_AREAS[city] || CITY_AREAS.Karachi;
  const areaEntry = cityEntry.areas[area] || cityEntry.center;
  return [areaEntry.lng, areaEntry.lat];
};

/**
 * Returns public approximate { lat, lng } for displaying a neighborhood circle on maps.
 * Never returns exact donor GPS coordinates.
 */
const getPublicAreaCenter = (city, area) => {
  const cityEntry = CITY_AREAS[city] || CITY_AREAS.Karachi;
  return cityEntry.areas[area] || cityEntry.center;
};

module.exports = {
  CITY_AREAS,
  getAreaCoordinates,
  getPublicAreaCenter,
};
