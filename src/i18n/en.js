export default {
  // App
  appTitle: 'WeatherPro',
  appSubtitle: 'Real-time forecasts',
  footerData: 'Data by',
  footerBuilt: 'Built with Vue.js',
  skipToContent: 'Skip to content',
  mainNav: 'Main navigation',
  navForecast: 'Forecast',
  navDecision: 'Decision',
  langSwitchAria: 'Switch to {to}',
  langLabel: 'EN',
  degreesCelsius: 'degrees Celsius',
  precipitationProbability: 'precipitation probability',

  // SearchBar
  searchPlaceholder: 'Search a city (e.g. Paris, FR)',
  searchAriaLabel: 'Search a city',
  searchBtn: 'Search',
  searching: 'Searching…',
  clearInputAria: 'Clear input',
  geolocateBtn: 'My location',
  geolocateAriaLabel: 'Use my location',

  // CurrentWeather
  currentWeatherAria: 'Current weather',
  addFavorite: 'Add to favorites',
  removeFavorite: 'Remove from favorites',
  feelsLike: 'Feels like',

  // WeatherDetails
  detailsAria: 'Weather details',
  detailsTitle: 'Details',
  humidity: 'Humidity',
  wind: 'Wind',
  pressure: 'Pressure',
  visibility: 'Visibility',
  uvIndex: 'UV Index',
  sunrise: 'Sunrise',
  sunset: 'Sunset',

  // ForecastList
  forecastAria: '5-day forecast',
  forecastTitle: '5-day forecast',
  forecastCardAria: 'Forecast for {day}: {desc}',
  noForecast: 'No forecast available',

  // FavoritesPanel
  favoritesAria: 'Favorite cities',
  favoritesTitle: 'Favorites',
  clearAll: 'Clear',
  clearAllFavoritesAria: 'Remove all favorites',
  viewCityWeather: 'View weather for {city}',
  removeFavoriteAria: 'Remove favorite',
  noFavorites: 'No favorite cities yet',
  favoriteRemovedMsg: '{city} removed from favorites',
  favoriteRemovedTitle: 'Favorites',
  allFavoritesCleared: 'All favorites cleared',
  confirmClearAllFavorites: 'Remove all favorite cities? This cannot be undone.',

  // SearchHistory
  historyAria: 'Search history',
  historyTitle: 'History',
  clearHistory: 'Clear',
  clearHistoryAria: 'Clear search history',
  searchCity: 'Search {city}',
  noHistory: 'No recent searches',
  confirmClearHistory: 'Clear the search history?',

  // WeatherGreeting
  greetingMorning: 'Good morning, {city}',
  greetingAfternoon: 'Good afternoon, {city}',
  greetingEvening: 'Good evening, {city}',
  greetingNight: 'Good night, {city}',
  subtitleFreezing: "It's freezing outside, bundle up!",
  subtitleCold: 'Cool weather, a coat would be ideal.',
  subtitleMild: 'Pleasant temperature to go out.',
  subtitleWarm: 'Beautiful day ahead!',
  subtitleHot: 'Intense heat, stay hydrated!',
  emojiSun: 'sun',
  emojiPartlySun: 'partly cloudy',
  emojiSunset: 'sunset',
  emojiMoon: 'moon',

  // ThemeToggle
  themeToggleAria: 'Toggle light and dark mode',

  // LoadingSpinner
  loadingAria: 'Loading',
  loadingText: 'Loading weather data',
  loadingSubtext: 'Please wait…',
  loadingSr: 'Loading, please wait',

  // ToastNotifications
  closeAria: 'Close',

  // Notification titles
  notifSuccess: 'Success',
  notifError: 'Error',
  notifWarning: 'Warning',
  notifInfo: 'Info',

  // useWeather errors
  apiNotConfigured: 'The weather service is not responding right now.',
  cityNotFound: 'City not found. Try "Paris" or "Paris, FR".',
  emptyKicker: 'Nothing to show',
  emptyTitle: 'Pick a city',
  emptyText: 'Location is off, or the last search did not match. You can open an example below.',
  tryMontreal: 'Show Montreal',
  tryParis: 'Show Paris',
  cityNotFoundTitle: 'City not found',
  apiInvalid: 'Invalid or expired API key. Check your configuration.',
  apiInvalidTitle: 'Authentication error',
  connectionError: 'Unable to fetch weather data. Check your connection.',
  connectionErrorTitle: 'Connection error',
  weatherLoaded: 'Weather for {city} loaded',
  locationTitle: 'Location',
  geoError: 'Unable to fetch data for your location.',
  geoErrorTitle: 'Geolocation error',

  // useGeolocation errors
  geoNotSupported: 'Your browser does not support geolocation.',
  geoNotSupportedTitle: 'Not available',
  geoDefaultError: 'Unable to retrieve your position.',
  geoDefaultErrorTitle: 'Location error',
  geoPermissionDenied: 'You denied access to your location. Enable geolocation in your settings.',
  geoPermissionDeniedTitle: 'Permission denied',
  geoPositionUnavailable: 'Position unavailable. Make sure GPS is enabled.',
  geoPositionUnavailableTitle: 'Position unavailable',
  geoTimeout: 'Location request timed out. Try again.',
  geoTimeoutTitle: 'Timeout',

  // Favorites toggle
  cityAddedToFavorites: '{city} added to favorites',
  cityRemovedFromFavorites: '{city} removed from favorites',

  // Decision page
  decisionKicker: 'Out or in',
  decisionTitle: 'From weather to a decision',
  decisionText: 'A few cities compared on temperature, wind and rain risk. The higher score is the nicer place to be outside.',
  decisionLoading: 'Loading cities…',
  decisionBest: 'Best pick: {city}',
  decisionColCity: 'City',
  decisionColTemp: 'Temperature',
  decisionColWind: 'Wind',
  decisionColRain: 'Rain',
  decisionColScore: 'Score',
  decisionEmpty: 'No city to compare right now.',
  decisionRetry: 'Reload'
}
