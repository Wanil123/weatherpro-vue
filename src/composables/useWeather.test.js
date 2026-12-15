import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { getWeatherByCity, getWeatherByCoords } from '../services/weatherApi'
import { useNotificationStore } from '../stores/notifications'
import { useI18n } from '../i18n/useI18n'
import { useWeather } from './useWeather'

vi.mock('../services/weatherApi', () => ({
  getWeatherByCity: vi.fn(),
  getWeatherByCoords: vi.fn(),
  isApiConfigured: () => true,
  createRequestGroup: () => new AbortController().signal
}))

const raw = {
  place: { name: 'Montréal', country: 'Canada', countryCode: 'CA', lat: 45.5, lon: -73.57 },
  current: {
    time: '2026-12-15T12:00',
    temperature_2m: 2,
    apparent_temperature: 0,
    relative_humidity_2m: 60,
    is_day: 1,
    weather_code: 0,
    wind_speed_10m: 8,
    surface_pressure: 1015,
    visibility: 10000,
    uv_index: 1
  },
  daily: {
    time: ['2026-12-15'],
    weather_code: [0],
    temperature_2m_max: [3],
    temperature_2m_min: [-1],
    precipitation_probability_max: [0],
    sunrise: ['2026-12-15T07:30'],
    sunset: ['2026-12-15T16:12']
  }
}

describe('useWeather', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    useI18n().setLang('fr')
    useWeather().reset()
    getWeatherByCity.mockReset()
    getWeatherByCoords.mockReset()
  })

  it('stays quiet when a language reload asks for silence', async () => {
    getWeatherByCoords.mockResolvedValue(raw)
    const weather = useWeather()
    const notes = useNotificationStore()

    const ok = await weather.fetchByCoords(45.5, -73.57, { silent: true })

    expect(ok).toBe(true)
    expect(weather.current.value.city).toBe('Montréal')
    expect(weather.current.value.lat).toBe(45.5)
    expect(notes.notifications).toHaveLength(0)
  })

  it('warns when the city does not exist', async () => {
    const error = new Error('missing')
    error.code = 'CITY_NOT_FOUND'
    getWeatherByCity.mockRejectedValue(error)

    const weather = useWeather()
    const notes = useNotificationStore()
    const ok = await weather.fetchByCity('Paris, ZZ')

    expect(ok).toBe(false)
    expect(weather.error.value).toBe('CITY_NOT_FOUND')
    expect(notes.notifications[0].type).toBe('warning')
  })
})
